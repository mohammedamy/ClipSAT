#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

function qc(ti, tiAr, q, qAr, o, oAr, a, ex, exAr) {
  return { t: 'qc', ti, ti_ar: tiAr, q, q_ar: qAr, o, o_ar: oAr, a, ex, ex_ar: exAr };
}

function tf(ti, tiAr, q, qAr, items, itemsAr, ex, exAr) {
  return { t: 'tf', ti, ti_ar: tiAr, q, q_ar: qAr, items, items_ar: itemsAr, ex, ex_ar: exAr };
}

function mt(ti, tiAr, q, qAr, p, pAr, ex, exAr) {
  return { t: 'mt', ti, ti_ar: tiAr, q, q_ar: qAr, p, p_ar: pAr, ex, ex_ar: exAr };
}

function cat(ti, tiAr, q, qAr, categories, categoriesAr, items, itemsAr, ex, exAr) {
  return { t: 'cat', ti, ti_ar: tiAr, q, q_ar: qAr, categories, categories_ar: categoriesAr, items, items_ar: itemsAr, ex, ex_ar: exAr };
}

function ord(ti, tiAr, q, qAr, items, itemsAr, ex, exAr) {
  return { t: 'ord', ti, ti_ar: tiAr, q, q_ar: qAr, items, items_ar: itemsAr, ex, ex_ar: exAr };
}

function num(ti, tiAr, q, qAr, a, tol, ex, exAr) {
  return { t: 'num', ti, ti_ar: tiAr, q, q_ar: qAr, a, tol, ex, ex_ar: exAr };
}

const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();

