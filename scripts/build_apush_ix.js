#!/usr/bin/env node
'use strict';

/**
 * scripts/build_apush_ix.js
 * Generates `src/scripts/ix-data/apush.js`:
 *   90 bilingual (EN + AR) AP U.S. History interactive activities across apush-u1 .. apush-u9
 *   (10 per unit: 5 distinct qc from bank-data/apush.json + 1 num + 1 tf + 1 mt + 1 cat + 1 ord).
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const bank = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data', 'apush.json'), 'utf8'));

const UNIT_SPECS = {
  'apush-u1': {
    num: 1, labelEn: 'Period 1 (1491–1607)', labelAr: 'الفترة 1 (1491–1607)',
    numeric: {
      ti: 'Chronology Anchor: Treaty of Tordesillas', ti_ar: 'مرجع زمني: معاهدة تورديسياس',
      q: 'In what year did Spain and Portugal sign the papal-brokered Treaty of Tordesillas dividing the Atlantic world?',
      q_ar: 'في أي عام وقّعت إسبانيا والبرتغال معاهدة تورديسياس لتقسيم النفوذ عبر الأطلسي؟',
      a: '1494', tol: 0,
      ex: 'Signed in 1494, two years after Columbus’s first voyage, granting Brazil to Portugal and most of the Americas to Spain.',
      ex_ar: 'وُقِّعت عام 1494 بعد عامين من رحلة كولومبوس الأولى ومنحت البرتغال البرازيل وإسبانيا معظم الأمريكتين.',
    },
    tf: {
      items: [
        { s: 'Pre-1492 Indigenous societies adapted to regional climates, ranging from irrigated Southwest pueblos to mobile Plains bands.', a: true },
        { s: 'The Columbian Exchange transferred crops and livestock exclusively from Europe to the Americas with zero return flow.', a: false },
        { s: 'Bartolomé de las Casas argued at Valladolid (1550) against the abusive Spanish encomienda labor system.', a: true },
        { s: 'The introduction of Spanish horses dramatically expanded Great Plains bison-hunting mobility.', a: true },
      ],
      items_ar: [
        { s: 'كيّفت مجتمعات السكان الأصليين قبل 1492 أنماط عيشها مع المناخ المحلي بين قرى البويبلو المروية والسهول المتنقلة.', a: true },
        { s: 'نقل التبادل الكولومبي المحاصيل والماشية من أوروبا إلى الأمريكتين فقط دون أي تدفق عكسي.', a: false },
        { s: 'دافع بارتولومي دي لاس كاساس في مناظرة بلد الوليد (1550) عن إلغاء نظام الإنكوميندا القسري.', a: true },
        { s: 'وسّع إدخال الخيول الإسبانية بشكل كبير من حركية قبائل السهول الكبرى في صيد البيسون.', a: true },
      ],
    },
    mt: {
      p: [
        { l: 'Cahokia (Mississippian)', r: 'River-valley mound urban trade center' },
        { l: 'Haudenosaunee Confederacy', r: 'Matrilineal Great Law of Peace council' },
        { l: 'Encomienda System', r: 'Spanish grant of coerced Indigenous labor' },
        { l: 'Columbian Maize & Potatoes', r: 'Afro-Eurasian caloric & population surge' },
      ],
      p_ar: [
        { l: 'كاهوكيا (حضارة المسيسيبي)', r: 'مركز حضري وتجاري للتلال النهرية' },
        { l: 'اتحاد الإيروكوا', r: 'مجلس قانون السلام العظيم الأمومي' },
        { l: 'نظام الإنكوميندا', r: 'منحة إسبانية لتسخير عمل السكان الأصليين' },
        { l: 'الذرة والبطاطس الأمريكية', r: 'طفرة غذائية وسكانية في أفرو-أوراسيا' },
      ],
    },
    cat: {
      categories: ['Americas → Afro-Eurasia', 'Afro-Eurasia → Americas'],
      categories_ar: ['من الأمريكتين إلى العالم القديم', 'من العالم القديم إلى الأمريكتين'],
      items: [
        { s: 'Maize, potatoes, and cacao', cat: 0 },
        { s: 'Tomatoes and tobacco', cat: 0 },
        { s: 'Horses, cattle, and wheat', cat: 1 },
        { s: 'Smallpox and measles pathogens', cat: 1 },
      ],
      items_ar: [
        { s: 'الذرة والبطاطس والكاكاو', cat: 0 },
        { s: 'الطماطم والتبغ', cat: 0 },
        { s: 'الخيول والماشية والقمح', cat: 1 },
        { s: 'أوبئة الجدري والحصبة', cat: 1 },
      ],
    },
    ord: {
      items: ['1492: Columbus reaches the Caribbean', '1494: Treaty of Tordesillas signed', '1519–1521: Cortés conquers Tenochtitlán', '1550–1551: Valladolid Debate over Indigenous rights'],
      items_ar: ['1492: وصول كولومبوس إلى الكاريبي', '1494: توقيع معاهدة تورديسياس', '1519–1521: غزو كورتيس لتينوتشتيتلان', '1550–1551: مناظرة بلد الوليد حول حقوق السكان الأصليين'],
    },
  },
  'apush-u2': {
    num: 2, labelEn: 'Period 2 (1607–1754)', labelAr: 'الفترة 2 (1607–1754)',
    numeric: {
      ti: 'Chronology Anchor: Jamestown Founding', ti_ar: 'مرجع زمني: تأسيس جيمستاون',
      q: 'In what year did the Virginia Company establish Jamestown, the first permanent English settlement in North America?',
      q_ar: 'في أي عام أسست شركة فرجينيا مستوطنة جيمستاون كأول مستوطنة إنجليزية دائمة في أمريكا الشمالية؟',
      a: '1607', tol: 0,
      ex: 'Jamestown was founded in 1607 and survived economically once John Rolfe introduced marketable tobacco cultivation.',
      ex_ar: 'تأسست جيمستاون عام 1607 واستقرت اقتصادياً مع نجاح زراعة التبغ التصديري.',
    },
    tf: {
      items: [
        { s: 'New France relied primarily on fur-trading alliances and intermarriage rather than dense settler plantations.', a: true },
        { s: 'Bacon’s Rebellion (1676) persuaded Virginia planters to abandon African slavery in favor of white indentured servants.', a: false },
        { s: 'The Pueblo Revolt of 1680 temporarily expelled Spanish authorities from New Mexico for twelve years.', a: true },
        { s: 'Both the First Great Awakening and the Enlightenment encouraged colonists to challenge traditional authority.', a: true },
      ],
      items_ar: [
        { s: 'اعتمدت فرنسا الجديدة أساساً على تحالفات تجارة الفراء أكثر من المستوطنات الزراعية الكثيفة.', a: true },
        { s: 'أقنع تمرد بيكون (1676) ملاك فرجينيا بالتخلي عن الرق الأفريقي والعودة للخدم المتعاقدين البيض.', a: false },
        { s: 'طردت ثورة البويبلو عام 1680 السلطات الإسبانية من نيو مكسيكو لمدة اثني عشر عاماً.', a: true },
        { s: 'شجّعت الصحوة الكبرى الأولى والتنوير المستعمرين على مساءلة السلطة التقليدية.', a: true },
      ],
    },
    mt: {
      p: [
        { l: 'House of Burgesses (1619)', r: 'First elected colonial assembly in Virginia' },
        { l: 'Navigation Acts (1651+)', r: 'Mercantilist rules funneling trade to Britain' },
        { l: 'Stono Rebellion (1739)', r: 'South Carolina slave revolt -> 1740 Negro Act' },
        { l: 'Zenger Trial (1735)', r: 'Early colonial precedent for press freedom' },
      ],
      p_ar: [
        { l: 'مجلس نواب فرجينيا (1619)', r: 'أول مجلس تشريعي منتخب في المستعمرات' },
        { l: 'قوانين الملاحة (1651)', r: 'قيود تجارية تحصر التجارة ببريطانيا' },
        { l: 'تمرد ستونو (1739)', r: 'انتفاضة رقيق أدت لتشديد قوانين 1740' },
        { l: 'محاكمة زينغر (1735)', r: 'سابقة استعمارية مبكرة لحرية الصحافة' },
      ],
    },
    cat: {
      categories: ['New England Colonies', 'Chesapeake & Southern Colonies'],
      categories_ar: ['مستعمرات نيو إنغلاند', 'مستعمرات تشيسابيك والجنوب'],
      items: [
        { s: 'Puritan town meetings & family farms', cat: 0 },
        { s: 'Shipbuilding, timber, and Atlantic fishing', cat: 0 },
        { s: 'Tobacco, rice, and indigo export staples', cat: 1 },
        { s: 'High reliance on hereditary enslaved labor', cat: 1 },
      ],
      items_ar: [
        { s: 'اجتماعات البلدات البيوريتانية والمزارع العائلية', cat: 0 },
        { s: 'بناء السفن والأخشاب وصيد الأسماك الأطلسي', cat: 0 },
        { s: 'محاصيل التصدير: التبغ والأرز والنيلي', cat: 1 },
        { s: 'اعتماد كثيف على العمل المستعبد الوراثي', cat: 1 },
      ],
    },
    ord: {
      items: ['1607: Jamestown founded in Virginia', '1620: Mayflower Compact signed at Plymouth', '1676: Bacon’s Rebellion shakes Chesapeake labor', '1739: Stono Rebellion erupts in South Carolina'],
      items_ar: ['1607: تأسيس جيمستاون في فرجينيا', '1620: توقيع ميثاق مايفلاور في بليموث', '1676: تمرد بيكون يهز نظام العمل في تشيسابيك', '1739: اندلاع تمرد ستونو في كارولينا الجنوبية'],
    },
  },
  'apush-u3': {
    num: 3, labelEn: 'Period 3 (1754–1800)', labelAr: 'الفترة 3 (1754–1800)',
    numeric: {
      ti: 'Chronology Anchor: Constitutional Convention', ti_ar: 'مرجع زمني: المؤتمر الدستوري',
      q: 'In what year did delegates meet in Philadelphia to draft the U.S. Constitution replacing the Articles of Confederation?',
      q_ar: 'في أي عام اجتمع المندوبون في فيلادلفيا لصياغة الدستور الأمريكي بديلاً عن وثائق الكونفدرالية؟',
      a: '1787', tol: 0,
      ex: 'The Philadelphia Convention met in summer 1787, following Shays’s Rebellion (1786–1787), and the Constitution took effect in 1789.',
      ex_ar: 'انعقد مؤتمر فيلادلفيا صيف عام 1787 عقب تمرد شايز، ودخل الدستور حيز التنفيذ عام 1789.',
    },
    tf: {
      items: [
        { s: 'The Proclamation of 1763 restricted colonial settlement west of the Appalachians to avoid costly frontier wars.', a: true },
        { s: 'The Articles of Confederation granted Congress direct federal taxation power and an independent president.', a: false },
        { s: 'The Battle of Saratoga (1777) persuaded France to form an open military alliance with the United States.', a: true },
        { s: 'Washington’s 1796 Farewell Address warned against permanent foreign alliances and divisive political factions.', a: true },
      ],
      items_ar: [
        { s: 'قيّد إعلان 1763 الاستيطان غرب جبال الأبلاش لتفادي حروب حدودية مكلفة.', a: true },
        { s: 'منحت وثائق الكونفدرالية الكونغرس سلطة فرض الضرائب المباشرة ورئيساً تنفيذياً مستقلاً.', a: false },
        { s: 'أقنعت معركة ساراتوغا (1777) فرنسا بإبرام تحالف عسكري علني مع الولايات المتحدة.', a: true },
        { s: 'حذّر خطاب وداع واشنطن (1796) من التحالفات الخارجية الدائمة والانقسام الحزبي الحاد.', a: true },
      ],
    },
    mt: {
      p: [
        { l: 'Common Sense (1776)', r: 'Paine’s pamphlet mobilizing public for independence' },
        { l: 'Northwest Ordinance (1787)', r: 'Statehood pathway banning slavery north of Ohio' },
        { l: 'Great Compromise (1787)', r: 'Bicameral Congress balancing state population & equality' },
        { l: 'Kentucky & Virginia Resolves', r: 'Compact-theory challenge to Alien & Sedition Acts' },
      ],
      p_ar: [
        { l: 'الحس السليم (1776)', r: 'كتيب باين لتعبئة الرأي العام نحو الاستقلال' },
        { l: 'مرسوم الشمال الغربي (1787)', r: 'آلية ضم الولايات وحظر الرق شمال نهر أوهايو' },
        { l: 'التسوية الكبرى (1787)', r: 'كونغرس بمجلسين يوازن بين السكان ومساواة الولايات' },
        { l: 'قرارا كنتاكي وفرجينيا', r: 'طعن نظري بقوانين الأجانب والفتنة' },
      ],
    },
    cat: {
      categories: ['Federalists (Hamilton)', 'Democratic-Republicans (Jefferson)'],
      categories_ar: ['الفيدراليون (هاميلتون)', 'الديمقراطيون الجمهوريون (جيفرسون)'],
      items: [
        { s: 'Loose constitutional construction & National Bank', cat: 0 },
        { s: 'Protective tariffs & pro-British commercial ties', cat: 0 },
        { s: 'Strict construction & agrarian yeoman vision', cat: 1 },
        { s: 'Opposition to Alien & Sedition Acts', cat: 1 },
      ],
      items_ar: [
        { s: 'التفسير الدستوري المرن وتأسيس البنك الوطني', cat: 0 },
        { s: 'التعريفات الحمائية والعلاقات التجارية مع بريطانيا', cat: 0 },
        { s: 'التفسير الصارم ورؤية الجمهورية الزراعية', cat: 1 },
        { s: 'معارضة قوانين الأجانب والفتنة', cat: 1 },
      ],
    },
    ord: {
      items: ['1765: Stamp Act triggers colonial boycott', '1776: Declaration of Independence adopted', '1787: U.S. Constitution drafted in Philadelphia', '1800: Peaceful transfer of power to Jefferson'],
      items_ar: ['1765: قانون الدمغة يشعل المقاطعة الاستعمارية', '1776: إقرار إعلان الاستقلال الأمريكي', '1787: صياغة الدستور الأمريكي في فيلادلفيا', '1800: الانتقال السلمي للسلطة إلى جيفرسون'],
    },
  },
  'apush-u4': {
    num: 4, labelEn: 'Period 4 (1800–1848)', labelAr: 'الفترة 4 (1800–1848)',
    numeric: {
      ti: 'Chronology Anchor: Louisiana Purchase', ti_ar: 'مرجع زمني: صفقة لويزيانا',
      q: 'In what year did the Jefferson administration purchase the Louisiana Territory from France, doubling U.S. land area?',
      q_ar: 'في أي عام اشترت إدارة جيفرسون إقليم لويزيانا من فرنسا مما ضاعف مساحة الولايات المتحدة؟',
      a: '1803', tol: 0,
      ex: 'In 1803, Jefferson set aside strict construction to buy 828,000 square miles from Napoleon for $15 million, securing New Orleans.',
      ex_ar: 'في عام 1803، تجاوز جيفرسون التفسير الصارم لشراء لويزيانا وتأمين ميناء نيو أورلينز والملاحة في المسيسيبي.',
    },
    tf: {
      items: [
        { s: 'Marbury v. Madison (1803) established the Supreme Court’s authority of judicial review over federal laws.', a: true },
        { s: 'Eli Whitney’s cotton gin led Southern planters to gradually phase out enslaved labor by 1830.', a: false },
        { s: 'The Erie Canal (1825) drastically cut freight costs between the Midwest and New York City.', a: true },
        { s: 'The 1848 Seneca Falls Convention issued the Declaration of Sentiments demanding women’s legal equality and suffrage.', a: true },
      ],
      items_ar: [
        { s: 'رسّخت قضية ماربوري ضد ماديسون (1803) سلطة المراجعة القضائية للمحكمة العليا.', a: true },
        { s: 'دفع محلج القطن ملاك الجنوب إلى التخلص التدريجي من العمل المستعبد بحلول 1830.', a: false },
        { s: 'خفّضت قناة إيري (1825) تكاليف الشحن بشكل هائل بين الغرب الأوسط ومدينة نيويورك.', a: true },
        { s: 'أصدر مؤتمر سينيكا فولز (1848) إعلان المشاعر مطالباً بمساواة النساء وحق الاقتراع.', a: true },
      ],
    },
    mt: {
      p: [
        { l: 'Missouri Compromise (1820)', r: '36°30′ line balancing free and slave states' },
        { l: 'Monroe Doctrine (1823)', r: 'Warned Europe against new Western Hemisphere colonies' },
        { l: 'Indian Removal Act (1830)', r: 'Forced Southeastern tribes west on Trail of Tears' },
        { l: 'Henry Clay’s American System', r: 'Protective tariffs, National Bank, internal improvements' },
      ],
      p_ar: [
        { l: 'تسوية ميزوري (1820)', r: 'خط 36°30′ لموازنة الولايات الحرة والمستعبِدة' },
        { l: 'مبدأ مونرو (1823)', r: 'تحذير أوروبا من استعمار جديد في النصف الغربي' },
        { l: 'قانون ترحيل الهنود (1830)', r: 'تهجير قبائل الجنوب الشرقي غرباً في درب الدموع' },
        { l: 'النظام الأمريكي لهنري كلاي', r: 'تعريفات حمائية وبنك وطني ومشاريع بنية تحتية' },
      ],
    },
    cat: {
      categories: ['Market Revolution Innovations', 'Antebellum Social Reforms'],
      categories_ar: ['ابتكارات ثورة السوق', 'حركات الإصلاح الاجتماعي'],
      items: [
        { s: 'Erie Canal, steamboats, and railroads', cat: 0 },
        { s: 'Lowell textile mills & interchangeable parts', cat: 0 },
        { s: 'Immediate abolitionism (Garrison, Douglass)', cat: 1 },
        { s: 'Seneca Falls suffrage & Horace Mann schools', cat: 1 },
      ],
      items_ar: [
        { s: 'قناة إيري والبواخر والسكك الحديدية', cat: 0 },
        { s: 'مصانع نسيج لويل والقطع القابلة للتبديل', cat: 0 },
        { s: 'حركة الإلغاء الفوري للرق (غاريسون ودوغلاس)', cat: 1 },
        { s: 'اقتراع سينيكا فولز ومدارس هوراس مان العامة', cat: 1 },
      ],
    },
    ord: {
      items: ['1803: Louisiana Purchase & Marbury v. Madison', '1820: Missouri Compromise sets 36°30′ boundary', '1832: Nullification Crisis tests federal supremacy', '1848: Seneca Falls Convention launches suffrage push'],
      items_ar: ['1803: صفقة لويزيانا وحكم ماربوري ضد ماديسون', '1820: تسوية ميزوري ترسم حد 36°30′', '1832: أزمة الإبطال تختبر السيادة الاتحادية', '1848: مؤتمر سينيكا فولز يطلق حركة اقتراع النساء'],
    },
  },
  'apush-u5': {
    num: 5, labelEn: 'Period 5 (1844–1877)', labelAr: 'الفترة 5 (1844–1877)',
    numeric: {
      ti: 'Chronology Anchor: Emancipation Proclamation', ti_ar: 'مرجع زمني: إعلان التحرير',
      q: 'In what year did Abraham Lincoln’s Emancipation Proclamation take effect on January 1, freeing enslaved people in rebelling Confederate states?',
      q_ar: 'في أي عام دخل إعلان التحرير للرئيس لينكولن حيز التنفيذ في الأول من يناير؟',
      a: '1863', tol: 0,
      ex: 'Effective January 1, 1863 after the Union strategic halt at Antietam, the Proclamation redefined the Civil War as a crusade against slavery and deterred British intervention.',
      ex_ar: 'دخل حيز التنفيذ في 1 يناير 1863 وحوّل الحرب الأهلية إلى معركة ضد الرق وردع التدخل البريطاني.',
    },
    tf: {
      items: [
        { s: 'The Mexican Cession (1848) immediately revived fierce congressional conflict over slavery in new western territories.', a: true },
        { s: 'The Dred Scott (1857) ruling upheld Congress’s constitutional power to ban slavery in federal territories.', a: false },
        { s: 'The 14th Amendment established birthright citizenship and equal protection of the laws.', a: true },
        { s: 'The Compromise of 1877 withdrew remaining federal troops from the South, ending Reconstruction.', a: true },
      ],
      items_ar: [
        { s: 'أشعل التنازل المكسيكي (1848) فوراً صراعاً حاداً في الكونغرس حول الرق في الأقاليم الغربية الجديدة.', a: true },
        { s: 'أكّد حكم دريد سكوت (1857) سلطة الكونغرس الدستورية في حظر الرق بالأقاليم الاتحادية.', a: false },
        { s: 'أرسى التعديل الرابع عشر المواطنة بالولادة والحماية المتساوية أمام القانون.', a: true },
        { s: 'سحبت تسوية عام 1877 القوات الاتحادية المتبقية من الجنوب منهيةً حقبة إعادة الإعمار.', a: true },
      ],
    },
    mt: {
      p: [
        { l: 'Kansas-Nebraska Act (1854)', r: 'Repealed 36°30′ line -> Bleeding Kansas' },
        { l: 'Battle of Gettysburg (1863)', r: 'Halted Lee’s northern invasion permanently' },
        { l: '13th Amendment (1865)', r: 'Abolished chattel slavery nationwide' },
        { l: 'Sharecropping System', r: 'Crop-lien debt cycle trapping Southern laborers' },
      ],
      p_ar: [
        { l: 'قانون كانساس-نبراسكا (1854)', r: 'ألغى خط 36°30′ وأشعل كانساس الدامية' },
        { l: 'معركة غيتيسبرغ (1863)', r: 'أوقفت غزو لي للشمال بشكل نهائي' },
        { l: 'التعديل الثالث عشر (1865)', r: 'ألغى الرق قانونياً على مستوى البلاد' },
        { l: 'نظام المزارعة بالمحاصصة', r: 'دورة ديون قيّدت عمال الجنوب المحررين' },
      ],
    },
    cat: {
      categories: ['Sectional Crisis (1846–1860)', 'Reconstruction Era (1865–1877)'],
      categories_ar: ['الأزمة الإقليمية (1846–1860)', 'حقبة إعادة الإعمار (1865–1877)'],
      items: [
        { s: 'Wilmot Proviso & Compromise of 1850', cat: 0 },
        { s: 'Dred Scott ruling & John Brown’s raid', cat: 0 },
        { s: 'Freedmen’s Bureau & 14th/15th Amendments', cat: 1 },
        { s: 'Enforcement Acts & Compromise of 1877', cat: 1 },
      ],
      items_ar: [
        { s: 'شرط ويلموت وتسوية عام 1850', cat: 0 },
        { s: 'حكم دريد سكوت وغارة جون براون', cat: 0 },
        { s: 'مكتب المحررين والتعديلان 14 و 15', cat: 1 },
        { s: 'قوانين الإنفاذ وتسوية عام 1877', cat: 1 },
      ],
    },
    ord: {
      items: ['1848: Treaty of Guadalupe Hidalgo ends Mexican-American War', '1854: Kansas-Nebraska Act sparks Republican Party founding', '1863: Emancipation Proclamation & Gettysburg/Vicksburg', '1877: Compromise of 1877 ends federal Reconstruction'],
      items_ar: ['1848: معاهدة غوادالوبي هيدالغو تنهي الحرب مع المكسيك', '1854: قانون كانساس-نبراسكا وتأسيس الحزب الجمهوري', '1863: إعلان التحرير ومعركتا غيتيسبرغ وفيكسبرغ', '1877: تسوية 1877 تنهي إعادة الإعمار الاتحادية'],
    },
  },
  'apush-u6': {
    num: 6, labelEn: 'Period 6 (1865–1898)', labelAr: 'الفترة 6 (1865–1898)',
    numeric: {
      ti: 'Chronology Anchor: Plessy v. Ferguson', ti_ar: 'مرجع زمني: بليسي ضد فيرغسون',
      q: 'In what year did the Supreme Court issue Plessy v. Ferguson, legalizing Jim Crow segregation under the "separate but equal" doctrine?',
      q_ar: 'في أي عام أصدرت المحكمة العليا حكم بليسي ضد فيرغسون الذي شرّع الفصل العنصري بمبدأ "منفصلون لكن متساوون"؟',
      a: '1896', tol: 0,
      ex: 'Plessy v. Ferguson (1896) legitimized state-mandated racial segregation until Brown v. Board of Education overturned it in 1954.',
      ex_ar: 'شرّع حكم 1896 الفصل العنصري في الولايات حتى ألغاه حكم براون عام 1954.',
    },
    tf: {
      items: [
        { s: 'Transcontinental railroads received massive federal land grants and subsidies rather than operating under pure laissez-faire.', a: true },
        { s: 'The Dawes Severalty Act (1887) strengthened communal Native American tribal reservations and expanded Indigenous landholdings.', a: false },
        { s: 'The Chinese Exclusion Act of 1882 was the first federal law restricting U.S. immigration explicitly by nationality and race.', a: true },
        { s: 'Populist farmers demanded free coinage of silver, railroad regulation, and a graduated federal income tax.', a: true },
      ],
      items_ar: [
        { s: 'تلقت السكك العابرة للقارة منح أراضٍ ودعماً اتحادياً ضخماً ولم تقم على عدم التدخل التام.', a: true },
        { s: 'عزّز قانون داوز (1887) ملكية الأراضي القبلية الجماعية ووسّع محميات السكان الأصليين.', a: false },
        { s: 'كان قانون استبعاد الصينيين (1882) أول قانون اتحادي يقيّد الهجرة على أساس العرق والجنسية.', a: true },
        { s: 'طالب الشعبويون بسك الفضة الحر وتنظيم السكك الحديدية وضريبة الدخل التصاعدية.', a: true },
      ],
    },
    mt: {
      p: [
        { l: 'Andrew Carnegie', r: 'Vertical steel integration & Gospel of Wealth' },
        { l: 'Jane Addams (Hull House)', r: 'Settlement house aiding urban immigrants' },
        { l: 'Pendleton Act (1883)', r: 'Merit-based civil service curbing spoils' },
        { l: 'Omaha Platform (1892)', r: 'Populist demands for Free Silver & direct Senate' },
      ],
      p_ar: [
        { l: 'أندرو كارنيغي', r: 'التكامل الرأسي في الصلب وإنجيل الثروة' },
        { l: 'جين آدامز (هال هاوس)', r: 'بيت الاستيطان لخدمة المهاجرين بالمدن' },
        { l: 'قانون بندلتون (1883)', r: 'الخدمة المدنية بالكفاءة للحد من المحسوبية' },
        { l: 'برنامج أوماها (1892)', r: 'مطالب الشعبويين بالفضة الحرة وانتخاب الشيوخ' },
      ],
    },
    cat: {
      categories: ['Gilded Age Corporate Ideology', 'Labor, Reform & Populist Resistance'],
      categories_ar: ['أيديولوجية شركات العصر المذهب', 'مقاومة العمال والإصلاحيين والشعبويين'],
      items: [
        { s: 'Social Darwinism & Horatio Alger individualism', cat: 0 },
        { s: 'Standard Oil trusts & Sherman injunctions vs unions', cat: 0 },
        { s: 'Social Gospel & Hull House settlement movement', cat: 1 },
        { s: 'AFL collective bargaining & Omaha Platform', cat: 1 },
      ],
      items_ar: [
        { s: 'الداروينية الاجتماعية والفردانية الاقتصادية', cat: 0 },
        { s: 'اتحادات ستاندرد أويل والأوامر القضائية ضد النقابات', cat: 0 },
        { s: 'الإنجيل الاجتماعي وحركة بيوت الاستيطان', cat: 1 },
        { s: 'المفاوضة الجماعية في AFL وبرنامج أوماها', cat: 1 },
      ],
    },
    ord: {
      items: ['1869: Transcontinental Railroad joined at Promontory', '1882: Chinese Exclusion Act passed by Congress', '1887: Dawes Act & Interstate Commerce Act enacted', '1896: Plessy v. Ferguson & McKinley-Bryan election'],
      items_ar: ['1869: اكتمال السكة العابرة للقارة في برومونتوري', '1882: إقرار قانون استبعاد الصينيين', '1887: صدور قانون داوز وقانون التجارة بين الولايات', '1896: حكم بليسي وانتخابات ماكينلي وبرايان'],
    },
  },
  'apush-u7': {
    num: 7, labelEn: 'Period 7 (1890–1945)', labelAr: 'الفترة 7 (1890–1945)',
    numeric: {
      ti: 'Chronology Anchor: Social Security Act', ti_ar: 'مرجع زمني: قانون الضمان الاجتماعي',
      q: 'In what year did Congress pass the landmark Social Security Act as the centerpiece of Franklin Roosevelt’s Second New Deal?',
      q_ar: 'في أي عام أقرّ الكونغرس قانون الضمان الاجتماعي كركيزة رئيسية للصفقة الجديدة الثانية؟',
      a: '1935', tol: 0,
      ex: 'Enacted in 1935 alongside the Wagner Act (NLRA), Social Security created permanent federal old-age pensions and unemployment insurance.',
      ex_ar: 'أُقر عام 1935 مع قانون فاغنر، مؤسساً نظام معاشات التقاعد والتأمين ضد البطالة.',
    },
    tf: {
      items: [
        { s: 'Muckrakers like Upton Sinclair and Ida Tarbell exposed industrial abuses, spurring federal Progressive regulation.', a: true },
        { s: 'The U.S. Senate ratified the Treaty of Versailles and immediately joined the League of Nations in 1919.', a: false },
        { s: 'The Great Migration shifted millions of African Americans to Northern and Western cities, fueling the Harlem Renaissance.', a: true },
        { s: 'Executive Order 9066 interned roughly 120,000 Japanese Americans, two-thirds of whom were U.S. citizens.', a: true },
      ],
      items_ar: [
        { s: 'كشف الصحفيون الاستقصائيون كسنكلير وتاربل تجاوزات الصناعة مما حفّز التشريعات التقدمية.', a: true },
        { s: 'صدّق مجلس الشيوخ الأمريكي على معاهدة فرساي وانضم فوراً إلى عصبة الأمم عام 1919.', a: false },
        { s: 'نقلت الهجرة الكبرى ملايين الأمريكيين السود لمدن الشمال والغرب وغذّت نهضة هارلم.', a: true },
        { s: 'اعتقل الأمر التنفيذي 9066 نحو 120 ألف ياباني أمريكي معظمهم من المواطنين الأمريكيين.', a: true },
      ],
    },
    mt: {
      p: [
        { l: 'Spanish-American War (1898)', r: 'Acquired Puerto Rico, Guam & Philippines' },
        { l: '19th Amendment (1920)', r: 'Guaranteed nationwide women’s suffrage' },
        { l: 'Wagner Act / NLRA (1935)', r: 'Protected union organizing & collective bargaining' },
        { l: 'Lend-Lease Act (1941)', r: 'Supplied Allied nations before Pearl Harbor' },
      ],
      p_ar: [
        { l: 'الحرب الإسبانية الأمريكية (1898)', r: 'الاستحواذ على بورتوريكو وغوام والفلبين' },
        { l: 'التعديل التاسع عشر (1920)', r: 'ضمان حق الاقتراع للنساء وطنياً' },
        { l: 'قانون فاغنر (1935)', r: 'حماية التنظيم النقابي والمفاوضة الجماعية' },
        { l: 'قانون الإعارة والتأجير (1941)', r: 'إمداد الحلفاء بالسلاح قبل بيرل هاربر' },
      ],
    },
    cat: {
      categories: ['Progressive Era (1900–1920)', 'New Deal & WWII (1933–1945)'],
      categories_ar: ['العصر التقدمي (1900–1920)', 'الصفقة الجديدة والحرب الثانية (1933–1945)'],
      items: [
        { s: 'Pure Food and Drug Act & Federal Reserve Act', cat: 0 },
        { s: '16th, 17th, 18th & 19th Amendments', cat: 0 },
        { s: 'FDIC bank insurance & Social Security Act', cat: 1 },
        { s: 'Double V Campaign & Manhattan Project', cat: 1 },
      ],
      items_ar: [
        { s: 'قانون الغذاء والدواء والاحتياطي الفيدرالي', cat: 0 },
        { s: 'التعديلات الدستورية 16 و 17 و 18 و 19', cat: 0 },
        { s: 'تأمين الودائع FDIC وقانون الضمان الاجتماعي', cat: 1 },
        { s: 'حملة النصر المزدوج ومشروع مانهاتن', cat: 1 },
      ],
    },
    ord: {
      items: ['1898: Spanish-American War launches overseas empire', '1917: U.S. enters World War I against Germany', '1933: FDR’s First Hundred Days launch the New Deal', '1941: Pearl Harbor brings U.S. into World War II'],
      items_ar: ['1898: الحرب الإسبانية الأمريكية وبداية الإمبراطورية الخارجية', '1917: دخول الولايات المتحدة الحرب العالمية الأولى', '1933: الأيام المئة الأولى لروزفلت وإطلاق الصفقة الجديدة', '1941: هجوم بيرل هاربر ودخول الحرب العالمية الثانية'],
    },
  },
  'apush-u8': {
    num: 8, labelEn: 'Period 8 (1945–1980)', labelAr: 'الفترة 8 (1945–1980)',
    numeric: {
      ti: 'Chronology Anchor: Civil Rights Act', ti_ar: 'مرجع زمني: قانون الحقوق المدنية',
      q: 'In what year did President Lyndon B. Johnson sign the Civil Rights Act outlawing segregation in public accommodations and workplace discrimination?',
      q_ar: 'في أي عام وقّع الرئيس ليندون جونسون قانون الحقوق المدنية الذي حظر الفصل العنصري والتمييز في العمل؟',
      a: '1964', tol: 0,
      ex: 'Signed in July 1964 following Birmingham and the March on Washington, the Civil Rights Act dismantled legal Jim Crow accommodations and established the EEOC.',
      ex_ar: 'وُقّع في يوليو 1964 وألغى الفصل العنصري في المرافق العامة وأنشأ هيئة تكافؤ فرص العمل.',
    },
    tf: {
      items: [
        { s: 'The Marshall Plan invested $13 billion to rebuild Western Europe and curb Communist electoral appeal.', a: true },
        { s: 'Brown v. Board of Education (1954) reaffirmed Plessy v. Ferguson’s "separate but equal" doctrine.', a: false },
        { s: 'The Immigration Act of 1965 abolished the racist 1924 national-origin quotas.', a: true },
        { s: 'The 1973 War Powers Resolution sought to curb unilateral presidential war-making after Vietnam.', a: true },
      ],
      items_ar: [
        { s: 'استثمر مشروع مارشال 13 مليار دولار لإعمار أوروبا الغربية والحد من جاذبية الشيوعية.', a: true },
        { s: 'أكّد حكم براون (1954) استمرار مبدأ "منفصلون لكن متساوون" من حكم بليسي.', a: false },
        { s: 'ألغى قانون الهجرة لعام 1965 نظام الحصص القومية التمييزي الصادر عام 1924.', a: true },
        { s: 'سعى قانون صلاحيات الحرب لعام 1973 إلى تقييد شن الحروب الرئاسية المنفردة بعد فيتنام.', a: true },
      ],
    },
    mt: {
      p: [
        { l: 'Truman Doctrine (1947)', r: 'Pledged aid to resist Communist pressure (Greece/Turkey)' },
        { l: 'Voting Rights Act (1965)', r: 'Banned literacy tests with federal registrars' },
        { l: 'Silent Spring (1962)', r: 'Rachel Carson’s spark for EPA & Clean Air/Water Acts' },
        { l: 'Nixon’s Détente (1972)', r: 'Beijing visit & SALT I nuclear limits with USSR' },
      ],
      p_ar: [
        { l: 'مبدأ ترومان (1947)', r: 'تعهد بمساعدة الدول المقاومة للضغط الشيوعي' },
        { l: 'قانون حقوق التصويت (1965)', r: 'حظر اختبارات القراءة تحت إشراف اتحادي' },
        { l: 'الربيع الصامت (1962)', r: 'كتاب كارسون الملهم لوكالة حماية البيئة' },
        { l: 'الانفراج الدبلوماسي لنيكسون (1972)', r: 'زيارة بكين ومعاهدة سالت 1 النووية' },
      ],
    },
    cat: {
      categories: ['Cold War Foreign Policy', 'Domestic Rights & Great Society'],
      categories_ar: ['سياسة الحرب الباردة الخارجية', 'الحقوق الداخلية والمجتمع العظيم'],
      items: [
        { s: 'NATO alliance & Berlin Airlift (1948–1949)', cat: 0 },
        { s: 'Cuban Missile Crisis & Tet Offensive', cat: 0 },
        { s: 'Medicare, Medicaid & Head Start', cat: 1 },
        { s: 'Montgomery Bus Boycott & Title IX', cat: 1 },
      ],
      items_ar: [
        { s: 'حلف الناتو والجسر الجوي لبرلين (1948–1949)', cat: 0 },
        { s: 'أزمة الصواريخ الكوبية وهجوم تيت', cat: 0 },
        { s: 'ميديكير وميديكيد وبرنامج هيد ستارت', cat: 1 },
        { s: 'مقاطعة حافلات مونتغمري والبند التاسع Title IX', cat: 1 },
      ],
    },
    ord: {
      items: ['1947: Truman Doctrine & Marshall Plan launch containment', '1954: Brown v. Board strikes down school segregation', '1965: Voting Rights Act & Medicare signed by LBJ', '1974: Watergate scandal forces Nixon’s resignation'],
      items_ar: ['1947: مبدأ ترومان ومشروع مارشال يطلقان الاحتواء', '1954: حكم براون يبطل الفصل العنصري في المدارس', '1965: توقيع قانون حقوق التصويت وميديكير', '1974: فضيحة ووترغيت تدفع نيكسون للاستقالة'],
    },
  },
  'apush-u9': {
    num: 9, labelEn: 'Period 9 (1980–Present)', labelAr: 'الفترة 9 (1980–الحاضر)',
    numeric: {
      ti: 'Chronology Anchor: Fall of the Berlin Wall', ti_ar: 'مرجع زمني: سقوط جدار برلين',
      q: 'In what year did the fall of the Berlin Wall symbolize the peaceful collapse of Soviet Eastern European rule?',
      q_ar: 'في أي عام سقط جدار برلين ليرمز إلى انهيار الهيمنة السوفيتية في أوروبا الشرقية؟',
      a: '1989', tol: 0,
      ex: 'The Berlin Wall fell in November 1989, followed by German reunification (1990) and the dissolution of the USSR in December 1991.',
      ex_ar: 'سقط جدار برلين في نوفمبر 1989 وأعقبه توحيد ألمانيا وتفكك الاتحاد السوفيتي عام 1991.',
    },
    tf: {
      items: [
        { s: 'Reagan’s economic program combined deep marginal tax cuts and deregulation with increased defense spending.', a: true },
        { s: 'The U.S. manufacturing share of total nonfarm employment rose steadily from 1980 to 2020.', a: false },
        { s: 'Following the September 11, 2001 attacks, Congress enacted the USA PATRIOT Act and created the Department of Homeland Security.', a: true },
        { s: 'Sun Belt population growth shifted electoral votes and congressional seats southward and westward after 1980.', a: true },
      ],
      items_ar: [
        { s: 'جمع برنامج ريغان الاقتصادي بين خفض الضرائب وتقليص القيود التنظيمية وزيادة الإنفاق الدفاعي.', a: true },
        { s: 'ارتفعت حصة التصنيع من إجمالي الوظائف الأمريكية باطراد بين عامي 1980 و 2020.', a: false },
        { s: 'أقرّ الكونغرس عقب هجمات 11 سبتمبر 2001 قانون باتريوت وأنشأ وزارة الأمن الداخلي.', a: true },
        { s: 'أعاد نمو سكان حزام الشمس توزيع أصوات المجمع الانتخابي ومقاعد الكونغرس نحو الجنوب والغرب.', a: true },
      ],
    },
    mt: {
      p: [
        { l: 'INF Treaty (1987)', r: 'Reagan-Gorbachev pact eliminating intermediate missiles' },
        { l: 'NAFTA (1994)', r: 'Trilateral North American free-trade bloc' },
        { l: 'Americans with Disabilities Act (1990)', r: 'Bipartisan civil-rights access mandate' },
        { l: 'Affordable Care Act (2010)', r: 'Health exchanges, pre-existing condition protections' },
      ],
      p_ar: [
        { l: 'معاهدة INF (1987)', r: 'اتفاق ريغان وغورباتشوف لإزالة الصواريخ المتوسطة' },
        { l: 'اتفاقية نافتا (1994)', r: 'كتلة تجارة حرة ثلاثية في أمريكا الشمالية' },
        { l: 'قانون الأمريكيين ذوي الإعاقة (1990)', r: 'تشريع حقوقي يضمن الوصول وتكافؤ الفرص' },
        { l: 'قانون الرعاية الميسرة ACA (2010)', r: 'منصات تأمين وحماية الحالات الصحية السابقة' },
      ],
    },
    cat: {
      categories: ['Conservative & Market Shifts', 'Post-Cold War & Digital Globalization'],
      categories_ar: ['التحولات المحافظة واقتصاد السوق', 'ما بعد الحرب الباردة والعولمة الرقمية'],
      items: [
        { s: 'Supply-side tax cuts & industry deregulation', cat: 0 },
        { s: '1996 Welfare Reform (TANF work limits)', cat: 0 },
        { s: 'NAFTA, WTO & global supply chains', cat: 1 },
        { s: 'Broadband Internet, smartphones & e-commerce', cat: 1 },
      ],
      items_ar: [
        { s: 'تخفيضات ضرائب جانب العرض وتقليص القيود', cat: 0 },
        { s: 'إصلاح الرعاية الاجتماعية عام 1996', cat: 0 },
        { s: 'نافتا ومنظمة التجارة وسلاسل التوريد العالمية', cat: 1 },
        { s: 'الإنترنت فائق السرعة والهواتف والتجارة الإلكترونية', cat: 1 },
      ],
    },
    ord: {
      items: ['1980: Ronald Reagan elected, inaugurating conservative era', '1991: Persian Gulf War & dissolution of the USSR', '2001: September 11 attacks reshape national security', '2008: Great Recession triggers federal stimulus & Dodd-Frank'],
      items_ar: ['1980: انتخاب رونالد ريغان وانطلاق الحقبة المحافظة', '1991: حرب الخليج وتفكك الاتحاد السوفيتي', '2001: هجمات 11 سبتمبر تعيد تشكيل الأمن القومي', '2008: الركود العظيم وبرامج التحفيز وإصلاح المال'],
    },
  },
};

const lines = [
  '/* Interactive Practice data for /apush/ — 90 bilingual AP U.S. History activities across 9 CED Periods (Web-Only). */',
  '(window.__ixData = window.__ixData || []).push(function (D) {',
];

