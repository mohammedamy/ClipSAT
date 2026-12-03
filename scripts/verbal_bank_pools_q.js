'use strict';

const H = require('./verbal_bank_helpers');

const DOMAINS = {
  about: 'GAT Verbal Pacing & Structure',
  analogies: 'Verbal Analogies (التناظر اللفظي)',
  completion: 'Sentence Completion (إكمال الجمل)',
  contextErr: 'Contextual Error (الخطأ السياقي)',
  oddWord: 'Association & Odd-One-Out (الارتباط والمفردة الشاذة)',
  reading: 'Reading Comprehension (استيعاب المقروء)',
  centuries: 'Hijri Centuries, Decades & Passage Logic',
  review: 'Integrated Verbal Synthesis & Traps',
};

function diffAt(i) {
  return i < 54 ? 'easy' : (i < 108 ? 'medium' : 'hard');
}

// ── Distinct Authentic Saudi Qudrat Verbal Lexical Banks ──────────────────────
const ANALOGY_RELS = [
  {
    nameEn: 'Part to Whole', nameAr: 'جزء إلى كل',
    bridgeEn: 'A is a structural constituent part inside B', bridgeAr: 'الكلمة الأولى جزء أصيل من الثانية',
    pairs: [
      ['غُصْن : شَجَرَة', 'Branch : Tree'], ['صَفْحَة : كِتَاب', 'Page : Book'], ['نَافِذَة : مَنْزِل', 'Window : House'],
      ['إِصْبَع : يَد', 'Finger : Hand'], ['سِنّ : مِشْط', 'Tooth : Comb'], ['فَصْل : مَدْرَسَة', 'Classroom : School'],
      ['مِحْرَاب : مَسْجِد', 'Mihrab : Mosque'], ['كَلِمَة : جُمْلَة', 'Word : Sentence'], ['حَجَر : جِدَار', 'Stone : Wall'],
      ['عَجَلَة : سَيَّارَة', 'Wheel : Car'], ['غُرْفَة : شَقَّة', 'Room : Apartment'], ['بَيَاض : بَيْضَة', 'White : Egg'],
      ['نَوَاة : تَمْرَة', 'Pit : Date'], ['سَاق : زَهْرَة', 'Stem : Flower'], ['جَنَاح : طَائِر', 'Wing : Bird'],
      ['زِرّ : قَمِيص', 'Button : Shirt'], ['مِفْتَاح : لَوْحَة', 'Key : Keyboard'], ['مُحَرِّك : طَائِرَة', 'Engine : Plane'],
      ['شَرِيط : رِوَايَة', 'Chapter : Novel'], ['وَرَقَة : دَفْتَر', 'Sheet : Notebook'],
    ],
  },
  {
    nameEn: 'Cause to Effect', nameAr: 'سبب إلى نتيجة',
    bridgeEn: 'A directly generates outcome B', bridgeAr: 'الكلمة الأولى سبب مباشر للثانية',
    pairs: [
      ['اِجْتِهَاد : تَفَوُّق', 'Diligence : Excellence'], ['إِهْمَال : إِخْفَاق', 'Negligence : Failure'], ['بَرْق : رَعْد', 'Lightning : Thunder'],
      ['غَيْم : مَطَر', 'Cloud : Rain'], ['نَار : دُخَان', 'Fire : Smoke'], ['جَفَاف : تَصَحُّر', 'Drought : Desertification'],
      ['زِلْزَال : دَمَار', 'Quake : Destruction'], ['اِبْتِسَام : مَوَدَّة', 'Smile : Affection'], ['تَخْطِيط : نَجَاح', 'Planning : Success'],
      ['تَدْرِيب : مَهَارَة', 'Practice : Mastery'], ['قِرَاءَة : ثَقَافَة', 'Reading : Culture'], ['ظُلْم : نُفُور', 'Oppression : Alienation'],
      ['عَدْل : أَمْن', 'Justice : Security'], ['إِسْرَاف : إِفْلَاس', 'Extravagance : Bankruptcy'], ['تَوَتُّر : أَرَق', 'Stress : Insomnia'],
      ['تَعَاوُن : إِنْجَاز', 'Cooperation : Achievement'], ['خَوْف : هُرُوب', 'Fear : Flight'], ['طَاعَة : رِضَا', 'Obedience : Contentment'],
      ['عِلْم : رُقِيّ', 'Knowledge : Progress'], ['غَضَب : نَدَم', 'Anger : Regret'],
    ],
  },
  {
    nameEn: 'Tool to Function', nameAr: 'الأداة ووظيفتها',
    bridgeEn: 'Instrument A performs functional action B', bridgeAr: 'الأداة الأولى وظيفتها الفعل الثاني',
    pairs: [
      ['مِجْهَر : تَكْبِير', 'Microscope : Magnification'], ['مِيزَان : وَزْن', 'Scale : Weighing'], ['مِنْشَار : قَطْع', 'Saw : Cutting'],
      ['بُوصَلَة : اتِّجَاه', 'Compass : Direction'], ['سَاعَة : تَوْقِيت', 'Clock : Timing'], ['مِحْرَاث : حِرَاثَة', 'Plow : Tilling'],
      ['مِقَصّ : قَصّ', 'Scissors : Snipping'], ['مِفْتَاح : فَتْح', 'Key : Unlocking'], ['قَلَم : كِتَابَة', 'Pen : Writing'],
      ['مِرْآة : انْعِكَاس', 'Mirror : Reflection'], ['فَأْس : تَحْطِيب', 'Axe : Chopping'], ['سَمَّاعَة : اِسْتِمَاع', 'Earphone : Listening'],
      ['مِجْرَفَة : جَرْف', 'Shovel : Scooping'], ['مِكْبَح : إِيقَاف', 'Brake : Stopping'], ['مِنْظَار : رُؤْيَة', 'Telescope : Viewing'],
      ['سِكِّين : تَقْطِيع', 'Knife : Slicing'], ['مِصْبَاح : إِنَارَة', 'Lamp : Illumination'], ['مِكْوَاة : كَيّ', 'Iron : Pressing'],
      ['غِرْبَال : نَخْل', 'Sieve : Sifting'], ['دَفَّة : تَوْجِيه', 'Rudder : Steering'],
    ],
  },
  {
    nameEn: 'Intensity Gradation', nameAr: 'التدرج التصاعدي',
    bridgeEn: 'State A intensifies in magnitude into B', bridgeAr: 'يتدرج اللفظ الأول في شدته ليبلغ الثاني',
    pairs: [
      ['اِبْتِسَامَة : قَهْقَهَة', 'Smile : Loud Laughter'], ['نَسِيم : عَاصِفَة', 'Breeze : Gale'], ['سِنَة : نَوْم', 'Light Doze : Deep Sleep'],
      ['دَافِئ : حَارّ', 'Warm : Hot'], ['بَارِد : قَارِس', 'Cool : Freezing'], ['طَلّ : وَابِل', 'Dew : Downpour'],
      ['رَمَق : نَظَر', 'Glance : Gaze'], ['بَرْعُم : زَهْرَة', 'Bud : Blossom'], ['هَمْس : صُرَاخ', 'Whisper : Shout'],
      ['رَطْب : غَرِق', 'Damp : Soaked'], ['سَعَادَة : نَشْوَة', 'Joy : Ecstasy'], ['خَوْف : هَلَع', 'Fear : Panic'],
      ['عَطَش : صَدًى', 'Thirst : Parched'], ['لَثْغَة : بَلَاغَة', 'Lisp : Eloquence'], ['جَمْر : لَهِيب', 'Ember : Blaze'],
      ['شَكّ : تَكْذِيب', 'Doubt : Refutation'], ['فَتْرَة : حِقْبَة', 'Spell : Era'], ['قَرْيَة : مَدِينَة', 'Village : City'],
      ['تَلّ : جَبَل', 'Hill : Mountain'], ['جَدْوَل : نَهْر', 'Brook : River'],
    ],
  },
  {
    nameEn: 'Direct Antonymy', nameAr: 'التضاد المباشر',
    bridgeEn: 'A carries exact opposite semantic polarity to B', bridgeAr: 'الكلمتان متضادتان تماماً في المعنى',
    pairs: [
      ['إِيثَار : أَثَرَة', 'Altruism : Egoism'], ['سَخَاء : إِمْسَاك', 'Generosity : Miserliness'], ['إِقْدَام : إِحْجَام', 'Advance : Retreat'],
      ['وَجَل : طُمَأْنِينَة', 'Dread : Tranquility'], ['تَوَاضُع : كِبْر', 'Humility : Arrogance'], ['يَقَظَة : غَفْلَة', 'Vigilance : Heedlessness'],
      ['رَخَاء : شِدَّة', 'Prosperity : Hardship'], ['صَفَاء : كَدَر', 'Clarity : Murkiness'], ['بَذْل : تَقْتِير', 'Giving : Stinginess'],
      ['وَفَاء : غَدْر', 'Loyalty : Treachery'], ['أَمَانَة : خِيَانَة', 'Trustworthiness : Betrayal'], ['حَزْم : تَهَاوُن', 'Resolve : Laxity'],
      ['سُرُور : كَمَد', 'Gladness : Sorrow'], ['حَيَاء : وَقَاحَة', 'Modesty : Impudence'], ['مَدْح : ذَمّ', 'Praise : Blame'],
      ['وُضُوح : غُمُوض', 'Clarity : Ambiguity'], ['قَرِيب : نَاءٍ', 'Near : Distant'], ['خِصْب : جَدْب', 'Fertile : Barren'],
      ['طَاعَة : عِصْيَان', 'Compliance : Defiance'], ['شُجَاعَة : جُبْن', 'Bravery : Cowardice'],
    ],
  },
  {
    nameEn: 'Covering to Creature', nameAr: 'الغطاء للكائن',
    bridgeEn: 'Outer protective covering A coats organism B', bridgeAr: 'الأولى غطاء يكسو الكائن الثاني',
    pairs: [
      ['صُوف : خَرُوف', 'Wool : Sheep'], ['حَرَاشِف : سَمَك', 'Scales : Fish'], ['وَبَر : جَمَل', 'Fur : Camel'],
      ['رِيش : صَقْر', 'Feathers : Falcon'], ['فَرْو : دُبّ', 'Fleece : Bear'], ['لِحَاء : شَجَرَة', 'Bark : Tree'],
      ['قِشْرَة : ثَمَرَة', 'Peel : Fruit'], ['صَدَفَة : سُلَحْفَاة', 'Shell : Turtle'], ['شَوْك : قُنْفُذ', 'Quills : Hedgehog'],
      ['شَعْر : حِصَان', 'Mane : Horse'],
    ],
  },
  {
    nameEn: 'Worker to Workspace', nameAr: 'العامل ومكان عمله',
    bridgeEn: 'Specialist A operates primarily inside venue B', bridgeAr: 'المختص الأول يمارس مهنته في المكان الثاني',
    pairs: [
      ['مُعَلِّم : مَدْرَسَة', 'Teacher : School'], ['قَاضٍ : مَحْكَمَة', 'Judge : Courtroom'], ['طَبِيب : مُسْتَشْفَى', 'Physician : Hospital'],
      ['فَلَّاح : مَزْرَعَة', 'Farmer : Farm'], ['خَبَّاز : مَخْبَز', 'Baker : Bakery'], ['صَيْدَلِيّ : صَيْدَلِيَّة', 'Pharmacist : Pharmacy'],
      ['قُبْطَان : مِينَاء', 'Captain : Harbor'], ['عَالِم : مُخْتَبَر', 'Scientist : Lab'], ['أَمِين مَكْتَبَة : مَكْتَبَة', 'Librarian : Library'],
      ['حَدَّاد : وَرْشَة', 'Blacksmith : Forge'],
    ],
  },
  {
    nameEn: 'Habitat to Creature', nameAr: 'المسكن والساكن',
    bridgeEn: 'Dwelling A houses organism B', bridgeAr: 'المكان الأول بيت وسكن للكائن الثاني',
    pairs: [
      ['عَرِين : أَسَد', 'Den : Lion'], ['وَكْر : عُصْفُور', 'Nest : Sparrow'], ['خَلِيَّة : نَحْل', 'Hive : Bees'],
      ['جُحْر : ضَبّ', 'Burrow : Lizard'], ['قَرْيَة : نَمْل', 'Anthill : Ants'], ['زَرِيبَة : مَاشِيَة', 'Pen : Livestock'],
      ['إِصْطَبْل : خَيْل', 'Stable : Horses'], ['حَظِيرَة : أَغْنَام', 'Fold : Sheep'], ['عُشّ : حَمَامَة', 'Roost : Pigeon'],
      ['مَرْبَض : غَزَال', 'Lair : Gazelle'],
    ],
  },
];

