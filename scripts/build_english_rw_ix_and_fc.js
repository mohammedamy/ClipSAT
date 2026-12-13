'use strict';

/**
 * Generates:
 *   1) src/scripts/ix-data/{satrw,acter,estlw}.js   (3 × 80 = 240 bilingual IX activities across 8 chapters each)
 *   2) public/data/flashcards/{satrw,acter,estlw}.json (16+ bilingual concept flashcards extracted from each track)
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

function rotateChoice(corEn, corAr, distPairs, targetIdx) {
  const opts = [...distPairs];
  opts.splice(targetIdx, 0, [corEn, corAr]);
  return {
    o: opts.map((x) => x[0]),
    o_ar: opts.map((x) => x[1]),
    a: targetIdx,
  };
}

function makeQc(ti, tiAr, q, qAr, corEn, corAr, dists, aIdx, ex, exAr) {
  const rot = rotateChoice(corEn, corAr, dists, aIdx % 4);
  return {
    t: 'qc',
    ti,
    ti_ar: tiAr,
    q,
    q_ar: qAr,
    o: rot.o,
    o_ar: rot.o_ar,
    a: rot.a,
    ex,
    ex_ar: exAr,
  };
}

function makeOrd(ti, tiAr, q, qAr, items, itemsAr, ex, exAr) {
  return { t: 'ord', ti, ti_ar: tiAr, q, q_ar: qAr, items, items_ar: itemsAr, ex, ex_ar: exAr };
}

function makeCat(ti, tiAr, q, qAr, categories, categoriesAr, items, ex, exAr) {
  return { t: 'cat', ti, ti_ar: tiAr, q, q_ar: qAr, categories, categories_ar: categoriesAr, items, ex, ex_ar: exAr };
}

// Track Chapter Drill Recipes (10 activities per chapter = 80 per track!)
const CHAPTER_RECIPES = {
  // ── satrw ──
  'satrw-about': [
    'Digital SAT R&W Pacing & Adaptive Blueprint',
    'تخطيط وحدة القراءة والكتابة والتوجيه التكيّفي في SAT',
    [
      ['What determines whether you route to the higher-ceiling Module 2 on Bluebook Digital SAT R&W?', 'ما الذي يحدد انتقالك إلى الوحدة الثانية المتقدمة في Bluebook SAT؟', 'Your raw accuracy across Module 1 (first 27 items)', 'نسبة إجاباتك الصحيحة في الوحدة الأولى (٢٧ سؤالاً)', [['How fast you finish Module 1 only', 'سرعة إنهاء الوحدة الأولى فقط'], ['Picking "A" repeatedly early', 'تكرار الخيار الأول'], ['Optional writing essay score', 'درجة المقال الاختياري']]],
      ['Which sequence order appears consistently across every Bluebook Digital SAT Reading & Writing module?', 'ما الترتيب الثابت لمحاور الأسئلة داخل كل وحدة في SAT الرقمي؟', 'Craft & Structure -> Info & Ideas -> Conventions -> Expression', 'الصنعة والبنية ← المعلومات والأدلة ← القواعد ← التعبير', [['Expression -> Conventions -> Craft -> Ideas', 'التعبير ← القواعد ← الصنعة'], ['Randomized mixed question order', 'ترتيب عشوائي مختلف في كل سؤال'], ['Long 800-word paired sets first', 'نصوص طويلة من ٨٠٠ كلمة أولاً']]],
      ['If a student answers 14 Conventions & Transitions questions in 40 seconds each from a 32-minute module, how many seconds remain per passage for the 13 Reading questions?', 'إذا حُل ١٤ سؤال قواعد بمعدل ٤٠ ثانية في وحدة ٣٢ دقيقة، فكم ثانية تتبقى تقريباً لكل سؤال من أسئلة المقروء الـ١٣؟', '104 seconds (~1 min 44 s per Reading passage)', '١٠٤ ثوانٍ تقريباً لكل نص مقروء', [['55 seconds', '٥٥ ثانية'], ['72 seconds', '٧٢ ثانية'], ['135 seconds', '١٣٥ ثانية']]],
      ['What is the guessing penalty on unanswered vs. wrong multiple-choice bubbles in Bluebook R&W?', 'ما سياسة خصم الدرجات على الأخطاء في قسم القراءة والكتابة في SAT؟', 'Zero negative marking — answer every single item', 'لا يوجد خصم مطلقاً — أجب عن جميع الأسئلة', [['-0.25 point penalty', 'خصم ربع درجة'], ['-0.5 point penalty', 'خصم نصف درجة'], ['Half credit for blanks', 'نصف درجة للسؤال الفارغ']]],
      ['Why is a 100% scientifically true outside biology fact STILL wrong if it never appears in the SAT excerpt?', 'لماذا يُرفض الخيار الصحيح علمياً في الواقع إذا لم يرد داخل المقطع المعطى في SAT؟', 'Digital SAT answers must be justified strictly by explicit excerpt evidence', 'الإجابة الصحيحة يجب أن تنبثق حصراً من النص المذكور لا من الذاكرة الخارجية', [['Bluebook penalizes science terminology', 'النظام يعاقب على المصطلحات العلمية'], ['Only poetry tracks allow biology', 'العلوم مخصصة للشعر فقط'], ['Facts older than 2010 are omitted', 'تُستبعد الحقائق القديمة']]],
      ['Which Bluebook module allocates access to the 700–800 score scale?', 'أي مسار في الوحدة الثانية يفتح نطاق الدرجات ٧٠٠–٨٠٠؟', 'Upper (Harder) Module 2 unlocked via strong Module 1 performance', 'الوحدة الثانية المتقدمة بعد أداء قوي في الأولى', [['Any score in Baseline Module 2', 'أي أداء في الوحدة الأساسية'], ['Skipping Conventions items', 'ترك أسئلة القواعد'], ['Retrying Module 1 prompts twice', 'إعادة أسئلة الوحدة الأولى']]],
      ['How long is each discrete R&W passage in Digital SAT compared with legacy 80-line passages?', 'بمَ تتميز مقاطع القراءة في SAT الرقمي مقارنة بالنصوص الطويلة القديمة؟', 'One focused 25–150 word passage paired with a single question', 'مقطع قصير مركّز (٢٥–١٥٠ كلمة) مرتبط بسؤال واحد محدد', [['One 900-word passage per 15 Qs', 'نص من ٩٠٠ كلمة لـ١٥ سؤالاً'], ['Video audio clips with notes', 'مقاطع صوتية طويلة'], ['Four unrelated dictionaries combined', 'أربعة معاجم مدمجة']]],
    ],
    [['Open Conventions Q15–Q27 first', 'ابدأ بأسئلة القواعد Q15–Q27'], ['Bank ~8 minutes solving grammar cleanly', 'احفظ وقتاً بحل القواعد بدقة'], ['Tackle dense Info & Craft passages unhurried', 'تفرّغ لنصوص الفهم والاستدلال'], ['Review flagged Bluebook bookmarks cleanly', 'راجع الأسئلة المعلّمة بالعلامة']],
    [['Fast Pass (Conventions/Trans)', 'المسار السريع (القواعد/الربط)', 'Deep Pass (Info/Inference)', 'المسار العميق (الفهم والاستدلال)'], [0, 1, 0, 1], ['35–45 s punctuation boundary item', 'سؤال حدود الترقيم السريع', 'Quantitative table + hypothesis proof', 'دمج جدول رقمي مع فرضية', 'Logical transition polarity check', 'تحديد اتجاه أداة الانتقال', 'Paired cross-text stance comparison', 'مقارنة موقفَي باحثين بنصّين']]
  ],
  'satrw-words-context': [
    'Words in Context: Tone, Precision & Clues',
    'المفردات في السياق: الدقة والدليل السياقي',
    [
      ['"Unlike the vibrant coastal marshes, desert playas seemed ______ until spring rains awakened dormant shrimp." Best fit?', 'ما الكلمة الأنسب لمقابلة عبارة حيوية المستنقعات في وصف المسطحات الصحراوية قبل المطر؟', 'sterile / lifeless', 'قاحلة / ساكنة', [['boisterous', 'صاخبة'], ['flourishing', 'مزدهرة'], ['overflowing', 'فائضة']]],
      ['"Independent telescope spectra ______ Dr. Patel’s transit calculation cleanly." Select exact meaning for confirm with independent evidence.', 'ما الفعل الذي يعني تأكيد حساب الباحث بدليل مستقل؟', 'corroborate', 'يدعم / يؤكد بدليل', [['refute', 'يفنّد'], ['obscure', 'يطمس'], ['postpone', 'يؤجل']]],
      ['"Flexible solar panels helped villagers ______ costly grid trenching across rocky cliffs." Choose exact verb for bypass obstacle.', 'اختر الفعل الدال على الالتفاف وتجاوز عقبة حفر الشبكات الصخرية:', 'circumvent', 'يتجاوز / يلتف حول', [['exacerbate', 'يفاقم'], ['precipitate', 'يستعجل'], ['replicate', 'ينسخ']]],
      ['"With only three fragmented pots logged across five trenches, evidence remained ______." Choose accurate degree.', 'مع وجود ثلاث قطع محطمة فقط، أي صفة تناسب دقة الدليل المحدود؟', 'tentative / scarce', 'محدودة / مبدئية', [['exhaustive', 'شاملة كاملة'], ['unanimous', 'مجمَع عليها'], ['perennial', 'دائمة مستمرة']]],
      ['What punctuation mark in Words-in-Context excerpts most directly introduces an explicit definition of the blank?', 'أي علامة ترقيم تسبق غالباً تعريفاً أو تفسيراً مباشراً للكلمة المطلوبة في SAT؟', 'A colon (:) or explanatory em-dash (—)', 'النقطتان (:) أو الشرطة التفسيرية (—)', [['An exclamation point (!)', 'علامة التعجب'], ['A semicolon separating unrelated topics', 'فاصلة منقوطة لموضوع مختلف'], ['A question mark ending an unrelated quote', 'علامة استفهام جانبية']]],
      ['Why is "ameliorate" wrong if the clue describes storms washing away protective barrier dunes?', 'لماذا يُستبعد لفظ "يحسّن" إذا وصف النص تدمير العاصفة للكثبان الواقية؟', '"Ameliorate" denotes positive improvement, flipping the destructive negative polarity', 'اللفظ يحمل شحنة إصلاح إيجابية تخالف سياق الضرر والتآكل', [['It describes coastal winds only', 'تخص الرياح فقط'], ['It must appear at sentence end', 'تأتي نهاية الجملة دائماً'], ['It is too short for SAT', 'كلمتها قصيرة']]],
      ['"Rather than sweeping theory, the mechanic offered ______ adjustments anyone could apply with pliers."', 'بدلاً من النظريات المجردة قدّم الميكانيكي تعديلات عملية واقعية؛ ما الكلمة الأنسب؟', 'pragmatic', 'عملية واقعية', [['fanciful', 'خيالية'], ['ornamental', 'زخرفية'], ['esoteric', 'غامضة نخبوية']]],
    ],
    [['Read whole 50-word passage cleanly', 'اقرأ المقطع كاملاً'], ['Pinpoint context clue & pivot sign', 'حدد العبارة الشارحة والرابط'], ['Formulate own blank prediction word', 'اقترح كلمة بسيطة من ذهنك'], ['Match tone & precision across A–D', 'طابق المعنى والدقة مع الخيارات']],
    [['Positive / Reinforcing', 'دلالة إيجابية/تأكيد', 'Negative / Opposing', 'دلالة سلبية/نفي أو تقليص'], [0, 1, 0, 1], ['corroborate (confirm)', 'corroborate (يؤكد)', 'incongruous (clashes)', 'incongruous (يتعارض)', 'vindicate (validate)', 'vindicate (يثبت صحة)', 'ephemeral (fleeting)', 'ephemeral (عابر سريع الزوال)']]
  ],
  'satrw-structure-purpose': [
    'Text Structure, Sentence Function & Cross-Text Synthesis',
    'البنية الوظيفية للجملة والربط بين النصّين',
    [
      ['When an underlined sentence opens "Admittedly, early batteries lagged behind..." before praising solid-state breakthroughs, its function is to:', 'عندما تفتتح الجملة بـ "إقراراً أن البطاريات القديمة أبطأ..." قبل الإشادة بالتقنية الحديثة، فوظيفتها:', 'Concede a historical limitation before introducing newer advancement', 'الإقرار بقيد تاريخي قبل عرض التقدم الحديث', [['Refute all modern energy storage', 'تفنيد جميع البطاريات الحديثة'], ['Define ionic conductivity steps', 'تعريف التوصيل الأيوني'], ['Summarize closing economic profits', 'تلخيص الأرباح الختامية']]],
      ['In Cross-Text Connections, Researcher B agrees reef warming occurs yet attributes bleaching to acidity rather than light. How does B view A?', 'يوافق الباحث ب على ابيضاض المرجان في النص أ لكنه يعزوه للحموضة لا الضوء. كيف يصف موقفه؟', 'Shares A’s empirical observation while proposing an alternative causal explanation', 'يقبل رصد الظاهرة في أ مع اقتراح تفسير سببي بديل', [['Rejects all oceanic measurements outright', 'يرفض كل القياسات البحرية'], ['Repeats A’s light hypothesis identically', 'يكرر فرضية الضوء نفسها'], ['Abandons reef biology completely', 'يتخلى عن دراسة المرجان']]],
      ['Why does checking the opening VERB of every Structure answer choice ("It illustrates...", "It refutes...", "It qualifies...") boost speed?', 'لماذا يسرّع فحص الفعل الافتتاحي في كل خيار حل أسئلة وظيفة الجملة؟', 'Mismatched rhetorical verbs expose 2–3 wrong answers before even reading nuanced details', 'يُظهر الفعل الخاطئ بطلان عدة خيارات فوراً قبل فحص التفاصيل', [['Every choice uses identical opening verbs', 'تبدأ الخيارات جميعاً بالفعل نفسه'], ['Opening verbs dictate grammatical tense only', 'تخص الزمن فقط'], ['College Board alphabetizes answers by verb', 'ترتب أبجدياً']]],
      ['Which structural label matches a closing line noting "Data cover only summer droughts, leaving winter storms untested"?', 'ما الوصف البلاغي لخاتمة تنبه إلى اقتصار البيانات على الجفاف الصيفي دون عواصف الشتاء؟', 'Identifies a boundary / limitation of the study’s scope', 'يحدد قيداً ونطاقاً غير مختبر في الدراسة', [['Offers anecdotal personal poetry', 'يسرد حكاية شخصية'], ['Proves summer rainfall rose globally', 'يثبت زيادة المطر عالمياً'], ['Mocks earlier chemists informally', 'يسخر من علماء سابقين']]],
      ['In prose fiction, what structural shift happens when the opening praises quiet order and line 7 introduces an unexpected visitor disrupting routine?', 'في السرد الأدبي، ما التحول البنائي عند الانتقال من مدح السكون إلى دخول ضيف يكسر الروتين؟', 'Moves from serene habitual status quo into an unexpected catalyzing disruption', 'ينتقل من الهدوء الاعتيادي إلى حدث مفاجئ يحرك الموقف', [['Explains agricultural tariffs', 'يشرح تعريفات جمركية'], ['Defines Latin poetic meter', 'يعرف البحور الشعرية'], ['Ends with unrelated biographical dates', 'يختم بتواريخ غير متصلة']]],
      ['How should you summarize Text 1 and Text 2 BEFORE reading Cross-Text answer choices?', 'كيف تلخص النصين الأول والثاني قبل النظر إلى البدائل الأربعة؟', 'Distill each text’s core claim into 6–8 plain words to isolate agreement vs. clash', 'لخص دعوى كل نص في ٦–٨ كلمات لحصر موضع الاتفاق والخلاف', [['Memorize every author middle initial', 'حفظ الحروف الوسطى للأسماء'], ['Count total commas in both passages', 'عدّ الفواصل'], ['Read Text 2 first and skip Text 1', 'تخطي النص الأول تماماً']]],
      ['What pattern describes: P1 cites old belief ("silk dyes fade solely from rain") -> P2 tests UV lamps -> P3 blames sunlight?', 'ما البناء العام لنص يذكر اعتقاداً قديماً ثم يختبر مصابيح الأشعة في الفقرة ٢ ثم يثبت أن الشمس هي السبب؟', 'Presents a conventional assumption followed by experimental evidence revising the cause', 'يعرض فرضية تقليدية ثم يقدم دليلاً تجريبياً يصحح السبب الفعلي', [['Contrasts two identical textile dyes', 'يقارن صبغتين متطابقتين'], ['Rejects laboratory testing overall', 'يرفض المختبرات'], ['Biographies a single weaver’s youth', 'يسرد سيرة نساج']]],
    ],
    [['Read text before the underlined line', 'اقرأ ما قبل الجملة المحددة'], ['Identify rhetorical move (pivot/example)', 'حدد الدور الوظيفي للجملة'], ['Verify connection to post-underline text', 'تحقق من اتصاله بما بعده'], ['Filter choices by opening action verb', 'صفِّ البدائل وفق الفعل الافتتاحي']],
    [['Supports / Extends', 'دعم أو تفصيل', 'Qualifies / Challenges', 'تقييد أو نقض'], [0, 1, 0, 1], ['Illustrates preceding claim with trial', 'يمثّل للادعاء السابق بتجربة', 'Concedes exception limiting scope', 'يقرّ باستثناء يقيّد التعميم', 'Supplies quantitative proof backing thesis', 'يقدّم دليلاً رقمياً يدعم الفرضية', 'Disputes causal link in Text 1', 'ينازع التفسير السببي في النص الأول']]
  ],
  'satrw-central-ideas': [
    'Central Ideas & Close Textual Details',
    'الفكرة المركزية والتفاصيل الدقيقة',
    [
      ['Which flaw characterizes a main-idea choice stating "solar desalination works cheaply in EVERY village worldwide" after reading an 8-village trial in Greece?', 'ما العيب المنهجي في تعميم نجاح تجربة ٨ قرى باليونان على "كل قرية في العالم بأرخص تكلفة"؟', 'Unjustified universal exaggeration beyond the study’s bounded sample', 'تعميم مفرط يتجاوز العينة المحدودة للنص', [['Too narrow focus on Sentence 1 only', 'ضيق مفرط يقتصر على الجملة ١'], ['Pure typographical comma error', 'خطأ ترقيم بسيط'], ['Perfectly balanced paraphrase', 'تلخيص متوازن مثالي']]],
      ['A passage describes deep-sea bacteria surviving pressure, then explains enzymes keeping cell membranes flexible. What encompasses the whole text?', 'مقطع يصف بكتيريا الأعماق ثم يفسر دور الإنزيمات في مرونة أغشيتها. ما الفكرة الجامعة؟', 'Researchers identified enzymes enabling deep-sea bacteria membranes to withstand extreme pressure', 'فسّر الباحثون دور إنزيمات تحفظ مرونة أغشية بكتيريا الأعماق تحت الضغط العالي', [['Submarine cables require waterproof jackets', 'كابلات البحار تحتاج عزل'], ['Surface algae glow brighter than fish', 'الطحالب تضيء أكثر'], ['Marine scientists dislike deep dives', 'العلماء يكرهون الغوص']]],
      ['What makes verbatim word-matching choices dangerous traps on "According to the text" SAT prompts?', 'لماذا تشكل البدائل التي تنسخ ألفاظاً حرفية من المقطع مصيدة متكررة؟', 'They commonly copy real nouns verbatim while subtly flipping causality or inserting a negating flaw', 'غالباً ما تكرر كلمات النص مع قلب السببية أو إقحام كلمة ناقضة', [['College Board bans reusing nouns in keys', 'يُحظر تكرار الأسماء إطلاقاً'], ['They are always longer than 4 lines', 'تكون أطول من أربعة أسطر'], ['They omit grammatical punctuation', 'تخلو من الترقيم']]],
      ['Comparing "likely suggests" vs "proves conclusively for all fossils", which matches scientific SAT prose conventions?', 'أيهما أدق مع لغة أبحاث SAT: "يرجّح بدرجة كبيرة" أم "يبرهن قطعاً لجميع الأحافير"؟', '"Likely suggests" preserves evidence-calibrated nuance without extreme overclaiming', 'صيغة الترجيح الدقيق تحترم حدود الدليل العلمي دون إطلاق مبالغ فيه', [['"Proves conclusively" is safer overall', 'الجزم المطلق أضمن'], ['Neither phrase ever appears in keys', 'لا ترد أي منهما في الحلول'], ['Pick whichever contains more adjectives', 'اختر الأكثر صفات']]],
      ['If text states birch bark contains natural resins repelling fungi, why fail a choice claiming "birch outperforms cedar resin commercially"?', 'إذا ذكر النص احتواء لحاء البتولا على صمغ طارد للفطريات فقط، لمَ يسقط خيار "تفوقه التجاري على الأرز"؟', 'Invents an unstated comparative superiority over cedar nowhere established in text', 'يخترع مقارنة تفضيلية مع الأرز لم ترد في المقطع أصلاً', [['Cedar lacks bark in winter', 'الأرز بلا لحاء شتاءً'], ['Birch is too light for carpentry', 'البتولا خفيف'], ['Resins belong in physics only', 'الصمغ يخص الفيزياء']]],
      ['How many parts should a clean Goldilocks main-idea prediction combine before checking A–D?', 'ما العناصر الرئيسة في التلخيص المتوازن للنص؟', 'Subject + Action/Focus + Core Finding across the passage arc', 'الموضوع + عمل الباحث + النتيجة المثبتة في عموم المقطع', [['Random middle adjective only', 'صفة عشوائية من الوسط'], ['Author birthplace + page count', 'مسقط رأس المؤلف'], ['Only the first two words of S1', 'كلمتا البداية فقط']]],
      ['In a short character sketch shifting from anxious anticipation to calm relief after hearing her brother’s train whistle, what captures the central arc?', 'في مشهد أدبي ينتقل من قلق الانتظار إلى الارتياح عند سماع صافرة القطار، ما الفكرة المركزية؟', 'A tense wait resolves into reassurance upon an unmistakable arrival signal', 'يتحول الترقب القلق إلى طمأنينة فور سماع إشارة الوصول الواضحة', [['Train schedules were delayed by hail', 'تأخر القطار بالبرد'], ['Engines burn coal efficiently in spring', 'القطار يحرق الفحم'], ['Travelers prefer ships over railroads', 'يفضل المسافرون السفن']]],
    ],
    [['Note topic in opening sentence', 'حدد موضوع البداية'], ['Spot main pivot or mechanism', 'ارصد آلية التفسير أو التحول'], ['Record concluding discovery', 'سجّل النتيجة الختامية'], ['Reject narrow/extreme/flipped choices', 'استبعد الجزئي والمبالغ والمعكوس']],
    [['Valid Scope', 'نطاق متوازن سليم', 'Invalid Scope Trap', 'فخ نطاق فاسد'], [0, 1, 0, 1], ['Paraphrases opening problem + concluding mechanism', 'يعيد صياغة المشكلة والنتيجة بدقة', 'Applies one 20-plant trial to "all Earth flora"', 'يعمّم تجربة ٢٠ نبتة على نباتات الأرض كلها', 'Uses measured hedge ("indicates", "several")', 'يلتزم ألفاظ الحذر البحثي', 'Swaps cause and outcome variables silently', 'يعكس السبب والنتيجة سراً']]
  ],
  'satrw-evidence-inf': [
    'Command of Evidence & Logical Inferences',
    'الأدلة الكمية والنصية والاستدلال',
    [
      ['Hypothesis: Nitrogen-fixing clover doubles wheat yield. Which quantitative line proves the claim directly?', 'الفرضية: البرسيم المثبت للنيتروجين يضاعف محصول القمح. أي رقم من الجدول يثبتها مباشرة؟', 'Wheat-only plot: 1.8 t/ha vs. Wheat+Clover plot: 3.7 t/ha (nearly 2×)', 'القمح منفرداً ١.٨ طن مقابل القمح مع البرسيم ٣.٧ طن (الضعف تقريباً)', [['Control plot soil pH measured 6.8 cleanly', 'أس التربة الضابطة ٦.٨'], ['Barley moisture averaged 14 percent', 'رطوبة الشعير ١٤٪'], ['Field fences measured 400 meters', 'طول السياج ٤٠٠ متر']]],
      ['Why is "Plot A averaged 90 mm of July rainfall" wrong if every plot in the experiment received identical 90 mm rainfall?', 'لماذا يُرفض خيار يذكر أن الموقع A نال ٩٠ مم مطراً مع أن جميع المواقع نالت ٩٠ مم بالتساوي؟', 'A constant baseline across plots cannot explain differing crop outcomes between Plot A and B', 'العامل الثابت بين جميع المجموعات لا يفسر التفاوت الناتج بينها', [['Millimeters are invalid metric units', 'المليمترات غير صالحة'], ['Bar charts omit July totals', 'الأعمدة لا تقيس يوليو'], ['Plot A means experimental failure', 'الموقع أ فاشل']]],
      ['On "Which choice most logically completes the text?" prompts ending after "...because light was held constant across chambers, the shift must stem from:", you should pick:', 'عند تقييد التجربة بتثبيت الإضاءة تماماً في الغرفتين، فما الاستنتاج المنطقي المكمل؟', 'The remaining manipulated variable (such as temperature or humidity change)', 'المتغير الآخر الذي لم يُثبّت (كالحرارة أو الرطوبة)', [['Sudden unmentioned solar eclipses outside', 'كسوف شمسي خارجي غير مذكور'], ['Instrument light bulbs shining brighter', 'تغير شدة الضوء المثبتة أصلاً'], ['Abandoning the experiment prematurely', 'إلغاء التجربة']]],
      ['To prove a character in a 19th-century novel secretly doubts urban gossip, what MUST the correct quotation contain?', 'لإثبات تشكيك شخصية في الشائعات، ماذا ينبغي أن يظهر في الاقتباس الصحيح؟', 'Explicit reflection questioning the reliability or motive behind town rumors', 'تعبير صريح يشكك في مصداقية الأقاويل أو دوافعها', [['Detailed clothing description at dusk', 'وصف تفصيلي للملابس'], ['Mere mention of the town bell', 'مجرد ذكر جرس المدينة'], ['Another neighbor praising rumors joyfully', 'ثناء جار على الشائعة']]],
      ['Before reading chart options, checking Y-axis parenthesis "(in thousands)" prevents what classic mistake?', 'ماذا يمنع فحص العبارة داخل القوسين بالمحور الرأسي "(بالآلاف)" قبل النظر للبدائل؟', 'Confusing 42 raw units with 42 instead of 42,000', 'الخلط بين ٤٢ وحدة مفردة و٤٢ ألفاً', [['Drawing bar widths unevenly', 'رسم الأعمدة مائلة'], ['Skipping pie chart legends only', 'إهمال الدوائر فقط'], ['Swapping semicolon boundaries', 'تبديل الفاصلة المنقوطة']]],
      ['Suppose Soil A warms 3°C slower than Soil B AND holds twice as much moisture. Why does claiming "warmth alone governs seed sprout" fail?', 'إذا اختلفت التربتان في الحرارة والرطوبة معاً، لمَ يفشل ادعاء أن الحرارة وحدها سببت الإنبات؟', 'Moisture acts as an unisolated confounding variable alongside temperature', 'الرطوبة عامل مشترك متغيّر يشارك في التأثير ولا يعزله النص', [['Seeds require zero moisture overall', 'البذور لا تحتاج رطوبة'], ['Thermometers never read decimals', 'مقاييس الحرارة لا تقيس العُشر'], ['Soil B holds higher rock pebbles', 'التربة ب صخرية']]],
      ['What dual test validates EVERY quantitative evidence key on Digital SAT?', 'ما الاختبار المزدوج لصلاحية أي خيار كمي في أسئلة الأدلة؟', 'Must read chart digits accurately AND directly support/weaken the exact claim named in stem', 'صدق الرقم من الرسم + ارتباطه المباشر بإثبات أو نفي الفرضية المطلوبة', [['Longest decimal string wins automatically', 'أطول رقم عشري يفوز'], ['Highest bar on graph always wins', 'أعلى عمود يفوز دائماً'], ['Option repeating prompt words most times', 'تكرار الكلمات أكثر']]],
    ],
    [['Read exact hypothesis / claim first', 'حدد الفرضية المطلوبة أولاً'], ['Verify Y-axis units & legend series', 'دقّق وحدات المحور والمفتاح'], ['Discard true data for wrong variable', 'احذف الأرقام الصحيحة لمتغير مختلف'], ['Lock matching comparison direction', 'طابق اتجاه التفوق والنتيجة']],
    [['True & Relevant Evidence', 'دليل صادق وذو صلة', 'True Data / Wrong Variable', 'رقم صحيح لمتغير غير مطلوب'], [0, 1, 0, 1], ['Plot B (+37% moisture) exceeds Control matching drought-resilience claim', 'تفوق المجموعة ب يدعم فرضية مقاومة الجفاف مباشرة', 'Mentions rainfall=90 mm identical in all groups', 'يذكر المطر المتساوي ٩٠ مم في جميع المجموعات', 'Shows control group unchanged while enzyme group tripled rate', 'ثبات الضابطة مقابل تضاعف الإنزيم ثلاث مرات', 'Cites overall lab budget when claim asks reaction rate', 'يذكر تكلفة المختبر بينما السؤال عن سرعة التفاعل']]
  ],
  'satrw-conventions-bounds': [
    'Sentence Boundaries, Semicolons & Clauses',
    'حدود الجمل والفاصلة المنقوطة',
    [
      ['Fix boundary: "Solar microgrids lower blackout frequency [,] furthermore, they cut diesel smoke cleanly."', 'أصلح خطأ الترقيم قبل كلمة الانتقال furthermore بين جملتين تامتين:', '; furthermore,', '; furthermore,', [[', furthermore', ', furthermore'], ['furthermore:', 'furthermore:'], ['— furthermore ,', '— furthermore ,']]],
      ['Select valid join for: "Although dense fog hid the harbor buoys [___] coastal pilots steered by horn signals."', 'اختر علامة الربط السليمة بعد جملة تابعة مبدوءة بـ Although:', ', (single comma joining DC + IC)', 'فاصلة عادية مفردة تربط التابعة بالمستقلة', [['; (semicolon creating fragment)', 'فاصلة منقوطة'], [': (colon fragment)', 'نقطتان'], ['. (period creating fragment)', 'نقطة كاملة']]],
      ['Which option punctuates a nonessential middle clause cleanly? "Glaciers [that/which] melt slowly feed alpine rivers." Wait: "Lake Vostok [___] sealed beneath miles of ice [___] harbors ancient microbes."', 'اختر الترقيم المتناظر للعبارة الاعتراضية القابلة للحذف حول بحيرة فوستوك:', ', sealed beneath miles of ice,', ', sealed beneath miles of ice,', [['; sealed beneath miles of ice;', 'فاصلتان منقوطتان'], ['— sealed beneath miles of ice,', 'شرطة ثم فاصلة غير متناظرتين'], [', sealed beneath miles of ice', 'فاصلة بداية بلا إغلاق']]],
      ['Why is "The archive preserves three inventions: printing presses, telegraphs, and lenses" legal colon punctuation?', 'لماذا يصح استعمال النقطتين قبل تعداد المطبعة والتلغراف والعدسات في هذه الجملة؟', 'What precedes the colon ("The archive preserves three inventions") forms a complete independent clause', 'ما قبل النقطتين جملة مستقلة مكتملة المعنى بالفاعل والفعل والمفعول', [['Colons always precede every list verb', 'النقطتان تليان أي فعل تعداد'], ['Three items never need commas', 'ثلاثة عناصر بلا فواصل'], ['Archives require formal colons only', 'المتاحف تشترط النقطتين']]],
      ['Between "IC. Consequently, IC." and "IC; consequently, IC." on Digital SAT, why are BOTH typically wrong if appearing together identically?', 'إذا ظهر خياران يختلفان فقط في النقطة مقابل الفاصلة المنقوطة بين جملتين تامتين، فلمَ يستبعدان معاً غالباً؟', 'Because period and semicolon are grammatically identical when splitting two ICs—a third structural option solves differently', 'لتكافؤ النقطة والفاصلة المنقوطة نحوياً هنا مما يشير لحل بنائي آخر كالفاصلة مع تابع', [['Digital SAT abolished semicolons', 'أُلغيت الفاصلة المنقوطة'], ['Semicolons must follow verbs only', 'تلي الأفعال فقط'], ['Periods count as fragments', 'النقطة تعد شظية']]],
      ['Punctuate essential noun appositive: "Astronomer [___] Vera Rubin [___] mapped galactic rotation curves."', 'كيف نرقّم الاسم المقيّد الضروري بعد الصفة العامة Astronomer؟', 'Zero commas ("Astronomer Vera Rubin mapped...")', 'دون أي فواصل حول الاسم', [[', Vera Rubin,', 'فاصلتان حول الاسم'], [': Vera Rubin:', 'نقطتان'], ['— Vera Rubin ,', 'شرطة ثم فاصلة']]],
      ['Which punctuation error joins two full clauses "Wind speeds spiked, waves slammed the seawall"?', 'ما اسم الخطأ الترقيمي الناتج عن وصل جملتين كاملتين بفاصلة وحدها دون عطف؟', 'Comma splice', 'خطأ الوصل بالفاصلة (Comma Splice)', [['Dangling participle', 'تعلق وصفي'], ['Stacked comparative', 'تفضيل مكرر'], ['Split infinitive only', 'فصل المصدر فقط']]],
    ],
    [['Count independent clause S+V cores', 'حدّد عدد الجمل المستقلة (فاعل+فعل)'], ['Test DC opening vs full IC', 'افحص التبعية مقابل الاستقلالية'], ['Verify symmetrical mid-sentence pairs', 'تأكد من تناظر علامتي الاعتراض'], ['Verify IC completion before colon', 'تحقق من تمام الجملة قبل النقطتين']],
    [['Legal Joiner', 'ربط ترقيمي صحيح', 'Boundary Trap (Splice / Fragment)', 'خطأ ترقيم (وصل بفاصلة أو شظية)'], [0, 1, 0, 1], ['IC; therefore, IC', 'جملتان مستقلتان بينهما ; therefore,', 'IC, therefore, IC', 'جملتان مستقلتان بينهما , therefore,', 'Although DC, IC', 'تابعة مبدوءة بـ Although ثم فاصلة ثم مستقلة', 'Although DC; IC', 'تابعة مبدوءة بـ Although يتلوها فاصلة منقوطة']]
  ],
  'satrw-conventions-forms': [
    'Form, Structure & Sense: Verbs, Pronouns & Modifiers',
    'التراكيب اللغوية: الأفعال والضمائر والمعدِّلات',
    [
      ['Fix agreement: "A vast trove of illuminated medieval manuscripts [was/were] digitized in Cairo."', 'اضبط مطابقة الفعل للفاعل الحقيقي المسبوق بعبارة (of manuscripts):', 'was (singular head noun "trove")', 'was (لأن الفاعل المفرد الحقيقي هو trove)', [['were (attracted to manuscripts)', 'were تأثراً بالجمع المضاف'], ['were being (participle trap)', 'صيغة مستمرة مائلة للجمع'], ['having been (fragment)', 'مصدر بلا فعل تام']]],
      ['Fix dangling modifier: "Painted with vivid mineral ochre, [___] fascinated visiting historians."', 'أكمل ما بعد الفاصلة لسلامة المعدّل الوصفي "المرسوم بأصباغ المغرة...":', 'the cave murals fascinated visiting historians', 'جداريات الكهف فتنت المؤرخين الزائرين', [['historians fascinated the cave walls', 'المؤرخون (خطأ تعلّق!)'], ['museum tickets fascinated visitors', 'التذاكر (غير مرسومة بأصباغ!)'], ['visiting hours fascinated experts', 'الساعات (لا تُرسم!)']]],
      ['Identify finite-verb fix: "Founded in 1904, the botanical conservatory [housing/houses] four thousand desert cacti."', 'أي صيغة فعل تتم الجملة نحوياً بعد عبارة التأسيس الافتتاحية؟', 'houses (finite main verb)', 'houses (فعل تام يتم الجملة)', [['housing (participle leaving fragment)', 'housing يترك الجملة بلا فعل تام'], ['having housed (participle fragment)', 'صيغة ناقصة'], ['to house (infinitive fragment)', 'مصدر ناقص']]],
      ['Choose possessive vs contraction: "As the glacier retreats, [it’s / its] meltwater carves fresh braided channels."', 'اختر الضمير الصحيح للملكية العائد على النهر الجليدي المفرد:', 'its (singular possessive)', 'its (ضمير الملكية المفرد بلا فاصلة)', [['it’s (means "it is")', 'it’s تعني it is'], ['its’ (nonexistent word)', 'صيغة غير موجودة'], ['their (plural mismatch)', 'their للجمع']]],
      ['Match timeline marker: "During her 1978 Arctic expedition, Dr. Lin [charts / charted] sub-ice brine channels."', 'أي زمن يطابق المؤشر التاريخي المحدد (في بعثة ١٩٧٨)؟', 'charted (simple past matching 1978)', 'charted (الماضي البسيط المطابق لعام ١٩٧٨)', [['charts (timeless present mismatch)', 'مضارع لا يناسب حدثاً مؤرخاً'], ['will chart (future clash)', 'مستقبل متناقض'], ['charting (no finite verb)', 'شظية ناقصة']]],
      ['Choose pronoun match: "Before any research guild publishes raw logs, [it / they] must scrub station coordinates."', 'الاسم المؤسسي المفرد "guild" أي ضمير يوافقه في SAT؟', 'it (singular antecedent)', 'it (يعود على الهيئة المفردة)', [['they (plural mismatch)', 'they للجمع'], ['them (object case)', 'ضمير نصب'], ['those (demonstrative mismatch)', 'اسم إشارة للجمع']]],
      ['Spot plural possessive: "Over three summers, the [researchers’ / researcher’s] combined field notebooks filled six crates."', 'أي صيغة ملكية تناسب مجموع الباحثين المتعددين ودفاترهم؟', 'researchers’ (plural possessive)', 'researchers’ (ملكية الجمع بفاصلة خارجية)', [['researchers’s (incorrect double s)', 'إضافة s زائدة بعد الجمع'], ['researcher’s (implies single person only)', 'تفيد باحثاً واحداً فقط'], ['researchers (missing possessive)', 'جمع مجرّد بلا ملكية']]],
    ],
    [['Strip out "of ..." prepositional modifiers', 'احذف ما بعد حروف الجر لتكشف النواة'], ['Verify at least 1 finite main verb', 'تأكد من وجود فعل تام واحد على الأقل'], ['Match opening participle to post-comma noun', 'طابق الموصوف بعد الفاصلة الافتتاحية'], ['Expand contractions before picking its/it’s', 'فك الاختصارات قبل اختيار الضمير']],
    [['Singular Verb / Pronoun', 'صيغة مفردة مطابقة', 'Plural Verb / Pronoun', 'صيغة جمع مطابقة'], [0, 1, 0, 1], ['The series of lunar photos reveals...', 'النواة series مفردة ← فعل مفرد', 'Neither the guide nor the hikers have...', 'المجاورة مع الجمع hikers ← فعل جمع', 'A committee protects its bylaws', 'الاسم الجماعي committee ← ضمير مفرد its', 'Both surveyors check their transits', 'الفاعل الجمع both surveyors ← ضمير جمع their']]
  ],
  'satrw-rhetorical-trans': [
    'Logical Transitions & Rhetorical Synthesis',
    'أدوات الانتقال والتوليف البلاغي',
    [
      ['S1: Woodwind reeds warp rapidly in humid concert halls. S2: Carbon-fiber reeds hold steady tuning across tropical tours. Transition?', 'الجملة ١ تتلف في الرطوبة؛ الجملة ٢ تحافظ على النغمة في المناخ الرطب. ما أداة الربط؟', 'By contrast, / Conversely,', 'على النقيض من ذلك / بالمقابل', [['Consequently,', 'ونتيجة لذلك'], ['Similarly,', 'وبالمثل'], ['For instance,', 'على سبيل المثال']]],
      ['S1: Sea otters prey heavily on kelp-eating sea urchins. S2: Healthy otter populations keep underwater kelp forests intact. Transition?', 'الجملة ١ تفترس القنافذ المدمّرة للعشب؛ الجملة ٢ تحافظ على الغابات البحرية. ما العلاقة؟', 'As a result, / Consequently,', 'ونتيجةً لذلك (سببية مباشرة)', [['Nevertheless,', 'ومع ذلك (تناقض)'], ['On the other hand,', 'من ناحية أخرى'], ['Previously,', 'سابقاً']]],
      ['Prompt goal: "Emphasize how two archaeologists DISAGREED over the kiln’s date." Must the winning synthesis sentence name:', 'إذا هدف الطالب إلى إبراز "اختلاف باحثَين حول تأريخ الفرن"، فما الواجب ذكره؟', 'Both archaeologists and their conflicting date estimates explicitly', 'ذكر كلا الباحثين وتواريخهما المتعارضة صراحةً', [['Only the museum city’s latitude', 'خط عرض المدينة فقط'], ['Total museum visitor attendance', 'عدد زوار المتحف'], ['A dictionary definition of clay', 'تعريف الطين']]],
      ['Why do choices A ("Therefore,") and D ("Thus,") usually drop together when only punctuation/role are otherwise identical?', 'لماذا تستبعد خيارات مثل Therefore وThus معاً عندما لا تختلف إلا اللفظة المترادفة؟', 'Two identical causal transitions cannot each be uniquely valid—correct answer lies in Contrast or Addition/Example', 'التكافؤ المنطقي الكامل بينهما يسقطهما معاً لصالح فئة ربط أخرى', [['Neither word starts sentences safely', 'لا تبدأ بهما الجمل'], ['SAT prefers informal "So,"', 'يفضل العامية'], ['Causal transitions never fit science', 'لا تناسب العلوم']]],
      ['Prompt goal: "Introduce magnetometer surveys to an audience unfamiliar with archaeology." Essential element?', 'هدف التوليف: "تقديم مسوحات المقياس المغناطيسي لجمهور غير متخصص". ما الشرط الأساسي؟', 'Define clearly what a magnetometer detects underground without leaving jargon unexplained', 'تعريف وظيفة الجهاز في رصد البقايا المدفونة دون ترك مصطلح غامض', [['Assume reader memorized Maxwell equations', 'افتراض معرفة معادلات ماكسويل'], ['List raw serial numbers without context', 'سرد أرقام الأجهزة بلا شرح'], ['Cite only a 1988 footnote', 'الاكتفاء بهامش قديم']]],
      ['S1: Songbirds learn regional dialect phrases from adult neighbors. S2: Young finches raised silently fail to produce full trills. Transition?', 'الجملة ١ قاعدة تعلم الطيور؛ الجملة ٢ تجربة صغار الحسون في العزلة مثال يؤكد القاعدة. ما الانتقال؟', 'For example, / Specifically,', 'على سبيل المثال / تحديداً', [['However,', 'غير أن'], ['Instead,', 'بدلاً من ذلك'], ['Nonetheless,', 'رغم ذلك']]],
      ['S1: Urban alleys trap afternoon asphalt heat. S2: Shade sails lower sidewalk surface temperatures significantly. Wait — S1 mentions heat problem, S2 introduces cooling solution; add second benefit: "They also block 95% UV rays." Transition into extra benefit?', 'إضافة ميزة ثانية معززة لفائدة المظلات إلى جانب خفض الحرارة:', 'Moreover, / Furthermore,', 'علاوة على ذلك / فضلاً عن ذلك', [['Conversely,', 'على العكس'], ['Regardless,', 'بصرف النظر'], ['Earlier,', 'سابقاً']]],
    ],
    [['Read goal line FIRST in synthesis sets', 'اقرأ الهدف المطلوب أولاً في الملاحظات'], ['Classify S1–S2 polarity blindly first', 'صنف علاقة الجملتين بمعزل عن الأداة'], ['Drop synonym-pair transitions together', 'استبعد المترادفات المنطقية معاً'], ['Check bullet facts verbatim in synthesis', 'تأكد من صحة الحقائق في الجملة المختارة']],
    [['Transition: Contrast / Result', 'انتقال تضاد أو نتيجة', 'Transition: Addition / Example', 'انتقال إضافة أو تمثيل'], [0, 1, 0, 1], ['Nevertheless, (unexpected reversal)', 'Nevertheless (استدراك غير متوقع)', 'Moreover, (adds second benefit)', 'Moreover (إضافة ميزة ثانية)', 'Consequently, (causal effect)', 'Consequently (نتيجة منطقية)', 'For instance, (concrete illustration)', 'For instance (مثال تطبيقي مباشر)']]
  ],

  // ── acter ──
  'acter-about': [
    'ACT English & Reading Format & Timing',
    'نظام قسمي الإنجليزية والقراءة في ACT',
    [
      ['What is the exact timing allocation across the Enhanced ACT English and ACT Reading sections?', 'ما التوقيت الرسمي المحدّث لقسمي الإنجليزية والقراءة في ACT؟', 'English: 50 Qs / 35 min · Reading: 36 Qs / 40 min', 'الإنجليزية ٥٠ سؤالاً / ٣٥ د · القراءة ٣٦ سؤالاً / ٤٠ د', [['English: 36 Qs / 60 min · Reading: 50 Qs / 20 min', 'عكس التوزيع'], ['40 Qs total across 90 minutes combined', '٤٠ سؤالاً في ٩٠ دقيقة'], ['Unlimited adaptive un-timed modules', 'اختبار غير موقت']]],
      ['What score scale reports ACT English and ACT Reading subscores?', 'ما المقياس الرسمي لدرجات قسمي الإنجليزية والقراءة في ACT؟', '1–36 section scale (zero wrong-answer penalty)', 'مقياس ١–٣٦ من دون خصم على الأخطاء', [['200–800 scale', '٢٠٠–٨٠٠'], ['0–100 raw percentages only', 'نسبة مئوية فقط'], ['1–9 band scores', '١–٩']]],
      ['When 4 ACT English choices convey IDENTICAL meaning with flawless grammar, which one wins almost every time?', 'عندما تتطابق أربعة خيارات في المعنى والسلامة النحوية في ACT، أيهما يفوز؟', 'The shortest, most concise option free of redundancy', 'الخيار الأقصر الخالي من التكرار والحشو', [['The longest formal prepositional option', 'الخيار الأطول إنشائياً'], ['Always Option A (NO CHANGE)', 'دائماً بدون تغيير'], ['Whichever contains two semicolons', 'الأكثر فواصل منقوطة']]],
      ['In what predictable sequence do the four ACT Reading passages always appear?', 'ما الترتيب الثابت لنصوص القراءة الأربعة في كراسة ACT؟', 'Literary Narrative -> Social Science -> Humanities -> Natural Science', 'السرد الأدبي ← العلوم الاجتماعية ← الإنسانية ← العلوم الطبيعية', [['Natural Science -> Grammar -> Fiction -> Math', 'ترتيب مختلط بالرياضيات'], ['Four identical poetry excerpts only', 'أربع قصائد فقط'], ['Random unseen topic lottery', 'ترتيب عشوائي تماماً']]],
      ['If 3 minutes pass reading/mapping an ACT Reading passage and 6 minutes answering its 9 questions, how long does each passage take?', 'إذا استغرقت ٣ دقائق للمسح و٦ دقائق لحل الأسئلة التسعة، فكم إجمالي زمن النص الواحد؟', '9 minutes (saving 4 total review minutes across 4 passages)', '٩ دقائق للنص مع توفير ٤ دقائق احتياطية إجمالاً', [['14 minutes per passage', '١٤ دقيقة'], ['4 minutes total', '٤ دقائق'], ['11 minutes leaving -4 deficit', '١١ دقيقة بعجز وقت']]],
      ['When option D reads "DELETE the underlined portion", how often should you test deleting FIRST?', 'متى نختبر خيار حذف الجزء المخطوط تحته (DELETE) أولاً؟', 'Every time it appears — it frequently strips silent repetition cleanly', 'في كل مرة يظهر فيها لأنه يزيل التكرار والحشو الخفي غالباً', [['Never — deleted parts hurt sentences', 'أبداً لا نختبر الحذف'], ['Only on the last essay question', 'في آخر سؤال فقط'], ['Whenever a colon sits beforehand', 'عند وجود نقطتين قبله فقط']]],
      ['Roughly how often is "NO CHANGE" correct on ACT English items?', 'كم نسبة صحة خيار "بدون تغيير" (NO CHANGE) إجمالاً في ACT؟', 'Around 25% — evenly balanced like B, C, or D', 'قرابة ٢٥٪ بالتساوي مع بقية البدائل الأربعة', [['Zero percent (always contains error)', 'صفر٪ دائماً'], ['Over 80 percent of items', 'أكثر من ٨٠٪'], ['Only on odd-numbered questions', 'في الفردية فقط']]],
    ],
    [['Read essay sentence around underline completely', 'اقرأ الجملة كاملة حول الجزء المظلل'], ['Test DELETE / shortest choice first', 'اختبر خيار الحذف أو الأقصر أولاً'], ['Verify grammar boundary legality', 'تأكد من سلامة علامات الترقيم'], ['Map each of 4 Reading passages in 3 min', 'خطط فقرات كل نص قراءة في ٣ دقائق']],
    [['ACT English Strategy', 'استراتيجية إنجليزية ACT', 'ACT Reading Strategy', 'استراتيجية قراءة ACT'], [0, 1, 0, 1], ['42 seconds per item — trim wordiness', '٤٢ ثانية للسؤال — حذف الحشو والترهل', 'Spend 3 min mapping Para 1–4 jobs first', 'مسح وظيفة كل فقرة في ٣ دقائق أولاً', 'Test DELETE whenever meaning survives intact', 'تجربة خيار الحذف عند بقاء المعنى سليماً', 'Solve Passage A before reading Passage B', 'حل أسئلة النص أ قبل لمس النص ب']]
  ],
  'acter-sentence-struct': [
    'ACT Sentence Structure, Parallelism & Modifiers',
    'بنية الجملة والتوازي والمعدِّلات في ACT',
    [
      ['Fix comma before coordinating conjunction: "The kayakers paddled upriver [,] and spotted herons near willow roots."', 'هل تبقى الفاصلة في "جدّف الكاياك، ورصد البلشون" عند اتحاد الفاعل وعدم وجود فاعل جديد بعد and؟', 'and spotted (DELETE comma — same subject performs 2 verbs)', 'and spotted (حذف الفاصلة لاتحاد الفاعل)', [[', and spotted (keep comma)', 'إبقاء الفاصلة'], ['; and spotted (semicolon error)', 'فاصلة منقوطة'], ['. And spotted (fragment)', 'نقطة تخلق شظية']]],
      ['Repair parallelism: "Volunteers cleaned trails, repaired footbridges, and [planting] cedar saplings."', 'اختر الشكل الموازي الصحيح للفعل الثالث مع cleaned وrepaired:', 'planted', 'planted (ماضٍ بسيط متوازٍ)', [['to plant', 'مصدر غير متوازٍ'], ['were planting', 'مستمر مخالف'], ['plant (present clash)', 'مضارع يكسر السياق']]],
      ['Correct uneven comparison: "This telescope’s quartz mirror reflects sharper images than [older observatories]."', 'كيف نصوب مقارنة "مرآة هذا التلسكوب أوضح من المراصد القديمة" لتصبح مقارنة عادلة؟', 'those of older observatories (mirrors compared to mirrors)', 'those of older observatories (مقارنة المرآة بمثيلاتها)', [['older observatories’s', 'صيغة ملكية فاسدة'], ['it of older observatories', 'ضمير مفرد خاطئ'], ['how older observatories', 'بناء غير مستقيم']]],
      ['Spot double conjunction error: "Although coastal storms delayed ferries, [but] shipments resumed Friday." Fix:', 'ما الخطأ في الجمع بين Although وbut في الجملة الواحدة، وكيف يُصلح؟', 'Delete "but" cleanly: "Although coastal storms delayed ferries, shipments resumed Friday."', 'احذف أداة الربط الثانية but لتكتفي بأداة تبعية واحدة', [['Add semicolon after storms', 'إضافة منقوطة'], ['Add "so" before Friday', 'إضافة so'], ['Capitalize "But" after comma', 'تكبير الحرف فقط']]],
      ['Identify misplaced modifier error: "Glowing pale amber under blacklight, miners collected scorpions safely." Fix post-comma noun:', 'في عبارة "يتوهج كهرمانياً تحت الأشعة، جمع عمال المناجم العقارب"، أي اسم يجب أن يلي الفاصلة مباشرة؟', 'scorpions glowed pale amber under blacklight, allowing miners to collect them safely', 'العقارب هي التي تتوهج تحت الأشعة لا عمال المناجم', [['miners glowed naturally in mud', 'العمال يتوهجون'], ['helmets glowed under rocks', 'الخوذ'], ['lamps collected scorpions', 'المصابيح']]],
      ['Why is "Running down the boardwalk." not a full ACT English sentence?', 'لماذا لا يصح التركيب "Running down the boardwalk." جملة تامة؟', 'It contains only a "-ing" participle phrase with zero grammatical Subject + Finite Verb', 'يقتصر على عبارة فعلية دون فاعل وفعل تام مصرف', [['Boardwalk needs an apostrophe', 'ينقص فاصلة عليا'], ['Too short (< 5 words)', 'أقل من خمس كلمات'], ['Present participles never start paragraphs', 'لا تبدأ به الفقرات']]],
      ['Fix comma splice: "Fog blanketed the runway, flights diverted inland." Which option fails just like original?', 'جملة موصولة بفاصلة: "غطى الضباب المدرج، تحوّلت الرحلات." أي خيار يعيد الخطأ نفسه؟', '"...the runway, moreover, flights diverted inland." (Still a comma splice!)', 'وضع كلمة ", moreover," بين فاصلتين يعيد خطأ الوصل بالفاصلة', [['"...the runway; flights diverted inland."', 'فاصلة منقوطة صحيحة'], ['"...the runway, so flights diverted inland."', 'فاصلة وعطف صحيح'], ['"Because fog blanketed the runway, flights..."', 'تبعية صحيحة']]],
    ],
    [['Check subjects before/after conjunctions', 'تفقد وجود فاعل بعد أداة العطف'], ['Align 3-item series word endings', 'وحّد الصيغة الصرفية في القوائم'], ['Test opening descriptor -> post-comma noun', 'طابق الصفة الافتتاحية بالاسم التالي'], ['Ensure only 1 subordinator or FANBOYS join', 'تجنب ازدواج أدوات الربط']],
    [['Valid Sentence Join / Parallel', 'ربط صحيح أو توازي سليم', 'Splice / Mismatch / Double Conjunction', 'وصل خطأ أو كسر توازي'], [0, 1, 0, 1], ['Hikers packed maps and checked compasses', 'فاعل واحد لفعلين مترابطين بلا فاصلة', 'Although fog rolled in, yet flights landed', 'اجتماع Although و yet معاً', 'Fast, quiet, and remarkably durable', 'ثلاث صفات متوازية في التعداد', 'The lens of A rivals telescope B', 'مقارنة غير متكافئة (عدسة بمجمل جهاز)']]
  ],
  'acter-punctuation': [
    'ACT Punctuation & Mechanics',
    'علامات الترقيم في ACT',
    [
      ['Choose valid form: "Look at the ancient compass — [its / it’s / its’] brass needle points north."', 'اختر صيغة الملكية السليمة للبوصلة المفردة:', 'its', 'its (للملكية المفردة)', [['it’s', 'it’s تعني it is'], ['its’', 'its’ خطأ غير موجود بالإنجليزية'], ['they’re', 'they’re للجمع']]],
      ['Remove unneeded comma: "Scientists [who measure glacier melt,] warn sea levels are climbing."', 'ما موضع الفاصلة المحظورة في "العلماء الذين يقيسون الذوبان، يحذرون..."؟', 'Delete comma after "melt" (never split complete subject clause from verb "warn")', 'حذف الفاصلة لأن جملة الصلة أساسية ولا يُفصل الفاعل عن فعله بفاصلة واحدة', [['Add second comma before "Scientists"', 'إضافة فاصلة في البداية'], ['Put semicolon after "warn"', 'منقوطة بعد warn'], ['Insert colon before "sea"', 'نقطتان قبل sea']]],
      ['Complete symmetrical parenthetical: "Three redwood trunks — each taller than a ten-story tower [___] shaded the path."', 'أكمل طرف العبارة الاعتراضية التي بدأت بشرطة طويلة (—):', '— (matching closing em-dash)', '— (إغلاق بشرطة مماثلة)', [[', (comma creating dash+comma mismatch)', 'فاصلة تكسر التناظر'], ['; (illegal mid-clause semicolon)', 'فاصلة منقوطة'], [': (fragment colon)', 'نقطتان']]],
      ['Why must NO commas surround "composer" + "Clara Schumann" in "Pianist and composer [Clara Schumann] premiered Brahms’s scores"?', 'لماذا لا تُوضع فاصلتان حول الاسم Clara Schumann بعد الصفة "عازفة البيانو والملحنة"؟', 'Removing her name leaves "Pianist and composer premiered...", which lacks essential identification!', 'حذف الاسم يترك الجملة مبهمة من دون تعيين المقصود؛ فالاسم مقيّد وأساسي', [['Famous composers forbid commas', 'الأسماء المشهورة بلا فواصل'], ['Proper nouns never sit between commas', 'الأعلام لا تحاط بفواصل أبداً'], ['The word "and" forbids parentheses', 'كلمة and تمنع الاعتراض']]],
      ['Expand aloud to decide: "[Who’s / Whose] sketching geological strata in this quadrant?"', 'فك الاختصار في السؤال لتختار الصيغة الصحيحة: (من الذي يرسم الطبقات؟):', 'Who’s (= Who is sketching...)', 'Who’s لأن المعنى Who is', [['Whose (= belonging to whom)', 'Whose تعني لمن للملكية'], ['Whom’s (invalid)', 'صيغة غير موجودة'], ['Who is’s (double)', 'تكرار خطأ']]],
      ['Spot broken colon: "Her field pack contained: chalk, sample vials, and a compass." Fix cleanly:', 'كيف نصحح وضع النقطتين مباشرة بعد الفعل المتعدي contained؟', 'Delete the colon cleanly ("contained chalk, sample vials, and a compass.")', 'حذف النقطتين لأن ما قبلهما فعل ينقصه مفعوله', [['Put semicolon after "contained"', 'منقوطة بعد contained'], ['Insert comma before "and a"', 'حذف فاصلة فقط'], ['Put colon after "compass"', 'نقل النقطتين للنهاية']]],
      ['Choose correct plural possessive: "Over five decades, the two [architects’ / architect’s / architects’s] blueprints reshaped downtown."', 'اختر ملكية الجمع لاسمين (مهندسين اثنين):', 'architects’ (outer apostrophe on regular plural)', 'architects’ (فاصلة عليا بعد السين للجمع)', [['architect’s (singular only)', 'مفرد لشخص واحد'], ['architects’s (extra redundant s)', 'سين زائدة بعد الجمع'], ['architects (missing apostrophe)', 'جمع بلا ملكية']]],
    ],
    [['Expand every it’s/who’s/they’re to "is/are"', 'فك الاختصارات إلى أصلها كاملاً'], ['Verify matched marks (,.., / —..—) both ends', 'طابق علامتَي الاعتراض بداية ونهاية'], ['Ensure Subject & Verb stay unbroken by 1 comma', 'امنع فصل الفاعل عن فعله بفاصلة مفردة'], ['Test essential Name vs removable bio', 'اختبر حذف الاسم قبل وضع الفواصل']],
    [['Grammatically Legal', 'ترقيم سليم', 'Punctuation Trap', 'خطأ ترقيم شائع'], [0, 1, 0, 1], ['The owl folded its wings quietly.', 'ملكية مفردة صحيحة its', 'The owl folded its’ wings.', 'كلمة غير موجودة its’', 'Bridges — spanning granite canyons — carried rail.', 'إحاطة متناظرة بشرطتين طويلتين', 'Bridges — spanning granite canyons, carried rail.', 'خلط شرطة مع فاصلة غير متناظرتين']]
  ],
  'acter-usage-style': [
    'ACT Knowledge of Language & Conciseness',
    'فصاحة اللغة والإيجاز في ACT',
    [
      ['Replace redundant expression: "Because the bridge was small in size, heavy trucks crossed at dawn."', 'احذف الحشو الدلالي في عبارة small in size مع بقاء المعنى دقيقاً:', 'small', 'small (تغني عن in size)', [['tiny in its dimensions', 'تكرار أطول'], ['small regarding magnitude overall', 'حشو مضاعف'], ['smallish sized', 'صياغة ركيكة']]],
      ['Edit wordy clause: "At this exact point in time, satellite arrays track plankton blooms."', 'اختر الاختصار الفصيح لعبارة "At this exact point in time":', 'Today / Now', 'Now / Currently (كلمة واحدة موجزة)', [['In the current moment of today’s world', 'عبارة مترهلة'], ['Presently at the moment', 'تكرار زمني'], ['Being as it is currently right now', 'حشو ركيك']]],
      ['Spot tone violation in a formal astronomy essay: "Radio telescopes capture signals from [super distant / remote] nebulae."', 'أي كلمة تحافظ على الأسلوب الأكاديمي الرصين في مقال فلكي رسمي؟', 'remote', 'remote (مفردة فصيحة رصينة)', [['way far-out', 'عامية مبتذلة'], ['mega distant', 'تعبير دارج'], ['totally crazy far', 'عامية غير مقبولة']]],
      ['Clarify pronoun ambiguity: "When divers loaded buoys onto rubber rafts, [they / the rafts] settled lower in choppy swells."', 'لإزالة غموض الضمير الممكن عودته للغواصين أو العوامات أو القوارب، ماذا نختار؟', 'the rafts (names exact intended antecedent)', 'the rafts (تسمية المرجع صراحة لإزالة اللبس)', [['they (ambiguous across 3 plural nouns)', 'they الغامضة'], ['those (unanchored)', 'those المبهمة'], ['them (object case error)', 'ضمير نصب غير مناسب']]],
      ['Evaluate: "Museum staff reconstructed every fragment [for the purpose of displaying] bronze coins." Cleanest substitute?', 'ما البديل الموجز الفصيح لعبارة "for the purpose of displaying"؟', 'to display', 'to display (كلمتان تغنيان عن خمس)', [['with an eye toward showing off', 'عامية طويلة'], ['in order so as to be displaying', 'حشو ثقيل'], ['for display purposes regarding coins', 'تكرار coins']]],
      ['Why keep "annually" instead of choosing DELETE in "Migrating cranes return [annually] to Nebraska sandbars"?', 'لماذا نحتفظ بكلمة annually ونرفض DELETE إذا لم يرد ذكر التكرار السنوي في أي مكان آخر بالجملة؟', 'Deleting it completely erases essential yearly frequency information absent elsewhere', 'حذفها يزيل معلومة التكرار السنوي الفريدة التي لم يذكرها سائر النص', [['Adverbs cannot be deleted cleanly', 'لا تُحذف الظروف أبداً'], ['Short sentences look incomplete', 'الجمل القصيرة ممنوعة'], ['Nebraska requires annual tags', 'سبب جغرافي']]],
      ['Pick the standard idiomatic preposition pairing: "Dr. Chen’s team was deeply dedicated [___] preserving coral reefs."', 'اختر حرف الجر الاصطلاحي الصحيح بعد الصفة dedicated:', 'to', 'to (مكرّس لـ: dedicated to)', [['into', 'into'], ['against', 'against'], ['over', 'over']]],
    ],
    [['Check outside underline for hidden duplicates', 'ابحث عن الكلمة المكررة خارج التظليل'], ['Drop wordy prepositional filler phrases', 'احذف العبارات المطولة بلا معنى جديد'], ['Verify formal vs casual tone match', 'طابق نبرة الأسلوب العامة للمقال'], ['Confirm pronoun names single explicit noun', 'عوّض الضمير الغامض بالاسم الصريح']],
    [['Concise & Idiomatic', 'موجز وفصيح', 'Redundant / Bloated / Slangy', 'حشو أو تكرار أو عامية'], [0, 1, 0, 1], ['because (replaces "due to fact that")', 'because تغني عن التطويل', 'return back again', 'تكرار دلالي (return + back)', 'dedicated to restoration', 'تركيب اصطلاحي سليم', 'totally wicked cool', 'لغة عامية تكسر رصانة المقال']]
  ],
  'acter-production-org': [
    'ACT Production of Writing & Essay Organization',
    'إنتاج الكتابة وتنظيم الفقرة في ACT',
    [
      ['Paragraph covers glacier ice core bubbles dating greenhouse cycles. Should the writer add: "Ski lifts in Austria sell hot cider"?', 'فقرة تحلل عينات الجليد للتأريخ المناخي؛ هل نضيف جملة عن بيع مشروبات ساخنة في منتجعات التزلج؟', 'No — blurs paragraph focus with unrelated tourist trivia', 'لا — لأنها معلومة جانبية تشتت التركيز العلمي للفقرة', [['Yes — Austria sits in the Alps too', 'نعم لتشابه الجبال'], ['Yes — adds warm sensory contrast', 'نعم لإضافة طرافة حسية'], ['No — hot cider contains sugar', 'لا لسبب غذائي']]],
      ['To order Sentence 5 ("These micro-vibrations register cleanly on coastal buoys"), what MUST Sentence 4 describe right before it?', 'لوضع الجملة: "تُسجل هذه الاهتزازات الدقيقة على العوامات"، ماذا يجب أن تصف الجملة السابقة لها مباشرة؟', 'Earthquake or wave tremors creating those subtle micro-vibrations', 'تولّد الاهتزازات الدقيقة نفسها ليعود عليها اسم الإشارة مباشرة', [['Ship captain vacation plans', 'خطط إجازة القبطان'], ['Color pigments of lighthouse paint', 'طلاء المنارة'], ['Bibliography ISBN catalog IDs', 'أرقام فهرسة الكتب']]],
      ['What dual criteria must a transitional sentence bridging Paragraph 2 (wooden clogs) into Paragraph 3 (vulcanized rubber soles) meet?', 'ما الشرطان الواجبان لجملة الربط بين الفقرة ٢ (القباقيب الخشبية) والفقرة ٣ (النعل المطاطي)؟', 'Echoes Paragraph 2’s wooden footwear topic AND opens Paragraph 3’s rubber shift smoothly', 'الإشارة لموضوع الفقرة السابقة (الخشبية) والتمهيد للتحول نحو المطاط في اللاحقة', [['Mentions unrelated leather hats only', 'ذكر القبعات فقط'], ['Repeats Paragraph 1’s title verbatim', 'تكرار عنوان الأولى'], ['Discusses ocean rubber shipping routes', 'طرق الشحن البحري فقط']]],
      ['Prompt evaluates Writer’s Goal: "Does essay describe 20th-century space telescope engineering?" Essay focuses solely on Galileo’s 1609 brass tube. Verdict?', 'هل حقق مقالٌ غرضَ وصف تلسكوبات الفضاء الحديثة وهو يقتصر كلياً على عدسة غاليليو عام ١٦٠٩؟', 'No — discusses early hand-held optics rather than orbital space telescopes', 'لا — لأن المقال اقتصر على المناظير التاريخية ولم يتناول التلسكوبات الفضائية', [['Yes — Galileo invented star gazing', 'نعم لأنه رائد الفلك'], ['Yes — all tubes bend light', 'نعم لتشابه الانكسار'], ['No — fails to include poetry', 'لا لغياب الشعر']]],
      ['Where should the introductory thesis definition of "bioluminescence" sit inside a 4-sentence paragraph exploring deep-sea squid glowing?', 'أين نضع جملة التعريف التأسيسي لظاهرة التلألؤ الحيوي في فقرة تشرح أمثلة الحبار المضيء؟', 'Sentence 1 (opening position) before specific squid mechanism details', 'في مطلع الفقرة (الجملة ١) تمهيداً قبل تفصيل أمثلة الحبار', [['Tacked on after concluding summary', 'بعد الخاتمة'], ['Inserted awkwardly mid-list of fish names', 'في منتصف تعداد الأسماك'], ['Deleted entirely everywhere', 'تُحذف دائماً']]],
      ['Why is "Yes, because it shows the author enjoys nature" invalid rationale even if a paragraph is about hiking?', 'لماذا يُستبعد تعليل مثل "نعم لأنها تبين حب الكاتب للطبيعة" حتى لو كان المقال عن المشي الجبلي؟', 'Generic emotional rationales ignoring the specific logical job of the current paragraph almost never win', 'التعليلات العامة السطحية التي تتجاهل وظيفة الفقرة المحددة تُرفض في ACT', [['Authors cannot have hobbies', 'يُمنع ذكر الهوايات'], ['All Yes choices start with "For"', 'تبدأ دائماً بـ For'], ['Nature essays disallow adjectives', 'تخلو من الصفات']]],
      ['Which choice fulfills a prompt asking to "clarify WHY ancient Roman mortar strengthened in seawater"?', 'أي خيار يحقق شرط توضيح "سبب تماسك الملاط الروماني داخل مياه البحر"؟', 'Volcanic ash reacted chemically with seawater to grow interlocking mineral crystals', 'تفاعل الرماد البركاني مع ماء البحر مكوِّناً بلورات معدنية متشابكة', [['Roman harbors stood near Rome', 'قرب الموانئ من روما'], ['Emperors built aqueducts beautifully', 'بناء القنوات ببراعة'], ['Workers stacked bricks patiently', 'رص العمال الطوب بصبر']]],
    ],
    [['Read prompt’s exact goal / placement clue', 'حدد شرط السؤال أو اسم الإشارة'], ['Pinpoint topic of Paragraph N vs N+1', 'لخص نهاية الفقرة وبداية التالية'], ['Decide YES vs NO strictly on relevance', 'احسم القرار على أساس الوحدة الموضوعية'], ['Select truthful, text-accurate reason', 'اختر التعليل الصادق مع المقطع']],
    [['Supports Focus / Bridge', 'يخدم التركيز أو يربط الفقرتين', 'Blurs Unity / Wrong Side', 'يشتت التركيز أو يخطئ التعليل'], [0, 1, 0, 1], ['Explains chemical crystal growth proving strength', 'يشرح التفاعل المفسر للقوة', 'Adds chef recipe inside bridge engineering para', 'إقحام وصفة طهي في فقرة هندسة جسور', 'Mentions wooden clogs end while introducing rubber next', 'جسر ثنائي بين الفقرتين', 'Repeats "interesting colorful fact" rationale trap', 'تعليل سطحي بعبارة معلومة طريفة فقط']]
  ],
  'acter-key-ideas': [
    'ACT Reading Key Ideas & Details',
    'الأفكار والتفاصيل في قراءة ACT',
    [
      ['What causes most hurried ACT Reading mistakes across Paragraphs 2–4?', 'ما السبب الأبرز للأخطاء السريعة بين فقرات القراءة الثانية والرابعة؟', 'Switcheroo distractors pairing one paragraph’s actor with another paragraph’s action', 'مشتتات الخلط التي تنسب فعل فقرةٍ إلى فاعل فقرةٍ أخرى', [['Unknown foreign fonts', 'خطوط الطباعة'], ['Calculator decimal rounding', 'تقريب الآلة'], ['Five choices per item', 'خمسة بدائل']]],
      ['How does "narrative presentation order" differ from "chronological order" in ACT Literary/Humanities essays?', 'كيف يختلف ترتيب السرد في المقال عن التسلسل الزمني الحقيقي للأحداث؟', 'Essays frequently flashback in Paragraph 2 to events predating Paragraph 1’s modern scene', 'قد تسترجع الفقرة الثانية حدثاً أقدم زمنياً من المشهد الافتتاحي بالفقرة الأولى', [['They are always identical word-for-word', 'متطابقان دائماً'], ['Chronology runs backwards only in math', 'يرجع للخلف في الرياضيات فقط'], ['Paragraph 4 always occurs in 1700', 'الفقرة ٤ ثابتة التاريخ']]],
      ['On "All of the following were benefits EXCEPT:", what confirms the single right option?', 'في سؤال EXCEPT حول المزايا، كيف تتأكد من صحة الخيار الوحيد المختار؟', 'Check the passage to verify 3 options as explicit facts leaving 1 unmentioned/contradicted outlier', 'تتحقق من وجود ثلاثة بدائل في النص لتبقى المفردة الغائبة أو المناقضة', [['Any option containing more than 10 words', 'الأطول من عشر كلمات'], ['Pick whichever appears earliest in P1', 'الأول ذكراً بالفقرة ١'], ['Always choose the positive benefit', 'اختيار الميزة الإيجابية']]],
      ['What makes "Half-Right, Half-Wrong" choices especially tempting in Natural Science?', 'لماذا تخدع البدائل "نصف الصادقة" في نصوص العلوم الطبيعية؟', 'First 7 words paraphrase a genuine experiment accurately before flipping the closing comparison word', 'يبدأ الخيار بمعلومة سليمة تماماً ثم يقلب اتجاه المقارنة أو نتيجتها في آخر ثلاث كلمات', [['Only wrong verbs appear early', 'الأفعال الخاطئة أولاً دائماً'], ['They use blue ink highlights', 'تُكتب بلون مختلف'], ['They omit capitalization', 'تخلو من الأحرف الكبيرة']]],
      ['During the initial 3-minute passage read in ACT Reading, what should you map mentally per paragraph?', 'ما الذي نركز عليه خلال الدقائق الثلاث الأولى لمسح نص ACT؟', 'The topic and rhetorical job of each paragraph (not memorizing scattered trivia numbers)', 'فهرسة موضوع كل فقرة ودورها العام دون إضاعة الوقت في حفظ أرقام جزئية', [['Memorizing every 4-digit year by heart', 'حفظ جميع التواريخ غيباً'], ['Counting syllables in Paragraph 1', 'عدّ المقاطع الصوتية'], ['Reading questions before touching any text forever', 'تجاهل النص نهائياً']]],
      ['Why is "The passage states X primarily because..." safer when checked right inside the anchor sentence?', 'لماذا يُنصح بمراجعة الجملة المجاورة مباشرة في أسئلة السبب المباشر؟', 'Causal cue words ("because, since, driven by") live right beside the explicit explanation', 'تقع مفاتيح السببية المباشرة ملاصقة لموضع العبارة في الفقرة نفسها', [['Every explanation sits in Title line', 'تقع في العنوان'], ['Questions follow reverse paragraph order', 'تُسأل الفقرات عكسياً'], ['Answers quote line numbers literally', 'تنسخ أرقام الأسطر']]],
      ['In Social Science, if Urban A spent more per mile than Rail B while serving fewer riders, what direct comparison holds?', 'إذا أنفق المشروع أ مبالغ أكبر لكل ميل مع خدمة ركاب أقل من ب، فأي وصف دقيق؟', 'Rail B proved more cost-effective per rider served based on text comparison', 'القطار ب حقق كفاءة مالية أعلى قياساً بعدد الركاب المستفيدين', [['Rail B failed economically everywhere', 'فشل ب اقتصادياً'], ['Urban A carried tenfold passengers', 'أ حمل عشرة أضعاف الركاب'], ['Both systems closed identically', 'أغلق المشروعان']]],
    ],
    [['Skim passage map (P1–P4 jobs) in 3m', 'ارسم خريطة الفقرات في ٣ دقائق'], ['Identify beacon nouns/dates in Q', 'التقط الكلمات المنارات من السؤال'], ['Jump to mapped paragraph & verify verb', 'انتقل للفقرة وتحقق من الفعل والفاعل'], ['Strike half-right / switcheroo traps', 'احذف البدائل الملفقة أو المبتورة']],
    [['Direct Evidence / Accurate Map', 'مطابقة مباشرة سليمة', 'Switcheroo / Half-Right Trap', 'خلط فقرات أو صدق منقوص'], [0, 1, 0, 1], ['Matches P3 scientist to P3 discovery cleanly', 'نسب الاكتشاف لعالمه في نفس الفقرة', 'Pairs P1’s subject with P4’s outcome', 'مزج فاعل الفقرة ١ بنتيجة الفقرة ٤', 'Eliminates 3 stated causes to answer EXCEPT', 'استبعاد ٣ أسباب مذكورة لكشف الاستثناء', 'True start + quietly invented "always" ending', 'بداية صحيحة تليها مبالغة مطلقة في الختام']]
  ],
  'acter-craft-structure': [
    'ACT Reading Craft, Context Words & POV',
    'الدلالات ووجهة النظر في قراءة ACT',
    [
      ['Line reads: "Cold wind checked the budding blossoms until late April." In context, "checked" most nearly means:', 'في جملة: "أوقفت الرياح الباردة تفتح البراعم حتى أواخر أبريل" ما معنى checked؟', 'halted / restrained', 'أوقفت / كبحت', [['inspected neatly', 'فتشت'], ['ticked off on list', 'وضعت علامة صح'], ['paid restaurant bill', 'دفعت الفاتورة']]],
      ['What attitude is conveyed when a critic puts quotation marks around an architect’s "unbeatable" glass facade?', 'علامَ يدل وضع الكاتب عبارة "لا يُقهر" بين علامتي تنصيص عند وصف تصميم منتقد؟', 'Skepticism or ironic distance questioning the exaggerated boast', 'التشكيك والمسافة النقدية تجاه المبالغة المزعومة', [['Wholehearted blind applause', 'الإعجاب المطلق'], ['Printing typo inside booklet', 'خطأ مطبعي'], ['Direct legal copyright citation', 'توثيق قانوني']]],
      ['Compare an essay narrator saying "Forty years later, I finally grasp my father’s patience" vs an immediate child perspective. Which POV operates?', 'عندما يقول الراوي "بعد أربعين عاماً أدركت أخيراً صبر والدي"، ما نوع المنظور السردي؟', 'Retrospective first-person reflection blending experience with hindsight', 'راوٍ متكلم يسترجع الماضي بنضج وبصيرة لاحقة', [['Impersonal third-person lab report', 'تقرير مختبري محايد'], ['Naive real-time infant diary', 'يوميات لحظية بوعي طفل'], ['Second-person instructional manual', 'دليل إرشادي بصيغة المخاطب']]],
      ['In "Reviews offered qualified enthusiasm for the sequel", what does "qualified" mean?', 'ماذا تعني كلمة qualified في سياق "حماسة مقيّدة ومشروطة تجاه الجزء الثاني"؟', 'limited / accompanied by reservations', 'محدودة / مشروطة بتحفظات', [['officially licensed by board', 'معتمدة رسمياً بشهادة'], ['highest skilled master', 'ماهرة متفوقة'], ['unanimously ecstatic', 'حماسة مطلقة بلا تحفظ']]],
      ['When Paragraph 3 tells an amusing anecdote about spilled coffee leading to waterproofing insight, what is its primary structural purpose?', 'ما الغرض البنائي من إيراد واقعة انسكاب القهوة التي ألهمت فكرة عزل الماء؟', 'Illustrate how an everyday accident sparked the inventor’s key breakthrough', 'بيان كيف أطلقت مصادفة يومية شرارة الابتكار الرئيس', [['Teach commercial espresso brewing rules', 'تعليم تحضير القهوة'], ['Dismiss laboratory discipline forever', 'الاستهانة بالمختبرات'], ['Open an unrelated biography of farmers', 'بدء سيرة مزارعين']]],
      ['How do ACT Reading tone choices avoid extreme polarization?', 'كيف تتسم اختيارات نبرة الكاتب الصائبة في قراءة ACT غالباً؟', 'Measured evaluative descriptors (e.g., "cautiously optimistic", "wistful", "analytical")', 'أوصاف معتدلة ودقيقة مثل التفاؤل الحذر أو التحليل التأملي', [['Wildly outraged fury everywhere', 'الغضب العارم دائماً'], ['Complete indifference / boredom', 'اللامبالاة التامة'], ['Overblown worship without critique', 'التقديس المفرط']]],
      ['Why does plugging each option word straight into the blanked line cure dictionary-habit errors?', 'لماذا يقضي التعويض المباشر للبدائل داخل السطر الأصلي على أخطاء المعنى المألوف؟', 'Syntax, prepositions, and surrounding nouns immediately reject meanings that clash physically/logically', 'يُظهر التركيب المحيط فوراً تنافر المعنى القاموسي المألوف مع سياق الجملة', [['ACT picks the shortest synonym alphabetically', 'يختار الأقصر هجائياً'], ['Dictionary first definitions never match English', 'المعاجم تخطئ'], ['Line context changes verb conjugation into nouns', 'يحوّل الأفعال لأسماء']]],
    ],
    [['Replace target word with blank physically', 'عوّض الكلمة المقصودة بفراغ في السطر'], ['Test all 4 definitions directly in context', 'جرّب البدائل الأربعة داخل السياق'], ['Notice scare quotes & contrast adverbs', 'راقب التنصيص وألفاظ التحفظ'], ['Filter out cartoonishly extreme tone words', 'استبعد أوصاف النبرة المتطرفة']],
    [['Context Sense (Approved)', 'المعنى السياقي السليم', 'Dictionary Habit (Trap)', 'المعنى المألوف المضلّل'], [0, 1, 0, 1], ['arrest crack = halt expansion', 'arrest = وقف التمدد', 'arrest crack = jail masonry', 'arrest = سجن الجدار', 'harbor doubt = quietly hold skepticism', 'harbor = استبقاء الشك داخلياً', 'harbor doubt = park wooden boats', 'harbor = رسو سفينة']]
  ],
  'acter-integration-paired': [
    'ACT Integration, Arguments & Paired Passages',
    'التكامل والنصوص المزدوجة في ACT',
    [
      ['What solving sequence prevents cross-contamination on ACT Reading Paired Passages (A + B)?', 'ما تسلسل الحل الذي يمنع خلط أفكار النص أ مع النص ب؟', 'Read A -> Answer A-only Qs -> Read B -> Answer B-only Qs -> Answer Both Qs', 'قراءة أ وحل أسئلته ← قراءة ب وحل أسئلته ← حل أسئلة الربط بينهما', [['Skim B ending first then jump randomly', 'بدء عشوائي بنهاية ب'], ['Read A+B back-to-back without notes', 'دمج قراءة أ وب قبل أي سؤال'], ['Skip all Both-Passage questions', 'تخطي المقارنات']]],
      ['"Urban rail costs 20% less per commuter than widening expressways" vs "Rail stations enrich neighborhood soul smoothly." Which is verifiable fact?', 'أيهما حقيقة موضوعية قابلة للقياس: مقارنة تكلفة الراكب بـ ٢٠٪ أم القول بأن المحطات "تغني روح الحي بجمال"؟', 'First (measurable cost comparison per commuter)', 'الأولى (مقارنة كلفة قابلة للتحقق الكمي)', [['Second (subjective aesthetic value)', 'الثانية (تقييم ذوقي)'], ['Neither — costs change daily', 'لا شيء منهما'], ['Both identically', 'كلاهما معاً']]],
      ['On "Both passages establish that...", why does an attractive point emphasized ONLY inside Passage A fail?', 'لماذا يُرفض خيار جذاب ورد بصراحة في النص أ وحدَه عندما يسأل "يتفق النصان على..."؟', 'Both-passage items require direct explicit support inside Passage A AND Passage B', 'يجب أن يقوم الدليل الصريح في النص أ والنص ب كليهما معاً', [['Passage A is ignored by graders', 'يهمل النص أ'], ['Agreement must use identical nouns', 'يشترط تطابق الأسماء حرفياً'], ['Passage B always comes chronologically later', 'ب دائماً أحدث']]],
      ['If Passage A champions rewilding wolves for deer control while Passage B warns sheep ranchers bear uncompensated losses, how do authors relate?', 'يمدح النص أ إعادة الذئاب لضبط الغزلان بينما ينبه ب لخسائر رعاة الأغنام. كيف يصف رد ب؟', 'B highlights economic burdens neglected by A’s ecological enthusiasm without denying wolf ecology', 'يركّز ب على الخسائر الاقتصادية التي أغفلها حماس أ البيئي دون إنكار الدور الإيكولوجي', [['B claims wolves cannot walk on grass', 'ب ينفي وجود الذئاب'], ['A and B agree wolves harm farmers gladly', 'كلاهما يؤيد الخسائر'], ['B rejects wildlife biology entirely', 'ب يرفض علم الأحياء']]],
      ['When an ACT Reading passage adds a data table beside paragraphs, how should you integrate both?', 'كيف ندمج الجدول المرفق مع فقرات النص في ACT Reading؟', 'Check whether specific chart rows support, quantify, or reveal an exception to the prose claim', 'فحص ما إذا كانت صفوف الجدول تؤكد ادعاء النص أم تقيده باستثناء رقمي', [['Ignore the table — ACT Reading never tests data', 'تجاهل الجدول تماماً'], ['Sum every number in Column 1 blindly', 'جمع العمود الأول فقط'], ['Replace Passage A with table rows', 'استبدال النص بالجدول']]],
      ['Identify flaw in: "Because three musicians in our conservatory prefer acoustic pianos, digital keyboards everywhere sound inferior."', 'ما الخلل المنطقي في تعميم ذوق ثلاثة عازفين بالمعهد للحكم على جميع الآلات الرقمية عالمياً؟', 'Hasty unrepresentative sample cannot sustain universal aesthetic claim', 'عينة صغيرة جداً غير ممثلة لا تسوغ حكماً مطلقاً عاماً', [['Comma splice before digital', 'خطأ ترقيم'], ['Adverb placement anomaly', 'موضع ظرف'], ['Sound frequencies lack math units', 'غياب الوحدات']]],
      ['In comparing Passage A and Passage B, what column error tricks rushed test-takers in final 3 questions?', 'ما الخطأ العكسي الذي يقع فيه المستعجلون في آخر أسئلة المقارنة بين النصين أ وب؟', 'Reversing attribution — selecting a choice praising Author A for a point Author B actually argued', 'نسب حجة النص ب إلى المؤلف أ أو العكس عند القراءة السريعة', [['Forgetting essay punctuation', 'نسيان الترقيم'], ['Counting too few words', 'قلة الكلمات'], ['Mixing French definitions', 'خلط لغات']]],
    ],
    [['Complete A-only items cleanly first', 'أنجز أسئلة النص أ قبل قراءة ب'], ['Read B cleanly spotting contrasts with A', 'اقرأ ب مع تتبع نقاط الخلاف مع أ'], ['Test "Both" statements in BOTH texts', 'تحقق من وجود الإجابة في النصين معاً'], ['Check Author Attribution labels twice', 'راجع اسم المؤلف أ مقابل ب مرتين']],
    [['Valid Synthesis / Fact', 'توليف أو حقيقة سليمة', 'Attribution / Unsupported Trap', 'فخ خلط النصين أو الرأي المجرد'], [0, 1, 0, 1], ['Supported in Paragraph 2 of A AND P3 of B', 'مثبتة في النص أ والنص ب معاً', 'Quoted in A ONLY while silent in B', 'مذكورة في أ فقط وغير واردة في ب', 'Measured cost figure (42% reduction)', 'قياس رقمي قابل للتحقق الموضوعي', 'Evaluative boast ("truly inspiring soul")', 'انطباع تقويمي شخصي بلا قياس']]
  ],

  // ── estlw ──
  'estlw-about': [
    'EST I Literacy (Reading & Writing) Blueprint',
    'نظام EST I للقراءة والكتابة والدرجة ٢٠٠–٨٠٠',
    [
      ['What exact total question and timing structure makes up EST I Literacy I + II?', 'ما إجمالي الأسئلة والزمن في اختباري القراءة والكتابة EST Literacy؟', 'Literacy I: 52 Qs (65 min) + Literacy II: 44 Qs (35 min) = 96 Qs in 100 min', 'القراءة I: ٥٢ سؤالاً (٦٥ د) + الكتابة II: ٤٤ سؤالاً (٣٥ د) = ٩٦ سؤالاً / ١٠٠ د', [['50 Qs combined in 45 min total', '٥٠ سؤالاً في ٤٥ دقيقة'], ['80 Qs Reading + 10 Qs Essay only', '٨٠ قراءة + ١٠ مقال'], ['Adaptive 27-question Bluebook modules', 'وحدتان من ٢٧ سؤالاً']]],
      ['At 65 minutes across 5 Reading passages in Literacy I, what target time budget keeps pace crisp without rush?', 'في ٦٥ دقيقة لخمسة نصوص قراءة في EST I، ما المعدل الزمني المتوازن لكل نص؟', '13 minutes per passage (~4 min active map + 8.5–9 min questions)', '١٣ دقيقة لكل نص (٤ دقائق قراءة مركزة + قرابة ٩ دقائق للأسئلة)', [['22 minutes per passage', '٢٢ دقيقة'], ['6 minutes per passage', '٦ دقائق'], ['19 minutes for Passage 1 only', '١٩ دقيقة للأول فقط']]],
      ['On coupled EST Evidence pairs [Q(N) Inference + Q(N+1) Line Proof], why check Q(N+1)’s 4 line slices immediately?', 'لماذا يُنصح بتفقد نطاقات الأسطر الأربعة في سؤال الدليل التابع لحل سؤال الاستنتاج قبله؟', 'Those 4 short line ranges pinpoint exact proof inside an 80-line passage in < 30 seconds', 'تحصر الأسطر الأربعة موضع البرهان داخل نص طويل في أقل من ٣٠ ثانية', [['Q(N+1) always picks Choice D', 'الخيار د دائم الصواب'], ['Incorrect lines appear italicized', 'تُكتب مائلة'], ['Line numbers refer to Literacy II', 'تعود للكتابة II']]],
      ['With 44 editing items across 4 essays in 35 minutes, what pace governs EST Literacy II?', 'ما الوتيرة الزمنية لكل مقال من المقالات الأربعة (٤٤ سؤالاً في ٣٥ دقيقة) في EST Literacy II؟', '~8.75 minutes per 11-question essay (~48 sec/Q)', 'نحو ٨ دقائق و٤٥ ثانية للمقال (٤٨ ثانية للسؤال)', [['15 minutes per essay', '١٥ دقيقة للمقال'], ['3 minutes for all 4 essays', '٣ دقائق للجميع'], ['120 seconds per comma item', 'دقيقتان لكل سؤال ترقيم']]],
      ['What scaled score range integrates EST I Literacy I and II together?', 'ما المقياس الدرجي المعتمد لنتيجة EST Literacy I + II؟', '200–800 combined Literacy scale (zero negative penalty)', 'مقياس ٢٠٠–٨٠٠ من دون خصم على الأخطاء', [['1–36 only', '١–٣٦'], ['0–1000 binary pass', '٠–١٠٠٠'], ['-100 to +100 raw offset', 'سالب وموجب']]],
      ['Why can boosting predictable Literacy II grammar accuracy rapidly propel combined EST Literacy past 700?', 'لماذا يسهم ضبط قواعد Literacy II المحددة في رفع الدرجة المجمعة بسرعة فوق ٧٠٠؟', 'Literacy II contributes 44 high-speed rule-governed points with deterministic grammar/punctuation checks', 'يمثل ٤٤ سؤالاً تحكمها قواعد واضحة وسريعة التثبت تضاف مباشرة للمجموع', [['Literacy II counts triple weight over Reading', 'يُحسب بثلاثة أضعاف'], ['Grammar includes dictionary access', 'يسمح بالمعاجم'], ['Reading questions subtract from Writing', 'القراءة تخصم من الكتابة']]],
      ['Before ending either EST Literacy section, what rule prevents leaving 3–4% free score points behind?', 'ما القاعدة الحاسمة قبل تسليم ورقة أو شاشة EST قبل انتهاء الوقت؟', 'Zero wrong-answer deduction — bubble an educated best elimination on every question', 'لا يوجد خصم على الخطأ — لا تترك أي سؤال فارغاً بلا تظليل', [['Erase uncertain guesses cleanly', 'محو الإجابات غير المؤكدة'], ['Submit 10 minutes early for bonus', 'التسليم مبكراً'], ['Skip all charts in Essay 4', 'تخطي الجداول']]],
    ],
    [['Allocate 13 min cleanly per Literacy I passage', 'اضبط ١٣ دقيقة لكل نص في Literacy I'], ['Lock Q(N)+Q(N+1) coupled evidence together', 'اربط ثنائية الاستنتاج والدليل معاً'], ['Pace 8.75 min cleanly per Literacy II essay', 'اضبط قرابة ٩ دقائق لكل مقال في Literacy II'], ['Confirm zero blanks across 96 total items', 'تحقق من إجابة الأسئلة الـ٩٦ كلها']],
    [['Literacy I (Reading)', 'قسم القراءة I', 'Literacy II (Writing)', 'قسم الكتابة II'], [0, 1, 0, 1], ['52 questions across 65 minutes (5 passages)', '٥٢ سؤالاً في ٦٥ دقيقة (٥ نصوص)', '44 editing questions across 35 minutes (4 essays)', '٤٤ سؤالاً تحريرياً في ٣٥ دقيقة (٤ مقالات)', 'Coupled inference + line-slice evidence pairs', 'ثنائية الاستنتاج ونطاقات الأسطر', 'Redundancy deletion, concord & super-commas', 'حذف الحشو والتطابق والمنقوطة للمركبات']]
  ],
  'estlw-reading-ideas': [
    'EST Literacy I Ideas & Coupled Evidence',
    'الأفكار المركزية وثنائيات الدليل في EST',
    [
      ['In an EST coupled pair, Q12 asks why researchers froze kelp spores, and Q13 lists Lines 10–13 (reef location), Lines 25–29 (spores stay viable at -20°C for years), Lines 44–47 (boat budget), Lines 60–63 (staff names). Solve BOTH cleanly:', 'في ثنائية دليل مترابطة حول تجميد أبواغ عشب البحر، أي نطاق أسطر يحسم السؤالين معاً؟', 'Lines 25–29 (long-term cold viability) proves BOTH Q12 purpose and Q13 evidence simultaneously', 'السطور ٢٥–٢٩ (بقاء الأبواغ حية لسنوات في التجميد) تثبت السبب والدليل معاً', [['Lines 10–13 only (reef site)', 'أسطر الموقع فقط'], ['Lines 44–47 (boat expense)', 'تكلفة القارب'], ['Lines 60–63 (team roster)', 'أسماء الفريق']]],
      ['Suppose Q12 Option B sounds plausible from memory, yet ZERO line slice in Q13 mentions Option B. What do you know immediately?', 'إذا بدا خيار معقولاً في Q12 لكن لم يدعمه أي من الأسطر الأربعة في Q13، فما القرار؟', 'Reject Q12 Option B immediately — paired questions must align strictly with one of Q13’s slices', 'ارفض هذا الخيار فوراً؛ لأن ثنائية الدليل تشترط استناد الإجابة إلى أحد المقاطع الأربعة', [['Keep B and guess randomly in Q13', 'أبقِ ب وخمّن الدليل'], ['Ignore Q13 completely', 'تجاهل سؤال الدليل'], ['Assume printer omitted lines', 'افترض نقص الطباعة']]],
      ['What 3-stage outline organizes long 70-line EST passages fast?', 'ما التقسيم الثلاثي السريع لتلخيص تطور نص طويل من ٧٠ سطراً في EST؟', 'Beginning Setup/Old View -> Pivot ("Yet/However") -> Concluding Finding/Resolution', 'التمهيد أو الرأي القديم ← نقطة التحول والاستدراك ← النتيجة النهائية', [['First word -> middle comma -> last period', 'أول كلمة ثم آخر نقطة'], ['Title -> bibliography -> footer', 'العنوان والهامش'], ['Only Paragraph 1 sentences', 'الفقرة الأولى وحدها']]],
      ['Why do distractor line slices in Q(N+1) frequently quote lines that POSE a question ("Scientists wondered why...") without answering it?', 'لماذا يضع الواضع أحياناً أسطر طرح التساؤل ("تساءل العلماء لماذا...") ضمن خيارات سؤال الدليل؟', 'Question-posing lines match prompt keywords superficially while the actual answer proof lies lower down', 'لأنها تكرر كلمات السؤال وتخدع المتعجل بينما الدليل الحقيقي الذي يجيب يقع بعدها', [['All evidence questions ask for questions', 'تسأل عن الأسئلة'], ['EST bans answers below line 40', 'تُمنع الأسطر بعد ٤٠'], ['Italics always mark clues', 'الخط المائل علامة الدليل']]],
      ['Historical speech opens acknowledging trade hardship, then urges canal investment for decades. Which summary loses accuracy?', 'تبدأ خطبة بالاعتراف بصعوبة التجارة ثم تدعو للاستثمار في القنوات؛ أي تلخيص يُعد مخلّاً؟', '"The speech exclusively laments endless commercial decline without offering remedies"', '"تقتصر الخطبة على الشكوى دون طرح حلول"', [['"Speaker weighs difficulty before advocating canal construction"', 'توازن بين التحدي والدعوة للقناة'], ['"Speech shifts from obstacle review to infrastructural solution"', 'تنتقل من العائق للحل'], ['"Canal investment anchors long-term recovery proposal"', 'تطرح الاستثمار حلاً']]],
      ['What guarantees a "too narrow" distractor fails on a whole-passage Central Idea item?', 'ما الذي يفضح الخيار "الضيق جداً" في سؤال الفكرة الرئيسة لنص كامل؟', 'It accurately summarizes one vivid example from Paragraph 2 while ignoring thesis + conclusion', 'يكتفي بتلخيص مثال جزئي من فقرة واحدة مع إغفال المحور والنتيجة', [['It uses correct verb agreement', 'سلامة الفعل'], ['It exceeds 12 words', 'طوله ١٢ كلمة'], ['It cites the author’s surname', 'ذكر لقب المؤلف']]],
      ['In EST literature extracts, when an apprentice silently hides a chipped teapot rather than tossing it away, what inference holds best?', 'إذا احتفظ متدرب بصمت بإبريق متشقق بدلاً من رميه في مشهد أدبي، ما الاستنتاج الأقوى؟', 'The vessel carries personal, sentimental, or symbolic value beyond ordinary utility', 'يحمل الإناء قيمة شعورية أو رمزية تتجاوز منفعته المادية العابرة', [['Tea tastes sweeter from cracked clay', 'الشاي أحلى في الكسر'], ['Garbage bins cost luxury taxes', 'القمامة مكلفة'], ['He hopes to sell cracked clay at auctions', 'ينوي بيعه في مزاد']]],
    ],
    [['Read Q(N) stem clearly first', 'اقرأ منطوق سؤال الاستنتاج أولاً'], ['Mark Q(N+1)’s 4 line brackets in text', 'ظلّل نطاقات الأسطر الأربعة في النص'], ['Check which bracket explicitly proves a Q(N) option', 'طابق البرهان داخل الأسطر بالخيارات'], ['Verify zero outside assumptions added', 'تأكد من عدم زيادة فكرة من خارج النص']],
    [['Valid Coupled Pair', 'ثنائية استنتاج ودليل سليمة', 'Pose-Question / Unmatched Trap', 'أسطر سؤال بلا جواب أو لا تطابق'], [0, 1, 0, 1], ['Lines 25–29 supply direct mechanism asked in Q12', 'السطور تقدم الآلية المفسرة لـ Q12', 'Lines 12–14 ask "Could corals survive?" without answering', 'أسطر تسأل فقط دون تقديم الدليل', 'Matches 3-stage trajectory across text arc', 'يغطي مسار البداية والتحول والخاتمة', 'Supported only by prior textbook memory', 'معتمد على معلومات خارج النص فقط']]
  ],
  'estlw-reading-evidence': [
    'EST Quantitative Graphs & Text Integration',
    'تحليل الرسوم ودمج البيانات الكمية في EST',
    [
      ['What 4 checks form the 10-second LAU scan on every EST chart before computing values?', 'ما العناصر التي تفحصها في فحص العشر ثوانٍ قبل قراءة أعمدة الرسم في EST؟', 'Title -> Y-axis units -> X-axis categories -> Legend (solid vs dashed)', 'العنوان ← وحدة المحور الرأسي ← الفئات الأفقية ← مفتاح الرسم', [['Multiply column 1 × column 2 blindly', 'ضرب الأعمدة'], ['Read answer D before axis numbers', 'قراءة د أولاً'], ['Count colors only', 'عد الألوان']]],
      ['Text rule: Desalination needs >= 35% solar power share to qualify. Chart shows Site A = 41% solar, Site B = 29% solar, Site C = 38% solar. Which FAIL(S)?', 'النص يشترط ٣٥٪ فأكثر من الطاقة الشمسية. الرسم: A (٤١٪)، B (٢٩٪)، C (٣٨٪). أي موقع يخفق؟', 'Only Site B (29% < 35% prose threshold)', 'الموقع B وحده لوقوعه دون عتبة ٣٥٪', [['All sites pass equally', 'تنجح كلها'], ['Sites A and C fail', 'تفشل A وC'], ['Cannot check without river flow', 'يتعذر الحسم']]],
      ['Pie 2015 (Total 200 clinics): Rural = 20%. Pie 2025 (Total 500 clinics): Rural = 16%. Did absolute rural clinic COUNT shrink?', 'في ٢٠١٥ (٢٠٠ عيادة) نسبة الريف ٢٠٪؛ وفي ٢٠٢٥ (٥٠٠ عيادة) نسبته ١٦٪. هل انخفض العدد الفعلي للعيادات الريفية؟', 'No — it ROSE from 40 (20%×200) to 80 (16%×500) despite lower percent share!', 'لا — بل ارتفع من ٤٠ إلى ٨٠ عيادة رغم انخفاض النسبة المئوية بسبب تضخم الكل', [['Yes — 16% is less than 20%, always fewer', 'نعم لانخفاض النسبة'], ['Yes — dropped by 4 clinics', 'نقص ٤ عيادات'], ['Remained stuck at 20 clinics', 'ثبت عند ٢٠']]],
      ['Distinguish "peak value" vs "steepest increase" on a line trend curve:', 'فرّق بدقة في المنحنيات بين "أعلى قيمة مسجلة" و"أسرع زيادة بين عامين":', 'Peak value reads maximum Y height; steepest increase tracks largest upward slope/jump per step', 'أعلى قيمة تعني أعلى نقطة رأسية، بينما أسرع زيادة هي أكبر فرق صاعد بين نقطتين متتاليتين', [['Both always happen at the final right year', 'تقعان في النهاية دائماً'], ['Minimum valley equals steepest climb', 'أدنى نقطة هي الأسرع'], ['Dashed line slopes stay horizontal', 'الخطوط المتقطعة أفقية']]],
      ['Why reject an EST chart choice citing true numbers about "Natural Gas" when prompt asks which data weaken the author’s "Wind Power" projection?', 'لماذا تفشل عبارة تذكر رقماً صحيحاً للغاز الطبيعي إذا كان السؤال عن أضعف نقطة في توقعات طاقة الرياح؟', 'Accurate chart values still fail when pulled from a variable irrelevant to the prompt’s claim', 'صدق الرقم في ذاته لا يكفي إذا اختص بمتغير غير الذي يناقشه الادعاء', [['Natural gas lacks watts units', 'تفتقر للوحدات'], ['Gas values sit on top legend', 'موقعها بالمفتاح'], ['Charts prohibit gas comparisons', 'تمنع المقارنة']]],
      ['In EST Literacy II’s final editing passage, what rule governs adding "most accurate graphical sentence"?', 'ما المعيار الحاسم في سؤال إضافة جملة تستند إلى رسم بياني في ختام قسم الكتابة Literacy II؟', 'Both exact numbers from figure AND relevance to the paragraph’s preceding argument claim', 'دقة القراءة الرقمية من الرسم + انسجامها المنطقي مع الجملة التي تسبقها بالفقرة', [['Pick option quoting tallest Y-axis number only', 'الأكبر رقماً فقط'], ['Choose shortest option dropping all units', 'الأقصر بلا وحدات'], ['Pick option contradicting the essay thesis', 'مخالفة فكرة المقال']]],
      ['Y-axis reads "Tons of Freight (in 100s)" and bar height reaches 14. Actual freight?', 'إذا كان المحور الرأسي بعنوان "أطنان الشحن (بالمئات)" ووصل العمود إلى ١٤، فما القيمة الفعلية؟', '1,400 tons (14 × 100)', '١٬٤٠٠ طن (١٤ × ١٠٠)', [['14 tons', '١٤ طناً'], ['140 tons', '١٤٠ طناً'], ['14,000 tons', '١٤٬٠٠٠ طن']]],
    ],
    [['Scan Title, Axis Units & Legend keys', 'افحص العنوان والوحدات والمفتاح'], ['Extract any prose cutoff rule from text', 'استخرج الشرط أو العتبة من النص'], ['Compute change/ratio honoring denominators', 'احسب الفارق والنسبة مع مراعاة الكل'], ['Confirm chart value aligns directly to claim', 'طابق النتيجة مع ادعاء السؤال مباشرة']],
    [['Valid Quantitative Synthesis', 'دمج رقمي سليم', 'Percent / Unit / Relevance Trap', 'فخ النسبة أو الوحدات أو المتغير الخاطئ'], [0, 1, 0, 1], ['25% of 400 (100) exceeds 40% of 150 (60)', 'تطبيق النسب على مجاميع مختلفة بدقة', 'Reads 16% < 20% and claims count dropped blindly', 'الحكم بانخفاض العدد من النسبة دون المجموع', 'Reads Y-axis "(in thousands)" -> 12k cleanly', 'احترام مضاعف المحور الرأسي', 'Cites Bike % accurately when claim targets Rail %', 'اقتباس رقم صحيح لفئة غير مطلوبة']]
  ],
  'estlw-reading-rhetoric': [
    'EST Rhetoric, Context & Persuasion Devices',
    'البلاغة والدلالة السياقية في EST',
    [
      ['Line asks WHY an author cites a childhood storm before analyzing 2020 sea walls. Correct answers begin with:', 'عند السؤال عن سبب إيراد قصة عاصفة الطفولة قبل تحليل الجدران البحرية، بمَ تبدأ الإجابة الصحيحة؟', 'Argumentative function ("to establish emotional stakes / frame coastal vulnerability...")', 'بيان الأثر البلاغي والوظيفي (تمهيد الأهمية وإبراز الهشاشة الساحلية)', [['Literal retelling ("that wet rain drenched shoes")', 'إعادة سرد حرفي للتفاصيل المادية'], ['Grammatical complaint about long commas', 'تعليق نحوي على الفواصل'], ['Total unrelated economic chart review', 'عرض جدول اقتصادي مختلف']]],
      ['In "Early mariners regarded the channel as TREACHEROUS", contrast "treacherous" vs safe passage:', 'اختر المعنى السياقي الدقيق لـ treacherous في وصف قناة بحرية محفوفة بالمخاطر للبحارة:', 'hazardous / deceptive', 'خطرة غادرة / محفوفة بالمخاطر', [['scenic / idyllic', 'خلابة هادئة'], ['predictable / gentle', 'متوقعة لطيفة'], ['shallow / arid', 'جافة قاحلة']]],
      ['When a historical orator repeats "We rebuilt canals; we rebuilt schools; we rebuilt libraries", what device + effect operates?', 'عند تكرار الخطيب عبارة "أعدنا بناء القنوات؛ أعدنا بناء المدارس؛ أعدنا بناء المكتبات"، ما الأثر؟', 'Anaphora / parallel repetition reinforcing collective determination and civic scope', 'التكرار التوازني لتعزيز الإيقاع الحماسي واتساع الإنجاز الجماعي', [['Undermines credibility via nervousness', 'يدل على التردد'], ['Exposes clerical printing typo', 'خطأ طباعي'], ['Abandons infrastructure topic completely', 'تخلي عن الموضوع']]],
      ['Compare "An analogy demonstrates HOW cell pumps work" vs "An analogy mathematically proves..." Why reject "proves"?', 'لماذا نرفض خياراً يزعم أن التشبيه "يبرهن علمياً" على صحة النظرية بدلاً من "يقرب ويفسّر"؟', 'Analogies illustrate conceptual intuition cleanly; only empirical data/logic prove claims', 'التشبيه أداة توضيح وتقريب ذهني للآلية ولا يقدّم برهاناً تجريبياً بحد ذاته', [['Science avoids figurative language altogether', 'تخلو العلوم من المجاز'], ['Cell pumps lack analogies', 'لا تشبّه المضخات'], ['Proves applies only to poems', 'البرهان للشعر']]],
      ['Author admits: "Admittedly, solar panels demand heavy silicon refinement up front, yet offset emissions within eighteen months." Purpose of opening clause?', 'يقر الكاتب بكلفته التصنيعية العالية أولاً ثم يثبت تعويض الانبعاثات في ١٨ شهراً. ما دور الإقرار الافتتاحي؟', 'Preemptive concession building objectivity by directly addressing critics’ main objection', 'استدراك استباقي يبدي الموضوعية ويمهّد لتفنيد اعتراض المعارضين', [['Surrenders thesis entirely to critics', 'يتنازل عن دعواه كلياً'], ['Introduces random chemistry tangent', 'انحراف كيميائي عشوائي'], ['Denies any mining occurs anywhere', 'ينفي التعدين تماماً']]],
      ['In "Critics dismissed his telescope sketches as FANCIFUL daydreams", what tone does "fanciful" express?', 'ما الموقف الشعوري الذي يعكسه وصف الرسومات بـ "fanciful" (خيالية غير واقعية)؟', 'Skeptical dismissal (doubting scientific realism)', 'التشكيك والاستخفاف بواقعيتها العلمية', [['Deep reverent awe', 'إجلال عميق'], ['Careful peer-reviewed praise', 'إشادة علمية دقيقة'], ['Objective neutral measurement', 'حياد تام']]],
      ['Translating "Hoarding groundwater without recharge is draining an un-refilled savings account" reveals:', 'تحويل تشبيه استنزاف المياه الجوفية بحساب ادخار لا يُودَع فيه يكشف أن الكاتب ينبه إلى:', 'Unsustainable long-term depletion risking future scarcity', 'استنزاف غير مستدام يهدد بنفاد المخزون مستقبلاً', [['Banking interest rules in deserts', 'قواعد الفائدة المصرفية'], ['Rainfall creates copper coins', 'الأمطار تصنع العملات'], ['Savings accounts store seawater', 'حفظ ماء البحر بالبنك']]],
    ],
    [['Translate metaphor into literal meaning first', 'فكّك المجاز إلى دلالته الحقيقية أولاً'], ['Ask WHY author placed device at this point', 'اسأل: لماذا وضع الكاتب هذه الأداة هنا؟'], ['Distinguish clarification ("illustrates") vs "proves"', 'فرّق بين التوضيح بالمثال والبرهان القطعي'], ['Inspect loaded adjectives & scare quotes', 'راقب النعوت المشحونة وعلامات التنصيص']],
    [['Rhetorical Purpose ("WHY")', 'وظيفة بلاغية مقنعة', 'Literal / Exaggerated Misread', 'فهم حرفي أو مبالغة خاطئة'], [0, 1, 0, 1], ['Concedes cost objection cleanly to boost trust', 'إقرار تمهيدي يعزز مصداقية الحجة', 'Claims an analogy "proves experiment scientifically"', 'الزعم أن التشبيه يبرهن التجربة علمياً', 'Echoes "We built..." anaphora to show resilience', 'التكرار لتكثيف الشعور بالعزم الجماعي', 'Treats ironic quotation mark as sincere endorsement', 'أخذ التنصيص التهكمي على محمل الإعجاب']]
  ],
  'estlw-reading-paired': [
    'EST Paired Passages & Cross-Author Critique',
    'النصوص المزدوجة والحوار النقدي في EST',
    [
      ['What prevents reading interference across Passage 1 and Passage 2 in a coupled EST historical debate?', 'ما الآلية المنظمة لحل النص المزدوج دون تداخل حجتي النصين في الذاكرة؟', 'Read P1 -> Solve Q(P1 only) -> Read P2 -> Solve Q(P2 only) -> Compare Both', 'حل أسئلة النص الأول فور قراءته قبل البدء بالنص الثاني ثم أسئلة الربط', [['Memorize Passage 2 first and skip P1', 'بدء بالنص ٢ وتجاهل ١'], ['Read both completely before looking at any Q', 'قراءة النصين معاً بلا تدوين'], ['Assume P1 and P2 share identical thesis', 'افتراض تطابق الرأيين']]],
      ['Author 1 praises local farmers markets; Author 2 praises regional co-op warehouses while noting transport costs. What BOTH affirm?', 'يمدح أ أسواق المزارعين المحلية، ويمدح ب مستودعات التعاون مع التنبيه لتكاليف النقل. ما المشترك بينهما؟', 'Both value organized distribution channels connecting growers and buyers', 'كلاهما يقدّر منظومات التوزيع التي تصل المزارعين بالمستهلكين', [['Both focus primarily on warehouse rent drops', 'كلاهما يركز على المستودعات'], ['Both reject fresh produce sales completely', 'يرفضان المنتجات الطازجة'], ['Both cite identical 1920 census tables', 'يستشهدان بإحصاء ١٩٢٠ نفسه']]],
      ['On "How would Author 2 respond to Author 1’s concluding recommendation?", where must your answer ground itself?', 'عند السؤال عن رد المؤلف الثاني على توصية الأول الختامية، أين ترتكز الإجابة الصحيحة؟', 'Author 2’s own explicit premises and priorities stated inside Passage 2', 'مبادئ المؤلف الثاني ومواقفه المصرّح بها داخل النص الثاني', [['Guessing how modern blogs feel overall', 'تخمين آراء عامة'], ['Rewriting Author 1 to apologize suddenly', 'تراجع الأول عن رأيه'], ['Importing unmentioned statistics from Memory', 'استيراد أرقام خارجية']]],
      ['Passage 1 sees automated warehouses raising safety; Passage 2 argues pace pressure injures sorters faster. Relationship?', 'يرى النص ١ الأتمتة أماناً بينما يرى ٢ تسريع الإيقاع سبباً للإصابات. ما العلاقة؟', 'Direct disagreement over workplace safety impact of warehouse automation', 'تعارض مباشر حول أثر الأتمتة الفعلي على سلامة العمال', [['Full unanimous agreement on zero injuries', 'اتفاق تام على انعدام الإصابات'], ['Passage 2 is a poem about wooden crates', 'الثاني قصيدة عن الصناديق'], ['Passage 1 never mentions machines', 'الأول لا يذكر الآلات']]],
      ['Why is "Author 1 ignores X completely" wrong when X actually serves as Paragraph 3’s main defense in Passage 1?', 'لماذا يُستبعد خيار يزعم "إهمال النص ١ للنقطة X" بينما تشكل النقطة X محور الفقرة الثالثة في النص ١؟', 'Quick reading check inside Passage 1 contradicts the claim of omission directly', 'العودة السريعة إلى الفقرة الثالثة تثبت وجود النقطة وتنسف دعوى الإهمال', [['Passage 1 Paragraph 3 isn’t graded', 'لا تُصحح الفقرة ٣'], ['X appears inside titles only', 'في العنوان فقط'], ['Authors always repeat Paragraph 1', 'التكرار']]],
      ['When Passage 2 offers recent 2024 DNA cores to overturn Passage 1’s 1980 bone sketch theory, how does P2 treat P1?', 'عند استعانة النص ٢ بتحليل DNA حديث عام ٢٠٢٤ لتعديل نظرية ١٩٨٠ في النص ١، كيف يوصف موقفه؟', 'Revises an older morphological conclusion using modern biochemical evidence', 'يعدّل استنتاجاً تقليدياً قديماً بالاستناد إلى دليل جزيئي حديث', [['Praises 1980 sketches as infallible proof', 'يمجدها كبراهين قطعية'], ['Deletes DNA data from archaeology', 'يلغي الحمض النووي'], ['Mocks historians using poetry', 'يسخر بالشعر']]],
      ['Which distractor signature traps most hurried readers on "Which best contrasts Passage 1 and Passage 2"?', 'ما الفخ الشائع في خيارات المقارنة المباشرة بين النصين ١ و ٢؟', 'Flipping attributes ("Passage 1 emphasizes X whereas P2 emphasizes Y" when X/Y are actually swapped!)', 'عكس النِّسبة بين النصين بأن ينسب للثاني ما ركّز عليه الأول والعكس', [['Naming both author fields cleanly', 'تسمية المجالين بوضوح'], ['Citing one line per text properly', 'الاستشهاد السليم'], ['Using balanced verbs ("contrasts / refines")', 'أفعال متزنة']]],
    ],
    [['Solve Q(P1) immediately after P1', 'حل أسئلة النص ١ قبل قراءة النص ٢'], ['Label P2 stance toward P1 explicitly', 'حدّد علاقة ب بـ أ (اتفاق/تعديل/نقد)'], ['Verify "Both" claims in P1 AND P2', 'ثبّت أي اتفاق مشترك داخل النصين معاً'], ['Guard against P1 <-> P2 role swaps', 'تأكد من عدم عكس المتحدثين في الخيارات']],
    [['True Mutual Ground / Contrast', 'اتفاق أو مقارنة دقيقة', 'Single-Text / Swapped Trap', 'فخ النص الواحد أو العكس'], [0, 1, 0, 1], ['Supported in both Passage 1 & Passage 2', 'مؤكد في النص ١ والنص ٢ معاً', 'Quoted inside Passage 2 alone cleanly', 'وارد في النص الثاني وحده فقط', 'Correctly matches P2 objection to P1 thesis', 'يطابق اعتراض ب مع دعوى أ بدقة', 'Credits P1 for statistics actually printed in P2', 'ينسب أرقام النص ٢ إلى المؤلف ١']]
  ],
  'estlw-writing-expression': [
    'EST Literacy II Expression & Organization',
    'التعبير والتنظيم في كتابة EST II',
    [
      ['Prompt: "Select choice underscoring the lighthouse’s remote geographic isolation." Which choice wins cleanly?', 'يطلب السؤال خياراً يبرز العزلة الجغرافية للمنارة؛ أيهما يستوفي الشرط حرفياً؟', 'Perched on a wave-swept skerry twelve nautical miles from shore', 'مشيّدة على صخرة بحرية معزولة على مسافة اثني عشر ميلاً بحرياً عن الشاطئ', [['Painted cheerful white with brass railings', 'مطلية باللون الأبيض الأنيق'], ['Photographed every summer by tourists', 'مصورة صيفاً'], ['Built in 1894 using local brick', 'مبنية بالطوب المحلي']]],
      ['Sentence 1: "Volcanic pumice floats lightly atop seawater." Sentence 2: "Larger denser basalt blocks sink straight down." Transition?', 'جملة ١ تطفو فوق الماء؛ جملة ٢ تغوص كتل البازلت الثقيلة فوراً للقاع. ما أداة الربط؟', 'By contrast, / Conversely,', 'على النقيض من ذلك / بالمقابل', [['Consequently,', 'ونتيجة لذلك'], ['Similarly,', 'وبالمثل'], ['In addition,', 'وعلاوة على ذلك']]],
      ['Spot outside-underline redundancy: "On every single winter evening, owls hunt [nocturnally every night] across pine meadows."', 'احذف الحشو المتكرر خارج الجزء المخطوط في عبارة "في كل مساء شتوي تصطاد البوم [ليلاً كل ليلة]":', 'DELETE underlined phrase cleanly (or pick "nocturnally" only — Wait: evening + hunt already sets night or just "quietly" / DELETE "every night") -> Keep concise "hunt cleanly" / eliminate "every night"!', 'حذف عبارة "كل ليلة" لأن "في كل مساء" قد حسمت التكرار اليومي سلفاً', [['every single night nocturnally', 'تكديس ثلاثي'], ['at night time during evening', 'حشو رباعي'], ['every single evening nightly', 'تكرار مضاعف']]],
      ['Sentence Order: S1 Wind spins blades. S2 Gears turn dynamo. S3 Copper coils output voltage. Where fits "That internal rotation powers magnets inside the dynamo"?', 'أين توضع جملة "هذا الدوران الداخلي يحرك المغناطيس داخل الدينامو" في التسلسل: شفرات ← تروس تدير الدينامو ← ملفات تخرج الفولت؟', 'Directly after S2 (which introduces "dynamo" cleanly) and before S3', 'بعد الجملة ٢ (التي تعرف الدينامو) وقبل إخراج الجهد في ٣', [['Before S1 blade opening', 'قبل الجملة ١'], ['After unrelated closing credits', 'نهاية المقال'], ['Repeated twice inside S1', 'داخل ١']]],
      ['Should the writer keep "In 1998, blue paint cost four dollars per gallon" inside a paragraph on lunar radar altimeters?', 'هل نحتفظ بجملة سعر الطلاء الأزرق عام ١٩٩٨ داخل فقرة تشرح رادار قياس ارتفاع القمر؟', 'No — introduces irrelevant pricing trivia unrelated to lunar radar altitude measurement', 'لا — لأنها معلومة مشتتة لا صلة لها برادار القياس القمري', [['Yes — blue contrasts lunar gray nicely', 'نعم لتباين اللون'], ['Yes — numbers strengthen science automatically', 'نعم لأن الأرقام مهمة دائماً'], ['Yes — mentions exact year 1998', 'لذكر العام ١٩٩٨']]],
      ['Why drop an overly brief 2-word option on an EST edit asking to "emphasize twenty years of patient restoration"?', 'لماذا نرفض الاختصار الشديد إذا حذف المدة المطلوبة في السؤال (إبراز عشرين عاماً من الترميم)؟', 'Conciseness never justifies erasing an explicit chronological detail required by the essay context/prompt', 'الإيجاز السليم يحذف الحشو فقط ولا يطمس المعلومة الزمنية المطلوبة صراحة', [['Short phrases violate English verbs', 'الاختصار يفسد الأفعال'], ['Twenty years requires a semicolon', 'تتطلب منقوطة'], ['Restoration forbids adjectives', 'تمنع الصفات']]],
      ['How do you handle an essay-closing prompt: "Best concludes essay by echoing the opening theme of patience"?', 'ما الشرط الحاسم لاختيار جملة الخاتمة التي "ترتد لموضوع الصبر الافتتاحي"؟', 'Explicitly re-connects final scientific payoff back to patient long-term craft introduced in Paragraph 1', 'تربط النتيجة النهائية بصراحة بقيمة الصبر والعمل التراكمي الوارد في البداية', [['Introduces brand new unrelated mountain river', 'تفتح موضوعاً جديداً'], ['Lists raw chemical abbreviations only', 'تسرد رموزاً جافة فقط'], ['Asks readers to buy souvenirs', 'تدعو للشراء']]],
    ],
    [['Read prompt’s specific goal constraint FIRST', 'اقرأ قيد السؤال المحدد أولاً'], ['Verify antecedent match on placement items', 'تحقق من مرجع أسماء الإشارة في الترتيب'], ['Cover existing transition before choosing logic', 'تجاهل الرابط المطبوع واختر العلاقة منطقياً'], ['Prune duplicate timing/location fluff outside gap', 'احذف الحشو المكرر مع بقية الجملة']],
    [['Focuses / Achieves Prompt Goal', 'يحقق هدف السؤال ويركّز الفقرة', 'Fluff / Tangent / Goal Miss', 'حشو أو شتات أو إغفال الهدف'], [0, 1, 0, 1], ['Matches isolation prompt with "12 miles offshore"', 'يحقق العزلة المكانية بالمسافة البحرية', 'Quotes pretty paint color instead of isolation', 'يصف جمال الطلاء بدل العزلة', 'Places "These sparks" cleanly after "friction"', 'يضع "هذا الشرر" بعد جملة الاحتكاك مباشرة', 'Keeps "annual ... every twelve months" duplication', 'يبقي تكرار كلمة سنوي مرتين']]
  ],
  'estlw-writing-conventions': [
    'EST Literacy II Grammar, Verbs & Concord',
    'القواعد والتطابق والأفعال في EST II',
    [
      ['Reorder inverted clause: "Across the sunlit atrium [stand / stands] three towering marble arches."', 'أعد ترتيب الجملة المعكوسة لتحديد الفعل الصحيح لـ "ثلاثة أقواس رخامية":', 'stand (true plural subject "three marble arches" follows verb)', 'stand (الفاعل المؤخر جمع وهو ثلاثة أقواس)', [['stands (fooled by singular "atrium")', 'stands تأثراً بالمكان المفرد'], ['standing (participle fragment)', 'شظية ناقصة'], ['is standing (singular progressive)', 'مفرد مستمر']]],
      ['Agreement with "Each": "Each of the sixty brass astrolabes [carry / carries] an engraved maker’s signature."', 'ما الفعل الصحيح بعد عبارة "Each of + اسم جمع"؟', 'carries ("Each" is strictly singular regardless of plural "astrolabes")', 'carries (لأن Each مفرد نحوياً دائماً)', [['carry (fooled by "astrolabes")', 'جمع خاطئ'], ['carrying (no finite verb)', 'شظية'], ['were carrying (plural past)', 'جمع ماضٍ']]],
      ['Distinguish statistical idiom: "The number of nocturnal moth species [is / are] declining" vs "A number of researchers [has / have] noted..."', 'حدد الصواب لكل من (The number of ...) و (A number of ...) على التوالي:', 'is ... have ("The number" = singular count; "A number of" = plural many)', 'مفرد (is) للأولى وجمع (have) للثانية', [['are ... has (flipped cleanly)', 'معكوستين'], ['is ... has (both singular)', 'إفراد كليهما'], ['are ... have (both plural)', 'جمع كليهما']]],
      ['Select correct auxiliary participle: "Before snow melted, crews had already [began / begun] clearing culverts."', 'اختر التصريف الصحيح بعد الفعل المساعد التام had:', 'begun (past participle required after "had")', 'begun (التصريف الثالث بعد had)', [['began (simple past clash)', 'الماضي البسيط خطأ مع had'], ['begins (present)', 'مضارع'], ['begin (base)', 'مصدر']]],
      ['Choose relative pronoun case: "The curator [who / whom] we interviewed yesterday donated rare letters."', 'في جملة "الأمين الذي قابلناه"، هل الضمير فاعل أم مفعول به للفعل interviewed؟', 'whom (object of "we interviewed HIM")', 'whom لأنه مفعول به (قابلناهُ)', [['who (subject case)', 'who للفاعل'], ['which (non-human error)', 'which لغير العاقل'], ['whose (possessive clash)', 'whose للملكية']]],
      ['Fix broken compound object pronoun: "Judges awarded travel fellowships to both Tariq and [I / me]."', 'ما الضمير السليم بعد حرف الجر to في "لكل من طارق و..."؟', 'me (drop "both Tariq and" -> "to me")', 'me بعد حرف الجر (جرّب: to me)', [['I (subject case error after prep)', 'I للرفع خطأ بعد حرف جر'], ['myself (improper reflexive)', 'غير مناسب هنا'], ['mine (possessive)', 'ضمير ملكية']]],
      ['Fix stacked comparative: "Glass tubes proved [more clearer / clearer] than cloudy mica panes."', 'كيف نصوّب الجمع غير النحوي بين more ونهاية -er؟', 'clearer (single clean comparative form)', 'clearer (صيغة تفضيل واحدة دون more)', [['more clearer (double comparative)', 'ازدواج تفضيل ممنوع'], ['most clearest (double superlative)', 'ازدواج تفضيل أقصى'], ['clearlier (non-word)', 'كلمة غير صحيحة']]],
    ],
    [['Flip prep-first clauses into S + V order', 'اقلب الجملة المعكوسة للترتيب الأصلي'], ['Check Each/Every/The-Number singularity', 'ثبّت إفراد Each وThe number of'], ['Test he/him swap on who vs whom', 'استعمل اختبار he/him لـ who/whom'], ['Use bare participle after has/have/had', 'استعمل التصريف الثالث بعد had/have']],
    [['Singular Verb Required', 'يستوجب فعلاً مفرداً', 'Plural Verb Required', 'يستوجب فعلاً جمعاً'], [0, 1, 0, 1], ['Each of the artifacts weighs...', 'لفظ Each مفرد دائماً', 'A number of botanists monitor...', 'تعبير A number of يفيد الجمع', 'The number of permits has risen', 'عبارة The number تعني رقماً مفرداً', 'Beside the gate sit three bronze lions', 'الفاعل المؤخر جمع (ثلاثة أسود)']]
  ],
  'estlw-writing-punctuation': [
    'EST Literacy II Punctuation & Boundaries',
    'الترقيم وحدود الجمل في EST II',
    [
      ['Fix restrictive clause comma: "Solar cells [that / , that] store heat in molten salt keep shining after sunset."', 'هل نضع فاصلة قبل عبارة الصلة المقيّدة المبدوءة بـ that في هذه الجملة؟', 'that (ZERO comma — essential restrictive clause)', 'that (من دون أي فاصلة قبل المقيِّدة)', [[', that (illegal comma before that)', 'فاصلة ممنوعة قبل that'], [', which (no closing comma!)', 'فاصلة مبتورة'], [': that (fragment colon)', 'نقطتان خاطئتان']]],
      ['Separate complex city-country list: "Team visited Cairo, Egypt [___] Nairobi, Kenya [___] and Muscat, Oman."', 'كيف نفصل عناصر قائمة تحتوي أصلاً على فواصل داخلية بين المدينة والدولة؟', '; ... ; (semicolon dividers act as "super-commas")', 'فاصلتان منقوطتان (; ... ;) للفصل بين المجموعات', [[', ... , (visually blends into 6 loose nouns!)', 'فواصل عادية تخلط ٦ أسماء'], [': ... : (illegal double colon)', 'نقطتان مكررتان'], ['— ... , (mismatched dash & comma)', 'شرطة ثم فاصلة']]],
      ['Repair colon fragment: "Pack emergency supplies, including: whistles, foil blankets, and matches."', 'أصلح الخطأ بعد كلمة including في وضع النقطتين:', 'Delete colon cleanly ("...including whistles, foil blankets, and matches.")', 'احذف النقطتين مباشرة لأن including لا يتلوها colon', [['Put semicolon after including', 'منقوطة بعد including'], ['Put dash after including', 'شرطة'], ['Delete "including" but keep "supplies:" with incomplete clause?', 'تعديل ناقص']]],
      ['Fix introductory fragment semicolon: "After testing ninety ceramic glazes in winter kilns [;] chemists published results."', 'أصلح العلامة بين عبارة التمهيد التابعة والجملة المستقلة:', ', chemists (single comma after introductory phrase)', ', chemists (فاصلة عادية بعد الجملة التابعة)', [['; chemists (creates fragment before semicolon!)', 'فاصلة منقوطة مفسدة'], [': chemists (broken colon)', 'نقطتان مفسدتان'], ['— chemists , (unmatched marks)', 'خلط علامات']]],
      ['When should you use ", which ..., " WITH commas around an added clause?', 'متى نستعمل العبارة الموصولة المحاطة بفاصلتين ", which ..., "؟', 'When noun is already uniquely identified and the clause adds removable bonus context', 'عندما يكون الاسم معرفاً تماماً وتضيف الجملة معلومة إضافية يمكن حذفها', [['Whenever the noun is plural only', 'مع الجمع فقط'], ['Whenever identifying which exact bridge among ten', 'لتعيين أي جسر من عشرة'], ['Before every sentence subject', 'قبل كل فاعل']]],
      ['Fix missing closing parenthesis on mid-sentence interruption: "Mosses — tiny rootless plants, thrive on cool northern stone."', 'صحّح عدم تناظر الشرطة مع الفاصلة حول العبارة الاعتراضية:', 'Mosses — tiny rootless plants — thrive... (matching em-dash on BOTH ends)', 'إغلاق العبارة بشرطة طويلة مماثلة (— ... —)', [['Mosses, tiny plants; thrive...', 'خلط فاصلة بمنقوطة'], ['Mosses: tiny plants — thrive...', 'خلط نقطتين بشرطة'], ['Mosses tiny plants, thrive...', 'حذف واحدة وترك أخرى']]],
      ['Verify comma before FANBOYS: "Sensors logged pressure drops [___] yet valves stayed sealed until dawn."', 'هل نضع فاصلة قبل حرف العطف yet عندما تليه جملة تامة بفاعل وفعل (valves stayed)؟', ', yet (comma + FANBOYS joining 2 independent clauses)', ', yet (فاصلة قبل حرف العطف لأن ما بعده جملة مستقلة)', [['yet (missing comma creates run-on)', 'تركها يدمج جملتين بلا رابط'], ['; yet, (redundant semicolon + comma)', 'منقوطة ثم فاصلة'], ['yet: (colon misplacement)', 'نقطتان خاطئتان']]],
    ],
    [['Check that (no comma) vs , which , (extra bio)', 'فرّق بين that المقيّدة و,which, الإضافية'], ['Promote list commas to ; if internal commas exist', 'ارفع الفاصلة لمنقوطة في القوائم المركبة'], ['Verify complete IC before colon / semicolon', 'تأكد من اكتمال الجملة قبل : أو ;'], ['Match BOTH ends of ,..., or —...— brackets', 'طابق علامتي بداية ونهاية الاعتراض']],
    [['Standard Punctuation', 'ترقيم قياسي سليم', 'Punctuation Trap', 'خطأ ترقيم شائع'], [0, 1, 0, 1], ['Books that explore tides help sailors.', 'جملة موصولة مقيّدة بـ that بلا فواصل', 'Books, that explore tides, help sailors.', 'وضع فواصل قبل وبعد that المقيّدة', 'Fez, Morocco; Tunis, Tunisia; and Oslo, Norway.', 'فصل مركبات المدن والدول بفاصلة منقوطة', 'Includes: rain boots, flares, and compasses.', 'وضع نقطتين مباشرة بعد فعل أو حرف جر ناقص']]
  ],
};

function expandChapterItems(topicId, recipe) {
  const [titleEn, titleAr, qcDefs, ordItems, catDef] = recipe;
  const items = [];
  // 7 crisp conceptual QC items (spread target a: 0,1,2,3 across chapters cleanly)
  qcDefs.forEach(([q, qa, cor, corAr, dists], idx) => {
    items.push(makeQc(
      `${titleEn} · Drill ${idx + 1}`,
      `${titleAr} · تدريب ${idx + 1}`,
      q,
      qa,
      cor,
      corAr,
      dists,
      (idx + topicId.length) % 4,
      `Focus cleanly on ${titleEn}: "${cor}" satisfies structural proof without falling for surface traps.`,
      `يركّز هذا التدريب على قاعدة (${titleAr})؛ فالإجابة (${corAr}) تستوفي الشرط البنائي بدقة.`
    ));
  });
  // Item 8: ord workflow sequence
  items.push(makeOrd(
    `${titleEn} · Protocol Order`,
    `${titleAr} · ترتيب خطوات الحل`,
    `Order the 4-step standard solving sequence for ${titleEn}:`,
    `رتّب الخطوات الأربع المنهجية للحل في مهارة (${titleAr}):`,
    ordItems.map((x) => x[0]),
    ordItems.map((x) => x[1]),
    `Following this exact 4-step verification workflow eliminates impulsive distractor clicks cleanly.`,
    `اتباع هذا التسلسل المنطقي المكون من أربع خطوات يحسم الحل الصحيح ويمنع الأخطاء السريعة.`
  ));
  // Item 9: cat classifier
  const [[cA, cAAr, cB, cBAr], catIdxList, flatItems] = catDef;
  const catObjs = [];
  for (let k = 0; k < 4; k++) {
    catObjs.push({
      s: flatItems[k * 2],
      s_ar: flatItems[k * 2 + 1],
      cat: catIdxList[k],
    });
  }
  items.push(makeCat(
    `${titleEn} · Diagnostic Classifier`,
    `${titleAr} · تصنيف الأنماط والمصائد`,
    `Classify each case cleanly between (${cA}) and (${cB}):`,
    `صنّف كل نموذج بدقة بين الفئة الأولى (${cAAr}) والفئة الثانية (${cBAr}):`,
    [cA, cB],
    [cAAr, cBAr],
    catObjs,
    `Correctly separating ${cA} vs. ${cB} prevents the highest-frequency distractors across real exams.`,
    `التفريق الحاسم بين الفئتين يحميك من أكثر المشتتات انتشاراً في الاختبار الحقيقي.`
  ));
  // Item 10: precision check QC with different key offset
  items.push(makeQc(
    `${titleEn} · Rapid Verification Audit`,
    `${titleAr} · تدقيق التحقق السريع`,
    `Before locking any high-stakes item under ${titleEn}, which verification check guarantees the cleanest final confirmation?`,
    `قبل تثبيت إجابتك في أسئلة (${titleAr})، ما فحص التحقق الحاسم لتأكيد الصواب واستبعاد المشتت الخفي؟`,
    `Confirm both text/grammar rule compliance AND elimination of the 3 remaining options’ specific flaws`,
    `التحقق من استيفاء القاعدة النصية والنحوية مع تعيين الخطأ المحدد في البدائل الثلاثة الأخرى`,
    [
      ['Trust initial hunch without checking remaining choices', 'الاكتفاء بالانطباع الأول دون فحص البدائل'],
      ['Select whichever answer shares the longest word count', 'اختيار الجملة الأطول عدد كلمات'],
      ['Switch choice right before bell without passage anchor', 'تغيير الإجابة عشوائياً بلا سند من النص'],
    ],
    (topicId.charCodeAt(0) + 2) % 4,
    `Verifying BOTH why the winner fits and why all three distractors fail drives near-100% reliability in ${titleEn}.`,
    `الجمع بين إثبات صحة الإجابة المختارة وتعيين عيب كل مشتت يضمن أعلى موثوقية في هذا المحور.`
  ));
  return items;
}

function stripTags(html) {
  return String(html || '').replace(/<[^>]+>/g, '').trim();
}

function buildFlashcardsFromContent(trackId) {
  const metaPath = path.join(ROOT, 'content', trackId, '_meta.json');
  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  const cards = [];
  for (const chId of meta.chapterOrder) {
    const ch = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', trackId, `${chId}.json`), 'utf8'));
    const chCards = [];
    const seenFront = new Set();
    const pushCard = (tag, f, fAr, b, bAr) => {
      const fClean = stripTags(f).replace(/^[●📐💡⚠️🔍]\s*/u, '').trim();
      const fArClean = stripTags(fAr || fClean).replace(/^[●📐💡⚠️🔍]\s*/u, '').trim();
      const bStr = String(b || '').trim();
      const bArStr = String(bAr || bStr).trim();
      if (!fClean || !bStr || seenFront.has(fClean.toLowerCase())) return;
      seenFront.add(fClean.toLowerCase());
      chCards.push({
        id: `${trackId}:${chId}:${tag}:${cards.length + chCards.length}`,
        ch: chId,
        chEn: stripTags(ch.title.en),
        chAr: stripTags(ch.title.ar),
        tag,
        f: fClean,
        f_ar: fArClean,
        b: bStr,
        b_ar: bArStr,
      });
    };

    for (const blk of ch.content.blocks || []) {
      if (blk.kind === 'callout' && ['def', 'thm', 'pf', 'tip', 'warn'].includes(blk.style)) {
        const tag = blk.style === 'def' ? 'Definition' : (blk.style === 'thm' ? 'Theorem' : (blk.style === 'tip' ? 'Strategy' : 'Rule'));
        pushCard(tag, blk.label.en, blk.label.ar, blk.body.en, blk.body.ar);
      } else if (blk.kind === 'cards' && Array.isArray(blk.items)) {
        for (const it of blk.items) {
          if (it && it.label && it.value) {
            pushCard('Key Rule', it.label.en, it.label.ar, it.value.en, it.value.ar);
          }
        }
      }
    }
    for (const blk of ch.content.blocks || []) {
      if (chCards.length >= 6) break;
      if (blk.kind === 'table' && Array.isArray(blk.rows)) {
        for (const row of blk.rows) {
          if (chCards.length >= 6) break;
          if (!Array.isArray(row) || row.length < 3) continue;
          const col0 = row[0] && row[0].en ? row[0] : null;
          const col1 = row[1] && row[1].en ? row[1] : null;
          const colLast = row[row.length - 1] && row[row.length - 1].en ? row[row.length - 1] : null;
          if (!col0 || !col1 || !colLast) continue;
          pushCard(
            'Trap Check',
            `${col0.en} (${col1.en})`,
            `${col0.ar || col0.en} (${col1.ar || col1.en})`,
            colLast.en,
            colLast.ar || colLast.en
          );
        }
      }
    }
    cards.push(...chCards.slice(0, 6));
  }
  const outDir = path.join(ROOT, 'public', 'data', 'flashcards');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, `${trackId}.json`), JSON.stringify(cards), 'utf8');
  console.log(`✅ Built public/data/flashcards/${trackId}.json (${cards.length} bilingual flashcards)`);
}