const EXTRA_DRILLS = {
  tahphys: {
    tf: [
      ['Acceleration is zero at a vertical throw peak.', false, 'التسارع يساوي صفراً عند أقصى ارتفاع لمقذوف رأسي.', false],
      ['Centripetal acceleration always points toward the circle center.', true, 'التسارع المركزي يتجه دائماً نحو مركز الدائرة.', true],
      ['A scalar has magnitude only without direction.', true, 'الكمية القياسية تُحدد بالمقدار فقط دون اتجاه.', true],
      ['Doubling speed at constant radius doubles centripetal acceleration.', false, 'مضاعفة السرعة تضاعف التسارع المركزي مرتين فقط.', false],
    ],
    mt: [
      ['v-t Slope', 'Acceleration (m/s²)', 'ميل منحنى السرعة-الزمن', 'التسارع'],
      ['v-t Area', 'Net Displacement (m)', 'المساحة تحت منحنى السرعة', 'الإزاحة الكلية'],
      ['W = Fd cos 90°', 'Zero Centripetal Work', 'شغل القوة العمودية', 'شغل مساوٍ للصفر'],
      ['E = hf - W0', 'Photoelectric KE max', 'التأثير الكهروضوئي', 'الطاقة الحركية العظمى للإلكترون'],
    ],
    cat: [
      ['Vector Quantities', 'Scalar Quantities'], ['كمية متجهة', 'كمية قياسية'],
      [['Displacement (Δx)', 0], ['Acceleration (a)', 0], ['Kinetic Energy (KE)', 1], ['Mass (m)', 1]],
      [['الإزاحة', 0], ['التسارع', 0], ['الطاقة الحركية', 1], ['الكتلة', 1]],
    ],
    ord: [
      ['Convert cm and km units to SI meters and seconds', 'حوّل وحدات السنتيمتر والساعة للنظام الدولي'],
      ['Isolate forces and assign signed coordinate directions', 'حدد القوى أو الاتجاهات بالإشارة الصحيحة'],
      ['Substitute into the target law without rounding early', 'عوّض في القانون الفيزيائي بحرص'],
      ['Check units and eliminate dimensionally invalid options', 'تحقق من وحدة الناتج النهائي قبل الاعتماد'],
    ],
    nums: {
      'tphy-kinematics': ['Gravitational Acceleration constant g (approx integer, m/s^2)', 'ثابت تسارع الجاذبية الأرضية التقريبي (m/s²)', 10, 0.5],
      'tphy-forces': ['Earth surface g approximation used in mental SAAT physics (m/s^2)', 'قيمة g المعتمدة للحساب الذهني السريع (m/s²)', 10, 0.5],
      'tphy-energy': ['Work done in joules by a 10 N force perpendicular (90 deg) to a 5 m path', 'شغل قوة عمودية مقدارها ١٠ نيوتن على مسار ٥ أمتار', 0, 0.01],
      'tphy-thermo': ['Add this constant to Celsius to convert directly into Kelvin', 'العدد المضاف للدرجة المئوية للتحويل إلى كلفن', 273, 0.5],
      'tphy-waves': ['Number of quarter-wavelengths inside a fundamental closed pipe', 'عدد أرباع الطول الموجي في الرنين الأول للأنبوب المغلق', 1, 0.01],
      'tphy-electro': ['Electrical work in joules moving 5 C completely around a 12 V equipotential', 'الشغل المبذول لتحريك ٥ كولوم على سطح تساوي جهد ١٢ فولت', 0, 0.01],
      'tphy-circuits': ['Equivalent resistance (ohms) of two 8-ohm resistors wired in parallel', 'المقاومة المكافئة لمقاومتين قيمة كل منهما ٨ أوم على التوازي', 4, 0.01],
      'tphy-modern': ['Number of mass units lost from nucleus A upon emitting one Alpha particle', 'العدد الذي ينقصه العدد الكتلي عند انبعاث دقيقة ألفا', 4, 0.01],
    },
  },
  tahchem: {
    tf: [
      ['Pure solids and pure liquids are omitted from Keq expressions.', true, 'تُحذف المواد الصلبة والسائلة النقية من تعبير ثابت الاتزان.', true],
      ['A catalyst increases equilibrium constant Keq and product yield.', false, 'يرفع العامل المحفز من قيمة ثابت الاتزان النهائية.', false],
      ['Anode oxidation occurs in both galvanic and electrolytic cells.', true, 'تحدث الأكسدة عند المصعد في الخلايا الجلفانية والتحليلية معاً.', true],
      ['At STP conditions, 1 mole of ideal gas occupies 22.4 liters.', true, 'يشغل مول واحد من الغاز المثالي ٢٢٫٤ لتر في الظروف المعيارية.', true],
    ],
    mt: [
      ['Halogens Group 17', 'Most Electronegative Nonmetals', 'الهالوجينات (م١٧)', 'أعلى كهروسالبية (الفلور)'],
      ['Alkynes (CnH2n-2)', 'Contain Carbon Triple Bond', 'الألكاينات', 'تحتوي رابطة ثلاثية'],
      ['pH + pOH = 14', '25°C Water Ion Equilibrium', 'تأين الماء ٢٥°م', 'مجموع الأس الهيدروجيني والقاعدي ١٤'],
      ['Aldehyde (-CHO)', 'Terminal Carbonyl Family', 'الألدهيدات', 'مجموعة كربونيل طرفية'],
    ],
    cat: [
      ['Oxidation / Anode', 'Reduction / Cathode'], ['أكسدة / مصعد', 'اختزال / مهبط'],
      [['Losing electrons (OIL)', 0], ['Oxidation number increases', 0], ['Gaining electrons (RIG)', 1], ['Electroplating metal at cathode', 1]],
      [['فقد إلكترونات وارتفاع عدد التأكسد', 0], ['تآكل قطب المصعد الخارصين', 0], ['كسب إلكترونات وانخفاض التأكسد', 1], ['ترسب الفلز والطلاء عند المهبط', 1]],
    ],
    ord: [
      ['Balance chemical equation coefficients strictly first', 'تأكد من وزن المعادلة الكيميائية أولاً'],
      ['Convert grams or mL solutions into moles (n = m/M)', 'حوّل الكتل أو التراكيز إلى عدد مولات'],
      ['Compare reactant quotients by coefficients to spot limiter', 'اقسم المولات على المعاملات لتحديد المادة المحددة'],
      ['Apply temperature Kelvin and mole ratios to get target answer', 'استخدم النسب المولية والوحدات الصحيحة للناتج النهائي'],
    ],
    nums: {
      'tche-atomic': ['Maximum electrons that fit inside an entire d-sublevel', 'أقصى عدد إلكترونات يتسع له المستوى الفرعي d', 10, 0.01],
      'tche-bonding': ['Ideal tetrahedral bond angle (degrees, e.g. CH4) — round to 109.5', 'زاوية الربط في التهجين رباعي الأوجه sp3 (درجة)', 109.5, 0.1],
      'tche-stoich': ['Molar mass of pure water H2O in g/mol (H=1, O=16)', 'الكتلة المولية للماء النقي بالجرام لكل مول', 18, 0.01],
      'tche-gases': ['Standard molar gas volume at STP in liters', 'الحجم المولي لأي غاز مثالي عند STP باللتر', 22.4, 0.1],
      'tche-thermo': ['Overall reaction order of Rate = k[A]^2[B]^1', 'الرتبة الكلية للتفاعل k[A]²[B]', 3, 0.01],
      'tche-acids': ['Sum of pH + pOH in pure water at 25 degrees Celsius', 'مجموع pH و pOH عند ٢٥ درجة مئوية', 14, 0.01],
      'tche-redox': ['Oxidation state of Mn inside KMnO4 permanganate', 'عدد تأكسد المنجنيز في KMnO4', 7, 0.01],
      'tche-organic': ['Total hydrogen atoms inside straight-chain Hexane C6', 'عدد ذرات الهيدروجين في جزيء الهكسان المشبع', 14, 0.01],
    },
  },
  tahbio: {
    tf: [
      ['Eubacteria walls contain peptidoglycan whereas Fungi walls contain chitin.', true, 'جدار البكتيريا من الببتيدوجلايكان وجدار الفطريات من الكايتين.', true],
      ['Antibiotics effectively kill common viral colds and influenza.', false, 'المضادات الحيوية تعالج نزلات البرد الفيروسية بكفاءة.', false],
      ['Pulmonary Artery carries deoxygenated blood from right ventricle to lungs.', true, 'الشريان الرئوي يحمل دماً غير مؤكسج إلى الرئتين.', true],
      ['Around 10% of chemical energy passes up each ecological trophic tier.', true, 'ينتقل نحو ١٠٪ فقط من الطاقة بين كل مستوى غذائي والذي يليه.', true],
    ],
    mt: [
      ['Mitochondria', 'Aerobic ATP Production (36-38)', 'الميتوكندريا', 'إنتاج الطاقة الخلوية ATP'],
      ['Nephron', 'Kidney Filtration Unit', 'النفرون', 'وحدة الترشيح في الكلية'],
      ['Ethylene Gas', 'Plant Fruit Ripening Hormone', 'غاز الإيثيلين', 'الهرمون الوحيد لإنضاج الثمار'],
      ['Malpighian Tubules', 'Arthropod Excretory System', 'أنابيب ملبيجي', 'أعضاء الإخراج في الحشرات'],
    ],
    cat: [
      ['Prokaryote / Non-Cell', 'Eukaryote Organelle'], ['بدائية / لاخلوية', 'عضيات حقيقيات النوى'],
      [['Bacteria (Peptidoglycan)', 0], ['HIV Retrovirus (Reverse Transc.)', 0], ['Chloroplast Stroma', 1], ['Golgi Apparatus', 1]],
      [['البكتيريا الحقيقية', 0], ['الفيروسات الارتجاعية', 0], ['البلاستيدة الخضراء', 1], ['جهاز جولجي', 1]],
    ],
    ord: [
      ['Identify biological level: cell, tissue, organ, kingdom, or biome', 'حدد المستوى الحيوي أو المملكة أو الجهاز المستهدف'],
      ['Screen defining structural clues (wall polymer, heart chambers, DNA base)', 'التقط العلامة الفارقة كالجدار الخلوي أو حجرات القلب أو القواعد'],
      ['Trace directional flow (water osmosis, blood loop, 10% trophic step)', 'تتبع الاتجاه الصحيح للتدفق أو النقل الأسموزي أو الطاقي'],
      ['Match term cleanly and rule out swapped look-alike distractors', 'استبعد الخيارات المعكوسة أو الخاطئة تصنيفياً'],
    ],
    nums: {
      'tbio-cells': ['Hydrophobic lipid tails face inward; number of phospholipid layers in membrane', 'عدد طبقات الدهون المفسفرة في الغشاء البلازمي', 2, 0.01],
      'tbio-energy': ['Net ATP molecules extracted from glucose by glycolysis / fermentation', 'صافي جزيئات ATP من التحلل السكري والتخمر', 2, 0.01],
      'tbio-genetics': ['Total chromosome count in human Down Syndrome Trisomy 21 cells', 'العدد الكلي للكروموسومات في خلايا متلازمة داون', 47, 0.01],
      'tbio-microbes': ['Number of Kingdoms in modern 3-Domain / multi-kingdom biology system', 'عدد الممالك الحية في نظام التصنيف الحديث', 6, 0.01],
      'tbio-plants': ['Chromosome ploidy multiple n in nutritive Angiosperm Endosperm (3n -> 3)', 'المجموعة الكروموسومية لنسيج الإندوسبيرم (اكتب الرقم فقط من n)', 3, 0.01],
      'tbio-animals': ['Number of heart chambers inside adult birds and mammals', 'عدد حجرات القلب في الطيور والثدييات', 4, 0.01],
      'tbio-human': ['Optimal acidic stomach pH level where gastric Pepsin operates fastest', 'الرقم الهيدروجيني الحمضي الأمثل لعمل إنزيم الببسين بالمعدة', 2, 0.2],
      'tbio-ecology': ['Percent of trophic chemical energy passed from producers to herbivores', 'النسبة المئوية للطاقة المنتقلة للمستوى الغذائي التالي (%)', 10, 0.01],
    },
  },
};