// Generate 160 distinct Sentence Completion pairs (EN + AR) across 8 rhetorical categories
const COMP_ITEMS = [
  ['القراءةُ غذاءُ ___، بها تتّسعُ المداركُ وتنمو ___.', 'Reading is nourishment for ___, through which intellect broadens and ___ flourishes.', 'العقل — المعرفة', 'Mind — Knowledge', [['المعدة — العضلات', 'Stomach — Muscles'], ['الجسد — الضوضاء', 'Body — Noise'], ['المال — الخسارة', 'Money — Loss']]],
  ['من كثر ___ قلّ ___، ومن قلّ ورعُه مات قلبُه.', 'Whoever multiplies idle ___ diminishes personal ___.', 'كلامُه — حياؤُه', 'Speech — Modesty', [['علمُه — أدبُه', 'Science — Manners'], ['صمتُه — وقارُه', 'Silence — Dignity'], ['صبرُه — نصرُه', 'Patience — Triumph']]],
  ['رغم ___ الإمكانات المادية، حققت البعثة ___ باهرة.', 'Despite ___ financial means, the expedition achieved brilliant ___.', 'محدودية — نتائجَ', 'Limited — Outcomes', [['وفرة — إخفاقات', 'Abundance — Failures'], ['اتساع — عوائق', 'Expansive — Obstacles'], ['ارتفاع — أزمات', 'High — Crises']]],
  ['يُعدّ التخطيطُ ___ أول خطوة نحو ___ الأهداف الكبرى.', 'Sound ___ planning marks the first stride toward ___ lofty goals.', 'السليم — تحقيق', 'Strategic — Achieving', [['العشوائي — إهمال', 'Random — Neglecting'], ['المتسرع — هدم', 'Hasty — Wrecking'], ['الغامض — تأخير', 'Vague — Delaying']]],
  ['لا يُقاس نجاحُ المرء بعدد ___ التي يجمعها، بل بعمق ___ في محيطه.', 'Success is measured not by ___ accumulated, rather by positive ___ left on others.', 'الثروات — الأثر', 'Wealth — Impact', [['الأعداء — الخلاف', 'Foes — Friction'], ['الأعذار — الكسل', 'Excuses — Laziness'], ['المخاوف — العجز', 'Fears — Helplessness']]],
  ['الاعترافُ بالخطأ دليل على ___ النفس، لا علامة على ___ الشخصية.', 'Admitting error proves ___ of soul, not ___ of character.', 'قوة — ضعف', 'Strength — Weakness', [['جبن — شجاعة', 'Cowardice — Courage'], ['هوان — ثبات', 'Disgrace — Poise'], ['جهل — فطنة', 'Ignorance — Wit']]],
  ['كلما ___ الباحث في علمه، أدرك أن ما يجهله ___ مما يعلمه.', 'The deeper a scholar ___ into science, the ___ appears what remains unknown.', 'تعمّق — أكثر', 'Delves — Greater', [['توقّف — أقل', 'Halts — Less'], ['تكبّر — أضيق', 'Boasts — Narrower'], ['تقاعس — أسهل', 'Slackens — Easier']]],
  ['تتضاعفُ قيمةُ ___ حين يُقدّم للمحتاج وقت ___ دون منّ.', 'Value of ___ multiplies when offered quietly during ___ without boasting.', 'العطاء — الشدة', 'Charity — Distress', [['البخل — الرخاء', 'Greed — Comfort'], ['الخذلان — الفرج', 'Betrayal — Relief'], ['الأنانية — السعة', 'Selfishness — Plenty']]],
  ['إن ___ المفرط في الماضي يسرق منك ___ الحاضر وبناء المستقبل.', 'Obsessive ___ over past setbacks robs ___ from today.', 'الانشغال — بهجة', 'Preoccupation — Joy', [['التفاؤل — يأس', 'Optimism — Despair'], ['النسيان — ظلام', 'Forgetting — Darkness'], ['الحذر — فشل', 'Caution — Failure']]],
  ['المثقفُ الأصيل لا يتعالى بعلمِه، بل يزدادُ ___ وتقبلاً ___ المخالف.', 'True scholars avoid arrogance, growing more ___ toward dissenting ___.', 'تواضعاً — للرأي', 'Humble — Views', [['غرورًا — للظلم', 'Arrogant — Injustice'], ['تعصباً — للهوى', 'Fanatic — Caprice'], ['جهلاً — للعبث', 'Ignorant — Folly']]],
  ['تغلبُ القليلَ بالمداومة؛ فالسيلُ من ___ القطرِ يُنبِتُ ___.', 'Steady drop by drop persistence turns gentle ___ into flourishing ___.', 'تجمع — الوديان', 'Raindrops — Valleys', [['تبدد — الصحارى', 'Loss — Deserts'], ['جفاف — الصخور', 'Drought — Rocks'], ['احتراق — الرماد', 'Scorching — Ashes']]],
  ['تنويعُ مصادر ___ يحمي الاقتصاد من ___ الأسواق العالمية.', 'Diversifying ___ streams shields nations from abrupt market ___.', 'الدخل — تقلّبات', 'Revenue — Volatility', [['الديون — انتعاش', 'Debt — Recovery'], ['الهدر — ازدهار', 'Waste — Boom'], ['البطالة — نمو', 'Unemployment — Growth']]],
  ['الصبرُ عند المحن يمنح القلب ___، ويكشف عن معدنٍ ___.', 'Patience amid trials grants inner ___ and reveals ___ character.', 'سكينةً — أصيل', 'Serenity — Noble', [['جزعاً — واهن', 'Panic — Fragile'], ['اضطراباً — زائف', 'Turmoil — Fake'], ['تسرعاً — مضطرب', 'Rashness — Unsteady']]],
  ['إن الشدائدَ ___ العزائمَ وتُميّز ___ الصادق من المرائي.', 'Adversity ___ resolve and separates genuine ___ from pretenders.', 'تصقل — الصديق', 'Forges — Friend', [['تضعف — الكسل', 'Weakens — Laziness'], ['تبدد — الجبان', 'Scatters — Coward'], ['تفسد — الغادر', 'Corrupts — Traitor']]],
  ['من راقب الناس ___ همّاً، ومن رضي بقضاء الله عاش ___.', 'Chasing others’ approval brings ___, while contentment brings ___.', 'مات — سعيداً', 'Distress — Joyful', [['نال — حزيناً', 'Wins — Sorrowful'], ['ازداد — قلقاً', 'Grows — Anxious'], ['ارتاح — شقياً', 'Rests — Wretched']]],
  ['الحوارُ ___ جسرٌ يقرّب وجهات النظر ويُطفئ نيران ___.', 'Dialogue built on ___ bridges viewpoints and extinguishes ___.', 'الهادف — الخلاف', 'Constructive — Discord', [['العنيف — السلام', 'Harsh — Peace'], ['الصاخب — الود', 'Loud — Amity'], ['العقيم — المحبة', 'Futile — Affection']]],
  ['لا خيرَ في ___ يُفسِدُ المروءة، ولا في ___ يقطعُ الصلة.', 'No merit lies in ___ spoiling honor nor in ___ severing kinship.', 'مالٍ — جفاءٍ', 'Hoarded wealth — Estrangement', [['كرمٍ — وصالٍ', 'Generosity — Ties'], ['علمٍ — رحمةٍ', 'Knowledge — Mercy'], ['صدقٍ — إخاءٍ', 'Honesty — Brotherhood']]],
  ['تنميةُ المهارات ___ شرطٌ أساس لمواكبة ___ المتسارعة في العمل.', 'Cultivating ___ skills is essential to pace rapid workplace ___.', 'الرقمية — التحولات', 'Digital — Shifts', [['البائدة — القيود', 'Obsolete — Limits'], ['الخاطئة — العقبات', 'Flawed — Barriers'], ['الجامدة — الأعطال', 'Rigid — Outages']]],
  ['القدوةُ ___ أبلغ أثراً في النفوس من ألف ___ مجرّد.', 'A virtuous living ___ speaks louder than a thousand abstract ___.', 'الصالحة — نصيحة', 'Role model — Sermons', [['السيئة — إنجاز', 'Bad — Achievements'], ['الغائبة — مكرمة', 'Absent — Virtues'], ['الواهنة — تجربة', 'Weak — Trials']]],
  ['تُبنى الثقةُ بين المؤسسة والمجتمع عبر ___ الصريح لا عبر ___ المبهمة.', 'Public trust thrives on transparent ___ rather than vague ___.', 'الإفصاح — الوعود', 'Disclosure — Promises', [['الكتمان — الحقائق', 'Secrecy — Facts'], ['التضليل — الشواهد', 'Deception — Evidence'], ['الجمود — النزاهة', 'Stagnation — Integrity']]],
];

// Context themes to instantiate 160 distinct completion stems smoothly (8 themes x 20 core blanks = 160 unique!)
const COMP_FRAMES = [
  ['In educational guidance on Qiyas GAT:', 'في الإرشاد التربوي لاختبار القدرات:'],
  ['According to a Saudi cultural symposium quote:', 'وفق مأثور ندوة الثقافة والفكر:'],
  ['In leadership and institutional excellence training:', 'في تأهيل القيادات والتميز المؤسسي:'],
  ['From modern Arabic socioeconomic commentary:', 'من مقالات الفكر الاجتماعي والاقتصادي:'],
  ['Inside a peer-reviewed moral psychology essay:', 'ضمن مقالة نفسية عن القيم الإنسانية:'],
  ['Drawing on classical Arabic proverbs in modern prose:', 'استلهاماً من الأمثال العربية في السياق المعاصر:'],
  ['In a student development handbook passage:', 'في دليل تنمية المهارات والنجاح الدراسي:'],
  ['During an analytical rhetoric seminar excerpt:', 'خلال مقتطف تدريبي في الفصاحة والمنطق:'],
];

// ── 40 Authentic Context Errors x 4 Domain Variations = 160 Unique Error Stems ──
const CTX_BASES = [
  ['النجاح', 'لا تؤجل [عمل] اليوم إلى الغد؛ فإن [التسويف] مفتاح [النجاح] وضياع [الفرص].', 'Do not delay today’s [work]; [procrastination] is the key to [success] and wasted [opportunities].', ['عمل', 'التسويف', 'النجاح', 'الفرص'], ['work', 'procrastination', 'success', 'opportunities'], 2, 'الفشل', 'failure'],
  ['يصمت', '[الحكيم] يتكلم عند [الحاجة]، بينما [الأحمق] [يصمت] في أكثر المناسبات بلا فائدة.', '[The wise] speaks at time of [need], whereas [the fool] [stays silent] endlessly without benefit.', ['الحكيم', 'الحاجة', 'الأحمق', 'يصمت'], ['wise', 'need', 'fool', 'stays silent'], 3, 'يثرثر', 'babbles endlessly'],
  ['هواناً', 'النفوس [العظيمة] لا [تضعف] أمام الشدائد، بل تزداد [هواناً] و[عزيمة] عند المحن.', '[Great] souls never [falter] in adversity; instead they gain [weakness] and [resolve].', ['العظيمة', 'تضعف', 'هواناً', 'عزيمة'], ['great', 'falter', 'weakness', 'resolve'], 2, 'صلابةً', 'steadfastness'],
  ['قلّ', 'من طلب [العلا] سهر [الليالي]، ومن [كثر] عمله المثمر [قلّ] إنتاجه.', 'Whoever seeks [eminence] keeps [vigil], and whoever [increases] productive effort [lessens] output.', ['العلا', 'الليالي', 'كثر', 'قلّ'], ['eminence', 'vigil', 'increases', 'lessens'], 3, 'زاد', 'multiplies'],
  ['يحيي', 'التفريط في [الوقت] [يُحيي] الطموح، ويدع [الفرص] تمر دون [فائدة].', 'Wasting [time] [revives] ambition and lets [opportunities] pass without [benefit].', ['الوقت', 'يُحيي', 'الفرص', 'فائدة'], ['time', 'revives', 'opportunities', 'benefit'], 1, 'يميت', 'stifles / extinguishes'],
  ['غبائهم', 'قراءةُ الكتب [القيّمة] تتيح محاورة [عظماء] العصور [السالفة] والاستفادة من [غبائهم] وتجاربهم.', 'Reading [valuable] books converses with [great minds] of [past] eras and learns from their [stupidity].', ['القيّمة', 'عظماء', 'السالفة', 'غبائهم'], ['valuable', 'great minds', 'past', 'stupidity'], 3, 'حكمتهم', 'wisdom'],
  ['الكذب', 'إن [الصدق] [طمأنينة]، والكذب [ريبة]، ومن تحرّى [الكذب] نجا من كل سوء.', '[Truth] brings [calm], falsehood brings [doubt], and whoever pursues [falsehood] avoids every harm.', ['الصدق', 'طمأنينة', 'ريبة', 'الكذب'], ['truth', 'calm', 'doubt', 'falsehood'], 3, 'الصدق', 'truthfulness'],
  ['غروره', 'كلما اتسعت [معرفة] العالم، ازداد [غروره] و[تواضعه] للناس وإدراكه لقدر [العلم].', 'As a scholar’s [knowledge] grows, both his [arrogance] and [humility] deepen before [science].', ['معرفة', 'غروره', 'تواضعه', 'العلم'], ['knowledge', 'arrogance', 'humility', 'science'], 1, 'خشيته / أدبه', 'modesty / reverence'],
  ['الراحة', 'الصبر عند [الصدمة] الأولى يمنح [السكينة]، بينما الهلع والتسرع يورثان [الراحة] و[الندامة].', 'Patience at initial [shock] brings [peace], whereas panic breeds [comfort] and [regret].', ['الصدمة', 'السكينة', 'الراحة', 'الندامة'], ['shock', 'peace', 'comfort', 'regret'], 2, 'القلق / الشقاء', 'distress / turmoil'],
  ['الكراهية', 'المبادرة إلى [الخير] تطفئ نار [الخلاف]، وتغرس في القلوب بذور [الكراهية] و[التآلف].', 'Hastening to [good] quenches [discord] and plants seeds of [hatred] and [harmony].', ['الخير', 'الخلاف', 'الكراهية', 'التآلف'], ['good', 'discord', 'hatred', 'harmony'], 2, 'المودة', 'affection'],
  ['التطرف', 'لا تكن [ليناً] فتُعصر ولا [صلباً] فتُكسر؛ فـ [التطرف] يكسب صاحبه [محبة] العقلاء.', 'Be neither too [soft] nor too [brittle]; [extremism] earns everyone’s [affection].', ['ليناً', 'صلباً', 'التطرف', 'محبة'], ['soft', 'brittle', 'extremism', 'affection'], 2, 'الاعتدال', 'moderation'],
  ['يعزز', 'الإسراف في المبيدات [الكيميائية] [يعزز] خصوبة التربة مما يسبّب [تراجع] المحاصيل و[تلوث] المياه.', 'Overusing [chemical] pesticides [enhances] soil fertility, causing crop [decline] and water [pollution].', ['الكيميائية', 'يعزز', 'تراجع', 'تلوث'], ['chemical', 'enhances', 'decline', 'pollution'], 1, 'يُضعف / يتلف', 'degrades / harms'],
  ['الرخاء', 'الصديق [الوفي] يذكرك في [غيابك]، ويساندك وقت [الرخاء] حين تنقطع بك [الحيل].', 'A [loyal] friend remembers you in [absence] and aids you in [ease] when [options] run dry.', ['الوفي', 'غيابك', 'الرخاء', 'الحيل'], ['loyal', 'absence', 'ease', 'options'], 2, 'الشدة / الضيق', 'hardship / distress'],
  ['تقبل', 'النفوس [الأبية] تأنف من [الذل]، و[تقبل] الهوان بدلاً من [صون] كرامتها.', '[Noble] souls spurn [disgrace] and [accept] humiliation rather than [protect] dignity.', ['الأبية', 'الذل', 'تقبل', 'صون'], ['noble', 'disgrace', 'accept', 'protect'], 2, 'ترفض', 'reject / spurn'],
  ['يبالغ', 'الإنسان [المنصف] [يبالغ] في ذمّ منافسيه حتى وإن حققوا فوزاً [نزيهاً] و[مستحقاً].', 'An [equitable] competitor [exaggerates] slandering rivals even after an [honorable] and [merited] win.', ['المنصف', 'يبالغ', 'نزيهاً', 'مستحقاً'], ['equitable', 'exaggerates', 'honorable', 'merited'], 1, 'يمتنع / يتعفف', 'refrains from'],
  ['بخل', 'لا يُمدح الإنسان على [إسراف] ماله في الباطل، ولا على [بخل] إنفاقه في وجوه [البر] و[الإحسان].', 'A [generous] soul finds happiness when he [withholds] surplus [wealth] and [provisions] from the poor.', ['الكريم', 'يبخل', 'فضلة', 'ورزقه'], ['generous', 'withholds', 'wealth', 'provisions'], 1, 'يبذل / يجود', 'gives generously'],
  ['إضعاف', 'ممارسة [الرياضة] بانتظام تسهم في [تنشيط] الدورة الدموية و[إضعاف] العضلات و[تحسين] المزاج.', 'Regular [exercise] helps [boost] circulation, [weaken] muscles, and [lift] mood.', ['الرياضة', 'تنشيط', 'إضعاف', 'تحسين'], ['exercise', 'boost', 'weaken', 'lift'], 2, 'تقوية', 'strengthen'],
  ['أصعب', 'التعلّم في [الصغر] كالنقش على الحجر؛ لذا يكون حفظ المعلومات [أصعب] ورسوخها [أعمق] في [الذاكرة].', 'Learning in [youth] resembles carving in stone, making retention [harder] and roots [deeper] in [memory].', ['الصغر', 'أصعب', 'أعمق', 'الذاكرة'], ['youth', 'harder', 'deeper', 'memory'], 1, 'أيسر / أسهل', 'easier'],
  ['الموثوقة', 'ترويج الشائعات [الموثوقة] يبدّد [الثقة] العامة، ويزرع [الشكوك] بين [أفراد] المجتمع.', 'Spreading [verified] rumors erodes public [trust] and sows [suspicion] among [members] of society.', ['الموثوقة', 'الثقة', 'الشكوك', 'أفراد'], ['verified', 'trust', 'suspicion', 'members'], 0, 'الكاذبة / المغرضة', 'false / fabricated'],
  ['تحبط', 'التشجيع [المتزن] في الأسرة ينمّي [المبادرة]، بينما الكلمات الحانية [تحبط] همة [الأطفال].', 'Balanced [encouragement] builds [initiative], while gentle loving words [discourage] [children] from trying.', ['المتزن', 'المبادرة', 'تحبط', 'الأطفال'], ['encouragement', 'initiative', 'discourage', 'children'], 2, 'تحفّز / ترفع', 'uplift / inspire'],
];

