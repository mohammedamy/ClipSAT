#!/usr/bin/env node
'use strict';

/**
 * Generates bilingual Interactive Practice (IX) data files for all 6 College Board AP Science
 * tracks (apchem, apbio, apphys1, apphys2, apphyscm, apphyscem) — 10 bilingual activities
 * per chapter (90 for apchem + 80×5 = 490 activities total), with unit-tailored TF/MT/CAT/ORD/NUM.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();

const qc = (ti, tiAr, q, qAr, o, oAr, a, ex, exAr) => ({ t: 'qc', ti, ti_ar: tiAr, q, q_ar: qAr, o, o_ar: oAr, a, ex, ex_ar: exAr });
const tf = (ti, tiAr, q, qAr, items, itemsAr, ex, exAr) => ({ t: 'tf', ti, ti_ar: tiAr, q, q_ar: qAr, items, items_ar: itemsAr, ex, ex_ar: exAr });
const mt = (ti, tiAr, q, qAr, p, pAr, ex, exAr) => ({ t: 'mt', ti, ti_ar: tiAr, q, q_ar: qAr, p, p_ar: pAr, ex, ex_ar: exAr });
const cat = (ti, tiAr, q, qAr, categories, categoriesAr, items, itemsAr, ex, exAr) => ({ t: 'cat', ti, ti_ar: tiAr, q, q_ar: qAr, categories, categories_ar: categoriesAr, items, items_ar: itemsAr, ex, ex_ar: exAr });
const ord = (ti, tiAr, q, qAr, items, itemsAr, ex, exAr) => ({ t: 'ord', ti, ti_ar: tiAr, q, q_ar: qAr, items, items_ar: itemsAr, ex, ex_ar: exAr });
const num = (ti, tiAr, q, qAr, a, tol, ex, exAr) => ({ t: 'num', ti, ti_ar: tiAr, q, q_ar: qAr, a, tol, ex, ex_ar: exAr });

const TRACK_CONFIGS = {
  apchem: {
    label: 'AP Chemistry',
    labelAr: 'كيمياء AP',
    nums: {
      'apchem-u1': ['Total valence electrons in a neutral sulfur atom (Z = 16)', 'عدد إلكترونات التكافؤ في ذرة الكبريت المتعادلة (Z = 16)', 6, 0.01],
      'apchem-u2': ['Ideal tetrahedral bond angle (degrees) in methane CH4', 'زاوية الرابطة رباعية الأوجه المثالية (بالدرجات) في الميثان', 109.5, 0.2],
      'apchem-u3': ['Molar volume (L) of an ideal gas at STP (0 °C, 1 atm)', 'الحجم المولي (باللتر) لغاز مثالي عند الظروف القياسية STP', 22.4, 0.1],
      'apchem-u4': ['Oxidation number of Mn in permanganate ion MnO4-', 'عدد تأكسد المنغنيز Mn في أيون البرمنغنات MnO4-', 7, 0.01],
      'apchem-u5': ['Half-life (s) of a 1st-order reaction with k = 0.0693 s^-1', 'عمر النصف (بالثانية) لتفاعل من الرتبة الأولى حيث k = 0.0693', 10, 0.2],
      'apchem-u6': ['Specific heat capacity of liquid water in J/(g·°C)', 'السعة الحرارية النوعية للماء السائل بوحدة J/(g·°C)', 4.18, 0.02],
      'apchem-u7': ['Value of K_eq for the reverse reaction if forward K = 0.25', 'قيمة ثابت الاتزان للتفاعل العكسي إذا كان K الأمامي = 0.25', 4, 0.05],
      'apchem-u8': ['Neutral water pH = pOH at 25 °C (Kw = 1.0×10^-14)', 'قيمة pH للماء النقي المتعادل عند 25 °C', 7, 0.01],
      'apchem-u9': ['Faraday constant F (in kC/mol, rounded to nearest 0.5)', 'ثابت فاراداي F بوحدة كيلوكولوم/مول (مقرباً لأقرب 0.5)', 96.5, 0.5],
    },
    tf: [
      ['Core 1s electrons appear at higher PES binding energy than valence 2p electrons.', true, 'تظهر إلكترونات 1s الداخلية عند طاقة ربط أعلى في طيف PES من إلكترونات 2p.', true],
      ['A catalyst lowers activation energy Ea and increases the equilibrium constant K.', false, 'يخفض العامل المحفز طاقة التنشيط ويزيد قيمة ثابت الاتزان K.', false],
      ['At half-equivalence of a weak acid-strong base titration, pH equals pKa.', true, 'عند نقطة نصف التكافؤ لمعايرة حمض ضعيف بقاعدة قوية يساوي pH قيمة pKa.', true],
      ['A reaction with ΔH° < 0 and ΔS° > 0 is thermodynamically favored at all temperatures.', true, 'التفاعل الذي فيه ΔH° < 0 و ΔS° > 0 تلقائي عند جميع درجات الحرارة.', true],
    ],
    mt: [
      ['Photoelectron Peak Height', 'Relative Electron Count in Subshell', 'ارتفاع قمة طيف PES', 'عدد الإلكترونات النسبي في المستوى الفرعي'],
      ['London Dispersion Forces', 'Increases with Polarizable Electron Cloud', 'قوى تشتت لندن', 'تزداد بزيادة قابلية استقطاب السحابة الإلكترونية'],
      ['Linear ln[A] vs t', 'First-Order Integrated Rate Law', 'رسم ln[A] مقابل الزمن الخطي', 'قانون السرعة التكاملي للرتبة الأولى'],
      ['Galvanic Cell E°_cell > 0', 'Spontaneous ΔG° = -nFE° < 0', 'خلية جلفانية E° > 0', 'تفاعل تلقائي ΔG° = -nFE° < 0'],
    ],
    cat: [
      ['Thermodynamically Favored (ΔG < 0)', 'Nonspontaneous / Driven (ΔG > 0)'],
      ['تلقائي ثرموديناميكياً (ΔG < 0)', 'غير تلقائي (ΔG > 0)'],
      [['K_eq >> 1', 0], ['E°_cell > 0', 0], ['K_eq << 1', 1], ['Electrolytic recharge cell', 1]],
      [['ثابت اتزان K_eq >> 1', 0], ['جهد خلية موجب E° > 0', 0], ['ثابت اتزان K_eq << 1', 1], ['خلية تحليل كهربائي', 1]],
    ],
    ord: [
      ['Write the balanced molecular or net ionic equation and track spectator ions', 'اكتب المعادلة الكيميائية أو الأيونية الصافية الموزونة وحدد الأيونات المتفرجة'],
      ['Convert masses, molarities, or gas P-V-T values cleanly into moles', 'حوّل الكتل أو التراكيز المولارية أو بيانات الغاز إلى عدد مولات'],
      ['Apply ICE table, stoichiometry, or ΔG° = ΔH° - TΔS° to solve for the target', 'طبّق جدول ICE أو الحساب المتكافئ أو علاقة جبس لحساب المطلوب'],
      ['Check significant figures, units (kJ vs J), and thermodynamic sign conventions', 'تحقق من الأرقام المعنوية والوحدات (kJ مقابل J) وإشارة الإجابة'],
    ],
  },
  apbio: {
    label: 'AP Biology',
    labelAr: 'أحياء AP',
    nums: {
      'apbio-u1': ['Covalent peptide bonds linking a linear chain of 10 amino acids', 'عدد الروابط الببتيدية التساهمية في سلسلة من 10 أحماض أمينية', 9, 0.01],
      'apbio-u2': ['Water potential Ψ (in bar) when Ψs = -6 bar and Ψp = +2 bar', 'الجهد المائي الكلي (بالبار) عندما Ψs = -6 و Ψp = +2 بار', -4, 0.05],
      'apbio-u3': ['Net ATP molecules gained directly from glycolysis per glucose', 'صافي جزيئات ATP الناتجة مباشرة من التحلل السكري لكل جزيء غلوكوز', 2, 0.01],
      'apbio-u4': ['Total daughter cells generated from 1 diploid cell after 3 mitotic cycles', 'عدد الخلايا الناتجة من خلية واحدة بعد 3 دورات انقسام متساوٍ', 8, 0.01],
      'apbio-u5': ['Chi-square degrees of freedom (df) for a 4-phenotype 9:3:3:1 cross', 'درجات الحرية (df) لاختبار كاي تربيع في تهجين ذي 4 طرز مظهرية', 3, 0.01],
      'apbio-u6': ['Amino acids coded by a 30-nucleotide open reading frame (excluding stop codon)', 'عدد الأحماض الأمينية المشفرة بواسطة 30 نيوكليوتيدة (بدون كودون الإيقاف)', 10, 0.01],
      'apbio-u7': ['Heterozygote carrier fraction (2pq) when p = 0.6 and q = 0.4', 'نسبة حاملي الصفة المتخالفة (2pq) عندما p = 0.6 و q = 0.4', 0.48, 0.01],
      'apbio-u8': ['Trophic efficiency (%) transferred between consecutive food-web levels', 'نسبة كفاءة انتقال الطاقة (%) بين مستويين غذائيين متتاليين', 10, 0.1],
    },
    tf: [
      ['Water moves osmotically from higher (less negative) Ψ to lower (more negative) Ψ.', true, 'ينتقل الماء أسموزياً من الجهد المائي الأعلى إلى الجهد المائي الأكثر سالبية.', true],
      ['Noncompetitive inhibitors can be overcome simply by adding excess substrate.', false, 'يمكن التغلب على المثبطات غير التنافسية بزيادة تركيز المادة المتفاعلة فقط.', false],
      ['DNA polymerase synthesizes new strands exclusively in the 5′ to 3′ direction.', true, 'يبني إنزيم بلمرة DNA السلاسل الجديدة دائماً في الاتجاه من 5′ إلى 3′.', true],
      ['Genetic drift has a stronger stochastic impact in small populations than large ones.', true, 'يكون أثر الانجراف الوراثي العشوائي أقوى في الجماعات الصغيرة مقارنة بالكبيرة.', true],
    ],
    mt: [
      ['Mitochondrial Inner Membrane', 'Proton Gradient & ATP Synthase', 'الغشاء الداخلي للميتوكندريا', 'تدرج البروتونات وإنزيم ATP Synthase'],
      ['G-Protein Coupled Receptor', 'Second Messenger cAMP Cascade', 'مستقبل مرتبط ببروتين G', 'شلال الرسول الثاني cAMP'],
      ['lac Operon (High Lac, Low Glu)', 'Active cAMP-CAP & High Transcription', 'أوبيرون اللاكتوز (لاكتوز عالٍ، غلوكوز منخفض)', 'تنشيط cAMP-CAP ونسخ مرتفع'],
      ['Keystone Predator Removal', 'Trophic Cascade & Diversity Collapse', 'إزالة مفترس حجر الزاوية', 'انهيار السلسلة الغذائية وتراجع التنوع'],
    ],
    cat: [
      ['Light-Dependent Reactions (Thylakoid)', 'Calvin Cycle (Stroma)'],
      ['التفاعلات الضوئية (الثايلاكويد)', 'حلقة كالفن (اللحمة)'],
      [['Water photolysis releases O2', 0], ['NADPH and ATP synthesized', 0], ['RuBisCO fixes CO2', 1], ['G3P sugar output built', 1]],
      [['تحلل الماء ضوئياً وإطلاق O2', 0], ['إنتاج ATP و NADPH', 0], ['تثبيت CO2 بواسطة RuBisCO', 1], ['بناء سكر G3P', 1]],
    ],
    ord: [
      ['Identify the independent variable, dependent variable, and negative/positive controls', 'حدد المتغير المستقل والتابع والضابط السلبي والإيجابي في التجربة'],
      ['State the null hypothesis (H0) and calculate statistical metric (χ², SEM, or p/q)', 'صُغ الفرضية الصفرية H0 واحسب القيمة الإحصائية (χ² أو خطأ المعيار)'],
      ['Compare test statistic against critical threshold or overlap of ±2 SEM error bars', 'قارن الإحصائي المحسوب بالقيمة الحرجة أو تداخل أشرطة الخطأ ±2 SEM'],
      ['Link the empirical outcome directly to the underlying molecular or ecological mechanism', 'اربط النتيجة التجريبية مباشرة بالآلية الجزيئية أو البيئية المسؤولة'],
    ],
  },
  apphys1: {
    label: 'AP Physics 1',
    labelAr: 'فيزياء AP 1',
    nums: {
      'apphys1-u1': ['Vertical speed (m/s) at the exact apex of a projectile launched upward', 'السرعة الرأسية (m/s) عند أقصى ارتفاع لمقذوف منطلق للأعلى', 0, 0.01],
      'apphys1-u2': ['Net force (N) on a 4 kg block accelerating at 3.5 m/s²', 'القوة المحصلة (N) المؤثرة في جسم كتلته 4 kg يتسارع بـ 3.5 m/s²', 14, 0.05],
      'apphys1-u3': ['Kinetic energy (J) of a 2 kg cart moving at 5 m/s', 'الطاقة الحركية (J) لعربة كتلتها 2 kg تتحرك بسرعة 5 m/s', 25, 0.05],
      'apphys1-u4': ['Magnitude of impulse (N·s) from a constant 12 N force acting for 0.5 s', 'مقدار الدفع (N·s) الناتج عن قوة ثابتة 12 N لمدة 0.5 s', 6, 0.05],
      'apphys1-u5': ['Torque (N·m) of a 10 N force applied perpendicular at lever arm r = 0.8 m', 'العزم (N·m) لقوة 10 N عمودية على ذراع طوله 0.8 m', 8, 0.05],
      'apphys1-u6': ['Shape factor c = I/(MR²) for a uniform solid cylinder rolling without slipping', 'معامل الشكل c = I/(MR²) لأسطوانة مصمتة منتظمة تتدحرج دون انزلاق', 0.5, 0.01],
      'apphys1-u7': ['Factor by which simple pendulum period T changes when length L quadruples', 'معامل تغير الزمن الدوري لبندول بسيط عند مضاعفة طوله 4 مرات', 2, 0.01],
      'apphys1-u8': ['Throat speed v2 (m/s) if water at 2 m/s enters a pipe with half the radius (A/4)', 'سرعة الماء v2 عند دخول أنبوب بنصف نصف القطر (ربع المساحة) من سرعة 2 m/s', 8, 0.05],
    },
    tf: [
      ['Center-of-mass velocity of an isolated system remains constant during internal collisions.', true, 'تظل سرعة مركز الكتلة لنظام معزول ثابتة خلال التصادمات الداخلية.', true],
      ['Static friction always equals its maximum value μ_s F_N even for a gentle push.', false, 'يساوي الاحتكاك السكوني دائماً قيمته العظمى μ_s F_N مهما كانت القوة المؤثرة.', false],
      ['In a horizontal Venturi pipe, faster fluid flow in the narrow throat has lower static pressure.', true, 'في أنبوب فنتوري الأفقي يمتلك المائع الأسرع في الاختناق ضغطاً سكونياً أقل.', true],
      ['Spring-mass SHM period T = 2π√(m/k) is independent of oscillation amplitude A.', true, 'الزمن الدوري لهزاز النابض والكتلة مستقل عن سعة الاهتزاز A.', true],
    ],
    mt: [
      ['Area Under a-t Graph', 'Change in Velocity Δv', 'المساحة تحت منحنى التسارع والزمن', 'التغير في السرعة Δv'],
      ['Area Under F-x Graph', 'Mechanical Work W', 'المساحة تحت منحنى القوة والإزاحة', 'الشغل الميكانيكي W'],
      ['Area Under τ-t Graph', 'Change in Angular Momentum ΔL', 'المساحة تحت منحنى العزم والزمن', 'التغير في الزخم الزاوي ΔL'],
      ['Buoyant Force F_B', 'Weight of Displaced Fluid ρVg', 'قوة الطفو F_B', 'وزن المائع المزاح ρVg'],
    ],
    cat: [
      ['Conserved in Inelastic Collision', 'Not Conserved in Inelastic Collision'],
      ['محفوظ في التصادم غير المرن', 'غير محفوظ في التصادم غير المرن'],
      [['Total Linear Momentum p', 0], ['Center-of-Mass Velocity v_cm', 0], ['Total Kinetic Energy K', 1], ['Relative Separation Speed', 1]],
      [['الزخم الخطي الكلي p', 0], ['سرعة مركز الكتلة v_cm', 0], ['الطاقة الحركية الكلية K', 1], ['السرعة النسبية للابتعاد', 1]],
    ],
    ord: [
      ['Define the system boundary cleanly (single object vs object + Earth + spring)', 'حدّد حدود النظام الفيزيائي بدقة (جسم مفرد أم نظام شامل للأرض والنابض)'],
      ['Draw an AP-standard free-body diagram with forces originating at the center of mass', 'ارسم مخطط الجسم الحر القياسي مع تمثيل القوى الخارجية فقط'],
      ['Choose Newton II, Energy, Momentum, Rotational, or Bernoulli conservation laws', 'اختر القانون الحاكم المناسب (نيوتن، الطاقة، الزخم، الدوران، أو برنولي)'],
      ['Check limiting cases (θ→0, μ→0, m1→m2) and dimensional consistency', 'تحقق من الحالات الحدية وتجانس الوحدات الفيزيائية'],
    ],
  },
  apphys2: {
    label: 'AP Physics 2',
    labelAr: 'فيزياء AP 2',
    nums: {
      'apphys2-u1': ['Carnot max efficiency (%) between T_H = 500 K and T_C = 300 K', 'أقصى كفاءة لمحرك كارنو (%) بين 500 K و 300 K', 40, 0.2],
      'apphys2-u2': ['Uniform electric field E (V/m) between plates 0.02 m apart at ΔV = 10 V', 'شدة المجال الكهربائي المنتظم (V/m) بين لوحين متباعدين 0.02 m بجهد 10 V', 500, 1],
      'apphys2-u3': ['Equivalent resistance (Ω) of two 12 Ω resistors wired in parallel', 'المقاومة المكافئة (Ω) لمقاومتين 12 Ω متصلتين على التوازي', 6, 0.05],
      'apphys2-u4': ['Motional emf (V) across a 0.5 m bar moving at 4 m/s perpendicular to B = 2 T', 'القوة الدافعة المستحثة (V) في ساق طولها 0.5 m تتحرك بسرعة 4 m/s عمودياً على 2 T', 4, 0.05],
      'apphys2-u5': ['Image distance s_i (cm) for a converging lens (f = 10 cm) with object at s_o = 20 cm', 'بعد الصورة (cm) لعدسة لامة (f = 10 cm) وجسم على بعد 20 cm', 20, 0.1],
      'apphys2-u6': ['Speed of light in glass (×10^8 m/s) with refractive index n = 1.5', 'سرعة الضوء في الزجاج (مضروباً في 10^8 m/s) لمعامل انكسار n = 1.5', 2, 0.05],
      'apphys2-u7': ['Max kinetic energy (eV) of electrons emitted by 5.2 eV photons from a 2.2 eV metal', 'أقصى طاقة حركية (eV) لإلكترونات محررة بفوتونات 5.2 eV من فلز دالة شغله 2.2 eV', 3, 0.05],
      'apphys2-u8': ['Focal length f (cm) if 1/s_i vs 1/s_o plot has y-intercept 0.05 cm^-1', 'البعد البؤري (cm) إذا كان التقاطع الصادي لمنحنى 1/s_i مقابل 1/s_o يساوي 0.05', 20, 0.1],
    },
    tf: [
      ['An ideal gas undergoing an isothermal expansion has ΔU = 0 so Q = -W_on.', true, 'للغاز المثالي في التمدد المتساوي الحرارة ΔU = 0 وبالتالي Q = -W_on.', true],
      ['A static magnetic field does positive mechanical work on a moving free charge.', false, 'يبذل المجال المغناطيسي الساكن شغلاً ميكانيكياً موجباً على شحنة حرة متحركة.', false],
      ['Increasing light intensity above threshold increases photocurrent but not K_max.', true, 'زيادة شدة الضوء فوق تردد العتبة تزيد التيار الكهروضوئي دون تغيير K_max.', true],
      ['Total internal reflection can occur only when light travels from higher n to lower n.', true, 'لا يحدث الانعكاس الكلي الداخلي إلا عند انتقال الضوء من معامل انكسار أكبر إلى أصغر.', true],
    ],
    mt: [
      ['Closed PV Cycle Area', 'Net Thermodynamic Work per Cycle', 'المساحة داخل دورة PV مغلقة', 'صافي الشغل الحراري في الدورة'],
      ['Equipotential Surfaces', 'Always Perpendicular to E-Field Lines', 'سطوح تساوي الجهد', 'دائماً عمودية على خطوط المجال الكهربائي'],
      ['Lenz Law Direction', 'Induced B Opposes Change in Magnetic Flux', 'قاعدة لنز', 'المجال المستحث يعاكس التغير في التدفق المغناطيسي'],
      ['Photoelectric Slope (K vs f)', 'Planck Constant h', 'ميل منحنى الطاقة الحركية مقابل التردد', 'ثابت بلانك h'],
    ],
    cat: [
      ['Real Image (Inverted)', 'Virtual Image (Upright)'],
      ['صورة حقيقية (مقلوبة)', 'صورة تقديرية (معتدلة)'],
      [['Converging lens with so > f', 0], ['Concave mirror with so > f', 0], ['Diverging lens (any so)', 1], ['Convex mirror (any so)', 1]],
      [['عدسة لامة مع جسم خارج البؤرة', 0], ['مرآة مقعرة مع جسم خارج البؤرة', 0], ['عدسة مفرقة دائماً', 1], ['مرآة محدبة دائماً', 1]],
    ],
    ord: [
      ['Inspect the governing physical model (PV diagram, circuit, ray trace, or wave path)', 'افحص النموذج الفيزيائي الحاكم (مخطط PV أو دائرة أو مسار أشعة أو موجات)'],
      ['Apply sign conventions carefully (W_on = -PΔV, mirror/lens signs, Kirchhoff loops)', 'طبّق اصطلاحات الإشارات بدقة (الشغل، العدسات، وحلقات كيرشوف)'],
      ['Linearize nonlinear data (e.g., 1/si vs 1/so, P vs 1/V) before extracting constants', 'حوّل العلاقات غير الخطية إلى خطية قبل استخراج الثوابت من الميل والتقاطع'],
      ['Validate physical limits (energy conservation, speed < c, positive Kelvin temperature)', 'تحقق من الحدود الفيزيائية (حفظ الطاقة، السرعة دون c، ودرجة الحرارة المطلقة)'],
    ],
  },
  apphyscm: {
    label: 'AP Physics C: Mechanics',
    labelAr: 'فيزياء AP C: الميكانيكا',
    nums: {
      'apphyscm-u1': ['Instantaneous velocity v(2) (m/s) for x(t) = 3t^2 - 4t', 'السرعة اللحظية عند t = 2 ثانية للدالة x(t) = 3t^2 - 4t', 8, 0.05],
      'apphyscm-u2': ['Terminal speed v_T (m/s) for m = 3 kg in linear drag F_d = -bv with b = 1.5 kg/s (g=10)', 'السرعة الحدية (m/s) لكتلة 3 kg بمقاومة خطية b = 1.5 kg/s (g=10)', 20, 0.1],
      'apphyscm-u3': ['Conservative force F(2) (N) for potential U(x) = -2x^2 (F = -dU/dx)', 'القوة المحافظة عند x = 2 لجهد U(x) = -2x^2', 8, 0.05],
      'apphyscm-u4': ['Center of mass x_cm (m) of a 3 m rod with linear density λ(x) = cx along [0, 3]', 'مركز الكتلة x_cm (بالمتر) لقضيب طوله 3 m بكثافة خطية λ(x) = cx', 2, 0.05],
      'apphyscm-u5': ['Parallel-axis rotational inertia I (kg·m²) for I_cm = 4 kg·m², M = 2 kg, d = 3 m', 'عزم القصور بالتوازي عندما I_cm = 4 و M = 2 kg و d = 3 m', 22, 0.05],
      'apphyscm-u6': ['Angular impulse ΔL (kg·m²/s) from τ(t) = 6t integrated over [0, 2 s]', 'الدفع الزاوي الناتج عن تكامل العزم τ(t) = 6t من 0 إلى 2 ثانية', 12, 0.05],
      'apphyscm-u7': ['Angular frequency ω (rad/s) for d²x/dt² = -16x', 'التردد الزاوي ω (rad/s) للمعادلة التفاضلية d²x/dt² = -16x', 4, 0.05],
      'apphyscm-u8': ['Ratio v_esc / v_orb squared for any circular satellite orbit', 'مربع النسبة (v_esc / v_orb)² لأي مدار دائري حول كوكب', 2, 0.01],
    },
    tf: [
      ['With linear air drag F_d = -bv, speed approaches v_T = mg/b exponentially with τ = m/b.', true, 'مع مقاومة الهواء الخطية تقترب السرعة أسياً من v_T = mg/b بثابت زمني τ = m/b.', true],
      ['A local maximum of potential energy U(x) represents a stable equilibrium point.', false, 'يمثل القيمة العظمى المحلية لطاقة الوضع U(x) نقطة اتزان مستقر.', false],
      ['By the Shell Theorem, gravitational field inside a uniform hollow spherical shell is zero.', true, 'وفق نظرية القشرة ينعدم مجال الجاذبية داخل قشرة كروية مجوفة منتظمة.', true],
      ['By the Parallel-Axis Theorem, rotational inertia is always minimized about the center of mass.', true, 'وفق نظرية المحور الموازي يكون عزم القصور أصغر ما يمكن حول مركز الكتلة.', true],
    ],
    mt: [
      ['dv/dt = g - (b/m)v', 'Exponential Approach v_T(1 - e^-t/τ)', 'dv/dt = g - (b/m)v', 'اقتراب أسي للسرعة الحدية'],
      ['F_x = -dU/dx', 'Negative Slope of Potential Well', 'F_x = -dU/dx', 'سالب ميل منحنى طاقة الوضع'],
      ['I = I_cm + Md²', 'Parallel-Axis Theorem', 'I = I_cm + Md²', 'نظرية المحور الموازي'],
      ['T = 2π√(I / mgd)', 'Small-Angle Physical Pendulum', 'T = 2π√(I / mgd)', 'البندول الفيزيائي للزوايا الصغيرة'],
    ],
    cat: [
      ['Calculus Derivative Operator (d/dt or d/dx)', 'Calculus Integral Operator (∫ dt or ∫ dx)'],
      ['مؤثر تفاضلي (مشتقة)', 'مؤثر تكاملي (تكامل)'],
      [['Velocity v = dx/dt', 0], ['Conservative Force F = -dU/dx', 0], ['Work W = ∫ F·dx', 1], ['Impulse J = ∫ F dt', 1]],
      [['السرعة اللحظية dx/dt', 0], ['القوة المحافظة -dU/dx', 0], ['الشغل الميكانيكي ∫ F dx', 1], ['الدفع الخطي ∫ F dt', 1]],
    ],
    ord: [
      ['Express differential mass element dm = λ dx or write the governing ODE (m dv/dt = ΣF)', 'عبّر عن عنصر الكتلة التفاضلي dm أو اكتب المعادلة التفاضلية الحاكمة للحركة'],
      ['Separate variables or set definite integration bounds cleanly from 0 to L or t0 to t', 'افصل المتغيرات أو اضبط حدود التكامل المحدد بدقة من البداية إلى النهاية'],
      ['Integrate analytically and enforce initial boundary conditions (v(0), x(0))', 'أجرِ التكامل تحليلياً وطبّق الشروط الابتدائية بدقة'],
      ['Verify asymptotic t→∞, small-angle, and dimensional limits of the closed-form solution', 'تحقق من السلوك المقارب عند اللانهاية وتجانس الأبعاد في الصيغة النهائية'],
    ],
  },
  apphyscem: {
    label: 'AP Physics C: E&M',
    labelAr: 'فيزياء AP C: الكهرباء والمغناطيسية',
    nums: {
      'apphyscem-u1': ['Total charge Q (μC) on a rod [0, 2 m] with λ(x) = 3x² μC/m', 'الشحنة الكلية (μC) على قضيب [0, 2 m] بكثافة λ(x) = 3x²', 8, 0.05],
      'apphyscem-u2': ['Electric field E (V/m) inside a hollow electrostatic conductor in equilibrium', 'شدة المجال الكهربائي (V/m) داخل موصل أجوف في حالة اتزان إلكتروستاتيكي', 0, 0.01],
      'apphyscem-u3': ['Electric field component E_x (V/m) at x = 2 m if V(x) = 3x² (E_x = -dV/dx)', 'مركبة المجال E_x عند x = 2 m للجهد V(x) = 3x²', -12, 0.05],
      'apphyscem-u4': ['Capacitance C (μF) after filling an air capacitor (C0 = 5 μF) with κ = 4 dielectric', 'السعة الجديدة (μF) بعد ملء مكثف سعته 5 μF بعازل ثابته κ = 4', 20, 0.05],
      'apphyscem-u5': ['RC time constant τ (s) for R = 2000 Ω and C = 500 μF', 'ثابت الزمن τ (بالثانية) لدائرة RC فيها R = 2000 Ω و C = 500 μF', 1, 0.02],
      'apphyscem-u6': ['Fraction of total wire current enclosed inside r = R/2 of a uniform solid wire', 'نسبة التيار المحصور داخل r = R/2 في سلك أسطواني مصمت منتظم', 0.25, 0.01],
      'apphyscem-u7': ['RL time constant τ = L/R (s) for L = 6 H and R = 3 Ω', 'ثابت الزمن الحثي L/R (بالثانية) لملف L = 6 H ومقاومة R = 3 Ω', 2, 0.02],
      'apphyscem-u8': ['Resonant angular frequency ω (rad/s) of an ideal LC circuit with L = 0.25 H, C = 1 F', 'التردد الزاوي الرنيني ω (rad/s) لدائرة LC مثالية فيها L = 0.25 H و C = 1 F', 2, 0.02],
    },
    tf: [
      ['By Gauss’s Law, electric flux through a closed surface depends only on enclosed net charge.', true, 'وفق قانون غاوس يعتمد التدفق الكهربائي عبر سطح مغلق على صافي الشحنة المحصورة فقط.', true],
      ['Inserting a dielectric into a battery-connected capacitor reduces its stored energy U.', false, 'إدخال عازل في مكثف متصل ببطارية يقلل الطاقة المخزنة فيه.', false],
      ['An inductor acts like an open circuit at t = 0+ and an ideal wire at steady state t → ∞.', true, 'يتصرف الملف كدائرة مفتوحة لحظة الغلق t = 0+ وكسلك مثالي في الحالة المستقرة.', true],
      ['Maxwell’s displacement current ε0 dΦ_E/dt preserves Ampère’s law between charging capacitor plates.', true, 'يحفظ تيار الإزاحة لماكسويل قانون أمبير بين لوحي مكثف أثناء الشحن.', true],
    ],
    mt: [
      ['∮ E·dA = Q_enc / ε0', 'Gauss Law for Electric Fields', '∮ E·dA = Q_enc / ε0', 'قانون غاوس للمجال الكهربائي'],
      ['E = -∇V = -dV/dr', 'Gradient Potential-Field Relation', 'E = -dV/dr', 'العلاقة التفاضلية بين الجهد والمجال'],
      ['∮ B·dl = μ0 I_enc', 'Ampère Circuital Law', '∮ B·dl = μ0 I_enc', 'قانون أمبير الدائري'],
      ['∮ E·dl = -dΦ_B/dt', 'Faraday Electromagnetic Induction', '∮ E·dl = -dΦ_B/dt', 'قانون فاراداي للحث الكهرومغناطيسي'],
    ],
    cat: [
      ['Initial Instant (t = 0+ Switch Closed)', 'Long-Time Steady State (t → ∞)'],
      ['لحظة الغلق (t = 0+)', 'الحالة المستقرة (t → ∞)'],
      [['Uncharged capacitor acts as short wire', 0], ['Unenergized inductor blocks current (I=0)', 0], ['Fully charged capacitor blocks DC (I=0)', 1], ['Ideal inductor acts as zero-volt wire', 1]],
      [['المكثف الفارغ يعمل كسلك قصير', 0], ['الملف يمنع التيار الابتدائي (I=0)', 0], ['المكثف المشحون يوقف التيار المستمر', 1], ['الملف المثالي يعمل كسلك عديم الجهد', 1]],
    ],
    ord: [
      ['Identify symmetry (spherical, cylindrical, planar) or circuit topology (RC, RL, LC)', 'حدد التماثل الهندسي (كروي/أسطواني/مستوٍ) أو طوبولوجيا الدائرة (RC/RL/LC)'],
      ['Select the exact Maxwell integral law or Kirchhoff loop differential equation', 'اختر قانون ماكسويل التكاملي أو معادلة كيرشوف التفاضلية المناسبة'],
      ['Evaluate enclosed Q_enc / I_enc or solve the exponential/harmonic ODE with t=0+ IC', 'احسب الشحنة أو التيار المحصور أو حل المعادلة التفاضلية وفق الشروط الابتدائية'],
      ['Check boundary continuity at r = R, steady-state limits t → ∞, and energy conservation', 'تحقق من الاستمرارية عند r = R وسلوك الحالة المستقرة وحفظ الطاقة'],
    ],
  },
};

function buildTrack(trackId) {
  const cfg = TRACK_CONFIGS[trackId];
  const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', trackId, '_meta.json'), 'utf8'));
  const bank = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data', `${trackId}.json`), 'utf8'));
  const pool = bank.pool || [];
  const DATA = {};

  meta.chapterOrder.forEach((chId, chIdx) => {
    const chItems = pool.filter((q) => {
      if (q.topic_id !== chId || q.type !== 'mcq') return false;
      if (!Array.isArray(q.choices) || !Array.isArray(q.choices_ar)) return false;
      if (q.choices.length !== 4 || q.choices.length !== q.choices_ar.length) return false;
      if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= 4) return false;
      if (new Set(q.choices.map(norm)).size !== 4 || new Set(q.choices_ar.map(norm)).size !== 4) return false;
      return true;
    });

    const list = [];
    // Pick 5 evenly spaced items starting at offset 7 so they are well-distributed
    const step = Math.max(1, Math.floor(chItems.length / 6));
    for (let k = 0; k < 5; k++) {
      const q = chItems[(7 + k * step) % chItems.length];
      list.push(qc(
        `Unit ${chIdx + 1} ${cfg.label} Drill ${k + 1}`,
        `تدريب ${cfg.labelAr} ${k + 1} (وحدة ${chIdx + 1})`,
        q.text, q.text_ar || q.text,
        q.choices, q.choices_ar || q.choices,
        q.answer,
        q.sol || '', q.sol_ar || q.sol || ''
      ));
    }

    const [nEn, nAr, nAns, nTol] = cfg.nums[chId];
    list.push(num(
      `AP Quantitative Check (${chId})`,
      `تحقق كمّي سريع (${chId})`,
      nEn, nAr, nAns, nTol,
      `Exact College Board AP benchmark value = ${nAns}.`,
      `القيمة المرجعية الدقيقة وفق منهج AP = ${nAns}.`
    ));

    list.push(tf(
      `True / False Concept Audit (${chId})`,
      `صح أم خطأ: مراجعة مفاهيم الوحدة ${chIdx + 1}`,
      `Evaluate each ${cfg.label} CED statement as True or False:`,
      `صنّف كل عبارة علمية في ${cfg.labelAr} إلى صائبة أم خاطئة:`,
      cfg.tf.map(([s, a]) => ({ s, a })),
      cfg.tf.map(([, , s, a]) => ({ s, a })),
      'Testing boundary conditions and sign rules eliminates classic AP distractors.',
      'اختبار الحالات الحدية وقواعد الإشارات يزيل المصائد المتكررة في اختبار AP.'
    ));

    list.push(mt(
      `Match Principle & Representation (${chId})`,
      `طابق المبدأ العلمي بتمثيله الرياضي (${chIdx + 1})`,
      'Pair each AP concept with its exact physical or quantitative signature:',
      'طابق كل مفهوم علمي بدلالته الرياضية أو الفيزيائية الدقيقة:',
      cfg.mt.map(([l, r]) => ({ l, r })),
      cfg.mt.map(([, , l, r]) => ({ l, r })),
      'Rapid recognition of representations accelerates both Section I MCQ and Section II FRQ.',
      'الربط السريع بين المفهوم وتمثيله يسرّع الأداء في أسئلة الاختيار والمقالي.'
    ));

    list.push(cat(
      `Classify Contrasting Regimes (${chId})`,
      `صنّف الحالات المتقابلة (وحدة ${chIdx + 1})`,
      'Sort each AP scientific condition into the correct category:',
      'صنّف كل حالة علمية ضمن فئتها الصحيحة:',
      cfg.cat[0], cfg.cat[1],
      cfg.cat[2].map(([s, c]) => ({ s, cat: c })),
      cfg.cat[3].map(([s, c]) => ({ s, cat: c })),
      'Clear categorical boundaries prevent sign flips and conceptual confusion.',
      'الفصل المنهجي بين الحالات المتقابلة يمنع الخلط المفاهيمي وأخطاء الإشارة.'
    ));

    list.push(ord(
      `Order 4-Step AP FRQ Workflow (${chId})`,
      `رتّب خطوات الحل المقالي الأربع (وحدة ${chIdx + 1})`,
      'Arrange the 4 College Board AP problem-solving steps in proper logical order:',
      'رتّب خطوات الحل العلمي المعتمد في اختبارات AP بالترتيب الصحيح:',
      cfg.ord.map(([en]) => en),
      cfg.ord.map(([, ar]) => ar),
      'Following the structured AP rubric order maximizes full credit on multi-part FRQs.',
      'اتباع الترتيب المنهجي لمعيار التصحيح يضمن الدرجة الكاملة في الأسئلة المقالية.'
    ));

    DATA[chId] = list;
  });

  const total = Object.values(DATA).reduce((a, l) => a + l.length, 0);
  const src = `/* Interactive Practice data for /${trackId}/ - ${total} bilingual ${cfg.label} activities across ${meta.chapterOrder.length} units. */\n`
    + `(window.__ixData = window.__ixData || []).push(function (D) {\n`
    + `${Object.entries(DATA).map(([ch, list]) => `D[${JSON.stringify(ch)}] = ${JSON.stringify(list, null, 2)};`).join('\n\n')}\n`
    + `});\n`;
  fs.writeFileSync(path.join(ROOT, 'src', 'scripts', 'ix-data', `${trackId}.js`), src, 'utf8');
  return total;
}

for (const tid of Object.keys(TRACK_CONFIGS)) {
  const count = buildTrack(tid);
  console.log(`✅ ${tid}: wrote ${count} IX activities (src/scripts/ix-data/${tid}.js)`);
}