function buildIxTrack(trackId) {
  const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', trackId, '_meta.json'), 'utf8'));
  const bank = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data', `${trackId}.json`), 'utf8'));
  const pool = bank.pool || [];
  const cfg = EXTRA_DRILLS[trackId];
  const DATA = {};

  meta.chapterOrder.forEach((chId, chIdx) => {
    const chItems = pool.filter((q) => {
      if (q.topic_id !== chId) return false;
      if (q.type === 'qc' || !Array.isArray(q.choices) || !Array.isArray(q.choices_ar)) return false;
      if (q.choices.length < 2 || q.choices.length !== q.choices_ar.length) return false;
      if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.choices.length) return false;
      if (new Set(q.choices.map(norm)).size !== q.choices.length) return false;
      if (new Set(q.choices_ar.map(norm)).size !== q.choices_ar.length) return false;
      return true;
    });

    const list = [];
    const step = Math.max(1, Math.floor(chItems.length / 5));
    for (let k = 0; k < 5 && k * step < chItems.length; k++) {
      const q = chItems[k * step];
      list.push(qc(
        `Ch.${chIdx + 1} SAAT Drill ${k + 1}`,
        `تدريب تحصيلي ${k + 1} (ف${chIdx + 1})`,
        q.text, q.text_ar || q.text,
        q.choices, q.choices_ar || q.choices,
        q.answer,
        q.sol || '', q.sol_ar || q.sol || ''
      ));
    }

    const [numTitleEn, numTitleAr, numAns, numTol] = cfg.nums[chId];
    list.push(num(
      `Numeric Constant Check (${chId})`,
      `تحقق رقمي سريع (${chId})`,
      numTitleEn, numTitleAr, numAns, numTol,
      `Exact numerical constant = ${numAns}.`, `القيمة العددية الدقيقة = ${numAns}.`
    ));

    list.push(tf(
      `True / False Concept Screen (${chId})`,
      `صح أم خطأ: فحص المفاهيم العلمية`,
      'Classify each SAAT scientific claim as True or False:',
      'صنّف العبارات العلمية الآتية إلى صائبة أم خاطئة:',
      cfg.tf.map(([s, a]) => ({ s, a })),
      cfg.tf.map(([, , s, a]) => ({ s, a })),
      'Carefully screening signs, exceptions, and units prevents classic Qiyas traps.',
      'التمييز الدقيق للثوابت والاستثناءات يمنع المصائد المتكررة في التحصيلي.'
    ));

    list.push(mt(
      `Match Concept & Mechanism (${chId})`,
      `طابق المفهوم بالقاعدة أو العضو`,
      'Pair each scientific concept with its matching hallmark:',
      'طابق كل مصطلح علمي بدلالته أو قانونه الصحيح:',
      cfg.mt.map(([l, r]) => ({ l, r })),
      cfg.mt.map(([, , l, r]) => ({ l, r })),
      'One-to-one conceptual pairing cements fast exam recall.',
      'الربط المباشر بين المفهوم ودلالته يرفع سرعة الحل في الاختبار.'
    ));

    list.push(cat(
      `Categorize Pairs vs. Opposites (${chId})`,
      `صنّف المفاهيم العلمية في مجموعتين`,
      'Sort each scientific principle into the correct category:',
      'صنّف كل عبارة علمية ضمن مجموعتها المناسبة:',
      cfg.cat[0], cfg.cat[1],
      cfg.cat[2].map(([s, c]) => ({ s, cat: c })),
      cfg.cat[3].map(([s, c]) => ({ s, cat: c })),
      'Structured contrast clarifies boundary conditions instantly.',
      'التصنيف المنهجي يفصل الحدود الفاصلة بين المفاهيم المتقاربة بوضوح.'
    ));

    list.push(ord(
      `Order 4-Step Problem Solving Workflow (${chId})`,
      `رتّب خطوات الحل المنهجي الأربع`,
      'Arrange the 4 scientific problem-solving steps in order:',
      'رتّب خطوات الحل والتثبت في التحصيلي العلمي من البداية للنهاية:',
      cfg.ord.map(([en]) => en),
      cfg.ord.map(([, ar]) => ar),
      'Stepwise verification prevents calculation and unit conversion slips.',
      'التدرج المنتظم في الخطوات يحمي من أخطاء الوحدات والتحويل.'
    ));

    DATA[chId] = list;
  });

  return DATA;
}