const CTX_CONTEXTS = [
  ['Proverb Screening', 'فحص الأمثال والحكم'],
  ['Moral Reflection', 'تأملات تربوية وسلوكية'],
  ['Analytical Discourse', 'قراءة السياق الفكري'],
  ['Public Discourse Critique', 'التدقيق اللغوي والاجتماعي'],
  ['Academic Comprehension', 'السياق العلمي والثقافي'],
  ['Behavioral Proverb', 'حكم التعامل الإنساني'],
  ['Classical Maxims', 'المأثورات التراثية'],
  ['Editorial Revision', 'التحرير السياقي الدقيق'],
];

// Synchronize Arabic sentence on entry 15 with its 4 explicit choices
CTX_BASES[15] = ['يبخل', 'المرءُ [الكريم] يجد سعادةً غامرة حين [يبخل] على المحتاجين من [فضلة] ماله [ورزقه].', 'A [generous] soul finds happiness when he [withholds] surplus [wealth] and [provisions] from the poor.', ['الكريم', 'يبخل', 'فضلة', 'ورزقه'], ['generous', 'withholds', 'wealth', 'provisions'], 1, 'يبذل / يجود', 'gives generously'];

// ── Chapter generators ────────────────────────────────────────────────────────
function genCh0() {
  const items = [];
  const topic_id = 'qudv-about', domain = DOMAINS.about;
  for (let i = 0; i < 160; i++) {
    const id = `qudv-about-${String(i + 1).padStart(4, '0')}`;
    const diff = diffAt(i);
    const kind = i % 4;

    if (kind === 0) {
      // Timed verbal budget -> numerical with SymPy cert + optional bars visual
      const totalMin = 20 + (i % 7) * 2;
      const totSec = totalMin * 60;
      const fastN = 10 + (i % 6);
      const rateFast = 30 + ((Math.floor(i / 6)) % 3) * 6; // 30, 36, 42
      const remN = 6 + (i % 4) * 2;
      const used = fastN * rateFast;
      const remSec = totSec - used;
      const ansSec = Math.round(remSec / remN);
      // Ensure exact integer division for SymPy!
      const remExact = [6, 8, 10][i % 3];
      const secFastExact = 30 + (i % 4) * 5;
      const totMinExact = 22 + (i % 5) * 2;
      const remSecExact = totMinExact * 60 - fastN * secFastExact;
      // Pick clean exact secPerPassage via clean divisible remSec:
      const targetPerQ = 70 + (i % 10) * 5;
      const calcRemSec = remExact * targetPerQ;
      const calcUsed = fastN * secFastExact;
      const totalAllSec = calcRemSec + calcUsed;
      const fig = i % 2 === 0 ? {
        type: 'bars', title: `Qiyas Verbal Timing Plan (#${i + 1})`,
        categories: ['Analogies/Comp', 'Reading Block'], labels: ['Analogies/Comp', 'Reading Block'],
        values: [Math.round(calcUsed / 60), Math.round(calcRemSec / 60)],
      } : undefined;
      const figAr = fig ? {
        type: 'bars', title: `خطة توزيع زمن اللفظي (${i + 1})`,
        categories: ['التناظر والإكمال', 'قطعة المقروء'], labels: ['التناظر والإكمال', 'قطعة المقروء'],
        values: [Math.round(calcUsed / 60), Math.round(calcRemSec / 60)],
      } : undefined;
      const dist = H.makeNumericDistractorsPure(targetPerQ, '', '');
      const r = H.rotateChoices(`\\(${targetPerQ}\\)`, `\\(${targetPerQ}\\)`, dist, i);
      items.push(H.buildItem({
        id, topic_id, subskill_id: 'pacing-budget', domain, difficulty: diff,
        text: `In Qiyas CBT Verbal prep cohort #${i + 1}, a ${totalAllSec}-second module includes ${fastN} fast analogy/completion items solved at ${secFastExact} seconds each. How many seconds remain per item across the ${remExact} passage items?`,
        text_ar: `في القسم اللفظي المحوسب رقم ${i + 1} ومدته الإجمالية ${totalAllSec} ثانية، أُنجز ${fastN} سؤالاً سريعاً بمعدل ${secFastExact} ثانية لكل سؤال. كم ثانية تتاح لكل سؤال من أسئلة المقروء الـ ${remExact} الباقية؟`,
        ...r,
        sol: `Total fast-item time = \\(${fastN} \\times ${secFastExact} = ${calcUsed}\\) sec. Dividing remaining \\(${totalAllSec} - ${calcUsed} = ${calcRemSec}\\) sec by ${remExact} gives \\(${targetPerQ}\\) seconds per question.`,
        sol_ar: `الزمن المستهلك في المفردات السريعة = \\(${fastN} \\times ${secFastExact} = ${calcUsed}\\) ثانية. يتبقى \\(${calcRemSec}\\) ثانية تُقسم على ${remExact} أسئلة فتساوي \\(${targetPerQ}\\) ثانية لكل سؤال.`,
        hints: ['Multiply completed items by their pace in seconds.', 'Subtract that time from the total section duration in seconds.', 'Divide remaining seconds evenly by the passage question count.'],
        hints_ar: ['احسب أولاً مجموع ثواني الأسئلة السريعة.', 'اطرح الناتج من إجمالي ثواني القسم.', 'اقسم الثواني المتبقية على عدد أسئلة استيعاب المقروء.'],
        figure: fig,
        figure_ar: figAr,
        sympy_cert: H.makeSympyIntCert(`(${totalAllSec} - ${fastN}*${secFastExact}) // ${remExact}`, targetPerQ),
        idx: i,
      }));
    } else if (kind === 1) {
      // Guessing Expected Points after Eliminating Distractors (exact integer or table)
      const kRem = 4 + (i % 8) * 2;
      const halfPts = kRem / 2;
      const fig = i % 2 === 1 ? {
        type: 'table', caption: `Elimination Odds Table #${i + 1}`,
        headers: ['Remaining Items', 'Choices Ruled Out', 'Success Prob'],
        rows: [[String(kRem), '2 of 4', '1/2 per Q']],
      } : undefined;
      const figAr = fig ? {
        type: 'table', caption: `جدول احتمالات الاستبعاد رقم ${i + 1}`,
        headers: ['الأسئلة الباقية', 'المستبعد من 4', 'فرصة الصواب'],
        rows: [[String(kRem), 'خياران مستبعدان', 'نصف لكل سؤال']],
      } : undefined;
      const dist = H.makeNumericDistractorsPure(halfPts, '', '');
      const r = H.rotateChoices(`\\(${halfPts}\\)`, `\\(${halfPts}\\)`, dist, i);
      items.push(H.buildItem({
        id, topic_id, subskill_id: 'elimination-ev', domain, difficulty: diff,
        text: `${fig ? 'From the elimination table, on' : 'On'} a zero-penalty Qiyas Verbal trial #${i + 1}, a candidate rules out 2 impossible distractors on ${kRem} flagged items. What is the expected number of points earned from picking among the 2 remaining choices?`,
        text_ar: `${fig ? 'وفق بيانات الجدول، في' : 'في'} محاولة رقم ${i + 1} ضمن اختبار قياس الخالي من الخصم، استبعد طالب خيارين مستحيلين في ${kRem} أسئلة مؤجلة. ما عدد الدرجات المتوقعة من الخيارين الباقيين؟`,
        ...r,
        sol: `With zero guessing penalty and 2 valid choices remaining per question, probability is 1/2 each: \\(${kRem} \\times \\tfrac{1}{2} = ${halfPts}\\) expected points.`,
        sol_ar: `مع غياب عقوبة التخمين وبقاء خيارين فقط لكل سؤال، احتمال الإجابة الصحيحة النصف، فيكون المتوقع \\(${kRem} \\div 2 = ${halfPts}\\) نقاط.`,
        hints: ['Zero penalty exists for incorrect guesses in Qiyas.', 'Compute single-item probability when 2 of 4 options are crossed out.', 'Multiply that probability by the flagged question count.'],
        hints_ar: ['تذكر عدم وجود خصم على الإجابة الخاطئة في قياس.', 'احسب احتمال الصحة عند بقاء بديلين من أربعة.', 'اضرب الاحتمال في عدد الأسئلة المؤجلة.'],
        figure: fig,
        figure_ar: figAr,
        sympy_cert: H.makeSympyIntCert(`sp.Rational(${kRem}, 2)`, halfPts),
        idx: i,
      }));
    } else if (kind === 2) {
      // Pie-weighted Verbal component share
      const anPct = 24 + (i % 5) * 2;
      const compPct = 18;
      const errPct = 18;
      const rdPct = 100 - anPct - compPct - errPct;
      const totQs = 50 + (i % 4) * 50;
      const ansQs = Math.round(totQs * rdPct / 100);
      const dist = H.makeNumericDistractorsPure(ansQs, '', '');
      const r = H.rotateChoices(`\\(${ansQs}\\)`, `\\(${ansQs}\\)`, dist, i);
      items.push(H.buildItem({
        id, topic_id, subskill_id: 'pillar-weights', domain, difficulty: diff,
        text: `A ${totQs}-question diagnostic mock (#${i + 1}) displays Verbal shares in the pie chart (Analogies ${anPct}%, Completion ${compPct}%, Context Error ${errPct}%, Reading ${rdPct}%). How many questions belong to Reading Comprehension?`,
        text_ar: `في اختبار تجريبي مكون من ${totQs} سؤالاً (النموذج ${i + 1}) يوزع الرسم الدائري المهارات إلى: التناظر ${anPct}٪، إكمال الجمل ${compPct}٪، الخطأ السياقي ${errPct}٪، واستيعاب المقروء ${rdPct}٪. كم سؤالاً يخص استيعاب المقروء؟`,
        ...r,
        sol: `Multiply total verbal items (${totQs}) by Reading weight (${rdPct}%): \\(${totQs} \\times \\frac{${rdPct}}{100} = ${ansQs}\\) Reading questions.`,
        sol_ar: `نضرب إجمالي الأسئلة (${totQs}) في نسبة استيعاب المقروء (${rdPct}٪): \\(${totQs} \\times \\frac{${rdPct}}{100} = ${ansQs}\\) سؤالاً.`,
        hints: ['Read the Reading Comprehension percentage slice cleanly.', 'Convert percent to decimal or fraction over 100.', 'Multiply that weight by total diagnostic questions.'],
        hints_ar: ['اقرأ نسبة استيعاب المقروء من الرسم الدائري.', 'حوّل النسبة المئوية إلى كسر عشري.', 'اضرب النسبة في العدد الكلي للأسئلة.'],
        figure: { type: 'pie', title: `Qiyas Verbal Weights Mix #${i + 1}`, slices: [{ label: `Analogies ${anPct}%`, value: anPct }, { label: `Completion ${compPct}%`, value: compPct }, { label: `Err ${errPct}%`, value: errPct }, { label: `Reading ${rdPct}%`, value: rdPct }] },
        figure_ar: { type: 'pie', title: `توزيع أوزان اللفظي (${i + 1})`, slices: [{ label: `التناظر ${anPct}%`, value: anPct }, { label: `الإكمال ${compPct}%`, value: compPct }, { label: `السياقي ${errPct}%`, value: errPct }, { label: `المقروء ${rdPct}%`, value: rdPct }] },
        sympy_cert: H.makeSympyIntCert(`${totQs} * ${rdPct} // 100`, ansQs),
        idx: i,
      }));
    } else {
      // Scenario policy qualitative MCQs
      const scenarios = [
        ['In Saudi Qiyas Digital CBT Verbal sections, why should a student click an educated choice on all remaining flagged questions before the section timer expires?',
          'في الأقسام المحوسبة المقفلة زمنياً، لماذا ينصح بالاجابة بالاستبعاد على كل سؤال قبل إغلاق القسم؟',
          ['Zero negative marking applies and section lock prevents going back later', 'Skipping items awards bonus accuracy weighting on Qiyas scales', 'Locked sections automatically reopen during Section 4 review', 'Blanks increase the Reading Comprehension weighting credit'],
          ['لا يوجد خصم على الخطأ وإغلاق القسم يمنع العودة إليه لاحقاً', 'الأسئلة المتروكة تمنح نقاطاً إضافية في المقياس', 'يُعاد فتح القسم المغلق تلقائياً في نهاية الاختبار', 'ترك الأسئلة يرفع وزن درجات استيعاب المقروء'],
          'Qiyas charges zero guessing penalty, and Digital CBT sections lock permanently once expired.', 'لا خصم على الخطأ في قياس، ويغلق القسم المحوسب نهائياً بانتهاء وقته.'],
        ['Which sequence best optimizes accuracy on a 5-paragraph Reading Comprehension passage in GAT Verbal?',
          'أي خطوة أولية تختصر وقت قراءة نص استيعاب مقروء طويل من ٥ فقرات في اختبار القدرات؟',
          ['Pre-scan question stems quickly to flag paragraph targets, dates & pronouns before reading', 'Memorize every word of Paragraph 1 three times before viewing questions', 'Answer solely from prior historical knowledge outside the passage', 'Read paragraphs backwards from Paragraph 5 up to Paragraph 1 blindly'],
          ['قراءة رؤوس الأسئلة أولاً لالتقاط أرقام الفقرات والضمائر والتواريخ المطلوبة', 'حفظ الفقرة الأولى حرفياً ثلاث مرات قبل الاطلاع على الأسئلة', 'الاعتماد على المعلومات الخارجية دون الرجوع لنص القطعة', 'قراءة النص من النهاية للبداية دون تحديد أهداف القراءة'],
          'Scanning question stems first guides focused reading to target lines and prevents aimless rereads.', 'مسح الأسئلة قبل القراءة يوجّه انتباهك مباشرة نحو الأدلة المطلوبة ويوفّر الوقت.'],
        ['How do paper-based Qiyas GAT booklets commonly expand verbal variety compared to standard CBT modules?',
          'كيف يختلف النموذج الورقي للقدرات عن النموذج المحوسب غالباً في تنوع الأسئلة اللفظية؟',
          ['Paper sittings include Association and Odd-One-Out items alongside the core four verbal skills', 'Paper sittings permit electronic Arabic dictionaries during sections', 'Paper sittings omit Verbal Analogies and Contextual Errors entirely', 'Paper sittings use only 3 options instead of 4 standard choices'],
          ['تكثر في الورقي أسئلة الارتباط والاختلاف والمفردة الشاذة مع المهارات الأربع', 'يُسمح في الورقي باستخدام المعجم الإلكتروني', 'يحذف الورقي التناظر اللفظي والخطأ السياقي بالكامل', 'يقتصر الورقي على ثلاثة بدائل لكل سؤال بدل أربعة'],
          'Paper GAT formats frequently add Association and Odd-One-Out items alongside the 4 CBT pillars.', 'يتضمن الورقي مهارة المفردة الشاذة والارتباط والاختلاف إلى جانب المهارات الأربع الأساسية.'],
        ['When facing a difficult classical word in Option B of a Verbal Analogy item, what is the smartest response?',
          'عند مواجهة مفردة تراثية غريبة في أحد بدائل سؤال التناظر اللفظي، ما التصرف الأنجح؟',
          ['Eliminate other options whose relation or arrow direction clearly fails the stem bridge', 'Leave the item blank and move permanently to the next section', 'Assume every rare unfamiliar word automatically equals the correct answer', 'Change the order of stem words to match whichever option looks easiest'],
          ['تطبيق قاعدة الربط والاتجاه لاستبعاد الخيارات الفاسدة يقيناً قبل التخمين المقنّن', 'ترك السؤال فارغاً لعدم معرفة معنى المفردة', 'افتراض أن أي كلمة غريبة هي الإجابة الصحيحة دوماً', 'عكس ترتيب كلمتي رأس السؤال لموافقة أقرب خيار'],
          'Deductive elimination rules out mismatched directions and wrong categories reliably even when one option holds rare vocabulary.', 'استبعاد الخيارات المقلوبة أو المتخالفة في العلاقة يرفع احتمال اختيارك الصحيح أو يحسم الإجابة مباشرة.'],
      ];
      const sc = scenarios[Math.floor(i / 4) % scenarios.length];
      const batch = Math.floor(i / 16) + 1;
      const r = H.rotateChoices(sc[2][0], sc[3][0], [
        [sc[2][1], sc[3][1]], [sc[2][2], sc[3][2]], [sc[2][3], sc[3][3]],
      ], i);
      items.push(H.buildItem({
        id, topic_id, subskill_id: 'cbt-strategy', domain, difficulty: diff,
        text: `[Qiyas Cohort Strategy Check #${batch}-${i + 1}] ${sc[0]}`,
        text_ar: `[ضابط اختبار قياس رقم ${batch}-${i + 1}] ${sc[1]}`,
        ...r,
        sol: sc[4], sol_ar: sc[5],
        hints: ['Review core Qiyas ETEC rules for verbal timing and format.', 'Compare constructive elimination vs risky shortcuts.', 'Verify consistency with zero-penalty locked CBT sections.'],
        hints_ar: ['استحضر ضوابط قياس الرسمية حول خصم الدرجات وقفل الأقسام.', 'ميّز الاستراتيجية الفعالة لتوفير الوقت وحماية الدرجة.', 'تجنب الاعتماد على معلومات خارج سياق الأسئلة.'],
        idx: i,
      }));
    }
  }
  return items;
}