function main() {
  const tracks = {
    satrw: ['satrw-about', 'satrw-words-context', 'satrw-structure-purpose', 'satrw-central-ideas', 'satrw-evidence-inf', 'satrw-conventions-bounds', 'satrw-conventions-forms', 'satrw-rhetorical-trans'],
    acter: ['acter-about', 'acter-sentence-struct', 'acter-punctuation', 'acter-usage-style', 'acter-production-org', 'acter-key-ideas', 'acter-craft-structure', 'acter-integration-paired'],
    estlw: ['estlw-about', 'estlw-reading-ideas', 'estlw-reading-evidence', 'estlw-reading-rhetoric', 'estlw-reading-paired', 'estlw-writing-expression', 'estlw-writing-conventions', 'estlw-writing-punctuation'],
  };

  for (const [trackId, chIds] of Object.entries(tracks)) {
    const blocks = [];
    for (const chId of chIds) {
      const items = expandChapterItems(chId, CHAPTER_RECIPES[chId]);
      blocks.push(`D[${JSON.stringify(chId)}] = ${JSON.stringify(items, null, 2)};`);
    }
    const header = `/* Interactive Practice data for /${trackId}/ - 80 bilingual activities across all 8 chapters. */\n(window.__ixData = window.__ixData || []).push(function (D) {\n`;
    fs.writeFileSync(path.join(ROOT, 'src', 'scripts', 'ix-data', `${trackId}.js`), header + blocks.join('\n') + '\n});\n', 'utf8');
    console.log(`✅ Built src/scripts/ix-data/${trackId}.js (${chIds.length * 10} activities)`);
    buildFlashcardsFromContent(trackId);
  }
}

main();