function buildFlashcards(trackId) {
  const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', trackId, '_meta.json'), 'utf8'));
  const cards = [];
  for (const chId of meta.chapterOrder) {
    const ch = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', trackId, `${chId}.json`), 'utf8'));
    let idx = 0;
    let pickedPractice = false;
    for (const blk of ch.content.blocks) {
      if (blk.kind === 'callout' || blk.kind === 'workedExampleCard') {
        const front = blk.kind === 'callout' ? blk.label : blk.problem;
        const back = blk.kind === 'callout' ? blk.body : blk.solution;
        const tag = blk.kind === 'callout' ? 'Concept' : 'Example';
        cards.push({
          id: `${trackId}:${chId}:${tag}:${idx++}`,
          ch: chId,
          chEn: ch.title.en,
          chAr: ch.title.ar,
          tag,
          f: front.en,
          f_ar: front.ar,
          b: back.en,
          b_ar: back.ar,
        });
      } else if (blk.kind === 'practiceProblem' && !pickedPractice) {
        pickedPractice = true;
        cards.push({
          id: `${trackId}:${chId}:Drill:${idx++}`,
          ch: chId,
          chEn: ch.title.en,
          chAr: ch.title.ar,
          tag: 'Drill',
          f: blk.question.en,
          f_ar: blk.question.ar,
          b: blk.solution.en,
          b_ar: blk.solution.ar,
        });
      }
    }
  }
  const outPath = path.join(ROOT, 'public', 'data', 'flashcards', `${trackId}.json`);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(cards) + '\n', 'utf8');
  return cards.length;
}

for (const trackId of ['tahphys', 'tahchem', 'tahbio']) {
  const DATA = buildIxTrack(trackId);
  const src = `/* Interactive Practice data for /${trackId}/ - 80 bilingual Saudi SAAT Science activities across all 8 chapters. */
(window.__ixData = window.__ixData || []).push(function (D) {
${Object.entries(DATA).map(([ch, list]) => `D[${JSON.stringify(ch)}] = ${JSON.stringify(list, null, 2)};`).join('\n\n')}
});
`;
  const ixPath = path.join(ROOT, 'src', 'scripts', 'ix-data', `${trackId}.js`);
  fs.writeFileSync(ixPath, src, 'utf8');
  const fcCount = buildFlashcards(trackId);
  console.log(`✅ ${trackId}: wrote 80 IX activities (src/scripts/ix-data/${trackId}.js) + ${fcCount} bilingual flashcards (public/data/flashcards/${trackId}.json)`);
}