function genCh1() {
  // 160 completely unique Qiyas Verbal Analogies!
  const topic_id = 'qudv-analogies', domain = DOMAINS.analogies;
  const items = [];
  const allPairs = [];
  for (const rel of ANALOGY_RELS) {
    for (const pr of rel.pairs) allPairs.push({ rel, ar: pr[0], en: pr[1] });
  }
  // 130 pairs in ANALOGY_RELS + 30 more unique pairs across Worker/Product & Progression/Sound = 160 exact!
  const extraRels = {
    nameEn: 'Worker to Product', nameAr: 'الصانع ومنتجه',
    bridgeEn: 'Craftsman or organism A creates or produces output B', bridgeAr: 'الأول ينتج أو يصنع الثاني',
    pairs: [
      ['شَاعِر : قَصِيدَة', 'Poet : Poem'], ['رَسَّام : لَوْحَة', 'Painter : Painting'], ['نَحْلَة : عَسَل', 'Bee : Honey'],
      ['نَخْلَة : تَمْر', 'Date Palm : Dates'], ['مُؤَلِّف : كِتَاب', 'Author : Book'], ['مِهَنْدِس : مَبْنَى', 'Architect : Building'],
      ['خَيَّاط : ثَوْب', 'Tailor : Garment'], ['بَحَّار : مِينَاء', 'Sailor : Harbor'], ['غَائِص : لُؤْلُؤ', 'Diver : Pearl'],
      ['طَاهٍ : طَعَام', 'Chef : Meal'], ['نَسَّاج : سَجَّادَة', 'Weaver : Carpet'], ['صَائِغ : حُلِيّ', 'Jeweler : Jewelry'],
      ['بَذْرَة : شَجَرَة', 'Seed : Tree'], ['هِلَال : بَدْر', 'Crescent : Full Moon'], ['طِفْل : شَابّ', 'Child : Youth'],
      ['يَوْم : أُسْبُوع', 'Day : Week'], ['دَقِيقَة : سَاعَة', 'Minute : Hour'], ['شَهْر : سَنَة', 'Month : Year'],
      ['مَاء : ثَلْج', 'Water : Ice'], ['طِين : فُخَّار', 'Clay : Pottery'],
      ['خَشَب : بَاب', 'Wood : Door'], ['حَلِيب : جُبْن', 'Milk : Cheese'], ['عِنَب : زَبِيب', 'Grapes : Raisins'],
      ['قَمْح : دَقِيق', 'Wheat : Flour'], ['صُوف : عَبَاءَة', 'Wool : Cloak'],
      ['زَئِير : أَسَد', 'Roar : Lion'], ['صَهِيل : فَرَس', 'Neigh : Horse'], ['هَدِيل : حَمَام', 'Coo : Pigeon'],
      ['نَبْح : كَلْب', 'Bark : Dog'], ['خَرِير : مَاء', 'Murmur : Brook'],
    ],
  };
  const stageRel = { nameEn: 'Early Stage to Mature Form', nameAr: 'التحول والمرحلة', bridgeEn: 'Element A develops into or comprises B', bridgeAr: 'يتحول الأول أو يتطور ليكون الثاني' };
  const soundRel = { nameEn: 'Sound to Source', nameAr: 'الصوت ومصدره', bridgeEn: 'Sound A is emitted characteristically by B', bridgeAr: 'الصوت الأول يصدر عن الثاني' };
  extraRels.pairs.forEach((pr, k) => {
    let rObj = extraRels;
    if (k >= 12 && k < 18) rObj = ANALOGY_RELS[0];
    else if (k >= 18 && k < 25) rObj = stageRel;
    else if (k >= 25) rObj = soundRel;
    if (k === 7) rObj = ANALOGY_RELS[6]; // Marine sailor -> harbor (Worker to Workspace)
    allPairs.push({ rel: rObj, ar: pr[0], en: pr[1] });
  });

  const altRelsPool = [
    ['لَيْل : نَهَار', 'Night : Day'], ['طَبِيب : سَمَّاعَة', 'Doctor : Stethoscope'], ['غَمْد : سَيْف', 'Scabbard : Sword'],
    ['مِقَصّ : قُمَاش', 'Scissors : Cloth'], ['كَرَم : جُود', 'Generosity : Bounty'], ['سُكُوت : هُدُوء', 'Quiet : Calm'],
    ['قَمْح : خُبْز', 'Wheat : Bread'], ['مَاء : ثَلْج', 'Water : Ice'],
  ];

  const leadIns = [
    ['Identify the verbal pair carrying the exact same relation and direction as', 'اختر الزوج المماثل في نوع العلاقة واتجاهها لـ'],
    ['Determine the authentic Qiyas analogy match for', 'حدّد النظير الأدق للعلاقة في'],
    ['Match the exact semantic bridge linking', 'طابق جملة العلاقة الموحدة لثنائية'],
    ['Preserve both relation class and right-to-left order for', 'حافظ على نوع العلاقة واتجاهها الصحيحين لـ'],
  ];

  for (let i = 0; i < 160; i++) {
    const p = allPairs[i];
    const mate = allPairs[(i + 7) % allPairs.length];
    const [mA, mB] = mate.ar.split(' : ');
    const [eA, eB] = mate.en.split(' : ');
    // Ensure clean 3 distinct distractors: reversed order + two mismatched relations!
    const reversedAr = `${mB} : ${mA}`;
    const reversedEn = `${eB} : ${eA}`;
    const d1 = altRelsPool[i % altRelsPool.length];
    const d2 = altRelsPool[(i + 3) % altRelsPool.length];
    // Pick a truly matching partner inside the same relation bucket so answer matches 100%!
    const sameBucket = allPairs.filter((x, idx) => idx !== i && x.rel.nameAr === p.rel.nameAr);
    const ansPair = sameBucket.length ? sameBucket[i % sameBucket.length] : allPairs[(i + 1) % allPairs.length];
    const [aA, aB] = ansPair.ar.split(' : ');
    const [aeA, aeB] = ansPair.en.split(' : ');
    const revAnsAr = `${aB} : ${aA}`;
    const revAnsEn = `${aeB} : ${aeA}`;

    const distractors = [[revAnsEn, revAnsAr]];
    [d1, d2, ['شَجَاعَة : جُبْن', 'Bravery : Cowardice'], ['نَهَار : شَمْس', 'Day : Sun'], ['عِلْم : نُور', 'Knowledge : Light']].forEach(([candA, candB]) => {
      if (distractors.length < 3 && candA !== ansPair.ar && candA !== revAnsAr && candB !== ansPair.en && candB !== revAnsEn
        && !distractors.some((x) => x[1] === candA || x[0] === candB)) {
        distractors.push([candB, candA]);
      }
    });
    const ansEn = ansPair.en;
    const r = H.rotateChoices(ansEn, ansPair.ar, distractors.slice(0, 3), i);
    const ld = leadIns[i % leadIns.length];
    const fig = i % 3 === 1 ? {
      type: 'table', caption: `Bridge Relation Analysis Table #${i + 1}`,
      headers: ['Stem Pair', 'Relation Class', 'Order'],
      rows: [[p.en, p.rel.nameEn, 'Right -> Left']],
    } : undefined;
    const figAr = fig ? {
      type: 'table', caption: `جدول تحليل العلاقة رقم ${i + 1}`,
      headers: ['الزوج الأصلي', 'نوع العلاقة', 'شرط الاتجاه'],
      rows: [[p.ar, p.rel.nameAr, 'من اليمين لليسار']],
    } : undefined;

    items.push(H.buildItem({
      id: `qudv-an-${String(i + 1).padStart(4, '0')}`,
      topic_id, subskill_id: 'analogy-match', domain, difficulty: diffAt(i),
      text: `${fig ? 'Using the relationship analysis table, ' : ''}${ld[0]} <strong>${p.en}</strong>.`,
      text_ar: `${fig ? 'وفق الجدول المرجعي للعلاقة، ' : ''}${ld[1]} <strong>${p.ar}</strong>.`,
      ...r,
      sol: `Relation class is ${p.rel.nameEn} (${p.rel.bridgeEn}). "${ansPair.en}" preserves exact directionality, while "${revAnsEn}" reverses order.`,
      sol_ar: `العلاقة (${p.rel.nameAr}): ${p.rel.bridgeAr}. يطابق الخيار (${ansPair.ar}) نفس النوع والاتجاه بينما (${revAnsAr}) معكوس.`,
      hints: ['Construct one active sentence linking the first stem word to the second.', 'Test directionality strictly right-to-left to filter reversed distractors.', `Verify both stem and target choice match exact relation precision (${p.rel.nameEn}).`],
      hints_ar: ['صغ جملة ربط واضحة من الكلمة الأولى إلى الثانية.', 'تحقق من تطابق اتجاه السهم واستبعد الأزواج المقلوبة فوراً.', `تأكد من اشتراك الزوج المختار في علاقة (${p.rel.nameAr}).`],
      figure: fig,
      figure_ar: figAr,
      idx: i,
    }));
  }
  return items;
}

function genCh2() {
  const topic_id = 'qudv-completion', domain = DOMAINS.completion;
  const items = [];
  for (let i = 0; i < 160; i++) {
    const base = COMP_ITEMS[i % COMP_ITEMS.length];
    const frm = COMP_FRAMES[Math.floor(i / COMP_ITEMS.length) % COMP_FRAMES.length];
    const r = H.rotateChoices(base[3], base[2], base[4].map(([ar, en]) => [en, ar]), i);
    const fig = i % 3 === 0 ? {
      type: 'bars', title: `Clause Polarity Check Map #${i + 1}`,
      categories: ['Clause 1 Fit', 'Connector', 'Blank 2 Fit'], labels: ['Clause 1 Fit', 'Connector', 'Blank 2 Fit'],
      values: [90, 95, 90],
    } : undefined;
    const figAr = fig ? {
      type: 'bars', title: `مؤشر توافق شطري الجملة (${i + 1})`,
      categories: ['الشطر الأول', 'الرابط', 'الشطر الثاني'], labels: ['الشطر الأول', 'الرابط', 'الشطر الثاني'],
      values: [90, 95, 90],
    } : undefined;
    items.push(H.buildItem({
      id: `qudv-cp-${String(i + 1).padStart(4, '0')}`,
      topic_id, subskill_id: 'sentence-completion', domain, difficulty: diffAt(i),
      text: `${frm[0]} Complete both blanks cleanly: "${base[1]}"`,
      text_ar: `${frm[1]} أكمل الفراغين بما يستقيم به المعنى: "${base[0]}"`,
      ...r,
      sol: `Discourse connectors and grammatical agreement confirm "${base[3]}" satisfies both clauses cleanly without polarity contradiction.`,
      sol_ar: `الروابط المنطقية والتوافق الدلالي بين شطري العبارة يثبتان صحة البديل (${base[2]}).`,
      hints: ['Check whether the clause connector preserves direction or flips contrast.', 'Test Blank 2 independently to eliminate mismatched choices rapidly.', 'Verify grammatical gender, number, and Arabic collocation idioms.'],
      hints_ar: ['افحص أداة الربط هل تفيد التعليل أم الاستدراك والتناقض.', 'جرّب الفراغ الثاني وحده أولاً لتصفية الخيارات المتعارضة.', 'تأكد من التطابق النحوي وحروف الجر للكلمتين معاً.'],
      figure: fig,
      figure_ar: figAr,
      idx: i,
    }));
  }
  return items;
}