for (const [unitId, spec] of Object.entries(UNIT_SPECS)) {
  const unitMcqs = bank.pool.filter((q) => q.topic_id === unitId && q.type === 'mcq' && !q.figure);
  // Pick 5 spread across the 5 distinct skills (indices 0, 7, 14, 21, 28)
  const picks = [unitMcqs[1], unitMcqs[8], unitMcqs[15], unitMcqs[22], unitMcqs[29]];
  const activities = [];

  picks.forEach((q, idx) => {
    activities.push({
      t: 'qc',
      ti: `Period ${spec.num} APUSH Drill ${idx + 1}`,
      ti_ar: `تدريب تاريخ أمريكا AP ${idx + 1} (الفترة ${spec.num})`,
      q: q.text,
      q_ar: q.text_ar,
      o: q.choices,
      o_ar: q.choices_ar,
      a: q.answer,
      ex: q.sol,
      ex_ar: q.sol_ar,
    });
  });

  activities.push({
    t: 'num',
    ti: spec.numeric.ti,
    ti_ar: spec.numeric.ti_ar,
    q: spec.numeric.q,
    q_ar: spec.numeric.q_ar,
    a: spec.numeric.a,
    tol: spec.numeric.tol,
    ex: spec.numeric.ex,
    ex_ar: spec.numeric.ex_ar,
  });

  activities.push({
    t: 'tf',
    ti: `Historical Myth Check (${spec.labelEn})`,
    ti_ar: `تصحيح المفاهيم التاريخية (${spec.labelAr})`,
    q: `Evaluate each AP U.S. History statement from ${spec.labelEn} as True or False:`,
    q_ar: `حدّد صحة أو خطأ كل عبارة تاريخية من ${spec.labelAr}:`,
    items: spec.tf.items,
    items_ar: spec.tf.items_ar,
    ex: 'Testing chronological boundaries and causal accuracy eliminates common APUSH exam distractors.',
    ex_ar: 'التحقق من الحدود الزمنية والدقة السببية يزيل المصائد المتكررة في اختبار APUSH.',
  });

  activities.push({
    t: 'mt',
    ti: `Match Event & Significance (${spec.labelEn})`,
    ti_ar: `طابق الحدث بدلالته التاريخية (${spec.labelAr})`,
    q: 'Pair each historical milestone or source with its exact APUSH significance:',
    q_ar: 'طابق كل معلم أو وثيقة تاريخية بدلالتها الدقيقة في منهج APUSH:',
    p: spec.mt.p,
    p_ar: spec.mt.p_ar,
    ex: 'Rapid recall of anchor events and constitutional statutes accelerates both Section I MCQ and Section II DBQ/LEQ.',
    ex_ar: 'الاستدعاء السريع للأحداث والتشريعات المحورية يسرّع الأداء في الاختيار والمقال الوثائقي.',
  });

  activities.push({
    t: 'cat',
    ti: `Classify Contrasting Patterns (${spec.labelEn})`,
    ti_ar: `صنّف الأنماط التاريخية المتقابلة (${spec.labelAr})`,
    q: 'Sort each historical development into the correct APUSH analytical category:',
    q_ar: 'صنّف كل تطور تاريخي ضمن فئته التحليلية الصحيحة:',
    categories: spec.cat.categories,
    categories_ar: spec.cat.categories_ar,
    items: spec.cat.items,
    items_ar: spec.cat.items_ar,
    ex: 'Categorizing contrasting eras, ideologies, and regions builds clean comparative essay structure.',
    ex_ar: 'تصنيف الحقب والأيديولوجيات والأقاليم المتقابلة يبني هيكل مقارنات مقالية متينة.',
  });

  activities.push({
    t: 'ord',
    ti: `Chronological Sequence (${spec.labelEn})`,
    ti_ar: `الترتيب الزمني للأحداث (${spec.labelAr})`,
    q: `Arrange these ${spec.labelEn} milestones in chronological order from earliest to latest:`,
    q_ar: `رتّب هذه المحطات من ${spec.labelAr} زمنياً من الأقدم إلى الأحدث:`,
    items: spec.ord.items,
    items_ar: spec.ord.items_ar,
    ex: 'Mastering exact causal sequencing prevents chronological errors in SAQ, DBQ, and LEQ contextualization.',
    ex_ar: 'إتقان التسلسل الزمني السببي يمنع أخطاء الحقبة في السياق والمقال التاريخي.',
  });

  lines.push(`D[${JSON.stringify(unitId)}] = ${JSON.stringify(activities, null, 2)};`);
}

lines.push('});');
const outPath = path.join(ROOT, 'src', 'scripts', 'ix-data', 'apush.js');
fs.writeFileSync(outPath, lines.join('\n') + '\n', 'utf8');
console.log(`✅ Wrote ${outPath} (9 units × 10 = 90 bilingual APUSH interactive activities)`);