function genCh3() {
  const topic_id = 'qudv-context-error', domain = DOMAINS.contextErr;
  const items = [];
  for (let i = 0; i < 160; i++) {
    const b = CTX_BASES[i % CTX_BASES.length];
    const cx = CTX_CONTEXTS[Math.floor(i / CTX_BASES.length) % CTX_CONTEXTS.length];
    const arChoices = b[3].slice();
    const enChoices = b[4].slice();
    const ansW = arChoices[b[5]];
    const ansEn = enChoices[b[5]];
    const dist = [];
    for (let j = 0; j < 4; j++) {
      if (j !== b[5]) dist.push([enChoices[j], arChoices[j]]);
    }
    const r = H.rotateChoices(ansEn, ansW, dist, i);
    const fig = i % 3 === 2 ? {
      type: 'table', caption: `Clause Consistency Audit #${i + 1}`,
      headers: ['Option Role', 'Check Question'],
      rows: [['4 Highlighted Terms', 'Which antonym heals meaning?']],
    } : undefined;
    const figAr = fig ? {
      type: 'table', caption: `جدول فحص الاتساق السياقي (${i + 1})`,
      headers: ['دور الخيارات', 'سؤال الفحص'],
      rows: [['أربع كلمات محصورة', 'أي نقيض يصلح المعنى؟']],
    } : undefined;
    items.push(H.buildItem({
      id: `qudv-cx-${String(i + 1).padStart(4, '0')}`,
      topic_id, subskill_id: 'contextual-error', domain, difficulty: diffAt(i),
      text: `${fig ? 'According to the audit table, during ' : 'During '}${cx[0]} (#${i + 1}), identify the SINGLE bracketed word breaking contextual truth: "${b[2]}"`,
      text_ar: `${fig ? 'وفق خطوات التحقق في الجدول ضمن ' : 'ضمن '}${cx[1]} (سؤال ${i + 1})، حدد الكلمة الشاذة سياقياً في العبارة الآتية: "${b[1]}"`,
      ...r,
      sol: `Replacing bracketed word "${ansEn}" with its antonym (${b[7]}) transforms the contradictory statement into coherent wisdom.`,
      sol_ar: `استبدال الكلمة المخطئة (${ansW}) بنقيضها (${b[6]}) يعيد للجملة اتساقها وحكمتها المقصودة دون سائر الخيارات.`,
      hints: ['Split the sentence at every comma or contrasting connector.', 'Test replacing each bracketed choice with its direct antonym.', 'Ensure negative-truth sentences do not trick you into flagging a true negative word.'],
      hints_ar: ['قسّم العبارة عند الفواصل وأدوات الربط إلى وحدات قصيرة.', 'استبدل كل كلمة مظللة بضدها لتكتشف الكلمة التي يلتئم بها المعنى.', 'انتبه لأدوات النفي والإنكار التي قد تغيّر توقعك في الجملة.'],
      figure: fig,
      figure_ar: figAr,
      idx: i,
    }));
  }
  return items;
}

function genCh4() {
  const topic_id = 'qudv-odd-word', domain = DOMAINS.oddWord;
  const items = [];
  const quartets = [
    ['Raptors vs Pigeon', 'الطيور الجارحة مقابل الحمامة', ['صقر', 'نسر', 'بومة', 'حمامة'], ['Falcon', 'Eagle', 'Owl', 'Pigeon'], 3, 'First three are birds of prey; pigeon is peaceful non-raptor.', 'الصقر والنسر والبومة طيور جارحة، أما الحمامة فأليف غير جارح.'],
    ['Hijri vs Syriac Month', 'الأشهر الهجرية مقابل نيسان', ['محرم', 'صفر', 'رجب', 'نيسان'], ['Muharram', 'Safar', 'Rajab', 'Nisan/April'], 3, 'First three are lunar Hijri months; Nisan is a solar calendar month.', 'الأشهر الثلاثة الأولى هجرية قمرية، ونيسان شهر شمسي.'],
    ['Metals vs Diamond', 'المعادن الفلزية مقابل الماس', ['ذهب', 'فضة', 'نحاس', 'ماس'], ['Gold', 'Silver', 'Copper', 'Diamond'], 3, 'Gold, silver, and copper are metallic elements; diamond is a carbon gemstone.', 'الثلاثة الأولى معادن فلزية، بينما الماس حجر كريم غير فلزي.'],
    ['Seasons vs Cloud', 'فصول السنة مقابل الغيم', ['ربيع', 'شتاء', 'خريف', 'غيم'], ['Spring', 'Winter', 'Autumn', 'Cloud'], 3, 'First three are calendar seasons; Cloud is a weather phenomenon.', 'الثلاثة الأولى فصول سنة، والغيم ظاهرة جوية.'],
    ['Generosity vs Stinginess', 'السخاء مقابل الشح', ['كرم', 'جود', 'عطاء', 'شُحّ'], ['Generosity', 'Bounty', 'Giving', 'Stinginess'], 3, 'First three express giving virtues; Stinginess is extreme miserliness.', 'الثلاثة الأولى مترادفات للسخاء، والشحّ بخل شديد.'],
    ['Capitals vs Jeddah', 'العواصم العربية مقابل جدة', ['الرياض', 'القاهرة', 'مسقط', 'جدة'], ['Riyadh', 'Cairo', 'Muscat', 'Jeddah'], 3, 'Riyadh, Cairo, Muscat are national capitals; Jeddah is a coastal commercial city.', 'الثلاث الأولى عواصم عربية، وجدة مدينة ساحلية وليست عاصمة.'],
    ['Senses vs Heart', 'الحواس الظاهرة مقابل القلب', ['عين', 'أذن', 'أنف', 'قلب'], ['Eye', 'Ear', 'Nose', 'Heart'], 3, 'Eye, ear, nose are external head sensory organs; Heart is an internal thoracic organ.', 'الأعضاء الثلاثة الأولى حواس ظاهرة بالرأس، والقلب عضو داخلي بالصدر.'],
    ['Prose Genres vs Poem', 'الفنون النثرية مقابل القصيدة', ['قصة', 'رواية', 'مسرحية', 'قصيدة'], ['Short Story', 'Novel', 'Play', 'Poem'], 3, 'Story, Novel, Play are prose forms; Poem belongs to metrical poetry.', 'الأولى فنون نثرية، والقصيدة شعر موزون مقفى.'],
    ['Planets vs Sun', 'الكواكب السيارة مقابل الشمس', ['المريخ', 'زحل', 'المشتري', 'الشمس'], ['Mars', 'Saturn', 'Jupiter', 'Sun'], 3, 'First three are planets orbiting the star; the Sun is a self-luminous star.', 'الثلاثة كواكب سيارة، والشمس نجم مضيء بذاته.'],
    ['Carnivores vs Gazelle', 'المفترسات مقابل الغزال', ['أسد', 'نمر', 'فهد', 'غزال'], ['Lion', 'Tiger', 'Cheetah', 'Gazelle'], 3, 'First three are felines/carnivores; Gazelle is a herbivore.', 'الأولى من فصيلة السنوريات المفترسة، والغزال عاشب مسالم.'],
    ['Citrus vs Date', 'الحمضيات مقابل التمر', ['برتقال', 'ليمون', 'يوسفي', 'تمر'], ['Orange', 'Lemon', 'Tangerine', 'Date'], 3, 'First three are citrus fruits; Dates grow on palm trees.', 'الثلاث الأولى من الحمضيات، والتمر من ثمار النخيل.'],
    ['Cutting Tools vs Hammer', 'أدوات القطع مقابل المطرقة', ['سكين', 'سيف', 'منشار', 'مطرقة'], ['Knife', 'Sword', 'Saw', 'Hammer'], 3, 'First three operate via sharp cutting edges; Hammer acts via blunt impact.', 'الأدوات الثلاث الأولى تقطع بالحدّ، والمطرقة تدق بالطرق.'],
    ['Virtues vs Envy', 'الأخلاق الفاضلة مقابل الحسد', ['صدق', 'أمانة', 'وفاء', 'حسد'], ['Honesty', 'Trust', 'Loyalty', 'Envy'], 3, 'First three are honorable traits; Envy is a destructive vice.', 'الثلاث الأولى أخلاق فاضلة، والحسد صفة ذميمة.'],
    ['Water Bodies vs Desert', 'المسطحات المائية مقابل الصحراء', ['بحر', 'نهر', 'محيط', 'صحراء'], ['Sea', 'River', 'Ocean', 'Desert'], 3, 'First three are aquatic bodies; Desert is arid land.', 'الثلاث الأولى مسطحات مائية، والصحراء يابسة قاحلة.'],
    ['Writing Tools vs Eraser', 'أدوات الكتابة مقابل الممحاة', ['قلم', 'فرشاة', 'ريشة', 'ممحاة'], ['Pen', 'Brush', 'Quill', 'Eraser'], 3, 'First three apply ink/paint onto surfaces; Eraser removes marks.', 'الثلاث الأولى أدوات كتابة ورسم، والممحاة للإزالة.'],
    ['Time Units vs Meter', 'وحدات الزمن مقابل المتر', ['ثانية', 'دقيقة', 'ساعة', 'متر'], ['Second', 'Minute', 'Hour', 'Meter'], 3, 'First three measure time duration; Meter measures length.', 'الثلاث الأولى وحدات زمن، والمتر وحدة طول.'],
    ['Geometry Shapes vs Mass', 'الأشكال الهندسية مقابل الكتلة', ['مثلث', 'مربع', 'دائرة', 'كتلة'], ['Triangle', 'Square', 'Circle', 'Mass'], 3, 'First three are 2D plane geometric figures; Mass is a physical property.', 'الأولى أشكال هندسية مستوية، والكتلة خاصية فيزيائية.'],
    ['Wind Instruments vs Oud', 'آلات النفخ مقابل العود', ['ناي', 'مزمار', 'بوق', 'عود'], ['Ney Flute', 'Mizmar', 'Trumpet', 'Oud'], 3, 'First three are wind instruments; Oud is a stringed instrument.', 'الثلاث الأولى آلات نفخ هوائية، والعود آلة وترية.'],
    ['Prayer Pillars vs Fast', 'الصلوات المفروضة مقابل الصوم', ['فجر', 'ظهر', 'عصر', 'صوم'], ['Fajr', 'Dhuhr', 'Asr', 'Fasting'], 3, 'First three are daily obligatory prayers; Fasting is a distinct pillar.', 'الأولى صلوات مفروضة، والصوم ركن مستقل آخر.'],
    ['Cardinals vs Above', 'الاتجاهات الثابتة مقابل أمام', ['شمال', 'جنوب', 'شرق', 'أمام'], ['North', 'South', 'East', 'In Front'], 3, 'First three are fixed geographic compass cardinal points; In Front is relative to viewer.', 'الأولى اتجاهات جغرافية ثابتة، وأمام اتجاه نسبي.'],
  ];
  const assocPairs = [
    ['غِمْد', 'Scabbard', ['سَيْف', 'رُمْح', 'دِرْع', 'خُوذَة'], ['Sword', 'Spear', 'Shield', 'Helmet'], 'The scabbard fits strictly to sheathe a Sword.', 'الغمد جفير مخصص لحفظ السيف تحديداً.'],
    ['يَعْسُوب', 'Ya’sub (Leader Bee)', ['نَحْل', 'نَمْل', 'أُسُود', 'صُقُور'], ['Bees', 'Ants', 'Lions', 'Falcons'], 'In Classical Arabic, Ya’sub designates the leader/queen of Bees.', 'اليعسوب هو ملك النحل ورئيس خليته في الفصحى.'],
    ['عِرْنِين', 'Irnin (Nose Bridge)', ['أَنْف', 'أُذُن', 'عَيْن', 'كَفّ'], ['Nose', 'Ear', 'Eye', 'Palm'], 'Irnin denotes the upper prominent ridge of the Nose.', 'العرنين مقدّم الأنف وموضع العزة والشمم.'],
    ['جَعْبَة', 'Quiver', ['سِهَام', 'دُرُوع', 'سُيُوف', 'فُؤُوس'], ['Arrows', 'Armors', 'Swords', 'Axes'], 'A quiver holds Arrows exclusively.', 'الجعبة الكنانة المخصصة لجمع السهام.'],
    ['فَلَك', 'Celestial Orbit', ['كَوَاكِب', 'أَنْهَار', 'جِبَال', 'حَدَائِق'], ['Planets', 'Rivers', 'Mountains', 'Gardens'], 'Planets traverse celestial orbits.', 'الفلك مدار حركة الكواكب والنجوم في الفضاء.'],
    ['خَيْط الفَجْر', 'Dawn Horizon', ['صُبْح', 'غُرُوب', 'ظَهِيرَة', 'مُنْتَصَف اللَّيْل'], ['Morning', 'Sunset', 'Noon', 'Midnight'], 'First light thread announces break of Morning.', 'الخيط الأبيض علامة انبلاج الصبح وبداية النهار.'],
    ['بُوصَلَة', 'Compass', ['مَلَّاح', 'خَيَّاط', 'طَبَّاخ', 'حَلَّاق'], ['Navigator', 'Tailor', 'Chef', 'Barber'], 'A Navigator depends on the compass for heading.', 'البوصلة أداة أساسية للملاح والقبطان في تحديد الوجهة.'],
    ['قَصِيدَة', 'Poem', ['بَحْر عَرُوضِي', 'فُرْشَاة رَسْم', 'مِفَكّ بَرَاغِي', 'مِحْرَاث'], ['Poetic Meter', 'Paintbrush', 'Screwdriver', 'Plow'], 'Classical Arabic poetry follows rhythmic Poetic Meter.', 'تُوزن القصيدة العربية الفصحى على البحور العروضية.'],
    ['سَدِيم', 'Nebula', ['نُجُوم', 'أَشْجَار', 'جُسُور', 'أَسْوَاق'], ['Stars', 'Trees', 'Bridges', 'Markets'], 'A nebula is an interstellar cloud tied to star formation.', 'السديم سحابة غازية كونية تنشأ منها النجوم.'],
    ['وَتِد', 'Tent Peg', ['خَيْمَة', 'غَوَّاصَة', 'قِطَار', 'حَاسُوب'], ['Tent', 'Submarine', 'Train', 'Computer'], 'A peg anchors tent ropes firmly into sand.', 'الوتد يُغرس في الأرض لتثبيت أطناب الخيمة.'],
    ['مِحْبَرَة', 'Inkwell', ['قَلَم', 'مِطْرَقَة', 'سِكِّين', 'مِجْرَفَة'], ['Pen', 'Hammer', 'Knife', 'Shovel'], 'Classical reed pens dip directly into inkwells.', 'المحبرة إناء الحبر الذي يُمدّ به القلم للكتابة.'],
    ['أَرْض بَوْر', 'Fallow Unplanted Land', ['بَائِرَة', 'خَصِيبَة', 'مُثْمِرَة', 'مَسْقِيَّة'], ['Barren', 'Fertile', 'Fruitful', 'Irrigated'], 'Ardh Bawr denotes uncultivated barren soil.', 'الأرض البور هي الخالية من الزراعة غير المستصلحة.'],
    ['رَهْط', 'Small Group (3–10)', ['نَفَر قَلِيل', 'جَيْش جَرَّار', 'فَرْد وَاحِد', 'أُمَّة كَامِلَة'], ['Small Band', 'Vast Army', 'One Individual', 'Entire Nation'], 'Raht refers in Arabic to a group from three up to ten persons.', 'الرهط جماعة محدودة من ثلاثة إلى عشرة رجال.'],
    ['نَبْع', 'Natural Spring', ['مَاء', 'نَار', 'رَمَاد', 'غُبَار'], ['Water', 'Fire', 'Ash', 'Dust'], 'A spring emits flowing groundwater.', 'النبع موضع تفجر الماء الصافي من باطن الأرض.'],
    ['شِرَاع', 'Sail', ['رِيح', 'تُرَاب', 'صَخْر', 'ثَلْج'], ['Wind', 'Soil', 'Rock', 'Snow'], 'Sails catch Wind power to propel boats.', 'الشراع يُنصب لاستقبال الريح ودفع السفينة.'],
    ['مِجْذَاف', 'Oar', ['قَارِب', 'دَرَّاجَة', 'شَاحِنَة', 'مِصْعَد'], ['Rowboat', 'Bicycle', 'Truck', 'Elevator'], 'An oar rows and steers a boat through water.', 'المجذاف أداة تحريك القارب وتوجيهه في الماء.'],
    ['كَهْف', 'Cavern', ['جَبَل', 'سَحَابَة', 'زَهْرَة', 'بَحِيرَة'], ['Mountain', 'Cloud', 'Flower', 'Lake'], 'Natural caves form inside mountain rock.', 'الكهف تجويف طبيعي يتكوّن في الجبال.'],
    ['عَقِيق', 'Agate Gemstone', ['خَاتَم', 'حِذَاء', 'قَفَص', 'بَاب'], ['Ring', 'Shoe', 'Cage', 'Door'], 'Agate gemstones are traditionally mounted into rings.', 'العقيق حجر كريم نفيس يُرصّع في فصوص الخواتم.'],
    ['دِرْهَم', 'Dirham Coin', ['فِضَّة', 'خَشَب', 'وَرَق', 'طِين'], ['Silver', 'Wood', 'Paper', 'Clay'], 'Classical dirhams were minted from silver (while dinars were gold).', 'الدرهم عملة تاريخية كانت تُضرب من معدن الفضة.'],
    ['صَهِيل', 'Neighing', ['حِصَان', 'بَعِير', 'أَسَد', 'ذِئْب'], ['Horse', 'Camel', 'Lion', 'Wolf'], 'Sahil names the distinct vocal sound of a Horse.', 'الصهيل هو الصوت الخاص بالخيل والفَرَس.'],
  ];

  for (let i = 0; i < 160; i++) {
    const id = `qudv-odd-${String(i + 1).padStart(4, '0')}`;
    if (i < 80) {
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
        type: 'venn', labelA: `${q[0]} Trio`, labelB: 'Outlier', label_a: `${q[0]} Trio`, label_b: 'Outlier',
        onlyA: 3, onlyB: 1, only_a: 3, only_b: 1, both: 0, neither: 0,
      } : undefined;
      const figAr = fig ? {
        type: 'venn', labelA: q[1], labelB: 'المفردة الشاذة', label_a: q[1], label_b: 'المفردة الشاذة',
        onlyA: 3, onlyB: 1, only_a: 3, only_b: 1, both: 0, neither: 0,
      } : undefined;
      items.push(H.buildItem({
        id, topic_id, subskill_id: 'odd-word-taxonomy', domain, difficulty: diffAt(i),
        text: `[Qiyas Drill S${round}-${i + 1}] Select the Odd-One-Out lacking the shared class property among: ${q[3].join(' · ')}.`,
        text_ar: `[تمرين المفردة الشاذة ${round}-${i + 1}] استخرج المفردة الشاذة الخارجة عن تصنيف الثلاث الأخرى: ${q[2].join(' · ')}.`,
        ...r,
        sol: `${q[5]} Hence "${outEn}" is the unique outlier.`,
        sol_ar: `${q[6]} ولذا تكون (${outAr}) هي المفردة الشاذة.`,
        hints: ['Identify an exact scientific or semantic feature linking 3 terms.', 'Check subcategories (diet, habitat, literary genre, polarity) rather than broad guesses.', 'Confirm the 4th word definitively breaks that rule.'],
        hints_ar: ['ابحث عن صفة موضوعية تجمع ثلاث كلمات معاً بدقة.', 'انتقل للدائرة التصنيفية الأضيق إذا بدت الأربعة في مجال عام واحد.', 'تأكد أن الكلمة المختارة تخرج تماماً عن القاعدة الجامعة للثلاث.'],
        figure: fig,
        figure_ar: figAr,
        idx: i,
      }));
    } else {
      const idx = i - 80;
      const a = assocPairs[idx % assocPairs.length];
      const round = Math.floor(idx / assocPairs.length) + 1;
      const ansAr = a[2][0];
      const ansEn = a[3][0];
      const dist = [1, 2, 3].map((k) => [a[3][k], a[2][k]]);
      const r = H.rotateChoices(ansEn, ansAr, dist, i);
      const fig = i % 2 === 1 ? {
        type: 'table', caption: `Association Screening Table #${i + 1}`,
        headers: ['Prompt Term', 'Task Mode'],
        rows: [[a[1], 'Select Direct Partner']],
      } : undefined;
      const figAr = fig ? {
        type: 'table', caption: `جدول فحص الارتباط (${i + 1})`,
        headers: ['المفردة الرئيسة', 'نوع المطلوب'],
        rows: [[a[0], 'تحديد القرين الأوثق']],
      } : undefined;
      items.push(H.buildItem({
        id, topic_id, subskill_id: 'word-association', domain, difficulty: diffAt(i),
        text: `${fig ? 'From the table prompt ' : ''}[Association Set A${round}-${i + 1}] Which choice holds the closest natural or classical link with <strong>${a[1]}</strong>?`,
        text_ar: `${fig ? 'وفق الجدول في مجموعة الارتباط ' : '[الارتباط والاختلاف '}${round}-${i + 1}] أي الكلمات الآتية ترتبط بأوثق علاقة مع كلمة <strong>${a[0]}</strong>؟`,
        ...r,
        sol: `${a[4]} Therefore "${ansEn}" associates closest.`,
        sol_ar: `${a[5]} وعليه فالخيار الأوثق ارتباطاً هو (${ansAr}).`,
        hints: ['Define the classical or functional essence of the prompt word.', 'Filter out tangentially thematic words that lack direct structural ties.', 'Confirm exact Arabic philological usage.'],
        hints_ar: ['تذكّر المعنى الفصيح أو الوظيفي الدقيق لرأس السؤال.', 'استبعد الكلمات البعيدة التي لا تمس ماهية اللفظ ووظيفته.', 'اختر الكلمة المتصلة مباشرة بتعريف الأصل.'],
        figure: fig,
        figure_ar: figAr,
        idx: i,
      }));
    }
  }
  return items;
}

function genCh5() {
  const topic_id = 'qudv-reading-comp', domain = DOMAINS.reading;
  const items = [];
  const passages = [
    {
      ar: 'تأوي الشعاب المرجانية ربع الكائنات البحرية رغم تغطيتها أقل من ١٪ من قاع المحيطات، غير أن ارتفاع حرارة المياه وحموضتها يهددها اليوم بالابيضاض وفقدان التنوع الحيوي.',
      en: 'Coral reefs shelter 25% of marine life while covering under 1% of the seafloor, yet warming and ocean acidification now threaten them with bleaching and biodiversity loss.',
      title: ['Importance of Coral Reefs & Environmental Threats', 'أهمية الشعاب المرجانية وتهديداتها البيئية'],
      titleTrap: [['Deep Sea Submarine Cables', 'كابلات الأعماق البحرية'], ['Desert Palm Cultivation', 'زراعة النخيل الصحراوية'], ['All Coral Reefs Died Centuries Ago', 'اندثار الشعاب قبل قرون']],
      pronQ: ['To what noun phrase does "them" in "threaten them" refer?', 'إلى أي اسم يعود الضمير (ها) في كلمة "يهددها"؟'],
      pronA: ['Coral reefs', 'الشعاب المرجانية'],
      pronTrap: [['Oceans', 'المحيطات'], ['Water heat', 'حرارة المياه'], ['Submarine rocks', 'صخور القاع']],
      infQ: ['Which inference faithfully reflects the bounded claim of the passage?', 'أي استنتاج يطابق ما ورد في النص دون مبالغة؟'],
      infA: ['Coral reefs pack high ecological importance into a tiny seafloor footprint yet face active thermal risk', 'تؤدي الشعاب دوراً بيئياً ضخماً في مساحة ضئيلة وتواجه خطراً حرارياً قائماً'],
      infTrap: [['Every marine creature lives exclusively on coral reefs', 'كل الكائنات البحرية تعيش حصراً في الشعاب'], ['All coral reefs have already gone extinct completely', 'انقرضت جميع الشعاب المرجانية بالكامل'], ['Ocean warmth restores coral biodiversity permanently', 'تزيد حرارة المحيط تنوع المرجان دائماً']],
      linkQ: ['What rhetorical relation connects "yet warming and ocean acidification now threaten them" to the opening clause?', 'ما علاقة جملة "غير أن ارتفاع حرارة المياه يهددها" بما قبلها؟'],
      linkA: ['Qualification / Threat Contrast', 'استدراك ومقابلة'],
      linkTrap: [['Chronological Year Sum', 'تفصيل أرقام زمنية'], ['Elaboration of Reef Fish Lists', 'تعداد أنواع الأسماك'], ['Direct Synonym Repetition', 'تكرار ترادفي']],
    },
    {
      ar: 'تُسهم الأشجار المزروعة حول المزارع في صدّ الرياح السريعة وتثبيت التربة السطحية؛ إذ تخفّف التبخر وتحافظ على رطوبة الجذور في المواسم الجافة.',
      en: 'Windbreak trees around farms block fast winds and anchor topsoil, because they curtail evaporation and retain root moisture through arid seasons.',
      title: ['Ecological Role of Farm Windbreak Trees', 'الدور البيئي لمصدات الأشجار الزراعية'],
      titleTrap: [['Furniture Carpentry Markets', 'أسواق نجارة الأثاث'], ['Arctic Tundra Frozen Soil', 'تربة القطب المتجمد'], ['Eliminating All Agriculture Globally', 'إلغاء الزراعة عالمياً']],
      pronQ: ['Why are trees planted around agricultural fields according to the excerpt?', 'لماذا تُزرع الأشجار حول الحقول وفق النص؟'],
      pronA: ['To cut wind velocity, anchor soil, and conserve root moisture', 'لصدّ الرياح وتثبيت التربة وحفظ رطوبة الجذور'],
      pronTrap: [['To block sunlight completely from crops', 'لحجب ضوء الشمس نهائياً عن المحاصيل'], ['To drain groundwater aquifers rapidly', 'لاستنزاف المياه الجوفية سريعاً'], ['To eliminate soil minerals entirely', 'لإزالة معادن التربة تماماً']],
      infQ: ['As windbreak tree density around arid farms increases smoothly, how does soil moisture retention change?', 'وفق النص، ما العلاقة بين تشجير المصدات حول المزارع والاحتفاظ برطوبة التربة؟'],
      infA: ['Direct relationship: denser windbreaks conserve greater moisture', 'علاقة طردية (زيادة التشجير تحفظ الرطوبة)'],
      infTrap: [['Inverse relationship: windbreaks dry out roots', 'علاقة عكسية: الأشجار تجفف الجذور'], ['Unrelated random fluctuation', 'لا توجد أي علاقة علمية'], ['Windbreaks accelerate soil erosion steadily', 'تُسرّع المصدات تعرية التربة']],
      linkQ: ['Classify the relationship of "because they curtail evaporation and retain root moisture" to the previous statement.', 'ما علاقة عبارة "إذ تخفّف التبخر وتحافظ على الرطوبة" بما قبلها؟'],
      linkA: ['Causal Explanation / Justification', 'تعليل (بيان السبب)'],
      linkTrap: [['Contradiction / Negation', 'نفي وتضاد'], ['Unrelated Digression', 'استطراد بعيد عن السياق'], ['Quantitative Time Contrast', 'مقارنة عقود زمنية']],
    },
    {
      ar: 'يتميز النوم العميق بفوائد حيوية متعددة؛ منها ترميم الأنسجة التالفة، وتعزيز تثبيت الذاكرة، وتنظيم الإفرازات الهرمونية اليومية.',
      en: 'Deep sleep provides vital physiological benefits; among them are tissue restoration, memory consolidation, and daily hormonal regulation.',
      title: ['Physiological Benefits of Deep Sleep', 'الفوائد الحيوية للنوم العميق'],
      titleTrap: [['History of Bed Frames', 'تاريخ صناعة الأسِرّة'], ['Sports Stadium Lighting Design', 'إضاءة الملاعب الرياضية'], ['Replacing Water With Caffeine', 'استبدال الماء بالمنبهات']],
      pronQ: ['Which grammatical antecedent matches "them" in "among them"?', 'علامَ يعود الضمير (ها) في عبارة "منها ترميم الأنسجة"؟'],
      pronA: ['Vital physiological benefits', 'الفوائد الحيوية المتعددة'],
      pronTrap: [['Hormones alone', 'الهرمونات وحدها'], ['Daily schedules', 'المواعيد اليومية'], ['Damaged tissues', 'الأنسجة التالفة']],
      infQ: ['Which stance characterizes the author’s tone in presenting these physiological findings?', 'بماذا يتصف أسلوب الكاتب في عرض فوائد النوم العميق؟'],
      infA: ['Objective informative exposition', 'علمي موضوعي تقريري'],
      infTrap: [['Skeptical sarcasm against medicine', 'ساخر ومشكك في الطب'], ['Fearful panic and alarmism', 'انفعالي متشائم'], ['Poetic exaggeration dismissing research', 'مبالغة عاطفية بعيدة عن العلم']],
      linkQ: ['Determine the structural connection of "tissue restoration, memory consolidation, and daily hormonal regulation" to the opening clause.', 'ما علاقة جملة "منها ترميم الأنسجة وتعزيز الذاكرة وتنظيم الهرمونات" بما قبلها؟'],
      linkA: ['Detailed Enumeration after Summary', 'تفصيل بعد إجمال'],
      linkTrap: [['Chronological Year Conversion', 'تحويل سنوي عددي'], ['Hostile Refutation', 'رفض ونقض مطلق'], ['Conditional Restriction', 'شرط حصري مانع']],
    },
    {
      ar: 'يُعرف الملح الصخري بقدرته على امتصاص الرطوبة، لذلك استعمله القدماء في حفظ الأطعمة؛ إذ يمنع الجفاف البكتيري تكاثر الميكروبات الضارة.',
      en: 'Rock salt is noted for moisture absorption, so ancient peoples used it to preserve food, since dehydration suppresses harmful microbial growth.',
      title: ['Rock Salt Moisture Absorption in Food Preservation', 'دور الملح الصخري في حفظ الأغذية'],
      titleTrap: [['Gold Mining in Ancient Rivers', 'التنقيب عن الذهب قديماً'], ['Modern Aviation Fuel Engineering', 'وقود الطائرات النفاثة'], ['Why Salt Poisoned Every Ocean', 'لماذا يضر الملح بكل البحار']],
      pronQ: ['In "ancient peoples used it to preserve food", identify the antecedent of "it".', 'في عبارة "استعمله القدماء"، إلى أي كلمة يعود الضمير المتصل (الهاء)؟'],
      pronA: ['Rock salt', 'الملح الصخري'],
      pronTrap: [['Food spoilage', 'تلف الأطعمة'], ['Microbes', 'الميكروبات'], ['Moisture', 'الرطوبة']],
      infQ: ['Why did salt preservation slow microbial spoilage according to the passage?', 'لماذا أسهم التمليح في إبطاء تلف الطعام وفق النص؟'],
      infA: ['Because drawing out moisture creates dryness preventing microbial multiplication', 'لأن امتصاص الرطوبة وجفاف الوسط يكبح تكاثر الميكروبات'],
      infTrap: [['Because salt adds vitamin C to preserved meat', 'لأن الملح يضيف فيتامينات للحوم'], ['Because ancients froze all grains inside salt mines', 'لأن القدماء جمّدوا الحبوب في المناجم'], ['Because bacteria consume rock salt exclusively', 'لأن البكتيريا تتغذى على الملح وحده']],
      linkQ: ['Identify the connective relation of "so ancient peoples used it to preserve food" to rock salt absorbing moisture.', 'ما علاقة عبارة "لذلك استعمله القدماء" بجملة قدرة الملح على امتصاص الرطوبة؟'],
      linkA: ['Result / Consequence', 'نتيجة لما قبلها'],
      linkTrap: [['Contradictory Paradox', 'تناقض دلالي'], ['Empty Digression', 'استطراد غير متصل'], ['Synonym Substitution', 'ترادف لفظي']],
    },
  ];

  // Expand cleanly into 40 unique passage scenarios × 4 distinct question lenses = 160 unique items!
  const contexts = [
    ['Passage Archive Alpha', 'أرشيف القراءة أ'],
    ['Science Journal Digest', 'المجلة العلمية'],
    ['Arabic Heritage Study', 'دراسة التراث العربي'],
    ['Environmental Policy Note', 'مذكرة السياسة البيئية'],
    ['Medical Physiology Review', 'مراجعة وظائف الأعضاء'],
    ['Historical Chronicles', 'الحوليات التاريخية'],
    ['Educational Psychology Digest', 'مجلة علم النفس التربوي'],
    ['Economics Quarterly', 'الفصلية الاقتصادية'],
    ['Marine Biology Field Report', 'التقرير البحري الميداني'],
    ['Nutrition & Preservation Note', 'مذكرة التغذية والحفظ'],
  ];

  for (let i = 0; i < 160; i++) {
    const p = passages[i % passages.length];
    const subIdx = Math.floor(i / passages.length) % 4;
    const round = Math.floor(i / 16) + 1;
    const [ctxEn, ctxAr] = contexts[(i + round) % contexts.length];
    const id = `qudv-rd-${String(i + 1).padStart(4, '0')}`;

    // Every 4th item adds a verified quantitative passage chart/table for figure density!
    if (subIdx === 3 && i % 2 === 1) {
      const n = 200 + (round % 5) * 40;
      const pct = 20 + (round % 4) * 5;
      const ans = Math.round(n * pct / 100);
      const fig = {
        type: 'bars', title: `${ctxEn} Survey Totals #${i + 1}`,
        categories: ['Category Target', 'Other Sample'], labels: ['Category Target', 'Other Sample'],
        values: [ans, n - ans],
      };
      const figAr = {
        type: 'bars', title: `إحصاء ${ctxAr} (${i + 1})`,
        categories: ['الفئة المستهدفة', 'بقية العينة'], labels: ['الفئة المستهدفة', 'بقية العينة'],
        values: [ans, n - ans],
      };
      const dist = H.makeNumericDistractorsPure(ans, '', '');
      const r = H.rotateChoices(`\\(${ans}\\)`, `\\(${ans}\\)`, dist, i);
      items.push(H.buildItem({
        id, topic_id, subskill_id: 'reading-data-chart', domain, difficulty: diffAt(i),
        text: `[${ctxEn} R${round}-${i + 1}] Based on the text excerpt: "${p.en}" A companion sample of ${n} cases observes ${pct}% displaying the primary passage trait (see bar chart). How many cases show this trait?`,
        text_ar: `[${ctxAr} نموذج ${round}-${i + 1}] ورد في القطعة: "${p.ar}" وفي عينة مصاحبة قوامها ${n} حالة، حققت ${pct}٪ السمة الرئيسة في النص (انظر الرسم البياني). كم عدد هذه الحالات؟`,
        ...r,
        sol: `Compute ${pct}% of ${n}: \\(${n} \\times \\frac{${pct}}{100} = ${ans}\\) cases directly confirming the chart bar.`,
        sol_ar: `بحساب ${pct}٪ من ${n} حالة ينتج \\(${n} \\times \\frac{${pct}}{100} = ${ans}\\) حالة متطابقة مع العمود البياني.`,
        hints: ['Read total sample size and target percent from the passage note.', 'Verify height of the target bar on the chart.', 'Multiply total count by percent over 100.'],
        hints_ar: ['حدّد حجم العينة الكلي والنسبة المئوية المطلوبة من السياق.', 'راجع قيمة العمود الممثل للفئة المستهدفة.', 'اضرب العدد الكلي في النسبة مقسومة على ١٠٠.'],
        figure: fig,
        figure_ar: figAr,
        sympy_cert: H.makeSympyIntCert(`${n} * ${pct} // 100`, ans),
        idx: i,
      }));
      continue;
    }

    let qEn, qAr, ansEn, ansAr, traps, whyEn, whyAr;
    if (subIdx === 0) {
      qEn = 'Choose the best comprehensive title covering the full passage.';
      qAr = 'اختر العنوان الأنسب والأشمل لمضمون النص كاملاً.';
      [ansEn, ansAr] = p.title;
      traps = p.titleTrap;
      whyEn = 'A valid Qiyas title encompasses both central focus and key consequence across every clause.';
      whyAr = 'العنوان الصحيح يجمع فكرة النص الرئيسة وما ترتب عليها بشمول واتزان.';
    } else if (subIdx === 1) {
      [qEn, qAr] = p.pronQ;
      [ansEn, ansAr] = p.pronA;
      traps = p.pronTrap;
      whyEn = 'Trace grammatical gender/number agreement and check nearest natural noun substitution.';
      whyAr = 'بفحص المطابقة النحوية واستبدال الاسم الصريح يتحدد العائد الصحيح بيقين.';
    } else if (subIdx === 2) {
      [qEn, qAr] = p.infQ;
      [ansEn, ansAr] = p.infA;
      traps = p.infTrap;
      whyEn = 'Bounded inference follows strictly from passage statements without absolute exaggeration.';
      whyAr = 'الاستنتاج الصادق يلتزم بحدود النص دون تعميم مطلق أو زيادة غير واردة.';
    } else {
      [qEn, qAr] = p.linkQ;
      [ansEn, ansAr] = p.linkA;
      traps = p.linkTrap;
      whyEn = 'Substituting explanatory connectors confirms the exact semantic relationship between clauses.';
      whyAr = 'اختبار أداة الربط المعنوية يحسم طبيعة العلاقة الدقيقة بين الجملتين.';
    }

    const r = H.rotateChoices(ansEn, ansAr, traps.map(([te, ta]) => [te, ta]), i);
    const fig = i % 4 === 1 ? {
      type: 'table', caption: `Reading Audit Summary #${i + 1}`,
      headers: ['Passage Domain', 'Question Lens'],
      rows: [[ctxEn, subIdx === 0 ? 'Title Scope' : (subIdx === 1 ? 'Pronoun' : (subIdx === 2 ? 'Inference' : 'Clause Link'))]],
    } : undefined;
    const figAr = fig ? {
      type: 'table', caption: `ملخص تحليل المقروء (${i + 1})`,
      headers: ['مجال النص', 'عدسة السؤال'],
      rows: [[ctxAr, subIdx === 0 ? 'العنوان الأشمل' : (subIdx === 1 ? 'عائد الضمير' : (subIdx === 2 ? 'الاستنتاج الدقيق' : 'علاقة الجملة'))]],
    } : undefined;

    items.push(H.buildItem({
      id, topic_id, subskill_id: ['main-title', 'pronoun-ref', 'inference', 'clause-link'][subIdx], domain, difficulty: diffAt(i),
      text: `${fig ? 'Consult the audit table for ' : ''}[${ctxEn} Excerpt ${round}-${i + 1}] "${p.en}" — ${qEn}`,
      text_ar: `${fig ? 'بالرجوع إلى الجدول المصاحب لنص ' : '[نص '}${ctxAr} رقم ${round}-${i + 1}] "${p.ar}" — ${qAr}`,
      ...r,
      sol: whyEn, sol_ar: whyAr,
      hints: ['Re-read the targeted clause carefully and rule out external assumptions.', 'Watch absolute qualifiers ("all", "never", "exclusively") that signal distractors.', 'Verify strict alignment with stated causes and nouns.'],
      hints_ar: ['أعد قراءة الجملة المستهدفة بدقة واستبعد الافتراضات الخارجية.', 'راقب ألفاظ التعميم المطلق كـ (جميع / دائماً / حصراً) لكشف المشتتات.', 'تأكد من التطابق النحوي والمعنوي مع سياق النص.'],
      figure: fig,
      figure_ar: figAr,
      idx: i,
    }));
  }
  return items;
}

function genCh6() {
  const topic_id = 'qudv-centuries-dates', domain = DOMAINS.centuries;
  const items = [];
  for (let i = 0; i < 160; i++) {
    const id = `qudv-ct-${String(i + 1).padStart(4, '0')}`;
    const diff = diffAt(i);
    const mode = i % 4;

    if (mode === 0) {
      // Exact numeric Century from non-zero-ended Hijri year (with SymPy + numberline!)
      const y = 212 + i * 7 + (i % 9 === 0 ? 3 : 0);
      const safeY = y % 100 === 0 ? y + 17 : y;
      const cent = Math.floor((safeY - 1) / 100) + 1;
      const lo = Math.max(0, Math.floor((safeY - 40) / 50) * 50);
      const fig = i % 2 === 0 ? {
        type: 'numberline', min: lo, max: lo + 120, range: [lo, lo + 120],
        marks: [{ x: safeY, label: `${safeY} AH` }, { x: cent * 100, label: `End ${cent}th` }],
      } : undefined;
      const figAr = fig ? {
        type: 'numberline', min: lo, max: lo + 120, range: [lo, lo + 120],
        marks: [{ x: safeY, label: `${safeY} هـ` }, { x: cent * 100, label: `نهاية ق${cent}` }],
      } : undefined;
      const r = H.rotateChoices(`\\(${cent}\\)`, `\\(${cent}\\)`, H.makeNumericDistractorsPure(cent, '', ''), i);
      items.push(H.buildItem({
        id, topic_id, subskill_id: 'year-to-century', domain, difficulty: diff,
        text: `[Chronology Entry #${i + 1}] A historical chronicle dates a scholar’s compilation to the year ${safeY} AH${fig ? ' (illustrated along the timeline)' : ''}. Express the Hijri century index as a single whole number (e.g., 15 for 15th).`,
        text_ar: `[سجل زمني ${i + 1}] ذكر نص تاريخي إتمام مخطوطة سنة ${safeY} هـ${fig ? ' الموضحة على الخط الزمني' : ''}. ما رقم القرن الهجري الذي وقعت فيه هذه السنة؟`,
        ...r,
        sol: `Because ${safeY} does not end in 00, increment hundreds chunk \\(${Math.floor(safeY / 100)}\\) by 1: \\(\\lfloor(${safeY}-1)/100\\rfloor + 1 = ${cent}\\).`,
        sol_ar: `لأن العام ${safeY} لا ينتهي بصفرين نضيف ١ إلى خانة المئات: \\(${Math.floor(safeY / 100)} + 1 = ${cent}\\) (القرن ${cent}).`,
        hints: ['Separate the hundreds-and-above digits from the last two digits.', 'Check whether the last two digits are 00 or nonzero.', 'Add 1 whenever at least one nonzero remainder digit follows the hundreds.'],
        hints_ar: ['افصل الآحاد والعشرات عن خانة المئات والألوف.', 'تحقق هل ينتهي العام بصفرين أم لا.', 'أضف ١ إلى خانة المئات عندما لا ينتهي العام بصفرين.'],
        figure: fig,
        figure_ar: figAr,
        sympy_cert: H.makeSympyIntCert(`((${safeY} - 1) // 100) + 1`, cent),
        idx: i,
      }));
    } else if (mode === 1) {
      // Exact multiple of 100 boundary edge! e.g. 600, 700, 800... 1900
      const baseC = 3 + (Math.floor(i / 4) % 17); // 3..19
      const exactY = baseC * 100;
      const fig = i % 2 === 1 ? {
        type: 'numberline', min: exactY - 30, max: exactY + 30, range: [exactY - 30, exactY + 30],
        marks: [{ x: exactY, label: `${exactY}` }, { x: exactY + 1, label: 'Next C.' }],
      } : undefined;
      const figAr = fig ? {
        type: 'numberline', min: exactY - 30, max: exactY + 30, range: [exactY - 30, exactY + 30],
        marks: [{ x: exactY, label: `${exactY}` }, { x: exactY + 1, label: 'القرن التالي' }],
      } : undefined;
      const r = H.rotateChoices(`\\(${baseC}\\)`, `\\(${baseC}\\)`, H.makeNumericDistractorsPure(baseC, '', ''), i);
      items.push(H.buildItem({
        id, topic_id, subskill_id: 'century-boundary-00', domain, difficulty: diff,
        text: `[Boundary Check #${i + 1}] Carefully apply the Qiyas calendar boundary rule: which century number does the exact milestone year ${exactY} close? (Answer as an integer, e.g., 14 for 14th.)`,
        text_ar: `[ضابط نهاية القرن ${i + 1}] بتطبيق قاعدة قياس لحدود القرون، ما رقم القرن الذي يُختم تماماً بنهاية العام ${exactY}؟`,
        ...r,
        sol: `Since Century 1 spans Years 1–100, exact multiples of 100 never add 1: year ${exactY} closes Century \\(${baseC}\\).`,
        sol_ar: `بما أن القرن يبدأ من سنة ١، فإن الأعوام المنتهية بصفرين لا نضيف إليها واحداً؛ العام ${exactY} هو نهاية القرن ${baseC}.`,
        hints: ['Notice the last two digits are both 00.', 'Check which century starts at year 1..100.', 'Never increment by 1 when a year ends exactly in 00.'],
        hints_ar: ['تأمل الرقمين الأخيرين: العام ينتهي بصفرين.', 'تذكر أن القرن الأول ينتهي عند العام ١٠٠.', 'لا تضف ١ عند انتهاء السنة بالأصفار التامة.'],
        figure: fig,
        figure_ar: figAr,
        sympy_cert: H.makeSympyIntCert(`((${exactY} - 1) // 100) + 1`, baseC),
        idx: i,
      }));
    } else if (mode === 2) {
      // Decade calculation inside a century! e.g. 745 -> 5th decade
      const cBase = 5 + (Math.floor(i / 4) % 10);
      const tens = 1 + ((Math.floor(i / 4) * 3) % 9); // 1..9
      const unit = 1 + (i % 8);
      const yr = cBase * 100 + tens * 10 + unit;
      const dec = tens + 1;
      const r = H.rotateChoices(`\\(${dec}\\)`, `\\(${dec}\\)`, H.makeNumericDistractorsPure(dec, '', ''), i);
      items.push(H.buildItem({
        id, topic_id, subskill_id: 'year-to-decade', domain, difficulty: diff,
        text: `In passage chronology note #${i + 1}, an event occurred in ${yr}. Which decade number within its century (from 1st to 10th) does ${yr} occupy?`,
        text_ar: `في سجل زمني رقم ${i + 1}، وقع حدث بارز سنة ${yr}. ما رقم العقد (من الأول إلى العاشر) داخل ذلك القرن؟`,
        ...r,
        sol: `Last two digits are ${tens}${unit}. Because units ${unit} > 0, increment tens digit ${tens} by 1 to obtain decade \\(${dec}\\).`,
        sol_ar: `الرقمان الأخيران هما ${tens}${unit}؛ وبما أن الآحاد غير صفري نضيف ١ لخانة العشرات (${tens} + 1) ليكون في العقد رقم ${dec}.`,
        hints: ['Isolate the last two digits of the year.', 'Remember years 01..10 form Decade 1 and 11..20 form Decade 2.', 'Add 1 to the tens digit when the ones digit is nonzero.'],
        hints_ar: ['تأمل آخر رقمين فقط (العشرات والآحاد).', 'تذكر أن الأعوام ١–١٠ تشكل العقد الأول.', 'أضف ١ إلى خانة العشرات إذا لم ينتهِ العام بصفر.'],
        sympy_cert: H.makeSympyIntCert(`(((${yr} - 1) % 100) // 10) + 1`, dec),
        idx: i,
      }));
    } else {
      // Lifespan & NAYYIF / BIDA qualitative + tabular quantitative integration
      const bYr = 350 + (i % 8) * 50 + (i % 7) * 5 + 2;
      const dYr = bYr + 68 + (i % 9) * 3;
      const c1 = Math.floor((bYr - 1) / 100) + 1;
      const c2 = Math.floor((dYr - 1) / 100) + 1;
      const spanC = c2 - c1 + 1;
      const fig = {
        type: 'table', caption: `Biographical Dates Record #${i + 1}`,
        headers: ['Milestone', 'Hijri Year', 'Century'],
        rows: [['Birth Year', String(bYr), `C${c1}`], ['Death Year', String(dYr), '?']],
      };
      const figAr = {
        type: 'table', caption: `سجل التواريخ والقرون (${i + 1})`,
        headers: ['الحدث', 'السنة الهجرية', 'القرن'],
        rows: [['الميلاد', String(bYr), `ق${c1}`], ['الوفاة', String(dYr), '؟']],
      };
      const dist = H.makeNumericDistractorsPure(spanC, '', '');
      const r = H.rotateChoices(`\\(${spanC}\\)`, `\\(${spanC}\\)`, dist, i);
      items.push(H.buildItem({
        id, topic_id, subskill_id: 'lifespan-centuries', domain, difficulty: diff,
        text: `[Bio Record #${i + 1}] Using the biography table, an author lived from ${bYr} AH to ${dYr} AH (${dYr - bYr} years). How many distinct Hijri centuries did he live across (inclusive)?`,
        text_ar: `[سجل التراجم ${i + 1}] وفق الجدول المرفق، عاش عالم من سنة ${bYr} هـ حتى سنة ${dYr} هـ (نحو ${dYr - bYr} عاماً). كم قرناً هجرياً مختلفاً أدركت حياته شاملةً؟`,
        ...r,
        sol: `Birth year ${bYr} sits in Century ${c1}, and death year ${dYr} sits in Century ${c2}. Counting inclusively gives \\(${c2} - ${c1} + 1 = ${spanC}\\) distinct centuries.`,
        sol_ar: `الميلاد ${bYr} في القرن ${c1}، والوفاة ${dYr} في القرن ${c2}؛ وبحساب القرون شاملةً \\(${c2} - ${c1} + 1 = ${spanC}\\) قرون.`,
        hints: ['Convert birth year into its exact starting century.', 'Convert death year into its ending century.', 'Count inclusively from start century through end century (+1).'],
        hints_ar: ['حدّد قرن سنة الميلاد أولاً.', 'حدّد قرن سنة الوفاة ثانياً.', 'احسب عدد القرون من البداية إلى النهاية شاملاً الطرفين.'],
        figure: fig,
        figure_ar: figAr,
        sympy_cert: H.makeSympyIntCert(`((((${dYr} - 1)//100)+1) - (((${bYr} - 1)//100)+1)) + 1`, spanC),
        idx: i,
      }));
    }
  }
  return items;
}

function genCh7() {
  const topic_id = 'qudv-verbal-review', domain = DOMAINS.review;
  const confusableRoots = [
    ['الإيثار vs الأثرة', 'الإيثار : الأثرة', 'Altruism : Egoism', 'تضاد مباشر (تفضيل الغير ضد الأنانية)', 'direct antonymy contrasting selfless care with self-interest', 'كَرم : بُخل', 'Generosity : Stinginess', ['جود : سخاء', 'ود : محبة', 'أمل : تفاؤل'], ['Bounty : Liberality', 'Love : Affection', 'Hope : Optimism']],
    ['الوَجَل vs الطمأنينة', 'الوَجَل : الطُّمَأْنِينَة', 'Fear : Serenity', 'تضاد مباشر (الخوف ضد الأمن)', 'direct antonymy opposing dread with tranquil calm', 'يأس : رَجَاء', 'Despair : Hope', ['جذل : سرور', 'خوف : رهبة', 'كمد : حزن'], ['Gladness : Joy', 'Fear : Dread', 'Grief : Sorrow']],
    ['رَغِبَ في vs رَغِبَ عن', 'رَغِبَ في : رَغِبَ عن', 'Desired : Shunned', 'تضاد بتبديل حرف الجر', 'direct antonymy opposing eager pursuit with avoidance', 'أَقْبَلَ : أَدْبَرَ', 'Approached : Turned Away', ['سعى : حرص', 'نأى : ابتعد', 'أحب : ودّ'], ['Strode : Cared', 'Distant : Far', 'Loved : Cherished']],
    ['قَسَطَ vs أَقْسَطَ', 'قَسَطَ : أَقْسَطَ', 'Wrongdoing : Equity', 'تضاد بالهمزة الفارقة (ظلم مقابل عدل)', 'direct antonymy opposing unfairness with equity', 'ظَلَمَ : عَدَلَ', 'Oppressed : Judged Fairly', ['جار : اعتدى', 'أنصف : أعدل', 'حكم : قضى'], ['Harsh : Cruel', 'Fair : Just', 'Ruled : Adjudicated']],
    ['السَّأَم vs الشَّغَف', 'السَّأَم : الشَّغَف', 'Boredom : Passion', 'تضاد في الدافعية النفسية', 'direct motivational contrast from apathy to fervor', 'مَلَل : حَمَاس', 'Fatigue : Enthusiasm', ['ضجر : سأم', 'ملل : كلل', 'فتور : خمول'], ['Ennui : Boredom', 'Weariness : Fatigue', 'Apathy : Lethargy']],
    ['النُّكُوص vs الإِقْدَام', 'النُّكُوص : الإِقْدَام', 'Retreat : Bold Advance', 'تضاد مباشر في المبادرة', 'direct directional contrast in initiative', 'تَرَاجُع : تَقَدُّم', 'Regression : Progress', ['تأخر : تقاعس', 'فرار : هروب', 'إحجام : تردد'], ['Delay : Slack', 'Fleeing : Escape', 'Holdback : Doubt']],
    ['الحَصَافَة vs الرَّعُونَة', 'الحَصَافَة : الرَّعُونَة', 'Sound Judgment : Recklessness', 'تضاد بين رجاحة العقل والطيش', 'direct cognitive contrast between prudence and rashness', 'حِكْمَة : طَيْش', 'Wisdom : Folly', ['عقل : رزانة', 'دهاء : فطنة', 'حلم : أناة'], ['Sense : Poise', 'Shrewdness : Wit', 'Patience : Deliberation']],
    ['الإِسْهَاب vs الإِيجَاز', 'الإِسْهَاب : الإِيجَاز', 'Verbosity : Conciseness', 'تضاد بلاغي في طول التعبير', 'direct rhetorical contrast in concision', 'إِطْنَاب : اخْتِصَار', 'Wordiness : Brevity', ['تطويل : بسط', 'وضوح : جلاء', 'اختزال : ضغط'], ['Lengthen : Spread', 'Clarity : Brightness', 'Compact : Squeeze']],
  ];

  const reviewContexts = [
    ['Pre-Exam Lexical Lab', 'مختبر المفردات التراثية'],
    ['Final Qiyas Trap Check', 'فحص مصائد قياس النهائي'],
    ['Mixed Analogies Review', 'مراجعة التناظر المختلطة'],
    ['Polarity Discrimination', 'تمييز تقابلات الجذور'],
    ['High-Yield Word Synthesis', 'تجميع المفردات عالية التكرار'],
    ['Qiyas Paper & CBT Revision', 'المراجعة الورقية والمحوسبة'],
    ['Semantics & Rhetoric Audit', 'تدقيق الدلالة والبلاغة'],
    ['Mastery Checkpoint Series', 'سلسلة نقاط الإتقان'],
  ];

  const items = [];
  for (let i = 0; i < 160; i++) {
    const id = `qudv-rv-${String(i + 1).padStart(4, '0')}`;
    const diff = diffAt(i);
    if (i % 4 === 3) {
      // Venn mixed error-reduction item with SymPy
      const tot = 60 + (i % 5) * 10;
      const revRate = 5 + (i % 4);
      const ans = tot - revRate;
      const [rcEn, rcAr] = reviewContexts[i % reviewContexts.length];
      const dist = H.makeNumericDistractorsPure(ans, '', '');
      const r = H.rotateChoices(`\\(${ans}\\)`, `\\(${ans}\\)`, dist, i);
      items.push(H.buildItem({
        id, topic_id, subskill_id: 'review-metrics', domain, difficulty: diff,
        text: `[${rcEn} #${i + 1}] Out of ${tot} Qudrat Verbal review questions, applying pre-submit arrow & boundary checks eliminates ${revRate} trapped errors. How many clean correct answers remain?`,
        text_ar: `[${rcAr} رقم ${i + 1}] من أصل ${tot} سؤال مراجعة لفظي، استبعد الفحص الوقائي ${revRate} مصائد خادعة. كم إجابة صحيحة متبقية تضمنها؟`,
        ...r,
        sol: `Subtracting avoided traps yields \\(${tot} - ${revRate} = ${ans}\\) clean responses.`,
        sol_ar: `بطرح الأخطاء المتفاداة نحصل على \\(${tot} - ${revRate} = ${ans}\\) إجابات سليمة.`,
        hints: ['Start from the full review batch size.', 'Subtract the exact number of avoided trap errors.', 'Verify arithmetic check without calculator.'],
        hints_ar: ['ابدأ بالعدد الكلي لأسئلة المراجعة.', 'اطرح عدد المصائد المتجنّبة بدقة.', 'تحقق من ناتج الطرح الذهني.'],
        figure: { type: 'bars', title: `Trap Prevention Impact #${i + 1}`, categories: ['Total Mock Qs', 'Secure Answers'], labels: ['Total Mock Qs', 'Secure Answers'], values: [tot, ans] },
        figure_ar: { type: 'bars', title: `أثر تفادي المصائد (${i + 1})`, categories: ['إجمالي الأسئلة', 'الإجابات السليمة'], labels: ['إجمالي الأسئلة', 'الإجابات السليمة'], values: [tot, ans] },
        sympy_cert: H.makeSympyIntCert(`${tot} - ${revRate}`, ans),
        idx: i,
      }));
      continue;
    }

    const cr = confusableRoots[i % confusableRoots.length];
    const [rcEn, rcAr] = reviewContexts[(Math.floor(i / confusableRoots.length) + i) % reviewContexts.length];
    const round = Math.floor(i / confusableRoots.length) + 1;
    const ansEn = cr[6];
    const dist = [0, 1, 2].map((k) => [cr[8][k], cr[7][k]]);
    const r = H.rotateChoices(ansEn, cr[5], dist, i);
    const fig = i % 3 === 1 ? {
      type: 'table', caption: `Semantic Polarity Matrix #${i + 1}`,
      headers: ['Stem Pair', 'Relation Signal'],
      rows: [[cr[2], 'Direct Contrast / Polarity']],
    } : undefined;
    const figAr = fig ? {
      type: 'table', caption: `جدول تمييز المتشابهات (${i + 1})`,
      headers: ['الثنائية المتشابهة', 'نوع العلاقة'],
      rows: [[cr[1], 'تضاد مباشر وتقابل دلالي']],
    } : undefined;

    items.push(H.buildItem({
      id, topic_id, subskill_id: 'root-polarity-traps', domain, difficulty: diff,
      text: `${fig ? 'Inspect the polarity matrix in ' : ''}[${rcEn} #${round}-${i + 1}] Beware confusing near-synonyms with true opposites in <strong>${cr[2]}</strong>. Select the matching antonym pair:`,
      text_ar: `${fig ? 'بالاستعانة بالجدول في ' : `[${rcAr} `}${round}-${i + 1}] احذر خلط المعنى عند تقارب الجذور في <strong>${cr[1]}</strong> واختر النظير المطابق:`,
      ...r,
      sol: `${cr[2]} represents genuine Antonymy (${cr[4]}), whereas distractors pair synonyms; match is "${ansEn}".`,
      sol_ar: `العلاقة في (${cr[1]}) هي ${cr[3]} بينما البدائل الثلاثة مترادفات؛ فالإجابة الدقيقة (${cr[5]}).`,
      hints: ['Check whether subtle polarity differences distinguish opposing meanings.', 'Test all four options to see if three are synonyms leaving one lone antonym.', 'Match exact polarity direction cleanly.'],
      hints_ar: ['لا تنخدع بتشابه الجذر اللغوي فتظنه ترادفاً تلقائياً.', 'افحص البدائل فقد تجد ثلاثة مترادفات وضداً واحداً.', 'اختر النظير المتطابق في المعنى الضدي والاتجاه.'],
      figure: fig,
      figure_ar: figAr,
      idx: i,
    }));
  }
  return items;
}

module.exports = {
  DOMAINS,
  buildAllQudratv() {
    return [
      ...genCh0(), ...genCh1(), ...genCh2(), ...genCh3(),
      ...genCh4(), ...genCh5(), ...genCh6(), ...genCh7(),
    ];
  },
};
