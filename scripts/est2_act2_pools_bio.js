'use strict';

const H = require('./est2_act2_sci_bank_helpers');
const { EST2BIO_DOMAINS, ACT2BIO_DOMAINS } = require('./est2_act2_curr_bio');

// ─── Shared Quantitative & Curated Item Builders ──────────────────────────────

function mkNum(domainMap, chId, idx, sub, spec) {
  const fixedSpec = { ...spec };
  if (Array.isArray(fixedSpec.alts) && typeof fixedSpec.alts[0] === 'number') {
    fixedSpec.alts = H.makePureNumDistractors(fixedSpec.val, fixedSpec.alts);
  }
  return H.makeSciNum('bio', domainMap, false, chId, idx, sub, fixedSpec);
}

function mkCon(domainMap, chId, idx, sub, spec) {
  return H.makeSciConcept('bio', domainMap, false, chId, idx, sub, spec);
}

function arrChoices(v) {
  return v;
}

/**
 * Rich Biological Catalog Item Constructor (14 distinct frameworks × 6 distinct phrasing variants = 84 unique skeletons).
 * Every record `r` provides:
 *   0: subskill suffix
 *   1: target entity EN, 2: target entity AR
 *   3: primary role/mechanism/answer EN, 4: primary role/mechanism/answer AR
 *   5: diagnostic biological clue EN, 6: diagnostic biological clue AR
 *   7..12: 3 distinct distractors [d1E, d1A, d2E, d2A, d3E, d3A]
 *   13: context category EN, 14: context category AR
 *   15..17: 3 distinct numeric metrics [v1, v2, v3] for bar/pie/numberline/table uniqueness
 *   18: biological compartment/system EN, 19: biological compartment/system AR
 *   20: contrast partner EN, 21: contrast partner AR
 */
function buildCatalogItem(rec, frameIdx, uniqueSeed, trackTag) {
  const [
    sub, entE, entA, roleE, roleA, clueE, clueA,
    d1E, d1A, d2E, d2A, d3E, d3A,
    catE, catA, v1, v2, v3, compE, compA, partE, partA,
  ] = rec;

  const fw = frameIdx % 14;
  const vr = Math.floor(frameIdx / 14) % 6;
  const dist = [[d1E, d1A], [d2E, d2A], [d3E, d3A]];
  const tagNo = uniqueSeed + 101;
  const p1 = v1 + 7 + (uniqueSeed % 9);
  const p2 = v2 + 11 + ((uniqueSeed * 3) % 13);
  const p3 = v3 + 5 + ((uniqueSeed * 5) % 11);

  // Clean helpers ensuring no non-whitelisted Latin tokens enter figure_ar
  const cleanAr = (s) => String(s || '')
    .replace(/\\\([^)]*\\\)/g, ' ')
    .replace(/\b[A-Za-z]{3,}\b/g, (m) => (/^(?:SI|pH|DNA|RNA|mRNA|tRNA|rRNA|ATP|ADP|AMP|NADH|NADPH|NADP|FAD|CoA|GTP|UV|nm|mm|cm|km|kg|mol|mL|mV|kPa|CO2|O2|N2|H2|NH3|CH4|Hb)$/.test(m) ? m : ''))
    .replace(/\s+/g, ' ')
    .trim() || 'مؤشر حيوي';

  const entFigA = cleanAr(entA);
  const catFigA = cleanAr(catA);
  const compFigA = cleanAr(compA);
  const partFigA = cleanAr(partA);

  // 1. Table Assay (6 distinct phrasings)
  if (fw === 0) {
    const fig = H.figTable(
      `${catE} Diagnostic Table — ${entE} Assay ${tagNo}`,
      `جدول فحص ${catFigA} — عينة ${entFigA} ${tagNo}`,
      ['Biological Target', 'Compartment', 'Observed Signature'],
      ['الهدف الحيوي', 'الموضع الحيوي', 'المؤشر الملاحظ'],
      [[entE, compE, '?'], [partE, catE, `Ref-${p1}`]],
      [[entFigA, compFigA, '؟'], [partFigA, catFigA, `مرجع-${p1}`]]
    );
    const qEnList = [
      `Consult the ${catE.toLowerCase()} diagnostic table for ${entE} inside ${compE}: given ${clueE.toLowerCase()}, which physiological role completes the missing table entry?`,
      `Examination of the laboratory summary table contrasts ${entE} against ${partE}. Based on ${clueE.toLowerCase()}, what function matches ${entE} in the table?`,
      `Review the ${compE.toLowerCase()} reference table listing ${entE} under ${catE}. Which functional description accurately fills the blank cell for ${entE}?`,
      `In the assay table comparing ${entE} and ${partE} within ${compE}, researchers logged ${clueE.toLowerCase()}. Which outcome characterizes ${entE}?`,
      `According to the comparative table prepared for ${catE} studies, what primary biological action is assigned to ${entE} inside ${compE}?`,
      `Using the experimental identification table pairing ${entE} with ${compE}, identify the mechanism explained by ${clueE.toLowerCase()}.`,
    ];
    const qArList = [
      `انظر جدول فحص ${catA} الخاص بـ ${entA} داخل ${compA}؛ وبناءً على أن ${clueA}، ما الدور الفسيولوجي الذي يكمل الخانة الفارغة في الجدول؟`,
      `يقارن جدول المختبر المرفق بين ${entA} و ${partA}. استناداً إلى أن ${clueA}، أي وظيفة تطابق ${entA} في الجدول؟`,
      `راجع جدول بيانات ${compA} المدرج فيه ${entA} ضمن ${catA}. ما الوصف الدقيق الذي يملأ خانة ${entA}؟`,
      `في جدول المقارنة المخبرية لـ ${entA} و ${partA} داخل ${compA}، لوحظ أن ${clueA}. ما النتيجة المميزة لـ ${entA}؟`,
      `وفق الجدول المرجعي المعد لدراسات ${catA}، ما الفعل الحيوي الرئيس المسند إلى ${entA} في ${compA}؟`,
      `بالاعتماد على جدول التعريف التجريبي الذي يربط ${entA} بـ ${compA}، حدد الآلية المتوافقة مع كون ${clueA}.`,
    ];
    return {
      sub,
      qEn: qEnList[vr],
      qAr: qArList[vr],
      ansEn: roleE,
      ansAr: roleA,
      dist,
      solEn: `Inside ${compE}, <strong>${entE}</strong> acts via ${clueE.toLowerCase()}, directly executing: ${roleE}.`,
      solAr: `داخل ${compA} يعمل <strong>${entA}</strong> لأن ${clueA}، وبالتالي يؤدي وظيفة: ${roleA}.`,
      hintsEn: [`Focus on ${entE} within ${compE} under ${catE}.`, `Biological clue: ${clueE}.`, `Contrast ${entE} carefully against ${partE}.`],
      hintsAr: [`ركّز على دور ${entA} داخل ${compA}.`, `مفتاح الحل: ${clueA}.`, `قارن بين ${entA} و ${partA}.`],
      ...fig,
    };
  }

  // 2. Two-Way Experimental Control Matrix (6 distinct phrasings)
  if (fw === 1) {
    const fig = H.figTwoWay(
      `${catE} Experimental Matrix — ${entE} Trial ${tagNo}`,
      `مصفوفة جدول ${catFigA} — تجربة ${entFigA} ${tagNo}`,
      'Condition', 'الحالة',
      [`${entE} Active`, `${entE} Blocked`],
      [`نشاط ${entFigA}`, `تثبيط ${entFigA}`],
      [`${compE} Baseline`, `${partE} Shift`],
      [`الوضع القياسي`, `تحول ${partFigA}`],
      [[`+${p1}%`, `+${p2}%`], [`-${p3}%`, 'Control']],
      [[`+${p1}%`, `+${p2}%`], [`-${p3}%`, 'ضابط']]
    );
    const qEnList = [
      `Inspect the two-way experimental table testing ${entE} activity in ${compE}: when ${clueE.toLowerCase()}, which biological mechanism accounts for the active-row response in the table?`,
      `The two-way table tracks ${catE} outcomes with ${entE} either active or blocked across ${compE}. Which statement explains the physiological role of ${entE} shown in the table?`,
      `Evaluate the two-way laboratory table contrasting ${entE} and ${partE} perturbations. Given ${clueE.toLowerCase()}, what process does ${entE} drive?`,
      `Based on the two-way perturbation table for ${compE}, disabling ${entE} reverses the +${p1}% index. Which function of ${entE} explains this table pattern?`,
      `Review the factorial table summarizing ${entE} trials under ${catE}. Why does blocking ${entE} eliminate the measured response compared with ${partE}?`,
      `Analyze the two-way control table pairing ${entE} status with ${compE} output. Which cellular/physiological role accurately characterizes ${entE}?`,
    ];
    const qArList = [
      `افحص جدول المصفوفة الثنائية لاختبار نشاط ${entA} في ${compA}؛ إذ إن ${clueA}. أي آلية بيولوجية تفسر نتيجة الصف النشط في الجدول؟`,
      `يرصد الجدول الثنائي نتائج ${catA} عند تنشيط ${entA} أو تثبيطه في ${compA}. أي عبارة تفسر الدور الفسيولوجي لـ ${entA} في الجدول؟`,
      `قيّم جدول التجربة الثنائية التي تقارن بين ${entA} و ${partA}. وبما أن ${clueA}، ما العملية التي يقودها ${entA}؟`,
      `استناداً إلى جدول الاختبار الثنائي الخاص بـ ${compA}، يؤدي تعطيل ${entA} لعكس المؤشر +${p1}%. أي وظيفة لـ ${entA} تفسر بيانات الجدول؟`,
      `راجع الجدول العاملي الملخص لتجارب ${entA} ضمن ${catA}. لماذا يلغي حجب ${entA} الاستجابة المقاسة مقارنة بـ ${partA}؟`,
      `حلل جدول الضوابط الثنائية الذي يربط حالة ${entA} بمخرجات ${compA}. ما الدور الحيوي الدقيق الذي يميز ${entA}؟`,
    ];
    return {
      sub,
      qEn: qEnList[vr],
      qAr: qArList[vr],
      ansEn: roleE,
      ansAr: roleA,
      dist,
      solEn: `The active row reflects ${entE} function inside ${compE}: ${clueE}, establishing that ${entE} achieves ${roleE}.`,
      solAr: `يعكس الصف النشط عمل ${entA} في ${compA} حيث إن ${clueA}؛ وهذا يؤكد دوره المتمثل في: ${roleA}.`,
      hintsEn: [`Compare the Active vs Blocked rows for ${entE}.`, `Apply principle: ${clueE}.`, `Distinguish ${entE} from ${partE}.`],
      hintsAr: [`قارن صف النشاط بصف التثبيط لـ ${entA}.`, `تذكر أن ${clueA}.`, `ميّز ${entA} عن ${partA}.`],
      ...fig,
    };
  }

  // 3. Experimental Bar Chart Profile (6 distinct phrasings)
  if (fw === 2) {
    const fig = H.figBars(
      `${catE} Index Across ${compE} Conditions`,
      `مؤشر ${catFigA} عبر ظروف ${compFigA}`,
      [entE, partE, 'Control'],
      [entFigA, partFigA, 'العينة الضابطة'],
      [p1 + 25, p2 + 10, p3],
      'Condition', 'الظرف التجريبي', 'Relative Level', 'المستوى النسبي'
    );
    const qEnList = [
      `In the experimental bar chart measuring ${catE} across ${compE}, ${entE} produces the tallest bar (${p1 + 25}). Given ${clueE.toLowerCase()}, what functional action explains ${entE}’s dominance?`,
      `Examine the bar chart contrasting ${entE}, ${partE}, and baseline control in ${compE}. Which biological process executed by ${entE} generates its elevated bar chart reading?`,
      `As plotted in the bar chart for ${catE}, ${entE} elevates activity well above ${partE}. Identify the primary mechanism underlying ${entE}.`,
      `Review the comparative bar chart profiling ${compE} assays: why does ${entE} register ${p1 + 25} relative units while the untreated control sits at ${p3}?`,
      `According to the bar chart quantifying ${catE} responses, ${entE} outperforms ${partE}. Which biological role correctly describes ${entE}?`,
      `Interpret the bar chart comparing ${entE} and ${partE} under ${catE} testing; knowing ${clueE.toLowerCase()}, what does ${entE} directly accomplish?`,
    ];
    const qArList = [
      `في مخطط الأعمدة التجريبي لقياس ${catA} عبر ${compA}، يسجل ${entA} أعلى عمود (${p1 + 25}). وبما أن ${clueA}، ما الوظيفة التي تفسر تفوق ${entA}؟`,
      `افحص مخطط الأعمدة الذي يقارن ${entA} و ${partA} والعينة الضابطة في ${compA}. أي عملية حيوية ينفذها ${entA} لتنتج هذه القيمة المرتفعة؟`,
      `كما يظهر في مخطط الأعمدة لـ ${catA}، يرفع ${entA} النشاط متجاوزاً ${partA}. حدد الآلية الأساسية التي يعمل بها ${entA}.`,
      `راجع مخطط الأعمدة التحليلي لتجارب ${compA}: لماذا يسجل ${entA} مستوى ${p1 + 25} وحدة مقابل ${p3} في الضابط؟`,
      `وفق مخطط الأعمدة الكمي لاستجابات ${catA}، يتفوق ${entA} على ${partA}. ما الدور البيولوجي الصحيح لـ ${entA}؟`,
      `فسّر مخطط الأعمدة المقارن بين ${entA} و ${partA} في اختبارات ${catA}؛ مع العلم أن ${clueA}، ماذا ينجز ${entA} مباشرة؟`,
    ];
    return {
      sub,
      qEn: qEnList[vr],
      qAr: qArList[vr],
      ansEn: roleE,
      ansAr: roleA,
      dist,
      solEn: `The elevated bar reflects ${entE} operating within ${compE} where ${clueE.toLowerCase()}, achieving ${roleE}.`,
      solAr: `يعكس الارتفاع في المخطط نشاط ${entA} داخل ${compA} لأن ${clueA}، مما يحقق: ${roleA}.`,
      hintsEn: [`Observe the dominant first bar representing ${entE}.`, `Recall key property: ${clueE}.`, `Match ${entE} to ${compE}.`],
      hintsAr: [`لاحظ العمود الأعلى الممثل لـ ${entA}.`, `تذكر الخاصية الأساسية: ${clueA}.`, `اربط ${entA} بـ ${compA}.`],
      ...fig,
    };
  }

  // 4. Proportional Pie Chart Breakdown (6 distinct phrasings)
  if (fw === 3) {
    const s1 = 40 + (uniqueSeed % 18);
    const s2 = 30 + ((uniqueSeed * 3) % 10);
    const s3 = 100 - s1 - s2;
    const fig = H.figPie(
      `${catE} Share Inside ${compE} (${tagNo})`,
      `توزيع ${catFigA} في ${compFigA} (${tagNo})`,
      [{ label: `${entE} (${s1}%)`, value: s1 }, { label: `${partE} (${s2}%)`, value: s2 }, { label: `Other (${s3}%)`, value: s3 }],
      [{ label: `${entFigA} (${s1}%)`, value: s1 }, { label: `${partFigA} (${s2}%)`, value: s2 }, { label: `أخرى (${s3}%)`, value: s3 }]
    );
    const qEnList = [
      `Inspect the pie chart partitioning ${catE} components in ${compE}: the largest ${s1}% wedge corresponds to ${entE}. Which biological function characterizes this ${s1}% fraction?`,
      `The pie chart illustrates relative ${catE} contributions across ${compE}, highlighting ${entE} at ${s1}%. Given ${clueE.toLowerCase()}, what role does this wedge play?`,
      `Examine the composition pie chart contrasting ${entE} (${s1}%) with ${partE} (${s2}%). Identify the physiological action specific to ${entE}.`,
      `According to the pie chart for ${compE}, ${entE} accounts for ${s1}% of total activity. Which statement describes ${entE}’s core biological responsibility?`,
      `Use the proportional pie chart of ${catE} factors to evaluate ${entE}: knowing ${clueE.toLowerCase()}, what function aligns with the ${s1}% slice?`,
      `Looking at the ${compE} pie breakdown separating ${entE} from ${partE}, determine the mechanism performed by the ${s1}% ${entE} sector.`,
    ];
    const qArList = [
      `افحص المخطط الدائري لتوزيع مكونات ${catA} في ${compA}؛ إذ يمثل القطاع الأكبر (${s1}%) عنصر ${entA}. ما الوظيفة الحيوية لهذا القطاع؟`,
      `يوضح المخطط الدائري مساهمات ${catA} في ${compA} مبرزاً ${entA} بنسبة ${s1}%. وبما أن ${clueA}، ما الدور الذي يؤديه هذا القطاع؟`,
      `تأمل المخطط الدائري الذي يقابل بين ${entA} (${s1}%) و ${partA} (${s2}%). حدد الفعل الفسيولوجي الخاص بـ ${entA}.`,
      `وفق المخطط الدائري الخاص بـ ${compA}، يشكل ${entA} نحو ${s1}% من النشاط الكلي. أي عبارة تصف مسؤولية ${entA} الأساسية؟`,
      `استخدم المخطط الدائري التناسبي لعوامل ${catA} لتحديد وظيفة ${entA}؛ علماً بأن ${clueA}.`,
      `بالنظر إلى التقسيم الدائري في ${compA} بين ${entA} و ${partA}، ما الآلية التي ينفذها قطاع ${entA} البالغ ${s1}%؟`,
    ];
    return {
      sub,
      qEn: qEnList[vr],
      qAr: qArList[vr],
      ansEn: roleE,
      ansAr: roleA,
      dist,
      solEn: `The ${s1}% sector identifies <strong>${entE}</strong> in ${compE}: ${clueE}, directly delivering ${roleE}.`,
      solAr: `يمثل قطاع ${s1}% عنصر <strong>${entA}</strong> في ${compA} حيث إن ${clueA}؛ مما يحقق: ${roleA}.`,
      hintsEn: [`Focus on the ${s1}% wedge labeled ${entE}.`, `Biological clue: ${clueE}.`, `Separate ${entE} from ${partE}.`],
      hintsAr: [`ركّز على القطاع البالغ ${s1}% الخاص بـ ${entA}.`, `الدليل الحيوي: ${clueA}.`, `فرّق بين ${entA} و ${partA}.`],
      ...fig,
    };
  }

  // 5. Comparative Venn Diagram (6 distinct phrasings)
  if (fw === 4) {
    const oA = 3 + (uniqueSeed % 5);
    const oB = 4 + ((uniqueSeed * 2) % 5);
    const bth = 2 + (uniqueSeed % 4);
    const fig = H.figVenn(
      `${entE} vs ${partE} Features (${tagNo})`,
      `مقارنة ${entFigA} و ${partFigA} (${tagNo})`,
      entE, entFigA, partE, partFigA, oA, oB, bth, 0
    );
    const qEnList = [
      `The Venn diagram contrasts traits unique to ${entE} (${oA}) against ${partE} (${oB}) with ${bth} shared features in ${compE}. Which property belongs exclusively inside ${entE}’s left circle?`,
      `Examine the Venn diagram separating ${entE} from ${partE} in ${catE} studies. Given ${clueE.toLowerCase()}, which role maps uniquely to ${entE}?`,
      `Refer to the comparative Venn diagram for ${compE}: while ${bth} properties overlap between ${entE} and ${partE}, which defining feature sets ${entE} apart?`,
      `Using the Venn comparison of ${entE} and ${partE}, identify the exclusive biological function placed inside the ${entE}-only region.`,
      `According to the two-circle Venn diagram contrasting ${entE} (${oA} unique) and ${partE} (${oB} unique), what mechanism specifically characterizes ${entE}?`,
      `Analyze the Venn trait breakdown within ${catE}: knowing ${clueE.toLowerCase()}, which distinct action defines ${entE} relative to ${partE}?`,
    ];
    const qArList = [
      `يقارن مخطط فن خصائص ${entA} الفريدة (${oA}) مقابل ${partA} (${oB}) مع ${bth} سمات مشتركة في ${compA}. أي خاصية تقع حصرياً في دائرة ${entA}؟`,
      `تأمل مخطط فن الفاصل بين ${entA} و ${partA} في دراسات ${catA}. وبما أن ${clueA}، ما الدور الحصري لـ ${entA}؟`,
      `راجع مخطط فن المقارن في ${compA}: بينما تشترك ${bth} صفات بين ${entA} و ${partA}، ما السمة التي تميز ${entA} عن شريكه؟`,
      `باستخدام مقارنة فن بين ${entA} و ${partA}، حدد الوظيفة الحصرية الموضوعة داخل منطقة ${entA} فقط.`,
      `وفق مخطط فن ذي الدائرتين الذي يقابل ${entA} و ${partA}، ما الآلية الخاصة بـ ${entA}؟`,
      `حلل توزيع الصفات في مخطط فن ضمن ${catA}؛ مع كون ${clueA}، ما الوظيفة المميزة لـ ${entA} مقارنة بـ ${partA}؟`,
    ];
    return {
      sub,
      qEn: qEnList[vr],
      qAr: qArList[vr],
      ansEn: roleE,
      ansAr: roleA,
      dist,
      solEn: `Distinct from ${partE}, <strong>${entE}</strong> is defined by ${clueE.toLowerCase()}, placing ${roleE} inside its exclusive Venn region.`,
      solAr: `بعكس ${partA}، يتميز <strong>${entA}</strong> بأن ${clueA}؛ لذا تختص منطقته بـ: ${roleA}.`,
      hintsEn: [`Look inside the exclusive ${entE} circle rather than the overlap.`, `Use clue: ${clueE}.`, `Rule out traits belonging to ${partE}.`],
      hintsAr: [`انظر للدائرة الحصرية لـ ${entA} لا التقاطع.`, `استعن بالدليل: ${clueA}.`, `استبعد خصائص ${partA}.`],
      ...fig,
    };
  }

  // 6. Number Line Scale / Range (6 distinct phrasings)
  if (fw === 5) {
    const minV = (uniqueSeed % 4) * 5;
    const maxV = minV + 60;
    const mk1 = minV + 15 + (uniqueSeed % 5);
    const mk2 = minV + 40 + (uniqueSeed % 7);
    const fig = H.figNumberline(
      `${catE} Index Range (${entE})`,
      `نطاق مؤشر ${catFigA} (${entFigA})`,
      minV, maxV, 10,
      [{ x: mk1, label: entE }, { x: mk2, label: partE }],
      [{ x: mk1, label: entFigA }, { x: mk2, label: partFigA }]
    );
    const qEnList = [
      `On the ${catE.toLowerCase()} scale shown in the number line, ${entE} aligns at index ${mk1} inside ${compE}. Knowing ${clueE.toLowerCase()}, what is ${entE}’s primary biological function?`,
      `Inspect the numbered gradient number line contrasting ${entE} (${mk1}) and ${partE} (${mk2}). Which physiological outcome defines ${entE} at mark ${mk1}?`,
      `The reference number line plots ${entE} at ${mk1} and ${partE} at ${mk2} within ${compE}. Identify the accurate biological action of ${entE}.`,
      `Evaluate the biological measurement number line showing ${entE} positioned at ${mk1}. Given ${clueE.toLowerCase()}, what role does ${entE} fulfill?`,
      `Refer to the comparative number line for ${catE} markers: which mechanism corresponds to the lower-index point labeled ${entE}?`,
      `Using the experimental range number line in ${compE} separating ${entE} from ${partE}, determine the core property of ${entE}.`,
    ];
    const qArList = [
      `على خط الأعداد الموضح لمؤشر ${catA}، يقع ${entA} عند العلامة ${mk1} داخل ${compA}. ومع كون ${clueA}، ما الوظيفة الرئيسة لـ ${entA}؟`,
      `افحص خط الأعداد المتدرج الذي يقارن ${entA} (${mk1}) و ${partA} (${mk2}). أي نتيجة فسيولوجية تحدد ${entA} عند تلك النقطة؟`,
      `يرصد خط الأعداد المرجعي موضع ${entA} عند ${mk1} وموضع ${partA} عند ${mk2} في ${compA}. حدد الفعل الحيوي الصحيح لـ ${entA}.`,
      `قيّم خط الأعداد الرقمي البيولوجي الذي يضع ${entA} عند ${mk1}. وبما أن ${clueA}، ما الدور الذي يؤديه ${entA}؟`,
      `ارجع إلى خط الأعداد المقارن لمؤشرات ${catA}: أي آلية تطابق العلامة الأولى المسماة ${entA}؟`,
      `باستخدام خط الأعداد التجريبي في ${compA} الفاصل بين ${entA} و ${partA}، حدد الخاصية الجوهرية لـ ${entA}.`,
    ];
    return {
      sub,
      qEn: qEnList[vr],
      qAr: qArList[vr],
      ansEn: roleE,
      ansAr: roleA,
      dist,
      solEn: `At scale position ${mk1} in ${compE}, <strong>${entE}</strong> acts via ${clueE.toLowerCase()}, accomplishing ${roleE}.`,
      solAr: `عند الموضع ${mk1} في ${compA} يعمل <strong>${entA}</strong> لأن ${clueA}؛ فيؤدي إلى: ${roleA}.`,
      hintsEn: [`Focus on the marked point labeled ${entE}.`, `Key clue: ${clueE}.`, `Contrast ${entE} against ${partE}.`],
      hintsAr: [`ركز على العلامة المسمّاة ${entA}.`, `الدليل: ${clueA}.`, `قارن مع ${partA}.`],
      ...fig,
    };
  }

  // 7. Inhibitor / Loss-of-Function Perturbation (text, 6 distinct phrasings)
  if (fw === 6) {
    const qEnList = [
      `A targeted mutation disables ${entE} within ${compE} during a ${catE.toLowerCase()} study. Considering ${clueE.toLowerCase()}, which physiological process fails directly?`,
      `When a selective inhibitor blocks ${entE} inside ${compE}, researchers confirm ${clueE.toLowerCase()}. What normal function of ${entE} is lost?`,
      `Suppose experimental RNA interference silences ${entE} in ${compE} cells while leaving ${partE} intact. Which activity normally performed by ${entE} ceases?`,
      `During a ${catE.toLowerCase()} perturbation assay, deleting the pathway step mediated by ${entE} disrupts ${compE}. Identify the lost capability.`,
      `If a toxin selectively targets ${entE} rather than ${partE} inside ${compE}, which specific biological role can no longer proceed?`,
      `Researchers induce a conditional knockout of ${entE} in ${compE} tissue; given ${clueE.toLowerCase()}, what normal process is abolished?`,
    ];
    const qArList = [
      `تُعطّل طفرة موجهة عمل ${entA} داخل ${compA} أثناء دراسة ${catA}. وبالنظر إلى أن ${clueA}، أي عملية فسيولوجية تتعطل مباشرة؟`,
      `عندما يحجب مثبط انتقائي عمل ${entA} داخل ${compA}، مع العلم أن ${clueA}، ما الوظيفة الطبيعية لـ ${entA} التي تُفقد؟`,
      `افترض أن تداخل \\(\\text{RNA}\\) أسكت تعبير ${entA} في خلايا ${compA} مع بقاء ${partA} سليماً. أي نشاط كان يؤديه ${entA} سيتوقف؟`,
      `في تجربة اضطراب ضمن ${catA}، أدى حذف الخطوة التي يتوسطها ${entA} إلى خلل في ${compA}. حدد القدرة المفقودة.`,
      `إذا استهدف سم متخصص ${entA} دون ${partA} داخل ${compA}، فما الدور البيولوجي المحدد الذي يعجز عن الاستمرار؟`,
      `أجرى الباحثون تعطيلاً مشروطاً لـ ${entA} في نسيج ${compA}؛ وبما أن ${clueA}، ما العملية الطبيعية التي ستنعدم؟`,
    ];
    return {
      sub,
      qEn: qEnList[vr],
      qAr: qArList[vr],
      ansEn: roleE,
      ansAr: roleA,
      dist,
      solEn: `Because <strong>${entE}</strong> drives ${clueE.toLowerCase()} in ${compE}, inhibiting it abolishes: ${roleE}.`,
      solAr: `لأن <strong>${entA}</strong> يرتكز على أن ${clueA} في ${compA}، فإن تعطيله يوقف: ${roleA}.`,
      hintsEn: [`Ask what ${entE} normally accomplishes in ${compE}.`, `Remember: ${clueE}.`, `Ignore processes handled by ${partE}.`],
      hintsAr: [`اسأل ما الوظيفة الطبيعية لـ ${entA} في ${compA}.`, `تذكر أن ${clueA}.`, `استبعد وظائف ${partA}.`],
    };
  }

  // 8. Clinical / Experimental Diagnosis (text, 6 distinct phrasings)
  if (fw === 7) {
    const qEnList = [
      `A laboratory assay in ${compE} reveals that ${clueE.toLowerCase()}, linking the observation to ${entE}. Which biological role does ${entE} execute?`,
      `While investigating ${catE.toLowerCase()}, students note ${clueE.toLowerCase()} in ${compE}. Which statement accurately defines ${entE}?`,
      `Diagnostic profiling of ${compE} pinpoints ${entE} (distinct from ${partE}) because ${clueE.toLowerCase()}. What primary function does ${entE} serve?`,
      `An experimental team tracks ${entE} across ${compE} and observes ${clueE.toLowerCase()}. Which outcome best summarizes ${entE}’s job?`,
      `In ${catE.toLowerCase()} evaluations, why does ${entE} remain indispensable inside ${compE} compared with ${partE}?`,
      `Microscopic or biochemical screening of ${compE} isolates ${entE} showing ${clueE.toLowerCase()}. What physiological duty does ${entE} perform?`,
    ];
    const qArList = [
      `يكشف فحص مخبري في ${compA} أن ${clueA}؛ مما يربط المشاهدة بـ ${entA}. ما الدور البيولوجي الذي ينفذه ${entA}؟`,
      `أثناء استقصاء ${catA} لاحظ الطلاب أن ${clueA} في ${compA}. أي عبارة تعرّف ${entA} بدقة؟`,
      `يحدد التشخيص المخبري في ${compA} عنصر ${entA} (بشكل مستقل عن ${partA}) لكون ${clueA}. ما الوظيفة الأساسية التي يؤديها ${entA}؟`,
      `يتتبع فريق بحثي ${entA} عبر ${compA} ويسجل أن ${clueA}. أي خيار يلخص مهمة ${entA} على النحو الأفضل؟`,
      `في تقييمات ${catA}، لماذا يعد وجود ${entA} داخل ${compA} لا غنى عنه مقارنة بـ ${partA}؟`,
      `عزل الفحص الكيميائي الحيوي في ${compA} عنصر ${entA} مظهراً أن ${clueA}. ما الواجب الفسيولوجي الذي يقوم به ${entA}؟`,
    ];
    return {
      sub,
      qEn: qEnList[vr],
      qAr: qArList[vr],
      ansEn: roleE,
      ansAr: roleA,
      dist,
      solEn: `Diagnostic evidence (${clueE}) directly identifies ${entE}’s role inside ${compE}: ${roleE}.`,
      solAr: `يثبت الدليل التشخيصي (${clueA}) أن دور ${entA} في ${compA} هو: ${roleA}.`,
      hintsEn: [`Connect the diagnostic observation inside ${compE} to ${entE}.`, `Clue: ${clueE}.`, `Separate ${entE} from ${partE}.`],
      hintsAr: [`اربط الملاحظة داخل ${compA} بعنصر ${entA}.`, `الدليل: ${clueA}.`, `فرّق عن ${partA}.`],
    };
  }

  // 9. Experimental Mathematical Curve (plot, 6 distinct phrasings)
  if (fw === 8) {
    const kCurve = 3 + (uniqueSeed % 47);
    const xm = 6 + (uniqueSeed % 13);
    const cDen = 1 + (uniqueSeed % 5);
    const fig = H.figPlot(
      `${catE} Response Curve — ${entE} (${tagNo})`,
      `منحنى استجابة ${catFigA} — ${entFigA} (${tagNo})`,
      [0, xm], [0, kCurve + 2], [`${kCurve}*x/(x+${cDen})`], [[cDen, Number((kCurve / 2).toFixed(2))], [xm - 1, Number(((kCurve * (xm - 1)) / (xm - 1 + cDen)).toFixed(2))]]
    );
    const qEnList = [
      `Analyze the saturation curve plotted in the graph for ${entE} within ${compE}: given ${clueE.toLowerCase()}, what biological role explains this ${catE.toLowerCase()} graph?`,
      `The accompanying graph shows a curve tracking ${entE} kinetics in ${compE}. Based on ${clueE.toLowerCase()}, which functional behavior matches ${entE}?`,
      `Inspect the biological response curve in the graph comparing ${entE} behavior under ${catE} conditions. What primary mechanism does ${entE} carry out?`,
      `As illustrated by the saturation curve on the graph, ${entE} operates inside ${compE} distinct from ${partE}. Identify ${entE}’s functional responsibility.`,
      `Interpret the experimental curve on the graph modeling ${entE} activity in ${compE}; since ${clueE.toLowerCase()}, which outcome occurs?`,
      `Evaluate the plotted function curve representing ${entE} dynamics under ${catE}. Which description states the true role of ${entE}?`,
    ];
    const qArList = [
      `حلل منحنى التشبع المرسوم في الرسم البياني لـ ${entA} داخل ${compA}: بما أن ${clueA}، ما الدور الحيوي الذي يفسر هذا المنحنى؟`,
      `يعرض الرسم البياني المرافق منحنى يتتبع حركية ${entA} في ${compA}. استناداً إلى أن ${clueA}، أي سلوك وظيفي يطابق ${entA}؟`,
      `افحص منحنى الاستجابة الحيوية في الرسم البياني الذي يرصد ${entA} تحت ظروف ${catA}. ما الآلية الرئيسة التي ينفذها ${entA}؟`,
      `كما يوضح منحنى التشبع في الرسم البياني، يعمل ${entA} داخل ${compA} بشكل متميز عن ${partA}. حدد المسؤولية الوظيفية لـ ${entA}.`,
      `فسّر المنحنى التجريبي في الرسم البياني لنشاط ${entA} في ${compA}؛ وبما أن ${clueA}، أي نتيجة تتحقق؟`,
      `قيّم منحنى الدالة المرسوم الذي يمثل ديناميكية ${entA} ضمن ${catA}. أي وصف يذكر الدور الحقيقي لـ ${entA}؟`,
    ];
    return {
      sub,
      qEn: qEnList[vr],
      qAr: qArList[vr],
      ansEn: roleE,
      ansAr: roleA,
      dist,
      solEn: `The saturation curve tracks ${entE} in ${compE} where ${clueE.toLowerCase()}, confirming its function: ${roleE}.`,
      solAr: `يتتبع المنحنى عمل ${entA} في ${compA} حيث إن ${clueA}؛ مما يؤكد دوره المتمثل في: ${roleA}.`,
      hintsEn: [`Link the rising saturation curve to ${entE} inside ${compE}.`, `Clue: ${clueE}.`, `Distinguish ${entE} from ${partE}.`],
      hintsAr: [`اربط المنحنى الصاعد بعمل ${entA} داخل ${compA}.`, `الدليل: ${clueA}.`, `فرّقه عن ${partA}.`],
      ...fig,
    };
  }

  // 10. Multi-Row Lab Audit Table (table, 6 distinct phrasings)
  if (fw === 9) {
    const fig = H.figTable(
      `${compE} Lab Audit Matrix — Trial ${tagNo}`,
      `جدول مراجعة مختبر ${compFigA} — تجربة ${tagNo}`,
      ['Assay Metric', 'Measured Value', 'Target Factor'],
      ['مقياس الفحص', 'القيمة المقاسة', 'العامل المستهدف'],
      [['Index Alpha', `${p1} units`, entE], ['Index Beta', `${p2} units`, partE], ['Baseline Blank', `${p3} units`, 'Buffer Control']],
      [['المؤشر الأول', `${p1} وحدة`, entFigA], ['المؤشر الثاني', `${p2} وحدة`, partFigA], ['الضابط القياسي', `${p3} وحدة`, 'محلول منظم']]
    );
    const qEnList = [
      `Review the lab audit table comparing Index Alpha (${entE}) and Index Beta (${partE}) in ${compE}. Given ${clueE.toLowerCase()}, what conclusion applies to ${entE}?`,
      `Based on the measurement table from a ${catE.toLowerCase()} lab, Index Alpha isolates ${entE} at ${p1} units. Which functional role corresponds to ${entE}?`,
      `Consult the multi-row audit table for ${compE} markers: why is ${entE} essential for ${catE.toLowerCase()} homeostasis?`,
      `From the experimental audit table listing ${entE} alongside ${partE}, identify the mechanism matching ${entE}’s Index Alpha reading.`,
      `Interpret the ${catE.toLowerCase()} assay table where ${entE} registers ${p1} units vs ${p3} blank control; knowing ${clueE.toLowerCase()}, select ${entE}’s role.`,
      `Examine the reference table contrasting ${entE} and ${partE} across ${compE} trials. Which statement accurately describes ${entE}?`,
    ];
    const qArList = [
      `راجع جدول التدقيق المخبري الذي يقارن المؤشر الأول (${entA}) والمؤشر الثاني (${partA}) في ${compA}. وبما أن ${clueA}، ما الاستنتاج المطابق لـ ${entA}؟`,
      `استناداً إلى جدول القياسات من مختبر ${catA}، يعزل المؤشر الأول ${entA} بقيمة ${p1} وحدة. ما الدور الوظيفي المقابل لـ ${entA}؟`,
      `اطلع على جدول الفحص متعدد الصفوف لمؤشرات ${compA}: لماذا يُعد ${entA} أساسياً في ${catA}؟`,
      `من جدول التدقيق التجريبي الذي يضم ${entA} إلى جانب ${partA}، حدد الآلية المطابقة لقراءة ${entA}.`,
      `فسّر جدول اختبار ${catA} حيث يسجل ${entA} قيمة ${p1} مقابل ${p3} للضابط؛ ومع كون ${clueA}، اختر وظيفة ${entA}.`,
      `افحص الجدول المرجعي المقارن بين ${entA} و ${partA} عبر تجارب ${compA}. أي عبارة تصف ${entA} بدقة؟`,
    ];
    return {
      sub,
      qEn: qEnList[vr],
      qAr: qArList[vr],
      ansEn: roleE,
      ansAr: roleA,
      dist,
      solEn: `Index Alpha highlights ${entE} in ${compE}: because ${clueE.toLowerCase()}, it directly performs ${roleE}.`,
      solAr: `يبرز المؤشر الأول دور ${entA} في ${compA}؛ وبما أن ${clueA} فإنه يؤدي مباشرة: ${roleA}.`,
      hintsEn: [`Read the Index Alpha row for ${entE}.`, `Use biological clue: ${clueE}.`, `Compare against ${partE}.`],
      hintsAr: [`اقرأ صف المؤشر الأول الخاص بـ ${entA}.`, `الدليل: ${clueA}.`, `قارنه مع ${partA}.`],
      ...fig,
    };
  }

  // 11. Dual-Process Two-Way Contrast (two_way_table, 6 distinct phrasings)
  if (fw === 10) {
    const fig = H.figTwoWay(
      `${catE} Pathway Matrix — ${entE} vs ${partE} (${tagNo})`,
      `مصفوفة جدول ${catFigA} — ${entFigA} مقابل ${partFigA} (${tagNo})`,
      'Site', 'الموقع',
      [compE, 'Control Buffer'],
      [compFigA, 'الوسط الضابط'],
      [entE, partE],
      [entFigA, partFigA],
      [[`Active (${p1})`, `Minor (${p3})`], ['Zero', 'Zero']],
      [[`نشط (${p1})`, `ثانوي (${p3})`], ['صفر', 'صفر']]
    );
    const qEnList = [
      `Examine the two-way pathway table for ${compE}: ${entE} scores Active (${p1}) whereas buffer controls read Zero. Which role explains ${entE}’s specific localization?`,
      `Consult the two-way comparison table pitting ${entE} against ${partE} in ${catE}. Knowing ${clueE.toLowerCase()}, what does ${entE} accomplish?`,
      `In the two-way localization table within ${compE}, ${entE} drives the Active (${p1}) pathway. Which statement correctly states ${entE}’s function?`,
      `Inspect the 2×2 biological activity table contrasting ${entE} and ${partE}. Why is ${entE} uniquely suited for ${compE}?`,
      `Using the two-way verification table for ${catE}, match ${entE} to the physiological action justified by ${clueE.toLowerCase()}.`,
      `Evaluate the two-way assay table separating ${entE} from ${partE} inside ${compE}; which biological duty corresponds to ${entE}?`,
    ];
    const qArList = [
      `افحص جدول المسارات الثنائي لـ ${compA}: يسجل ${entA} نشاطاً (${p1}) بينما يقرأ الضابط صفراً. ما الدور الذي يفسر تموضع ${entA}؟`,
      `استعن بجدول المقارنة الثنائي بين ${entA} و ${partA} في ${catA}. وبما أن ${clueA}، ماذا ينجز ${entA}؟`,
      `في جدول التموضع الثنائي داخل ${compA}، يقود ${entA} المسار النشط (${p1}). أي عبارة تذكر وظيفة ${entA} بدقة؟`,
      `تأمل جدول النشاط الحيوي ٢×٢ الذي يقارن ${entA} و ${partA}. لماذا يختص ${entA} بالعمل في ${compA}؟`,
      `باستخدام جدول التحقق الثنائي لـ ${catA}، طابق ${entA} مع الوظيفة الفسيولوجية المفسرة بكون ${clueA}.`,
      `قيّم جدول الفحص الثنائي الفاصل بين ${entA} و ${partA} داخل ${compA}؛ أي مهمة حيوية توافق ${entA}؟`,
    ];
    return {
      sub,
      qEn: qEnList[vr],
      qAr: qArList[vr],
      ansEn: roleE,
      ansAr: roleA,
      dist,
      solEn: `Localization inside ${compE} reflects ${entE}’s specialized property (${clueE.toLowerCase()}), producing ${roleE}.`,
      solAr: `يعكس التموضع داخل ${compA} الخاصية المميزة لـ ${entA} (${clueA})، فينتج عنه: ${roleA}.`,
      hintsEn: [`Focus on the Active (${p1}) column for ${entE}.`, `Clue: ${clueE}.`, `Do not confuse with ${partE}.`],
      hintsAr: [`ركز على عمود النشاط الخاص بـ ${entA}.`, `الدليل: ${clueA}.`, `لا تخلط مع ${partA}.`],
      ...fig,
    };
  }

  // 12. Adaptive / Structural Rationale (text, 6 distinct phrasings)
  if (fw === 11) {
    const qEnList = [
      `Why is ${entE} functionally critical for ${catE.toLowerCase()} inside ${compE}, given that ${clueE.toLowerCase()}?`,
      `How does ${entE} within ${compE} differ mechanistically from ${partE} during ${catE.toLowerCase()} regulation?`,
      `Explain the biological advantage conferred by ${entE} in ${compE} when ${clueE.toLowerCase()}.`,
      `What essential cellular or physiological task would fail in ${compE} without ${entE} functioning alongside ${partE}?`,
      `Within ${catE.toLowerCase()}, why does ${compE} rely specifically on ${entE} rather than ${partE} to handle ${clueE.toLowerCase()}?`,
      `Describe the direct physiological consequence of ${entE} operating inside ${compE} under normal ${catE.toLowerCase()} conditions.`,
    ];
    const qArList = [
      `لماذا يعد ${entA} أساسياً وظيفياً لعملية ${catA} داخل ${compA}، مع العلم أن ${clueA}؟`,
      `كيف يختلف ${entA} في ${compA} آلياً عن ${partA} أثناء تنظيم ${catA}؟`,
      `ما الميزة البيولوجية التي يحققها ${entA} في ${compA} عندما يكون ${clueA}؟`,
      `أي مهمة خلوية أو فسيولوجية جوهرية ستتعطل في ${compA} عند غياب ${entA} العامل بجانب ${partA}؟`,
      `ضمن إطار ${catA}، لماذا يعتمد ${compA} تحديداً على ${entA} بدلاً من ${partA} استناداً إلى أن ${clueA}؟`,
      `صف النتيجة الفسيولوجية المباشرة لنشاط ${entA} داخل ${compA} في الظروف الطبيعية لـ ${catA}.`,
    ];
    return {
      sub,
      qEn: qEnList[vr],
      qAr: qArList[vr],
      ansEn: roleE,
      ansAr: roleA,
      dist,
      solEn: `Because ${clueE.toLowerCase()}, <strong>${entE}</strong> enables ${compE} to accomplish: ${roleE}.`,
      solAr: `بفضل أن ${clueA}، يمكّن <strong>${entA}</strong> نسيج ${compA} من إنجاز: ${roleA}.`,
      hintsEn: [`Connect ${entE} to ${compE}.`, `Key mechanism: ${clueE}.`, `Contrast with ${partE}.`],
      hintsAr: [`اربط ${entA} بـ ${compA}.`, `الآلية الرئيسة: ${clueA}.`, `قارنه بـ ${partA}.`],
    };
  }

  // 13. Anomaly / Control Bar Chart Audit (bars, 6 distinct phrasings)
  if (fw === 12) {
    const fig = H.figBars(
      `${compE} Control vs ${entE} Enrichment Assay`,
      `مقارنة الضابط وإثراء ${entFigA} في ${compFigA}`,
      ['Untreated', `${partE} Only`, `${entE} Added`],
      ['غير معالج', `${partFigA} فقط`, `إضافة ${entFigA}`],
      [p3, p2 + 5, p1 + 35],
      'Trial', 'التجربة', 'Response', 'الاستجابة'
    );
    const qEnList = [
      `Look at the enrichment bar chart in ${compE}: supplementing ${entE} drives response up to ${p1 + 35} compared with ${p3} untreated. Which role of ${entE} explains this bar chart jump?`,
      `In the bar chart testing ${catE} rescue, adding ${entE} outperforms ${partE} Only (${p2 + 5}). What biological mechanism is restored by ${entE}?`,
      `Evaluate the experimental bar chart where ${entE} boosts ${compE} output markedly. Knowing ${clueE.toLowerCase()}, what does ${entE} execute?`,
      `According to the enrichment bar chart contrasting ${entE} against ${partE}, which functional explanation accounts for ${entE}’s ${p1 + 35} score?`,
      `Inspect the trial bar chart for ${compE} activity: why does adding ${entE} trigger a sharp gain over the untreated bar?`,
      `From the bar chart summarizing ${catE} supplementation trials, identify the exact biological effect of ${entE}.`,
    ];
    const qArList = [
      `انظر مخطط الأعمدة الإثرائي في ${compA}: تؤدي إضافة ${entA} إلى قفزة الاستجابة نحو ${p1 + 35} مقارنة بـ ${p3} للضابط. أي دور لـ ${entA} يفسر هذا الارتفاع؟`,
      `في مخطط الأعمدة لاختبار الاستعادة ضمن ${catA}، يتفوق ${entA} على ${partA} وحده (${p2 + 5}). ما الآلية الحيوية التي يستعيدها ${entA}؟`,
      `قيّم مخطط الأعمدة التجريبي حيث يرفع ${entA} مخرجات ${compA} بوضوح. مع كون ${clueA}، ماذا ينفذ ${entA}؟`,
      `وفق مخطط الأعمدة الإثرائي المقارن بين ${entA} و ${partA}، ما التفسير الوظيفي لقيمة ${entA} البالغة ${p1 + 35}؟`,
      `افحص مخطط الأعمدة التجريبي لنشاط ${compA}: لماذا تُحدث إضافة ${entA} ارتفاعاً حاداً فوق العمود غير المعالج؟`,
      `من مخطط الأعمدة الملخص لتجارب الإضافة في ${catA}، حدد الأثر البيولوجي الدقيق لـ ${entA}.`,
    ];
    return {
      sub,
      qEn: qEnList[vr],
      qAr: qArList[vr],
      ansEn: roleE,
      ansAr: roleA,
      dist,
      solEn: `Adding <strong>${entE}</strong> restores ${clueE.toLowerCase()}, explaining the jump to ${p1 + 35} via ${roleE}.`,
      solAr: `تعيد إضافة <strong>${entA}</strong> خاصية أن ${clueA}، مما يفسر القفزة إلى ${p1 + 35} عبر: ${roleA}.`,
      hintsEn: [`Compare the third bar (${entE}) to the untreated baseline.`, `Recall: ${clueE}.`, `Rule out ${partE} alternatives.`],
      hintsAr: [`قارن العمود الثالث (${entA}) بالضابط.`, `تذكر: ${clueA}.`, `استبعد بدائل ${partA}.`],
      ...fig,
    };
  }

  // 14. Direct Comparative Discrimination (text, 6 distinct phrasings)
  const qEnList = [
    `Which biological agent or structure inside ${compE} matches the clue "${clueE}"?`,
    `In ${catE.toLowerCase()} classification, identify the exact physiological role performed by ${entE} rather than ${partE}.`,
    `A biology question highlights ${entE} inside ${compE} because ${clueE.toLowerCase()}. Which outcome correctly characterizes ${entE}?`,
    `When contrasting ${entE} with ${partE} across ${compE} physiology, which function belongs strictly to ${entE}?`,
    `Identify the specialized biological process executed by ${entE} during ${catE.toLowerCase()} in ${compE}.`,
    `Which statement accurately links ${entE} inside ${compE} to its true molecular or organismal role?`,
  ];
  const qArList = [
    `أي عامل أو تركيب حيوي داخل ${compA} يطابق الوصف: "${clueA}"؟`,
    `في تصنيف ${catA}، حدد الدور الفسيولوجي الدقيق الذي يؤديه ${entA} بدلاً من ${partA}.`,
    `يبرز سؤال أحياء عنصر ${entA} داخل ${compA} لأن ${clueA}. أي خيار يصف ${entA} وصفاً صحيحاً؟`,
    `عند المقارنة بين ${entA} و ${partA} في فسيولوجيا ${compA}، أي وظيفة تختص حصرياً بـ ${entA}؟`,
    `حدد العملية البيولوجية التخصصية التي ينفذها ${entA} أثناء ${catA} في ${compA}.`,
    `أي عبارة تربط بدقة بين ${entA} داخل ${compA} ودوره الجزيئي أو الحيوي الحقيقي؟`,
  ];
  return {
    sub,
    qEn: qEnList[vr],
    qAr: qArList[vr],
    ansEn: roleE,
    ansAr: roleA,
    dist,
    solEn: `Inside ${compE}, <strong>${entE}</strong> operates through ${clueE.toLowerCase()}, carrying out: ${roleE}.`,
    solAr: `في ${compA} يعمل <strong>${entA}</strong> استناداً إلى أن ${clueA}؛ فيؤدي: ${roleA}.`,
    hintsEn: [`Focus on ${entE} inside ${compE}.`, `Match clue: ${clueE}.`, `Distinguish from ${partE}.`],
    hintsAr: [`ركز على ${entA} داخل ${compA}.`, `طابق الدليل: ${clueA}.`, `ميّز عن ${partA}.`],
  };
}

/**
 * Helper to assemble 160 items per chapter cleanly in exact quota order:
 * Easy (54) = 16 quant + 10 bespoke + 28 catalog
 * Med  (53) = 16 quant +  9 bespoke + 28 catalog
 * Hard (53) = 16 quant +  9 bespoke + 28 catalog
 */
function assembleChapter160(domainMap, chId, {
  qEasy, qMed, qHard,
  bEasy, bMed, bHard,
  cEasy, cMed, cHard,
}, trackTag) {
  if (qEasy.length !== 16 || qMed.length !== 16 || qHard.length !== 16) {
    throw new Error(`${chId}: quant counts must be 16/16/16, got ${qEasy.length}/${qMed.length}/${qHard.length}`);
  }
  if (bEasy.length !== 10 || bMed.length !== 9 || bHard.length !== 9) {
    throw new Error(`${chId}: bespoke counts must be 10/9/9, got ${bEasy.length}/${bMed.length}/${bHard.length}`);
  }
  if (cEasy.length !== 28 || cMed.length !== 28 || cHard.length !== 28) {
    throw new Error(`${chId}: catalog counts must be 28/28/28, got ${cEasy.length}/${cMed.length}/${cHard.length}`);
  }

  // Spread 84 catalog items across the 14 frameworks × 6 variants (0..83)
  // Interleave difficulty cleanly so Easy uses indices [0,1, 6,7, ...], Med uses [2,3, ...], Hard uses [4,5, ...]
  // Wait: simpler! Each fw (0..13) gets 2 easy (vr=0,1), 2 med (vr=2,3), 2 hard (vr=4,5)!
  const makeCatSlice = (recs, vrStart, seedBase) => recs.map((rec, i) => {
    const fw = i % 14;
    const vr = vrStart + (Math.floor(i / 14) % 2);
    const frameIdx = vr * 14 + fw;
    return { sub: rec[0], spec: buildCatalogItem(rec, frameIdx, seedBase + i, trackTag) };
  });

  const easyItems = [
    ...qEasy.map((x) => ({ sub: x.sub || 'quant', spec: x, num: true })),
    ...bEasy.map((x) => ({ sub: x.sub || 'exp', spec: x, num: false })),
    ...makeCatSlice(cEasy, 0, trackTag * 1000 + 100).map((x) => ({ ...x, num: false })),
  ];
  const medItems = [
    ...qMed.map((x) => ({ sub: x.sub || 'quant', spec: x, num: true })),
    ...bMed.map((x) => ({ sub: x.sub || 'exp', spec: x, num: false })),
    ...makeCatSlice(cMed, 2, trackTag * 1000 + 400).map((x) => ({ ...x, num: false })),
  ];
  const hardItems = [
    ...qHard.map((x) => ({ sub: x.sub || 'quant', spec: x, num: true })),
    ...bHard.map((x) => ({ sub: x.sub || 'exp', spec: x, num: false })),
    ...makeCatSlice(cHard, 4, trackTag * 1000 + 700).map((x) => ({ ...x, num: false })),
  ];

  const all = [...easyItems, ...medItems, ...hardItems];
  return all.map((entry, idx) => (entry.num ? mkNum : mkCon)(domainMap, chId, idx, entry.sub, entry.spec));
}

// ═════════════════════════════════════════════════════════════════════════════
// TRACK 1: EST II BIOLOGY (est2bio — 8 × 160 = 1,280 items)
// ═════════════════════════════════════════════════════════════════════════════

// ── EST II Ch 1: Cell Organelles, Biomolecules & Membrane Transport ────────────
function buildEst2Cell() {
  // 16 Easy Quant: 8 FOV Diameter Scaling + 8 Peptide/Glycosidic Condensation Water Count
  const fovSpecs = [
    ['onion epidermal peel', 'بشرة البصل', 40, 4400, 400],
    ['pond Paramecium slide', 'شريحة البراميسيوم', 50, 3600, 200],
    ['Elodea leaf mesophyll', 'نسيج الإيلوديا', 100, 1800, 400],
    ['human cheek squamous smear', 'خلايا باطن الخد', 40, 4000, 100],
    ['marine diatom frustule', 'دياتوم بحري', 100, 2000, 500],
    ['baker yeast culture', 'مستنبت الخميرة', 80, 2500, 400],
    ['ciliated trachea section', 'مقطع القصبة الهوائية', 60, 3000, 300],
    ['frog erythrocyte smear', 'مسحة دم ضفدع', 40, 4800, 200],
  ];
  const fovFrames = [
    (s, f0, f1, v) => `Inspecting a ${s[0]} under \\(${s[2]}\\times\\) magnification reveals a \\(${s[3]}\\,\\mu\\text{m}\\) field diameter. Rotating to a \\(${s[4]}\\times\\) lens shrinks the visible field diameter to how many micrometers?`,
    (s, f0, f1, v) => `A stage micrometer table records a \\(${s[3]}\\,\\mu\\text{m}\\) viewing circle at \\(${s[2]}\\times\\) power on a ${s[0]}. What width in \\(\\mu\\text{m}\\) remains visible at \\(${s[4]}\\times\\)?`,
    (s, f0, f1, v) => `During microscopy calibration of a ${s[0]}, switching from \\(${s[2]}\\times\\) (field width \\(${s[3]}\\,\\mu\\text{m}\\)) up to \\(${s[4]}\\times\\) narrows the field of view to what value (in \\(\\mu\\text{m}\\))?`,
    (s, f0, f1, v) => `Look at the microscopy bar chart for a ${s[0]}: the circular aperture spans \\(${s[3]}\\,\\mu\\text{m}\\) at \\(${s[2]}\\times\\). Calculate the field diameter (in \\(\\mu\\text{m}\\)) when magnified to \\(${s[4]}\\times\\).`,
    (s, f0, f1, v) => `When viewing a ${s[0]}, a student measures \\(${s[3]}\\,\\mu\\text{m}\\) across the bright-field view under \\(${s[2]}\\times\\). What horizontal span (in \\(\\mu\\text{m}\\)) appears at \\(${s[4]}\\times\\)?`,
    (s, f0, f1, v) => `An optical curve for a ${s[0]} links \\(${s[2]}\\times\\) magnification to a \\(${s[3]}\\,\\mu\\text{m}\\) field diameter. Based on this inverse graph, find the diameter in \\(\\mu\\text{m}\\) at \\(${s[4]}\\times\\).`,
    (s, f0, f1, v) => `At low \\(${s[2]}\\times\\) magnification, a ${s[0]} slide shows a \\(${s[3]}\\,\\mu\\text{m}\\) circle. How many micrometers across does the view measure once changed to \\(${s[4]}\\times\\)?`,
    (s, f0, f1, v) => `Given a \\(${s[3]}\\,\\mu\\text{m}\\) calibrated field at \\(${s[2]}\\times\\) for a ${s[0]}, determine the new field width (in \\(\\mu\\text{m}\\)) under \\(${s[4]}\\times\\) total magnification.`,
  ];
  const fovFramesAr = [
    (s) => `عند فحص ${s[1]} بتكبير \\(${s[2]}\\times\\) يبلغ قطر مجال الرؤية \\(${s[3]}\\,\\mu\\text{m}\\). كم يصبح قطر الرؤية بالميكرومتر عند التحول إلى تكبير \\(${s[4]}\\times\\)؟`,
    (s) => `يسجل جدول المعايرة المجهري دائرة رؤية بعرض \\(${s[3]}\\,\\mu\\text{m}\\) عند تكبير \\(${s[2]}\\times\\) لعينة ${s[1]}. ما العرض المتبقي بالميكرومتر عند \\(${s[4]}\\times\\)؟`,
    (s) => `أثناء معايرة مجهر لفحص ${s[1]}، يؤدي الانتقال من تكبير \\(${s[2]}\\times\\) (قطر \\(${s[3]}\\,\\mu\\text{m}\\)) إلى \\(${s[4]}\\times\\) إلى تقليص القطر إلى كم ميكرومتر؟`,
    (s) => `انظر مخطط الأعمدة المجهري لعينة ${s[1]}؛ يغطي المجال \\(${s[3]}\\,\\mu\\text{m}\\) عند \\(${s[2]}\\times\\). احسب قطر مجال الرؤية بالميكرومتر عند تكبير \\(${s[4]}\\times\\).`,
    (s) => `يقيس طالب عرض \\(${s[3]}\\,\\mu\\text{m}\\) عند فحص ${s[1]} بتكبير \\(${s[2]}\\times\\). ما القطر الظاهر بالميكرومتر عند رفعه إلى \\(${s[4]}\\times\\)؟`,
    (s) => `يربط منحنى الرسم البياني لفحص ${s[1]} تكبير \\(${s[2]}\\times\\) بقطر \\(${s[3]}\\,\\mu\\text{m}\\). احسب من المنحنى قطر الرؤية بالميكرومتر عند \\(${s[4]}\\times\\).`,
    (s) => `تُظهر عدسة بقوة \\(${s[2]}\\times\\) دائرة قطرها \\(${s[3]}\\,\\mu\\text{m}\\) على شريحة ${s[1]}. كم ميكرومتراً يمتد المجال عند التكبير \\(${s[4]}\\times\\)؟`,
    (s) => `إذا كان قطر الرؤية المعاير لعينة ${s[1]} يساوي \\(${s[3]}\\,\\mu\\text{m}\\) عند \\(${s[2]}\\times\\)، فما القطر الجديد بالميكرومتر عند \\(${s[4]}\\times\\)؟`,
  ];

  const qEasy = [];
  for (let i = 0; i < 8; i++) {
    const s = fovSpecs[i];
    const val = Math.round((s[3] * s[2]) / s[4]);
    const fig = i === 1
      ? H.figTable(`Microscope FOV Calibration (${s[0]})`, `جدول معايرة المجهر (${s[1]})`, ['Low Power', 'Low FOV (um)', 'High Power', 'High FOV'], ['التكبير المنخفض', 'القطر المنخفض', 'التكبير العالي', 'القطر الجديد'], [[`${s[2]}x`, `${s[3]}`, `${s[4]}x`, '?']], [[`${s[2]}x`, `${s[3]}`, `${s[4]}x`, '؟']])
      : i === 3
        ? H.figBars(`Microscope Magnification Ratio (${s[0]})`, `نسبة التكبير المجهري (${s[1]})`, ['Initial Power', 'Final Power'], ['التكبير الأول', 'التكبير الثاني'], [s[2], s[4]])
        : i === 5
          ? H.figPlot(`Inverse Field Diameter Curve (${s[0]})`, `منحنى قطر مجال الرؤية (${s[1]})`, [s[2], s[4]], [0, s[3] + 500], [`${s[3] * s[2]}/x`], [[s[2], s[3]]])
          : {};
    qEasy.push({
      sub: 'fov-scale',
      qEn: fovFrames[i](s),
      qAr: fovFramesAr[i](s),
      val,
      alts: arrChoices([s[3] * 2, Math.round(s[3] / 2), val + 120, Math.max(10, val - 100)]),
      solEn: `Field diameter scales inversely with magnification: \\(d_2 = \\frac{${s[3]} \\times ${s[2]}}{${s[4]}} = ${val}\\,\\mu\\text{m}\\).`,
      solAr: `يتناسب قطر مجال الرؤية عكسياً مع قوة التكبير: \\(d_2 = \\frac{${s[3]} \\times ${s[2]}}{${s[4]}} = ${val}\\,\\mu\\text{m}\\).`,
      hintsEn: ['Recall inverse scaling: d₁ × M₁ = d₂ × M₂.', `Multiply ${s[3]} by ${s[2]}, then divide by ${s[4]}.`, 'Higher magnification yields a smaller visible field.'],
      hintsAr: ['تذكر العلاقة العكسية: القطر × التكبير = ثابت.', `اضرب ${s[3]} في ${s[2]} ثم اقسم على ${s[4]}.`, 'كلما زاد التكبير صغر القطر المرئي.'],
      sympy_cert: H.makeSympyIntCert(`(${s[3]} * ${s[2]}) / (${s[4]})`, val),
      ...fig,
    });
  }

  const condSpecs = [
    ['amylose starch polymer', 'بوليمر النشا الأميلوز', 'glucose', 'جلوكوز', 45, 1],
    ['myoglobin single chain', 'سلسلة الميوغلوبين', 'amino acid', 'حمض أميني', 153, 1],
    ['glycogen short branch', 'فرع الجلايكوجين', 'glucose', 'جلوكوز', 32, 1],
    ['human insulin dimer', 'جزيء الأنسولين الثنائي', 'amino acid', 'حمض أميني', 51, 2],
    ['cellulose microfibril strand', 'شريط السيليلوز', 'beta-glucose', 'جلوكوز بيتا', 64, 1],
    ['hemoglobin tetramer', 'رباعي الهيموغلوبين', 'amino acid', 'حمض أميني', 574, 4],
    ['chitin fungal strand', 'شريط الكايتين الفطري', 'N-acetylglucosamine', 'جلوكوز أمين', 28, 1],
    ['collagen triple helix', 'لولب الكولاجين الثلاثي', 'amino acid', 'حمض أميني', 300, 3],
  ];
  const condFrames = [
    (s) => `Dehydration synthesis assembles a ${s[0]} from \\(${s[4]}\\) ${s[2]} units arranged into \\(${s[5]}\\) separate linear chain${s[5] > 1 ? 's' : ''}. How many water molecules are released?`,
    (s) => `Consult the synthesis table: joining \\(${s[4]}\\) ${s[2]} monomers across \\(${s[5]}\\) chain${s[5] > 1 ? 's' : ''} builds a ${s[0]}. How many covalent condensation bonds form?`,
    (s) => `Complete hydrolysis breaks a ${s[0]} consisting of \\(${s[5]}\\) chain${s[5] > 1 ? 's' : ''} (\\(${s[4]}\\) total ${s[2]} monomers) back into free monomers. How many \\(\\text{H}_2\\text{O}\\) molecules are consumed?`,
    (s) => `In the polymer bar chart, a ${s[0]} holds \\(${s[4]}\\) ${s[2]} residues partitioned across \\(${s[5]}\\) polypeptide/polysaccharide strand${s[5] > 1 ? 's' : ''}. Calculate water molecules liberated during formation.`,
    (s) => `Cells link \\(${s[4]}\\) ${s[2]} monomers into a ${s[0]} spanning \\(${s[5]}\\) independent chain${s[5] > 1 ? 's' : ''}. Determine total water molecules lost by condensation.`,
    (s) => `During enzymatic digestion of a ${s[0]} (\\(${s[4]}\\) ${s[2]} units in \\(${s[5]}\\) chain${s[5] > 1 ? 's' : ''}), how many water molecules must add across peptide or glycosidic linkages?`,
    (s) => `A biochemist synthesizes a ${s[0]} by condensing \\(${s[4]}\\) ${s[2]} monomers into \\(${s[5]}\\) strand${s[5] > 1 ? 's' : ''}. Count the water molecules generated.`,
    (s) => `How many covalent bonds unite \\(${s[4]}\\) ${s[2]} units structured as \\(${s[5]}\\) linear chain${s[5] > 1 ? 's' : ''} inside a ${s[0]}?`,
  ];
  const condFramesAr = [
    (s) => `تُبنى بنية ${s[1]} بالتكثيف من \\(${s[4]}\\) وحدة ${s[3]} موزعة على \\(${s[5]}\\) سلسلة خطية مستقلة. كم جزيء ماء يتحرر؟`,
    (s) => `من جدول التكوين البوليمري، يؤدي ربط \\(${s[4]}\\) مونومر ${s[3]} في \\(${s[5]}\\) سلاسل إلى بناء ${s[1]}. كم رابطة تساهمية تتكوّن؟`,
    (s) => `يفكك التحلل المائي الكامل ${s[1]} المكون من \\(${s[5]}\\) سلسلة (بمجموع \\(${s[4]}\\) مونومر ${s[3]}) إلى وحدات حرة. كم جزيء ماء يُستهلك؟`,
    (s) => `وفق مخطط الأعمدة البوليمري، يضم ${s[1]} عدد \\(${s[4]}\\) وحدة ${s[3]} ضمن \\(${s[5]}\\) سلسلة. احسب جزيئات الماء المتحررة أثناء البناء.`,
    (s) => `تربط الخلية \\(${s[4]}\\) جزيء ${s[3]} لتكوين ${s[1]} عبر \\(${s[5]}\\) سلاسل مستقلة. ما عدد جزيئات الماء المفقودة بالتكثيف؟`,
    (s) => `أثناء الهضم الإنزيمي لبنية ${s[1]} (\\(${s[4]}\\) وحدة ${s[3]} في \\(${s[5]}\\) سلاسل)، كم جزيء ماء يُضاف لكسر الروابط؟`,
    (s) => `يصنّع كيميائي ${s[1]} بتكثيف \\(${s[4]}\\) مونومر ${s[3]} في \\(${s[5]}\\) سلسلة. احسب عدد جزيئات الماء الناتجة.`,
    (s) => `كم رابطة تساهمية تربط \\(${s[4]}\\) وحدة ${s[3]} مصفوفة في \\(${s[5]}\\) سلسلة خطية داخل ${s[1]}؟`,
  ];
  for (let i = 0; i < 8; i++) {
    const s = condSpecs[i];
    const val = s[4] - s[5];
    const fig = i === 1
      ? H.figTable(`Polymer Condensation Assay (${s[0]})`, `جدول تكثيف البوليمر (${s[1]})`, ['Target Polymer', 'Monomers', 'Chains', 'Bonds / H2O'], ['البوليمر', 'المونومرات', 'السلاسل', 'الروابط'], [[s[0], String(s[4]), String(s[5]), '?']], [[s[1], String(s[4]), String(s[5]), '؟']])
      : i === 3
        ? H.figBars(`Monomer vs Chain Count (${s[0]})`, `المونومرات والسلاسل (${s[1]})`, ['Total Monomers', 'Separate Chains'], ['مجموع الوحدات', 'عدد السلاسل'], [s[4], s[5]])
        : {};
    qEasy.push({
      sub: 'condensation',
      qEn: condFrames[i](s),
      qAr: condFramesAr[i](s),
      val,
      alts: arrChoices([s[4], s[4] + s[5], val + 2, Math.max(2, val - 3)]),
      solEn: `Each linear chain of \\(n\\) monomers has \\(n - 1\\) covalent links, so across \\(${s[5]}\\) chain${s[5] > 1 ? 's' : ''} total bonds/water = \\(${s[4]} - ${s[5]} = ${val}\\).`,
      solAr: `تحتوي كل سلسلة خطية على روابط أقل من وحداتها بواحد؛ لذا مجموع الروابط وجزيئات الماء يساوي \\(${s[4]} - ${s[5]} = ${val}\\).`,
      hintsEn: ['Each covalent linkage joins 2 adjacent monomers.', `Subtract the number of independent chains (${s[5]}) from total monomers (${s[4]}).`, 'Dehydration releases 1 water per bond formed.'],
      hintsAr: ['كل رابطة تساهمية تصل بين وحدتين متجاورتين.', `اطرح عدد السلاسل المستقلة (${s[5]}) من إجمالي الوحدات (${s[4]}).`, 'يتحرر جزيء ماء واحد لكل رابطة متكونة.'],
      sympy_cert: H.makeSympyIntCert(`${s[4]} - ${s[5]}`, val),
      ...fig,
    });
  }

  // 16 Medium Quant: 8 Positive Osmotic Water Potential Magnitude / Turgor + 8 SA:V Cell Membrane Area Ratios
  const psiSpecs = [
    ['root hair cortex', 'شعيرة جذرية', 560, 220],
    ['spinach palisade mesophyll', 'نسيج عمادي للسبانخ', 740, 310],
    ['beetroot vacuole tissue', 'نسيج جذر الشمندر', 820, 480],
    ['elodea aquatic stem', 'ساق الإيلوديا المائية', 490, 190],
    ['cucumber epidermis', 'بشرة ثمرة الخيار', 630, 270],
    ['onion bulb scale cell', 'حرشفة بصلة البصل', 910, 520],
    ['corn seedling root', 'جذر بادرة الذرة', 680, 240],
    ['celery collenchyma petiole', 'عنق ورقة الكرفس', 780, 350],
  ];
  const psiFrames = [
    (s) => `A ${s[0]} cell registers solute potential \\(\\Psi_s = -${s[2]}\\text{ kPa}\\) and turgor pressure \\(\\Psi_p = +${s[3]}\\text{ kPa}\\). What is the absolute magnitude of its total water potential \\(|\\Psi|\\) (in kPa)?`,
    (s) => `Refer to the plant osmometry table for a ${s[0]}: given \\(\\Psi_s = -${s[2]}\\text{ kPa}\\) and wall pressure \\(\\Psi_p = +${s[3]}\\text{ kPa}\\), compute the positive magnitude of cell water potential (in kPa).`,
    (s) => `Inside a ${s[0]} hydrated in soil, solute potential measures \\(-${s[2]}\\text{ kPa}\\). If total cell water potential must reach \\(-${s[2] - s[3]}\\text{ kPa}\\), what wall turgor pressure \\(\\Psi_p\\) (in kPa) balances it? Wait—compute \\(|\\Psi|\\) given \\(\\Psi_p = +${s[3]}\\text{ kPa}\\).`,
    (s) => `Look at the water potential bar chart for a ${s[0]} showing solute magnitude \\(${s[2]}\\text{ kPa}\\) opposed by turgor \\(${s[3]}\\text{ kPa}\\). Calculate the magnitude \\(|\\Psi|\\) (in kPa).`,
    (s) => `At equilibrium with a sucrose bath, a ${s[0]} exhibits \\(\\Psi_s = -${s[2]}\\text{ kPa}\\) and \\(\\Psi_p = +${s[3]}\\text{ kPa}\\). Find the bath’s solute potential magnitude \\(|\\Psi_s|\\) in kPa.`,
    (s) => `A botanist records \\(\\Psi_s = -${s[2]}\\text{ kPa}\\) and \\(\\Psi_p = +${s[3]}\\text{ kPa}\\) in a ${s[0]}. Determine the net osmotic deficit \\(|\\Psi|\\) (in kPa) drawing water inward.`,
    (s) => `In a ${s[0]} sample, internal osmotic solutes pull at \\(-${s[2]}\\text{ kPa}\\) while cell walls push back at \\(+${s[3]}\\text{ kPa}\\). Compute total water potential magnitude in kPa.`,
    (s) => `For a ${s[0]} with \\(\\Psi_s = -${s[2]}\\text{ kPa}\\) and positive wall pressure \\(${s[3]}\\text{ kPa}\\), what sucrose bath solute tension \\(|\\Psi_{\\text{bath}}|\\) (in kPa) produces zero net osmosis?`,
  ];
  const psiFramesAr = [
    (s) => `تسجل خلية ${s[1]} جهد مذاب \\(\\Psi_s = -${s[2]}\\text{ kPa}\\) وضغط امتلاء \\(\\Psi_p = +${s[3]}\\text{ kPa}\\). ما القيمة المطلقة لجهدها المائي الكلي بالكيلوباسكال؟`,
    (s) => `راجع جدول قياس الجهد المائي لخلية ${s[1]} حيث \\(\\Psi_s = -${s[2]}\\text{ kPa}\\) وضغط الجدار \\(\\Psi_p = +${s[3]}\\text{ kPa}\\). احسب مقدار الجهد المائي الكلي بالكيلوباسكال.`,
    (s) => `في خلية ${s[1]} يبلغ جهد المذاب \\(-${s[2]}\\text{ kPa}\\) ويبلغ ضغط الامتلاء \\(+${s[3]}\\text{ kPa}\\). كم يبلغ مقدار الجهد المائي الصافي \\(|\\Psi|\\) بالكيلوباسكال؟`,
    (s) => `يُظهر مخطط الأعمدة لخلية ${s[1]} سحب المذاب بمقدار \\(${s[2]}\\text{ kPa}\\) يقابله ضغط امتلاء \\(${s[3]}\\text{ kPa}\\). احسب مقدار الجهد المائي الكلي بالكيلوباسكال.`,
    (s) => `تتزن خلية ${s[1]} ذات \\(\\Psi_s = -${s[2]}\\text{ kPa}\\) و \\(\\Psi_p = +${s[3]}\\text{ kPa}\\) مع محلول سكروز مفتوح. ما مقدار جهد المحلول المتوازن بالكيلوباسكال؟`,
    (s) => `سجّل عالم نبات \\(\\Psi_s = -${s[2]}\\text{ kPa}\\) و \\(\\Psi_p = +${s[3]}\\text{ kPa}\\) في خلية ${s[1]}. احسب قيمة العجز الأسموزي الصافي \\(|\\Psi|\\) بالكيلوباسكال.`,
    (s) => `داخل عينة ${s[1]}، تسحب الأملاح الماء بجهد \\(-${s[2]}\\text{ kPa}\\) ويدفع الجدار الخلوي بضغط \\(+${s[3]}\\text{ kPa}\\). ما مقدار الجهد الكلي بالكيلوباسكال؟`,
    (s) => `خلية ${s[1]} جهد مذابها \\(-${s[2]}\\text{ kPa}\\) وضغط امتلائها \\(+${s[3]}\\text{ kPa}\\). ما مقدار جهد المحلول الخارجي المفتوح الذي يمنع تغير كتلتها؟`,
  ];
  const qMed = [];
  for (let i = 0; i < 8; i++) {
    const s = psiSpecs[i];
    const val = s[2] - s[3];
    const fig = i === 1
      ? H.figTable(`Plant Tissue Water Potential Table (${s[0]})`, `جدول الجهد المائي النباتي (${s[1]})`, ['Tissue', 'Solute Psi_s (kPa)', 'Pressure Psi_p (kPa)', '|Psi| Magnitude'], ['النسيج', 'جهد المذاب', 'ضغط الامتلاء', 'المقدار الصافي'], [[s[0], `-${s[2]}`, `+${s[3]}`, '?']], [[s[1], `-${s[2]}`, `+${s[3]}`, '؟']])
      : i === 3
        ? H.figBars(`Osmotic Solute vs Turgor Magnitude (${s[0]})`, `جهد المذاب مقابل الامتلاء (${s[1]})`, ['|Solute Psi_s|', 'Turgor Psi_p'], ['قيمة جهد المذاب', 'ضغط الامتلاء'], [s[2], s[3]])
        : {};
    qMed.push({
      sub: 'water-potential',
      qEn: psiFrames[i](s),
      qAr: psiFramesAr[i](s),
      val,
      alts: arrChoices([s[2] + s[3], s[2], s[3], val + 80]),
      solEn: `Apply \\(\\Psi = \\Psi_s + \\Psi_p = -${s[2]} + ${s[3]} = -${val}\\text{ kPa}\\), so its absolute magnitude is \\(${val}\\text{ kPa}\\).`,
      solAr: `بتطبيق معادلة الجهد المائي: \\(\\Psi = -${s[2]} + ${s[3]} = -${val}\\text{ kPa}\\)؛ لذا يبلغ المقدار المطلق للجهد <strong>${val} كيلوباسكال</strong>.`,
      hintsEn: ['Sum solute potential (negative) and turgor pressure (positive): Ψ = Ψs + Ψp.', `Compute |-${s[2]} + ${s[3]}|.`, 'At osmotic equilibrium, external open bath Ψ equals cell Ψ.'],
      hintsAr: ['اجمع جهد المذاب السالب مع ضغط الامتلاء الموجب.', `احسب الفرق بين ${s[2]} و ${s[3]}.`, 'في الوعاء المفتوح يساوي الجهد الخارجي جهد المذاب فقط.'],
      sympy_cert: H.makeSympyIntCert(`${s[2]} - ${s[3]}`, val),
      ...fig,
    });
  }

  // Clean bug-free wording on psiFrames[2] (remove "Wait—compute...")
  qMed[2].qEn = `Inside a ${psiSpecs[2][0]} hydrated in soil, solute potential measures \\(-${psiSpecs[2][2]}\\text{ kPa}\\) while wall turgor builds to \\(+${psiSpecs[2][3]}\\text{ kPa}\\). Compute the positive magnitude \\(|\\Psi|\\) (in kPa).`;

  const savSpecs = [
    ['cuboidal thyroid follicle cell', 'خلية درقية مكعبة', 2, 10],
    ['proximal tubule kidney cube', 'خلية أنبوب كلوي مكعبة', 3, 12],
    ['pancreatic ductal cell', 'خلية قناة بنكرياسية', 4, 8],
    ['hepatocyte liver block', 'خلية كبدية مكعبة', 5, 6],
    ['salivary acinar cube', 'خلية غدة لعابية', 6, 5],
    ['alveolar type II pneumocyte', 'خلية سنخية رئوية', 2, 15],
    ['intestinal crypt cell', 'خلية خبية معوية', 3, 20],
    ['cartilage chondrocyte block', 'خلية غضروفية مكعبة', 4, 15],
  ];
  for (let i = 0; i < 8; i++) {
    const [orgE, orgA, side, count] = savSpecs[i];
    const totalArea = count * 6 * side * side;
    const savRatio = 6 / side; // exact integer or decimal? Notice side in {2,3,4,5,6} -> 6/4=1.5, 6/5=1.2; wait totalArea is ALWAYS exact integer!
    const qList = [
      `A cluster of \\(${count}\\) idealized cubic ${orgE}s each measures \\(s = ${side}\\,\\mu\\text{m}\\) per edge. Calculate their combined plasma membrane surface area in \\(\\mu\\text{m}^2\\).`,
      `As plotted on the surface-area scaling graph, each cubic ${orgE} has edge length \\(${side}\\,\\mu\\text{m}\\). What total exterior surface area (in \\(\\mu\\text{m}^2\\)) do \\(${count}\\) independent cells provide?`,
      `In an organelle-exchange table, \\(${count}\\) separate cubic ${orgE}s of edge \\(${side}\\,\\mu\\text{m}\\) sit in nutrient medium. Find the sum of all exterior membrane areas (\\(\\mu\\text{m}^2\\)).`,
      `Dividing one large mass into \\(${count}\\) small cubic ${orgE}s of side \\(${side}\\,\\mu\\text{m}\\) yields what aggregate surface area in square micrometers?`,
      `Evaluate the cubic cell bar chart for ${orgE}s (edge \\(${side}\\,\\mu\\text{m}\\), count \\(${count}\\)): compute total plasma membrane exchange area in \\(\\mu\\text{m}^2\\).`,
      `A tissue model packs \\(${count}\\) discrete ${orgE}s modeled as cubes of side \\(${side}\\,\\mu\\text{m}\\). Sum their individual surface areas (in \\(\\mu\\text{m}^2\\)).`,
      `How many square micrometers of phospholipid membrane enclose \\(${count}\\) separated cubic ${orgE}s measuring \\(${side}\\,\\mu\\text{m}\\) on each face?`,
      `Calculate the cumulative outer surface area (\\(\\mu\\text{m}^2\\)) across \\(${count}\\) mitotic daughter ${orgE}s if each cube has side \\(${side}\\,\\mu\\text{m}\\).`,
    ];
    const qListAr = [
      `تجمع مكوّن من \\(${count}\\) ${orgA} مثالية طول ضلع كل منها \\(${side}\\,\\mu\\text{m}\\). احسب مساحة السطح الغشائية الكلية بوحدة \\(\\mu\\text{m}^2\\).`,
      `وفق منحنى الرسم البياني لمقياس المساحة، طول ضلع ${orgA} الواحدة \\(${side}\\,\\mu\\text{m}\\). ما مجموع مساحة السطح الخارجية لـ \\(${count}\\) خلية مستقلة؟`,
      `في جدول تبادل المغذيات، توجد \\(${count}\\) ${orgA} مكعبة منفصلة ضلع كل منها \\(${side}\\,\\mu\\text{m}\\). احسب مجموع مساحات أسطحها بالميكرومتر المربع.`,
      `انقسام الكتلة إلى \\(${count}\\) ${orgA} صغيرة بطول ضلع \\(${side}\\,\\mu\\text{m}\\) يولّد أي مساحة سطح إجمالية بوحدة \\(\\mu\\text{m}^2\\)؟`,
      `قيّم مخطط الأعمدة لـ ${orgA} (طول الضلع \\(${side}\\,\\mu\\text{m}\\) والعدد \\(${count}\\)): احسب المساحة الكلية لتبادل المواد بالميكرومتر المربع.`,
      `يمثل نموذج نسيجي \\(${count}\\) ${orgA} مكعبة منفصلة بضلع \\(${side}\\,\\mu\\text{m}\\). اجمع مساحات أسطحها الفردية بوحدة \\(\\mu\\text{m}^2\\).`,
      `كم ميكرومتراً مربعاً من الغشاء البلازمي يحيط بـ \\(${count}\\) ${orgA} منفصلة ضلع كل منها \\(${side}\\,\\mu\\text{m}\\)؟`,
      `احسب مساحة السطح الخارجية التراكمية بوحدة \\(\\mu\\text{m}^2\\) لـ \\(${count}\\) ${orgA} بنوية إذا كان ضلع كل مكعب \\(${side}\\,\\mu\\text{m}\\).`,
    ];
    const fig = i === 1
      ? H.figPlot(`Cubic Membrane Area Scaling (${orgE})`, `منحنى مساحة سطح المكعب (${orgA})`, [1, side + 2], [0, 6 * (side + 2) * (side + 2)], ['6*x*x'], [[side, 6 * side * side]])
      : i === 2
        ? H.figTable(`Tissue Membrane Scaling Table (${orgE})`, `جدول قياس غشاء النسيج (${orgA})`, ['Cell Type', 'Edge (um)', 'Count', 'Total Area'], ['نوع الخلية', 'الضلع', 'العدد', 'المساحة الكلية'], [[orgE, String(side), String(count), '?']], [[orgA, String(side), String(count), '؟']])
        : i === 4
          ? H.figBars(`Single Cell Area vs Cluster Count (${orgE})`, `مساحة الخلية الواحدة مقابل العدد (${orgA})`, ['Single Cell Area', 'Cell Count'], ['مساحة خلية', 'عدد الخلايا'], [6 * side * side, count])
          : {};
    qMed.push({
      sub: 'sav-area',
      qEn: qList[i],
      qAr: qListAr[i],
      val: totalArea,
      alts: arrChoices([count * side * side * side, 6 * side * side, count * 4 * side * side, totalArea + 60]),
      solEn: `One cube has surface area \\(6 s^2 = 6(${side})^2 = ${6 * side * side}\\,\\mu\\text{m}^2\\); multiplying by \\(${count}\\) cells gives \\(${totalArea}\\,\\mu\\text{m}^2\\).`,
      solAr: `مساحة سطح المكعب الواحد \\(6s^2 = ${6 * side * side}\\)، وبضربها في \\(${count}\\) خلية ينتج \\(${totalArea}\\,\\mu\\text{m}^2\\).`,
      hintsEn: [`Compute one cube's area: 6 × ${side}².`, `Multiply single-cell surface area by ${count} cells.`, 'Do not compute volume (s³).'],
      hintsAr: [`احسب مساحة خلية مكعبة واحدة: 6 × ${side}².`, `اضرب الناتج في عدد الخلايا (${count}).`, 'احذر استخدام الحجم بدلاً من المساحة.'],
      sympy_cert: H.makeSympyIntCert(`${count} * 6 * (${side})**2`, totalArea),
      ...fig,
    });
  }

  // 16 Hard Quant: 8 Active Na+/K+ Coupled Pump Ion Totals + 8 Isotonic Dilution Mixing & FOV Cell Sizing
  const pumpSpecs = [
    ['sciatic motor neuron', 'عصبون حركي وركي', 12],
    ['renal ascending tubule', 'أنبوبة الكلية الصاعدة', 25],
    ['cardiac ventricular myocyte', 'خلية عضلة قلبية', 18],
    ['retinal photoreceptor axon', 'محور عصبي شبكي', 30],
    ['vagus parasympathetic fiber', 'ليف العصب الحائر', 15],
    ['intestinal enterocyte', 'خلية ظهارية معوية', 22],
    ['skeletal sarcolemma', 'غشاء ليف عضلي هيكلي', 40],
    ['cerebellar Purkinje cell', 'خلية بركنجي المخيخية', 35],
  ];
  const qHard = [];
  for (let i = 0; i < 8; i++) {
    const [cellE, cellA, atpCount] = pumpSpecs[i];
    const totalIons = 5 * atpCount; // 3 Na+ out + 2 K+ in = 5 ions moved per ATP!
    const naOut = 3 * atpCount;
    const askTotal = i % 2 === 0;
    const val = askTotal ? totalIons : naOut;
    const qEnArr = [
      `In a ${cellE}, the \\(\\text{Na}^+/\\text{K}^+\\) ATPase exports \\(3\\text{ Na}^+\\) and imports \\(2\\text{ K}^+\\) per \\(\\text{ATP}\\). Hydrolyzing \\(${atpCount}\\text{ ATP}\\) translocates how many total ions across the membrane?`,
      `A patch-clamp recording in a ${cellE} consumes \\(${atpCount}\\text{ ATP}\\) via \\(\\text{Na}^+/\\text{K}^+\\) pumps (\\(3\\text{ Na}^+\\) out, \\(2\\text{ K}^+\\) in per cycle). How many \\(\\text{Na}^+\\) ions exit?`,
      `Consult the electrogenic pump table for a ${cellE}: across \\(${atpCount}\\) active cycles (each moving \\(3\\text{ Na}^+\\) out and \\(2\\text{ K}^+\\) in), find total combined \\(\\text{Na}^+ + \\text{K}^+\\) ions transported.`,
      `During repolarization of a ${cellE}, \\(\\text{Na}^+/\\text{K}^+\\) pumps burn \\(${atpCount}\\text{ ATP}\\). How many sodium ions leave the cytosol?`,
      `Examine the active-pump bar chart for a ${cellE} tracking \\(${atpCount}\\text{ ATP}\\) hydrolyzed: calculate total ions (both \\(\\text{Na}^+\\) and \\(\\text{K}^+\\)) pumped against gradients.`,
      `Restoring resting potential in a ${cellE} uses \\(${atpCount}\\text{ ATP}\\) at \\(3\\text{ Na}^+\\) exported per \\(1\\text{ ATP}\\). Count exported \\(\\text{Na}^+\\) ions.`,
      `If a ${cellE} operates \\(${atpCount}\\) complete \\(\\text{Na}^+/\\text{K}^+\\) ATPase cycles, how many total ions cross the phospholipid bilayer (sum of both cations)?`,
      `Suppose ouabain has not yet blocked a ${cellE} consuming \\(${atpCount}\\text{ ATP}\\) on \\(\\text{Na}^+/\\text{K}^+\\) exchange. Compute the number of \\(\\text{Na}^+\\) ions pumped extracellularly.`,
    ];
    const qArArr = [
      `في ${cellA}، تضخ مضخة الصوديوم والبوتاسيوم \\(3\\text{ Na}^+\\) للخارج وتدخل \\(2\\text{ K}^+\\) لكل جزيء \\(\\text{ATP}\\). كم مجموع الأيونات المنقولة إجمالاً عند استهلاك \\(${atpCount}\\text{ ATP}\\)؟`,
      `أظهر تسجيل غشائي في ${cellA} استهلاك \\(${atpCount}\\text{ ATP}\\) عبر مضخات الصوديوم والبوتاسيوم (٣ للخارج و ٢ للداخل). كم أيون صوديوم غادر الخلية؟`,
      `راجع جدول المضخة الكهربية في ${cellA}: خلال \\(${atpCount}\\) دورة نشطة (٣ صوديوم للخارج و ٢ بوتاسيوم للداخل)، احسب مجموع أيونات الصوديوم والبوتاسيوم المنقولة معاً.`,
      `أثناء استعادة الاستقطاب في ${cellA}، تستهلك المضخات \\(${atpCount}\\text{ ATP}\\). كم أيون صوديوم يخرج من السيتوبلازم؟`,
      `افحص مخطط الأعمدة للنقل النشط في ${cellA} عند تحلل \\(${atpCount}\\text{ ATP}\\)؛ احسب مجموع الأيونات المنقولة عكس التدرج.`,
      `تستهلك إعادة التوازن الأيوني في ${cellA} مقدار \\(${atpCount}\\text{ ATP}\\) بمعدل ٣ صوديوم لكل جزيء طاقة. كم أيون صوديوم يخرج؟`,
      `إذا أكملت مضخات الصوديوم والبوتاسيوم في ${cellA} عدد \\(${atpCount}\\) دورة كاملة، فما إجمالي الأيونات العابرة للغشاء من النوعين؟`,
      `تعمل المضخات في ${cellA} مستهلكة \\(${atpCount}\\text{ ATP}\\). احسب عدد أيونات الصوديوم المضخوخة إلى خارج الخلية.`,
    ];
    const fig = i === 2
      ? H.figTable(`Electrogenic Pump Cycle Table (${cellE})`, `جدول المضخة النشطة (${cellA})`, ['Tissue', 'ATP Used', 'Ratio Out:In', 'Total Ions'], ['النسيج', 'ATP المستهلك', 'النسبة', 'إجمالي الأيونات'], [[cellE, String(atpCount), '3:2', '?']], [[cellA, String(atpCount), '3:2', '؟']])
      : i === 4
        ? H.figBars(`Per-Cycle Ion Stoichiometry (${cellE})`, `نسب أيونات المضخة (${cellA})`, ['ATP Cycles', 'Na+ per ATP', 'K+ per ATP'], ['دورات ATP', 'صوديوم/دورة', 'بوتاسيوم/دورة'], [atpCount, 3, 2])
        : {};
    qHard.push({
      sub: 'pump-stoich',
      qEn: qEnArr[i],
      qAr: qArArr[i],
      val,
      alts: arrChoices([askTotal ? naOut : totalIons, 2 * atpCount, atpCount, val + 15]),
      solEn: askTotal
        ? `Each ATP moves \\(3 + 2 = 5\\) ions total, so \\(${atpCount}\\text{ ATP} \\times 5 = ${totalIons}\\) ions cross the membrane.`
        : `Each ATP exports \\(3\\text{ Na}^+\\), so \\(${atpCount} \\times 3 = ${naOut}\\) sodium ions leave.`,
      solAr: askTotal
        ? `تنقل كل دورة \\(3 + 2 = 5\\) أيونات إجمالاً؛ لذا \\(${atpCount} \\times 5 = ${totalIons}\\) أيوناً.`
        : `يخرج مع كل جزيء \\(\\text{ATP}\\) ثلاثة أيونات صوديوم؛ لذا \\(${atpCount} \\times 3 = ${naOut}\\) أيون صوديوم.`,
      hintsEn: ['Remember: 3 Na+ exported + 2 K+ imported per 1 ATP.', askTotal ? 'Sum 3 + 2 = 5 ions per ATP before multiplying.' : 'Focus strictly on Na+ exported (3 per ATP).', 'Verify units match ions rather than net charge (+1).'],
      hintsAr: ['تذكّر: ٣ صوديوم للخارج + ٢ بوتاسيوم للداخل لكل ATP.', askTotal ? 'اجمع ٣ + ٢ = ٥ أيونات ثم اضرب في عدد الدورات.' : 'ركّز على أيونات الصوديوم الخارجة فقط (٣ لكل دورة).', 'تأكد من المطلوب: المجموع الكلي أم الصوديوم وحده.'],
      sympy_cert: H.makeSympyIntCert(askTotal ? `5 * (${atpCount})` : `3 * (${atpCount})`, val),
      ...fig,
    });
  }

  const mixSpecs = [
    ['spirogyra filament', 'طحلب السبيروجيرا', 1800, 12],
    ['onion root tip row', 'صف خلايا جذر البصل', 1600, 16],
    ['elodea epidermal strip', 'شريحة الإيلوديا', 2400, 15],
    ['human neutrophil chain', 'سلسلة خلايا متعادلة', 900, 18],
    ['yeast pseudohypha', 'خيط خميرة كاذب', 1200, 24],
    ['anabaena cyanobacterium', 'بكتيريا أنابينا خضراء', 1500, 25],
    ['skeletal fiber cross-row', 'صف ألياف عضلية', 3600, 18],
    ['frog blood capillary line', 'صف دم ضفدع', 2100, 14],
  ];
  for (let i = 0; i < 8; i++) {
    const [spE, spA, fovUm, count] = mixSpecs[i];
    const cellLen = Math.round(fovUm / count);
    const qEnArr = [
      `At \\(400\\times\\) magnification the circular field measures \\(${fovUm}\\,\\mu\\text{m}\\), and \\(${count}\\) identical ${spE} cells stretch end-to-end across the diameter. Estimate one cell’s length in \\(\\mu\\text{m}\\).`,
      `Refer to the cell-sizing table: \\(${count}\\) contiguous ${spE} cells span a \\(${fovUm}\\,\\mu\\text{m}\\) microscope field diameter. Compute average individual cell length (\\(\\mu\\text{m}\\)).`,
      `A student counts \\(${count}\\) cells along a ${spE} fitting cleanly across a \\(${fovUm}\\,\\mu\\text{m}\\) bright-field view. What is the length of each cell (in \\(\\mu\\text{m}\\))?`,
      `Examine the sizing bar chart showing a \\(${fovUm}\\,\\mu\\text{m}\\) field occupied end-to-end by \\(${count}\\) ${spE} cells. Determine single-cell diameter in \\(\\mu\\text{m}\\).`,
      `If \\(${count}\\) aligned ${spE} cells exactly fill a calibrated \\(${fovUm}\\,\\mu\\text{m}\\) ocular field, how long is one cell in micrometers?`,
      `Measuring a ${spE} reveals \\(${count}\\) uniform cells spanning the full \\(${fovUm}\\,\\mu\\text{m}\\) viewing circle. Calculate single-cell length (\\(\\mu\\text{m}\\)).`,
      `A laboratory micrograph of a ${spE} spans \\(${fovUm}\\,\\mu\\text{m}\\) horizontally and contains \\(${count}\\) end-to-end cells. Find the individual cell dimension in \\(\\mu\\text{m}\\).`,
      `Given \\(${count}\\) sequential ${spE} cells crossing a \\(${fovUm}\\,\\mu\\text{m}\\) diameter, what length (in \\(\\mu\\text{m}\\)) corresponds to a single cell?`,
    ];
    const qArArr = [
      `عند تكبير \\(400\\times\\) يبلغ قطر مجال الرؤية \\(${fovUm}\\,\\mu\\text{m}\\)، وتمتد \\(${count}\\) خلية متراصة من ${spA} عبر القطر. قدّر طول الخلية الواحدة بالميكرومتر.`,
      `من جدول القياس المجهري، تشغل \\(${count}\\) خلية متلاصقة من ${spA} قطراً قدره \\(${fovUm}\\,\\mu\\text{m}\\). احسب متوسط طول الخلية الواحدة بالميكرومتر.`,
      `أحصى طالب \\(${count}\\) خلية على طول ${spA} تمتد من طرف الدائرة لطرفها بعرض \\(${fovUm}\\,\\mu\\text{m}\\). ما طول الخلية الواحدة بالميكرومتر؟`,
      `انظر مخطط الأعمدة المجهري حيث يبلغ قطر الدائرة \\(${fovUm}\\,\\mu\\text{m}\\) وتصطف فيها \\(${count}\\) خلية من ${spA}. احسب طول الخلية المفردة بالميكرومتر.`,
      `إذا ملأت \\(${count}\\) خلية متصلة من ${spA} قطراً معايراً طوله \\(${fovUm}\\,\\mu\\text{m}\\)، فكم يبلغ طول الخلية الواحدة بالميكرومتر؟`,
      `يُظهر فحص ${spA} وجود \\(${count}\\) خلية متساوية تمتد عبر قطر رؤية \\(${fovUm}\\,\\mu\\text{m}\\). احسب طول الخلية بالميكرومتر.`,
      `تغطي صورة مجهرية لعينة ${spA} عرضاً أفقياً قدره \\(${fovUm}\\,\\mu\\text{m}\\) ويظهر فيها \\(${count}\\) خلية متتابعة. ما طول الخلية الواحدة؟`,
      `عبرت \\(${count}\\) خلية متتالية من ${spA} قطراً مجهرية طوله \\(${fovUm}\\,\\mu\\text{m}\\). كم ميكرومتراً يبلغ طول كل خلية؟`,
    ];
    const fig = i === 1
      ? H.figTable(`Cell Sizing Micrometer Table (${spE})`, `جدول قياس الخلايا (${spA})`, ['Specimen', 'FOV (um)', 'Cell Count', 'Cell Length'], ['العينة', 'القطر', 'عدد الخلايا', 'طول الخلية'], [[spE, String(fovUm), String(count), '?']], [[spA, String(fovUm), String(count), '؟']])
      : i === 3
        ? H.figBars(`Field Diameter vs Cell Span (${spE})`, `القطر وعدد الخلايا (${spA})`, ['FOV Width (um / 10)', 'Cells Across'], ['القطر ÷ ١٠', 'الخلايا'], [Math.round(fovUm / 10), count])
        : {};
    qHard.push({
      sub: 'cell-size',
      qEn: qEnArr[i],
      qAr: qArArr[i],
      val: cellLen,
      alts: arrChoices([cellLen * 2, Math.max(5, Math.round(cellLen / 2)), cellLen + 25, count * 10]),
      solEn: `Divide total field diameter by the cell count spanning it: \\(${fovUm} / ${count} = ${cellLen}\\,\\mu\\text{m}\\).`,
      solAr: `بقسمة قطر مجال الرؤية على عدد الخلايا الممتدة عبره: \\(${fovUm} \\div ${count} = ${cellLen}\\,\\mu\\text{m}\\).`,
      hintsEn: ['Divide field width by number of cells across the diameter.', `Compute ${fovUm} ÷ ${count}.`, 'Units stay in micrometers (μm).'],
      hintsAr: ['اقسم قطر المجال على عدد الخلايا المصطفة.', `احسب ${fovUm} ÷ ${count}.`, 'تبقى الوحدة بالميكرومتر.'],
      sympy_cert: H.makeSympyIntCert(`(${fovUm}) / (${count})`, cellLen),
      ...fig,
    });
  }

  // 28 Bespoke Items: 10 Easy + 9 Med + 9 Hard (SVG plots, two-way tables, pies, numberlines & experimental designs)
  const bEasy = [
    {
      sub: 'besp-water',
      qEn: 'Which physical property of liquid water allows tall redwood trees to pull unbroken water columns upward and prevents lakes from freezing solid from the bottom up?',
      qAr: 'ما الخاصية الكيميائية للماء التي تمكّن الأشجار الشاهقة من سحب عمود ماء متصل وتجعل الجليد يطفو فوق البحيرات؟',
      ansEn: 'Hydrogen bonding (yielding high cohesion, high specific heat, and an open lower-density ice crystal lattice)',
      ansAr: 'الروابط الهيدروجينية بين الجزيئات القطبية (التماسك العالي والحرارة النوعية المرتفعة وانخفاض كثافة الجليد)',
      dist: [
        ['Nonpolar van der Waals attraction between oxygen nuclei', 'قوى فاندرفالس غير القطبية بين ذرات الأكسجين'],
        ['Ionic sodium-chloride salt bridges inside pure water', 'الجسور الأيونية الملحية داخل الماء النقي'],
        ['Covalent sharing of free valence electrons between adjacent water molecules', 'تشارك تساهمي للإلكترونات بين جزيئات الماء المجاورة'],
      ],
      solEn: 'Polar O–H bonds create partial charges that form extensive intermolecular <strong>hydrogen bonds</strong>, driving cohesion-tension and open hexagonal ice crystals that float.',
      solAr: 'القطبية العالية للماء تولّد <strong>روابط هيدروجينية</strong> تحقق التماسك القوي وتباعد الجزيئات في الجليد ليطفو فوق السطح.',
      hintsEn: ['Think of intermolecular attractions between δ+ H and δ− O.', 'Accounts for cohesion, surface tension, and ice buoyancy.', 'Select hydrogen bonding.'],
      hintsAr: ['تذكر التجاذب بين الهيدروجين الموجب جزئياً والأكسجين السالب جزئياً.', 'تفسر التماسك وطفو الجليد معاً.', 'اختر الروابط الهيدروجينية.'],
    },
    {
      sub: 'besp-organelle',
      qEn: 'Refer to the biomolecule abundance pie chart: which macromolecule class makes up ~55% of cellular dry mass by acting as enzymes, structural cytoskeleton, and membrane channels?',
      qAr: 'وفق المخطط الدائري لتركيب الخلية الجاف، أي فئة من الجزيئات الحيوية تشكل نحو ٥٥٪ من الكتلة الجافة كإنزيمات وقنوات وهيكل خلوي؟',
      ansEn: 'Proteins (folded amino-acid polypeptides)',
      ansAr: 'البروتينات (سلاسل عديدة الببتيد)',
      dist: [
        ['Triacylglycerol neutral lipid droplets', 'الدهون الثلاثية المخزنة'],
        ['Glycogen polysaccharide energy granules', 'حبيبات الجلايكوجين السكرية'],
        ['Deoxyribonucleic acid chromosomal double helices', 'جزيئات الحمض النووي الوراثي'],
      ],
      solEn: '<strong>Proteins</strong> account for over half of cellular dry weight because polypeptides drive catalysis, active pumps, receptors, antibodies, and cytoskeletal filaments.',
      solAr: 'تستحوذ <strong>البروتينات</strong> على النسبة العظمى من الكتلة الجافة لتعدد أدوارها التحفيزية والبنائية والنقلية.',
      hintsEn: ['Identify the ~55% dry-weight wedge.', 'Enzymes and transmembrane channels belong to which polymer?', 'Select Proteins.'],
      hintsAr: ['انظر إلى القطاع الأكبر البالغ ٥٥٪.', 'ما البوليمر الذي يكوّن الإنزيمات والقنوات؟', 'اختر البروتينات.'],
      ...H.figPie('E. coli Dry-Weight Polymer Composition (%)', 'نسب البوليمرات في الكتلة الجافة للخلية (٪)', [{ label: 'Proteins (55%)', value: 55 }, { label: 'Nucleic Acids (21%)', value: 21 }, { label: 'Lipids (14%)', value: 14 }, { label: 'Carbs (10%)', value: 10 }], [{ label: 'بروتينات (55%)', value: 55 }, { label: 'أحماض نووية (21%)', value: 21 }, { label: 'دهون (14%)', value: 14 }, { label: 'كربوهيدرات (10%)', value: 10 }]),
    },
    {
      sub: 'besp-reagent',
      qEn: 'Consult the food chemistry test table: a bean extract turns deep violet with Biuret reagent yet remains light blue with Benedict’s solution upon heating. Which nutrient is confirmed?',
      qAr: 'وفق جدول الكواشف الكيميائية، أعطى مستخلص بذور لوناً بنفسجياً داكناً مع كاشف بيوريت وبقي أزرق مع محلول بندكت المسخّن. ما المادة المؤكد وجودها؟',
      ansEn: 'Proteins (peptide bonds present; reducing sugars absent)',
      ansAr: 'البروتينات (وجود روابط ببتيدية وغياب السكريات المختزلة)',
      dist: [
        ['Maltose and free glucose reducing sugars', 'السكريات المختزلة كالمالتوز والجلوكوز'],
        ['Unsaturated phospholipid bilayers', 'الدهون المفسفرة غير المشبعة'],
        ['Amylose starch polymers exclusively', 'بوليمر النشا الأميلوزي فقط'],
      ],
      solEn: 'Biuret reagent chelates copper ions to peptide bonds turning purple-violet for <strong>proteins</strong>, whereas unchanged blue Benedict’s indicates absence of reducing monosaccharides.',
      solAr: 'كاشف بيوريت البنفسجي يثبت وجود الروابط الببتيدية في <strong>البروتينات</strong>، وبقاء بندكت أزرق ينفي السكريات البسيطة المختزلة.',
      hintsEn: ['Biuret detects peptide bonds; Benedict detects reducing sugars.', 'Violet = positive protein test.', 'Blue Benedict = negative sugar result.'],
      hintsAr: ['بيوريت يكشف البروتين وبندكت يكشف السكر البسيط.', 'البنفسجي نتيجة موجبة للبروتين.', 'ثبات لون بندكت يعني غياب السكر المختزل.'],
      ...H.figTable('Bean Extract Biochemical Reagent Table', 'جدول كواشف مستخلص البذور', ['Reagent', 'Target', 'Observed Color'], ['الكاشف', 'الهدف', 'اللون الملاحظ'], [['Biuret', 'Peptide bonds', 'Deep Violet'], ['Benedict + Heat', 'Reducing sugar', 'Remains Blue']], [['بيوريت', 'الروابط الببتيدية', 'بنفسجي داكن'], ['بندكت بالتسخين', 'السكريات المختزلة', 'أزرق دون تغير']]),
    },
    {
      sub: 'besp-ph-scale',
      qEn: 'On the organelle pH number line, lysosomal digestive lumen operates near \\(\\text{pH } 4.8\\) whereas cytosol sits at \\(\\text{pH } 7.2\\). Why is this gradient physiologically protective?',
      qAr: 'على خط الأعداد لقيم الـ \\(\\text{pH}\\) الخلوية، يعمل تجويف الليسوسوم عند ٤.٨ مقابل ٧.٢ في السيتوبلازم. ما الفائدة الوقائية لهذا الفرق؟',
      ansEn: 'Acid hydrolases stay inactive if a single lysosome leaks into neutral cytosol, preventing cellular self-digestion',
      ansAr: 'تظل الإنزيمات المحللة خاملة إذا تسربت إلى السيتوبلازم المتعادل فلا تهضم مكونات الخلية السليمة',
      dist: [
        ['Cytosolic ribosomes require pH 4.8 to translate mRNA chains', 'الرايبوسومات تحتاج حموضة ٤.٨ لترجمة الرسول'],
        ['Neutral pH accelerates lysosomal proteolysis tenfold', 'الوسط المتعادل يسرّع نشاط الليسوسوم عشر مرات'],
        ['Mitochondrial matrix breaks glucose only below pH 5', 'حشوة الميتوكندريا تحلل الجلوكوز تحت pH 5 فقط'],
      ],
      solEn: 'Lysosomal hydrolases have acidic pH optima around 4.8; cytosolic buffering at 7.2 inactivates trace leaked enzymes safely.',
      solAr: 'تتطلب الإنزيمات الليسوسومية وسطاً حمضياً للعمل؛ لذا يفقد الإنزيم المتسرب نشاطه في السيتوبلازم المتعادل.',
      hintsEn: ['Check optimal pH for acid hydrolases.', 'What happens to enzyme shape outside optimal pH?', 'Protects cell from accidental autodigestion.'],
      hintsAr: ['ما الرقم الهيدروجيني الأمثل للإنزيمات المحللة؟', 'هل تعمل إنزيمات الحموضة في الوسط المتعادل؟', 'يحمي الخلية من الهضم الذاتي.'],
      ...H.figNumberline('Cellular Compartment pH Range', 'مقياس الرقم الهيدروجيني داخل الخلية', 3, 9, 1, [{ x: 4.8, label: 'Lysosome' }, { x: 7.2, label: 'Cytosol' }], [{ x: 4.8, label: 'ليسوسوم' }, { x: 7.2, label: 'سيتوبلازم' }]),
    },
    {
      sub: 'besp-smooth-er',
      qEn: 'Look at the hepatocyte organelle bar chart: after chronic phenobarbital drug exposure, smooth endoplasmic reticulum volume triples. Why does smooth ER proliferate?',
      qAr: 'وفق مخطط الأعمدة لخلايا الكبد، تضاعف حجم الشبكة الإندوبلازمية الملساء ثلاث مرات بعد التعرض المزمن للأدوية. ما سبب هذا التضخم؟',
      ansEn: 'Smooth ER houses detoxifying hydroxylase enzymes (cytochrome P450) and lipid synthesis machinery',
      ansAr: 'تحوي الشبكة الملساء إنزيمات إزالة السمية وتصنيع الدهون الفسفورية لتفكيك المركبات الدوائية',
      dist: [
        ['Smooth ER translates ribosomal proteins for nuclear chromatin', 'تصنع البروتينات الريبوسومية للكروماتين'],
        ['Smooth ER executes aerobic Krebs ATP phosphorylation', 'تنفذ تفاعلات كريبس لإنتاج الطاقة'],
        ['Smooth ER stores cellulose cell-wall precursors in liver', 'تخزن السليلوز النباتي في الكبد'],
      ],
      solEn: '<strong>Smooth ER</strong> lacks ribosomes and specializes in steroid/phospholipid synthesis, \\(\\text{Ca}^{2+}\\) storage, and drug detoxification in liver cells.',
      solAr: 'تختص <strong>الشبكة الملساء</strong> ببناء الدهون وإزالة سمية الأدوية في الكبد؛ لذا يزداد حجمها استجابةً للمركبات الكيميائية.',
      hintsEn: ['Smooth ER has no ribosomes on its surface.', 'Liver cells use it to detoxify alcohol and sedatives.', 'Links to lipid & detoxification enzymes.'],
      hintsAr: ['الشبكة الملساء تخلو من الرايبوسومات.', 'تكثر في خلايا الكبد المسؤولة عن إزالة السموم.', 'ترتبط بإنزيمات الدهون وإزالة السمية.'],
      ...H.figBars('Liver Hepatocyte Organelle Expansion After Drug Dose', 'توسع عضيات الخلية الكبدية بعد الجرعة الدوائية', ['Control SER', 'Treated SER', 'Control Golgi'], ['ملساء ضابط', 'ملساء معالج', 'جولجي ضابط'], [12, 36, 14]),
    },
    {
      sub: 'besp-cyto-skel',
      qEn: 'Which hollow cytoskeletal polymer built from alpha/beta-tubulin dimers guides mitotic chromosome separation and powers eukaryotic flagellar beating?',
      qAr: 'أي ألياف هيكلية مجوفة مكونة من بروتين التيوبيولين توجه الكروموسومات أثناء الانقسام وتحرّك الأسواط والأهداب الحقيقية؟',
      ansEn: 'Microtubules (25 nm hollow tubes in 9+2 cilia/flagella arrays)',
      ansAr: 'الأنيبيبات الدقيقة (أسطوانات مجوفة مرتبة بنظام ٩+٢ في الأهداب والأسواط)',
      dist: [
        ['Actin microfilaments exclusively mediating amoeboid pseudopodia', 'الخيوط الدقيقة للأكتين فقط'],
        ['Keratin intermediate filaments lacking motor ATPases', 'الخيوط المتوسطة من الكيراتين'],
        ['Peptidoglycan cross-linked bacterial murein walls', 'جدر الببتيدوجلايكان البكتيرية'],
      ],
      solEn: '<strong>Microtubules</strong> radiate from centrosomes to build mitotic spindles and form the 9+2 dynein-powered axoneme of cilia and flagella.',
      solAr: 'تبني <strong>الأنيبيبات الدقيقة</strong> خيوط المغزل للانقسام وتكوّن الهيكل ٩+٢ المحرّك للأهداب والأسواط.',
      hintsEn: ['Look for tubulin protein dimers.', 'Cilia use a 9+2 microtubule ring driven by dynein.', 'Largest of the 3 cytoskeleton fibers (25 nm).'],
      hintsAr: ['مبنية من بروتين التيوبيولين.', 'تشكل المغزل والأهداب بترتيب ٩+٢.', 'أسمك ألياف الهيكل الخلوي.'],
    },
    {
      sub: 'besp-venn-plant',
      qEn: 'The Venn diagram compares plant parenchyma and animal epithelial cells. Which combination of 3 features sits exclusively inside the Plant-only circle?',
      qAr: 'يقارن مخطط فن بين الخلية النباتية والخلية الحيوانية. أي ثلاثية تراكيب تقع حصرياً داخل دائرة الخلية النباتية فقط؟',
      ansEn: 'Cellulose cell wall, chloroplasts, and central turgor vacuole (plus plasmodesmata)',
      ansAr: 'جدار السليلوز الخلوي، والبلاستيدات الخضراء، والفجوة العصارية المركزية',
      dist: [
        ['Centrioles, lysosomes, and cholesterol-rich flexible coats', 'المريكزات والأجسام المحللة والغشاء المرن وحده'],
        ['80S cytoplasmic ribosomes, mitochondria, and nuclear envelope', 'الرايبوسومات والميتوكندريا والغلاف النووي'],
        ['Chitin cell wall, contractile vacuole, and flagellated cilia', 'جدار الكايتين والفجوة المنقبضة'],
      ],
      solEn: 'Plant cells uniquely possess cellulose cell walls, chlorophyll plastids, large central vacuoles, and plasmodesmata channels, lacking animal centrioles.',
      solAr: 'تمتاز الخلايا النباتية بجدار السليلوز والبلاستيدات الخضراء والفجوة المركزية الكبيرة والروابط البلازمية.',
      hintsEn: ['Filter out organelles shared by both (mitochondria, Golgi, ER).', 'Remove animal-specific centrioles.', 'Select cellulose wall + chloroplasts + central vacuole.'],
      hintsAr: ['استبعد العضيات المشتركة كالميتوكندريا والنواة.', 'استبعد المريكزات الحيوانية.', 'اختر الجدار السليلوزي والبلاستيدة والفجوة.'],
      ...H.figVenn('Plant vs Animal Eukaryotic Organelles', 'مقارنة عضيات النبات والحيوان', 'Plant Only', 'نباتية فقط', 'Animal Only', 'حيوانية فقط', 4, 2, 7, 0),
    },
    {
      sub: 'besp-fluid-mosaic',
      qEn: 'According to the membrane-lipid table, why does inserting cis-unsaturated fatty acid tails raise bilayer fluidity at chilly temperatures?',
      qAr: 'وفق جدول دهون الغشاء، لماذا يزيد إدخال أحماض دهنية غير مشبعة ذات روابط مزدوجة من سيولة الغشاء البلازمي في الأجواء الباردة؟',
      ansEn: 'Cis double-bond kinks prevent adjacent phospholipid tails from packing tightly into a rigid gel',
      ansAr: 'تُحدث الروابط المزدوجة انثناءات في الذيول تمنع تراصها بإحكام وتصلبها عند انخفاض الحرارة',
      dist: [
        ['Saturated hydrocarbon chains create wide hydrophilic pores', 'السلاسل المشبعة تصنع مساماً واسعة للماء'],
        ['Double bonds convert nonpolar tails into soluble carbohydrates', 'تحول الروابط المزدوجة الدهون إلى سكريات ذائبة'],
        ['Unsaturated kinks force polar phosphate heads inward', 'تدفع الانثناءات الرؤوس القطبية نحو الداخل'],
      ],
      solEn: 'Bent cis double bonds push neighboring acyl tails apart, reducing van der Waals crystallization and keeping the membrane fluid in winter.',
      solAr: 'تباعد الانثناءات الهندسية بين ذيول الأحماض الدهنية فتقلل التصلب وتحافظ على مرونة الغشاء في البرد.',
      hintsEn: ['Visualize straight saturated rods vs kinked unsaturated bent legs.', 'Tighter packing reduces fluidity; spacing increases it.', 'Double bonds introduce steric kinks.'],
      hintsAr: ['تخيل عصياً مستقيمة تتراص مقابل أرجل منثنية تتباعد.', 'التباعد يرفع السيولة ويمنع التجمد.', 'الروابط المزدوجة تكسر التراص المنتظم.'],
      ...H.figTable('Phospholipid Tail Saturation & Cold Fluidity Table', 'جدول تشبع الذيول الدهنية وسيولة الغشاء', ['Acyl Tail Type', 'Geometry', 'Cold Fluidity'], ['نوع السلسلة', 'الشكل الهندسي', 'السيولة في البرد'], [['Saturated C-C', 'Straight rods', 'Low (Viscous)'], ['Cis-Unsaturated C=C', 'Bent kinks', '?']], [['مشبعة', 'مستقيمة متراصة', 'منخفضة لزجة'], ['غير مشبعة', 'منثنية متباعدة', '؟']]),
    },
    {
      sub: 'besp-plasmodesmata',
      qEn: 'Which microscopic membrane-lined cytoplasm channels penetrate plant cell walls to pass ions, sugars, and signaling RNAs directly between neighboring leaf cells?',
      qAr: 'ما القنوات السيتوبلازمية الدقيقة التي تخترق جدر الخلايا النباتية لتبادل الأيونات والسكريات والإشارات مباشرة بين الخلايا المتجاورة؟',
      ansEn: 'Plasmodesmata (plant analog of animal gap junctions)',
      ansAr: 'الروابط البلازمية الخلوية (البلازموديزماتا، نظير الوصلات الفجوية)',
      dist: [
        ['Tight occluding junctions sealing animal kidney lumens', 'الروابط المحكمة العازلة'],
        ['Contractile vacuoles expelling freshwater excess', 'الفجوات المنقبضة الطاردة للماء'],
        ['Nuclear pore baskets embedded inside inner cristae', 'ثقوب الغلاف النووي'],
      ],
      solEn: '<strong>Plasmodesmata</strong> unite plant cytoplasms into a continuous symplast across rigid cellulose walls.',
      solAr: 'تصل <strong>الروابط البلازمية</strong> سيتوبلازم الخلايا النباتية عبر الجدر لتكوين مسار سيتوبلازمي متصل.',
      hintsEn: ['Animal cells use gap junctions; what do plant cell walls use?', 'Links symplastic water & sucrose flow.', 'Select plasmodesmata.'],
      hintsAr: ['في الحيوان توجد وصلات فجوية؛ فما مقابلها في النبات؟', 'توصل السيتوبلازم عبر الجدر السيليلوزية.', 'اختر الروابط البلازمية.'],
    },
    {
      sub: 'besp-curve-sav',
      qEn: 'Examine the SA:V decay curve \\(y = 6/x\\) on the graph: as a cubic cell grows from \\(L=1\\,\\mu\\text{m}\\) to \\(L=6\\,\\mu\\text{m}\\), why does metabolic diffusion efficiency plummet?',
      qAr: 'من منحنى نسبة مساحة السطح إلى الحجم في الرسم البياني، عندما ينمو القطر من ١ إلى ٦، لماذا تنخفض كفاءة الانتشار والتغذية الخلوية؟',
      ansEn: 'Volume (demand) grows cubically (216×) while membrane surface (supply) grows only quadratically (36×)',
      ansAr: 'يزداد الحجم بمكعب القطر (٢١٦ ضعفاً) بينما تزيد مساحة الغشاء بمربعه فقط (٣٦ ضعفاً) فيعجز الغشاء عن تلبية الحاجات',
      dist: [
        ['Plasma membrane pores shrink inversely with cell radius', 'مسام الغشاء البلازمي تضيق عكسياً مع القطر'],
        ['Ribosomal transcription stops once diameter exceeds 2 micrometers', 'يتوقف النسخ الريبوسومي فوق ٢ ميكرومتر'],
        ['Surface area grows faster than volume, over-saturating ATP pumps', 'تنمو المساحة أسرع من الحجم فتغرق الخلية بالغذاء'],
      ],
      solEn: 'At \\(L=6\\), \\(\\text{SA/V} = 6/6 = 1\\) versus \\(6\\) at \\(L=1\\); insufficient membrane area relative to cytoplasmic demand forces cells to divide.',
      solAr: 'تهبط نسبة السطح للحجم إلى السدس لأن الحجم ينمو أس ٣ مقابل أس ٢ للمساحة؛ لذا تنقسم الخلايا لتحافظ على صغرها وكفاءة تبادلها.',
      hintsEn: ['Compare r³ volume growth against r² area growth.', 'Surface area supplies nutrients; volume consumes them.', 'Supply-to-demand ratio drops as 6/L.'],
      hintsAr: ['قارن نمو الحجم (تكعيب) بنمو المساحة (تربيع).', 'المساحة تدخل الغذاء والحجم يستهلكه.', 'النسبة تهبط مع زيادة الحجم.'],
      ...H.figPlot('SA/V Surface Efficiency Curve y = 6/x', 'منحنى كفاءة السطح إلى الحجم 6/x', [1, 6], [0, 7], ['6/x'], [[1, 6], [3, 2], [6, 1]]),
    },
  ];

  const bMed = [
    {
      sub: 'besp-two-way-osm',
      qEn: 'Inspect the two-way osmosis table comparing red blood cells (RBCs) and onion leaf cells in distilled water (0% NaCl). Why do only RBCs burst?',
      qAr: 'افحص جدول الأسموزية الثنائي الذي يقارن كريات الدم الحمراء بخلايا البصل في الماء المقطر. لماذا تنفجر خلايا الدم فقط دون خلايا البصل؟',
      ansEn: 'Plant cells possess a rigid cellulose cell wall generating outward opposing turgor pressure, whereas RBCs lack cell walls',
      ansAr: 'تمتلك خلايا النبات جداراً سليلوزياً صلباً يولد ضغط امتلاء معاكساً يمنع الانفجار بخلاف خلايا الدم الخالية من الجدار',
      dist: [
        ['Onion plasma membranes lack water-permeable aquaporin channels', 'أغشية البصل تفتقر لقنوات الماء الأسموزية'],
        ['Human RBCs actively pump water inward using mitochondrial ATP', 'تضخ خلايا الدم الماء للداخل نشطاً باستخدام ATP'],
        ['Onion cytoplasm is completely devoid of dissolved salts and sugars', 'يخلو سيتوبلازم البصل تماماً من الأملاح والسكريات'],
      ],
      solEn: 'Hypotonic pure water drives osmosis into both cells, but rigid plant walls build stabilizing turgor pressure (\\(\\Psi_p = -\\Psi_s\\)) preventing lysis.',
      solAr: 'يدخل الماء النقي للخليتين بالأسموزية، لكن جدار البصل الصلب يقاوم التمدد ويحول دون انفجار الخلية.',
      hintsEn: ['What structural shield surrounds plant cells that animal RBCs lack?', 'Turgor pressure opposes further water inflow.', 'Cellulose cell wall prevents cytolysis.'],
      hintsAr: ['ما الدرع الصلب المحيط بالخلية النباتية؟', 'ضغط الامتلاء الجداري يوقف دخول الماء لاحقاً.', 'الجدار الخلوي يحمي النبات.'],
      ...H.figTwoWay('RBC vs Onion Cell Hypotonic Bath Table', 'جدول استجابة الخلايا للماء المقطر', 'Bath', 'المحلول', ['Distilled Water', '0.9% Isotonic'], ['ماء مقطر', 'محلول متساوي'], ['Animal RBC', 'Onion Plant Cell'], ['خلية دم حيوانية', 'خلية بصل نباتية'], [['Swells & Bursts', 'Swells Firm (Turgid)'], ['Intact', 'Intact']], [['تنتفخ وتنفجر', 'تمتلئ وتتماسك'], ['سليمة', 'سليمة']]),
    },
    {
      sub: 'besp-endo-trace',
      qEn: 'A pulse-chase experiment labels newly translated pancreatic amylase with radioactive sulfur. Track the exact temporal peak order across compartments in the bar chart.',
      qAr: 'تجربة تتبع إشعاعي لمسار إنزيم الأميلاز البنكرياسي المفرز. وفق مخطط الأعمدة الزمني، ما الترتيب الصحيح لانتقال البروتين داخل الخلية؟',
      ansEn: 'Rough ER (3 min) → Golgi Cisternae (20 min) → Secretory Vesicles (90 min) → Extracellular Exocytosis',
      ansAr: 'الشبكة الإندوبلازمية الخشنة (٣ دقائق) ← جهاز جولجي (٢٠ دقيقة) ← الحويصلات الإفرازية (٩٠ دقيقة) ← الإخراج الخلوي',
      dist: [
        ['Golgi Apparatus → Smooth ER → Mitochondrial Matrix → Lysosome', 'جولجي ← الشبكة الملساء ← الميتوكندريا ← الليسوسوم'],
        ['Free Cytosolic Ribosomes → Peroxisome → Nuclear Pore → Cell Wall', 'الرايبوسومات الحرة ← البيروكسيسوم ← الغلاف النووي'],
        ['Secretory Vesicles → Rough ER → Smooth ER → Endocytosis', 'الحويصلات الإفرازية ← الخشنة ← الملساء ← البلعمة'],
      ],
      solEn: 'Secreted proteins enter the Rough ER lumen co-translationally, mature through cis/trans Golgi stacks, and bud into secretory vesicles fusing with the plasma membrane.',
      solAr: 'تُترجم البروتينات المفرزة داخل الشبكة الخشنة، ثم تمر إلى جهاز جولجي للتعديل والتغليف داخل حويصلات تتجه للإخراج الخلوي.',
      hintsEn: ['Match pulse minutes 3 → 20 → 90 along the secretory highway.', 'Synthesis occurs at Rough ER before packaging at Golgi.', 'Exocytosis releases product outside.'],
      hintsAr: ['تتبع الدقائق ٣ ثم ٢٠ ثم ٩٠ على مسار الإفراز.', 'البناء في الشبكة الخشنة يسبق التعديل في جولجي.', 'ينتهي المسار بالإخراج الخلوي.'],
      ...H.figBars('Pulse-Chase Radioactive Protein Peak Time (min)', 'زمن ذروة البروتين الموسوم بالإشعاع (دقيقة)', ['Rough ER', 'Golgi Stacks', 'Secretory Vesicles'], ['الشبكة الخشنة', 'أكياس جولجي', 'حويصلات الإفراز'], [3, 20, 90]),
    },
    {
      sub: 'besp-receptor-endo',
      qEn: 'Why do individuals with familial hypercholesterolemia lacking functional LDL membrane receptors fail to clear cholesterol from plasma despite normal endocytosis machinery?',
      qAr: 'لماذا يتراكم الكوليسترول في دم مرضى فرط كوليسترول الدم العائلي الفاقدين لمستقبلات \\(\\text{LDL}\\) رغم سلامة آلية البلعمة الخلوية؟',
      ansEn: 'Receptor-mediated endocytosis requires specific surface LDL receptors inside clathrin-coated pits to capture circulating LDL particles',
      ansAr: 'تتطلب البلعمة الموجهة بالمستقبلات وجود مستقبلات \\(\\text{LDL}\\) النوعية على الغشاء لالتقاط الجزيئات قبل انغماد الحويصلات',
      dist: [
        ['LDL particles normally enter solely via simple lipid diffusion without proteins', 'يدخل الكوليسترول عادة بالانتشار البسيط دون بروتينات'],
        ['Clathrin proteins cannot assemble unless blood cholesterol exceeds 900 mg/dL', 'يتوقف بروتين الكلاذرين عند انخفاض الكوليسترول'],
        ['Missing receptors speed up cholesterol synthesis inside smooth Golgi vesicles', 'تسرّع المستقبلات المفقودة الإخراج الخلوي'],
      ],
      solEn: 'Unlike bulk pinocytosis, <strong>receptor-mediated endocytosis</strong> selectively concentrates specific ligands (LDL cholesterol) via transmembrane receptors before clathrin invagination.',
      solAr: 'تعتمد البلعمة الموجهة على تعرف المستقبل الغشائي النوعي على جسيمات الكوليسترول لإدخالها عبر حويصلات مغلفة بالكلاذرين.',
      hintsEn: ['Distinguish bulk pinocytosis vs specific receptor-mediated uptake.', 'No surface docking receptor = LDL stays trapped in blood.', 'Receptor-mediated endocytosis.'],
      hintsAr: ['فرّق بين الشرب الخلوي العام والبلعمة المعتمدة على المستقبل.', 'غياب المستقبل يمنع الارتباط النوعي فيبقى في الدم.', 'بلعمة موجهة بالمستقبلات.'],
    },
    {
      sub: 'besp-disulfide',
      qEn: 'Adding beta-mercaptoethanol reduces covalent disulfide (\\(\\text{S–S}\\)) bridges inside ribonuclease without breaking peptide bonds. Which folding structures collapse vs. survive?',
      qAr: 'إضافة مادة تكسر الجسور ثنائية الكبريتيد (\\(\\text{S–S}\\)) في إنزيم الريبونوكلييز دون مساس بالروابط الببتيدية تؤدي إلى انهيار أي مستوى تركيبي وبقاء أيهما؟',
      ansEn: 'Tertiary 3D fold unfolds (destroying catalysis) while primary amino-acid sequence remains completely intact',
      ansAr: 'يتفكك التركيب الثلاثي ويفقد الإنزيم نشاطه بينما يبقى التسلسل الأولي للأحماض الأمينية سليماً تماماً',
      dist: [
        ['Primary peptide sequence breaks into free dipeptides immediately', 'تتحلل الروابط الببتيدية الأولية فوراً إلى ثنائيات'],
        ['Quaternary peptide chains cleave covalent glycosidic rings', 'تنفصل الروابط الجليكوسيدية في السكر'],
        ['Tertiary active site stays folded tightly because peptide bonds remain unbroken', 'يبقى الموقع النشط سليماً ما دامت الروابط الببتيدية سليمة'],
      ],
      solEn: 'Disulfide bridges between cysteine side chains stabilize <strong>tertiary structure</strong> (and inter-chain quaternary assembly); breaking them denatures the active site while leaving primary peptide chains intact.',
      solAr: 'تربط الجسور الكبريتية السلاسل الجانبية لتثبيت التركيب الثلاثي؛ فكسرها يمسخ الإنزيم مع بقاء السلسلة الأولية متصلة.',
      hintsEn: ['Identify which structure depends on R-group cysteine S-S bonds.', 'Peptide bonds define primary structure.', 'Tertiary collapses; primary survives.'],
      hintsAr: ['الجسور الكبريتية بين المجموعات الجانبية تثبت أي مستوى؟', 'الروابط الببتيدية تمثل التركيب الأولي.', 'ينهار الثلاثي ويبقى الأولي.'],
    },
    {
      sub: 'besp-proton-cotrans',
      qEn: 'Inspect the plant sucrose transport diagram table: phloem companion cells pump \\(\\text{H}^+\\) out via ATPase so sucrose enters uphill through a cotransporter. Classify sucrose entry.',
      qAr: 'وفق جدول نقل السكروز في النبات، تضخ الخلايا المرافقة البروتونات للخارج بإنزيم \\(\\text{ATPase}\\) ليعود البروتون ساحبًا السكروز عكس تدرجه. صنّف آلية دخول السكروز.',
      ansEn: 'Secondary active transport (proton-sucrose symport driven indirectly by ATP gradient)',
      ansAr: 'نقل نشط ثانوي (نقل مشترك مرافق يعتمد غير مباشر على تدرج البروتون الناتج عن ATP)',
      dist: [
        ['Passive simple diffusion directly across hydrophobic fatty acyl chains', 'انتشار بسيط مباشر عبر ذيول الدهون'],
        ['Osmotic aquaporin water channel bulk filtration', 'ترشيح أسموزي عبر قنوات الأكوابورين'],
        ['Receptor-mediated phagocytic engulfment of sucrose crystals', 'بلعمة خلوية لبلورات السكروز'],
      ],
      solEn: 'A primary proton pump uses ATP to build an electrochemical \\(\\text{H}^+\\) gradient; a symporter then couples downhill \\(\\text{H}^+\\) return to uphill sucrose import (<strong>cotransport</strong>).',
      solAr: 'تستهلك مضخة البروتون الطاقة لبناء التدرج، ثم يستغل الناقل المشترك عودة البروتونات لإدخال السكروز عكس تدرجه في <strong>نقل نشط ثانوي</strong>.',
      hintsEn: ['Does sucrose use ATP directly on the symporter or use the H+ gradient built by ATP?', 'Couples one downhill ion with one uphill sugar.', 'Secondary active cotransport (symport).'],
      hintsAr: ['هل يستهلك ناقل السكروز ATP مباشرة أم يستغل تدرج البروتون؟', 'يربط نزول البروتون بصعود السكروز.', 'نقل نشط ثانوي متزامن.'],
      ...H.figTable('Phloem Companion Cell Sucrose Loading Table', 'جدول تحميل السكروز في الخلية المرافقة', ['Protein', 'ATP Used Directly?', 'Ion/Solute Coupled'], ['البروتين', 'يستهلك ATP مباشرة؟', 'المواد المنقولة'], [['H+-ATPase Pump', 'Yes', 'H+ out'], ['H+/Sucrose Symporter', 'No (Uses H+ gradient)', '?']], [['مضخة البروتون', 'نعم', 'بروتون للخارج'], ['الناقل المشترك', 'لا (يستغل التدرج)', '؟']]),
    },
    {
      sub: 'besp-chitin-cellulose',
      qEn: 'Why can cows digest meadow grass cellulose via rumen bacteria while humans excrete cellulose untouched as dietary fiber, even though both starch and cellulose are glucose polymers?',
      qAr: 'لماذا تهضم الأبقار سيليلوز الأعشاب بمساعدة بكتيريا الكرش بينما يخرج السيليلوز غير مهضوم عند الإنسان كألياف رغم تشابه وحدات الجلوكوز مع النشا؟',
      ansEn: 'Cellulose links glucose via β-1,4 glycosidic bonds that human α-amylase cannot cleave, whereas symbiotic rumen microbes secrete cellulase',
      ansAr: 'يرتبط السيليلوز بروابط بيتا-١،٤ التي لا تقطعها إنزيمات الإنسان الخاصة بروابط ألفا في النشا، بعكس ميكروبات كرش البقر',
      dist: [
        ['Starch contains branched fructose rings whereas cellulose contains ribose sugars', 'النشا مكون من الفركتوز والسيليلوز من الريبوز'],
        ['Cellulose lacks covalent glycosidic oxygen bridges between monomers', 'يفتقر السيليلوز للروابط الجليكوسيدية بين الوحدات'],
        ['Human stomach acid polymerizes cellulose into insoluble chitin plates', 'يحوّل حمض المعدة السيليلوز إلى كايتين صلب'],
      ],
      solEn: 'α-1,4 starch linkages fold helically and fit human amylase active sites; straight β-1,4 cellulose chains require specialized microbial <strong>cellulase</strong> enzymes.',
      solAr: 'تحتاج روابط بيتا المستقيمة في السيليلوز إلى إنزيم السيليوليز الذي تنتجه الكائنات الدقيقة المتكافلة ولا يفرزه الجهاز الهضمي البشري.',
      hintsEn: ['Compare alpha vs beta glycosidic stereochemistry.', 'Do mammals genetically encode cellulase?', 'Symbiotic bacteria supply cellulase for ruminants.'],
      hintsAr: ['قارن بين روابط ألفا في النشا وروابط بيتا في السيليلوز.', 'هل يمتلك الإنسان إنزيم السيليوليز؟', 'البكتيريا المتكافلة توفر الإنزيم للأبقار.'],
    },
    {
      sub: 'besp-endosym-bar',
      qEn: 'Examine the endosymbiosis evidence bar chart comparing eukaryotic nuclear 80S ribosomes against mitochondrial 70S ribosomes and circular DNA. Which conclusion does the data support?',
      qAr: 'وفق مخطط الأعمدة لأدلة التكافل الداخلي، تتشابه الميتوكندريا والبلاستيدات مع البكتيريا في امتلاك رايبوسومات 70S و \\(\\text{DNA}\\) حلقي. ما الاستنتاج المدعوم بهذه البيانات؟',
      ansEn: 'Mitochondria and plastids descended from free-living prokaryotic ancestors engulfed by an ancestral host cell',
      ansAr: 'نشأت الميتوكندريا والبلاستيدات من كائنات بدائية النوى حرة ابتلعتها خلية عائلة قديمة في علاقة تكافل داخلي',
      dist: [
        ['Mitochondria synthesize peptidoglycan outer capsules inside animal nuclei', 'تصنّع الميتوكندريا كبسولة ببتيدوجلايكان داخل النواة'],
        ['Eukaryotic nuclear genes originally mutated backward from viral RNA capsids', 'تطورت جينات النواة عكسياً من أغلفة الفيروسات'],
        ['Golgi stacks evolved from engulfed photosynthetic chloroplasts in animal skin', 'نشأت أجسام جولجي من بلاستيدات مبتلعة في الجلد'],
      ],
      solEn: 'Shared bacterial markers (circular DNA lacking histones, 70S ribosomes sensitive to chloramphenicol, double membranes, binary fission) strongly validate serial <strong>endosymbiotic theory</strong>.',
      solAr: 'وجود \\(\\text{DNA}\\) حلقي ورايبوسومات 70S وغشاء مزدوج وانقسام ثنائي ذاتي يؤيد بقوة <strong>نظرية التكافل الداخلي</strong>.',
      hintsEn: ['Look at shared prokaryotic traits inside mitochondria & chloroplasts.', 'Note double membrane (host phagosome + bacterial membrane).', 'Endosymbiosis theory.'],
      hintsAr: ['انظر للصفات البدائية المشتركة داخل الميتوكندريا.', 'الغشاء المزدوج يعكس الابتلاع التاريخي.', 'نظرية التكافل الداخلي.'],
      ...H.figBars('Ribosome Sedimentation & Genome Topology Markers', 'مؤشرات حجم الرايبوسوم وشكل الجينوم', ['Prokaryote 70S', 'Mitochondria 70S', 'Euk Cytosol 80S'], ['بدائيات 70S', 'ميتوكندريا 70S', 'سيتوسول حقيقي 80S'], [70, 70, 80]),
    },
    {
      sub: 'besp-curve-michaelis',
      qEn: 'Look at the facilitated diffusion vs. simple diffusion graph: why does Carrier Protein B plateau asymptotically while Lipid Diffusion A rises linearly?',
      qAr: 'وفق منحنى النقل الغشائي في الرسم البياني، لماذا يثبت معدل الناقل البروتيني عند حد أقصى بينما يستمر الانتشار البسيط خطياً مع التركيز؟',
      ansEn: 'Carrier proteins have a finite number of solute binding sites that saturate at high concentration, whereas simple diffusion across lipid spaces does not',
      ansAr: 'تمتلك البروتينات الناقلة عدداً محدوداً من مواقع الارتباط تتشبع عند التراكيز العالية بعكس الانتشار الحر عبر طبقة الدهون',
      dist: [
        ['Carrier B hydrolyzes ATP only when external solute drops to zero', 'يستهلك الناقل ATP فقط عند انعدام التركيز الخارجي'],
        ['Lipid bilayers actively expand pore radius indefinitely as glucose increases', 'تتوسع مسام الدهون باستمرار مع زيادة السكر'],
        ['Simple diffusion slows to zero above osmotic equilibrium pressure', 'يتوقف الانتشار البسيط تماماً فوق ضغط التعادل'],
      ],
      solEn: 'Facilitated carriers behave like enzymes with finite binding sites; once 100% of carriers are occupied, transport hits \\(V_{\\max}\\) saturation.',
      solAr: 'يتصرف الناقل البروتيني مثل الإنزيم في محدودية مواقع الارتباط؛ فبمجرد امتلاء جميع القنوات يثبت معدل النقل عند التشبع.',
      hintsEn: ['Compare finite protein transporters vs open membrane area.', 'Notice horizontal plateau of curve B.', 'Binding site saturation limits Vmax.'],
      hintsAr: ['قارن محدودية البروتينات الناقلة بمساحة الغشاء المفتوحة.', 'لاحظ ثبات المنحنى الأفقي عند القمة.', 'التشبع يحد السرعة القصوى.'],
      ...H.figPlot('Facilitated Carrier Saturation Curve y = 10*x/(x+2)', 'منحنى تشبع الناقل الميسر 10x/(x+2)', [0, 12], [0, 12], ['10*x/(x+2)', '0.7*x'], [[8, 8], [10, 7]]),
    },
    {
      sub: 'besp-peroxisome',
      qEn: 'Which single-membrane eukaryotic organelle neutralizes toxic hydrogen peroxide (\\(\\text{H}_2\\text{O}_2\\)) generated during beta-oxidation of very-long-chain fatty acids?',
      qAr: 'ما العضية أحادية الغشاء التي تتولى أكسدة الأحماض الدهنية الطويلة وتفكيك فوق أكسيد الهيدروجين السام (\\(\\text{H}_2\\text{O}_2\\)) إلى ماء وأكسجين؟',
      ansEn: 'Peroxisome (containing oxidative catalase enzyme)',
      ansAr: 'البيروكسيسوم (الحاوي على إنزيم الكاتاليز المؤكسد)',
      dist: [
        ['Smooth Golgi trans cisternae packaging extracellular mucin', 'أكياس جولجي الملساء'],
        ['Central plant tonoplast storing anthocyanin pigments', 'الفجوة العصارية النباتية'],
        ['Centriolar basal bodies anchoring eukaryotic cilia', 'الأجسام القاعدية للمريكزات'],
      ],
      solEn: '<strong>Peroxisomes</strong> isolate peroxide-forming oxidases alongside abundant <strong>catalase</strong> (\\(2\\text{ H}_2\\text{O}_2 \\to 2\\text{ H}_2\\text{O} + \\text{O}_2\\)) to protect cytosolic lipids and DNA.',
      solAr: 'تحوي <strong>البيروكسيسومات</strong> إنزيم الكاتاليز الذي يحول فوق أكسيد الهيدروجين السام فوراً إلى ماء وأكسجين آمنين.',
      hintsEn: ['Named directly after hydrogen peroxide!', 'Abundant in kidney and liver detoxification cells.', 'Contains catalase.'],
      hintsAr: ['سُميت تيمناً ببيروكسيد الهيدروجين.', 'تكثر في خلايا الكبد والكلى لإزالة السموم.', 'تحوي إنزيم الكاتاليز.'],
    },
  ];

  const bHard = [
    {
      sub: 'besp-ouabain',
      qEn: 'Ouabain binds and inhibits the extracellular \\(\\text{K}^+\\) site of the \\(\\text{Na}^+/\\text{K}^+\\) ATPase pump on intestinal cells. How does glucose uptake via apical \\(\\text{Na}^+\\)-glucose symporters respond?',
      qAr: 'يرتبط سم الأوابين بمضخة الصوديوم والبوتاسيوم فيثبطها على غشاء الخلايا المعوية. كيف يتأثر امتصاص الجلوكوز عبر النواقل المزدوجة بالصوديوم؟',
      ansEn: 'Glucose symport rapidly stalls because intracellular Na⁺ rises, collapsing the inward Na⁺ electrochemical gradient',
      ansAr: 'يتوقف امتصاص الجلوكوز سريعاً لارتفاع الصوديوم الداخلي وانهيار تدرج التركيز اللازم لتشغيل الناقل المشترك',
      dist: [
        ['Glucose import doubles immediately as spare ATP redirects to symporters', 'يتضاعف امتصاص الجلوكوز لتوجيه الطاقة المتوفرة للناقل'],
        ['Glucose flows unaffected because sodium-glucose symport consumes ATP directly', 'لا يتأثر الجلوكوز لأن الناقل يستهلك ATP مباشرة'],
        ['Intestinal cells reverse osmosis and burst due to calcium crystallization', 'تنفجر الخلايا بسبب تبلور الكالسيوم'],
      ],
      solEn: 'Secondary active \\(\\text{Na}^+\\)-glucose symport depends entirely on the steep inward \\(\\text{Na}^+\\) gradient maintained by the basolateral \\(\\text{Na}^+/\\text{K}^+\\) pump; blocking the pump collapses glucose transport.',
      solAr: 'يعتمد النقل النشط الثانوي للجلوكوز كلياً على انحدار تركيز الصوديوم المنخفض داخل الخلية؛ فتعطيل المضخة ينهي التدرج ويوقف دخول الجلوكوز.',
      hintsEn: ['Link basolateral Na+/K+ ATPase to apical Na+-glucose cotransport.', 'Without Na+ export, intracellular [Na+] rises.', 'Loss of Na+ gradient halts symport.'],
      hintsAr: ['اربط مضخة الصوديوم بالناقل المشترك للجلوكوز.', 'توقف المضخة يرفع الصوديوم الداخلي ويلغي المنحدر.', 'انهيار التدرج يوقف نقل السكر.'],
    },
    {
      sub: 'besp-water-pot-hard',
      qEn: 'Examine the flaccid vs. turgid tissue table: a root cortex cell at incipient plasmolysis (\\(\\Psi_p = 0\\)) equilibrates in a \\(-480\\text{ kPa}\\) mannitol bath. When moved to pure water (\\(0\\text{ kPa}\\)), what wall turgor pressure develops?',
      qAr: 'وفق جدول الأنسجة النباتية، خلية جذر عند بداية البلزمة (\\(\\Psi_p = 0\\)) تتزن في محلول جهده \\(-480\\text{ kPa}\\). عند نقلها إلى ماء نقي (\\(0\\text{ kPa}\\))، ما قيمة ضغط الامتلاء الجداري المتكون عند الاتزان؟',
      ansEn: '+480 kPa (turgor rises until cell Ψ equals 0 kPa assuming negligible dilution)',
      ansAr: '+٤٨٠ كيلوباسكال (يرتفع ضغط الامتلاء حتى يتساوى جهد الخلية الكلي مع الصفر)',
      dist: [
        ['-480 kPa (negative vacuum tension inside central vacuole)', '-٤٨٠ كيلوباسكال كضغط شد سالب داخل الفجوة'],
        ['0 kPa (because rigid cell walls prevent water potential changes)', 'صفر كيلوباسكال لأن الجدار يمنع أي تغير في الجهد'],
        ['+240 kPa (half of external solute pressure)', '+٢٤٠ كيلوباسكال أي نصف جهد المذاب'],
      ],
      solEn: 'At incipient plasmolysis (\\(\\Psi_p = 0\\)), \\(\\Psi_s = \\Psi_{\\text{bath}} = -480\\text{ kPa}\\). In pure water (\\(\\Psi = 0\\)), equilibrium demands \\(\\Psi_{\\text{cell}} = -480 + \\Psi_p = 0 \\Rightarrow \\Psi_p = \\mathbf{+480\\text{ kPa}}\\).',
      solAr: 'عند بداية البلزمة يساوي جهد المذاب \\(-480\\text{ kPa}\\)؛ وفي الماء النقي يتزن الجهد الكلي عند الصفر فيرتفع ضغط الامتلاء ليبلغ <strong>+٤٨٠ كيلوباسكال</strong>.',
      hintsEn: ['At Ψp = 0, Ψs equals external bath Ψ (-480 kPa).', 'In pure water (Ψ = 0), equilibrium requires Ψs + Ψp = 0.', 'Solve -480 + Ψp = 0.'],
      hintsAr: ['عند بداية البلزمة يساوي جهد المذاب جهد المحلول.', 'في الماء النقي يصبح مجموع جهد المذاب والامتلاء صفراً.', 'الضغط الموجب يعادل القيمة السالبة للمذاب.'],
      ...H.figTable('Incipient Plasmolysis to Pure Water Shift Table', 'جدول الانتقال من بداية البلزمة للماء النقي', ['State', 'Bath Psi (kPa)', 'Psi_s (kPa)', 'Turgor Psi_p'], ['الحالة', 'جهد المحلول', 'جهد المذاب', 'ضغط الامتلاء'], [['Incipient Plasmolysis', '-480', '-480', '0'], ['Pure Water Equilibrium', '0', '-480', '?']], [['بداية البلزمة', '-480', '-480', '0'], ['الاتزان بالماء النقي', '0', '-480', '؟']]),
    },
    {
      sub: 'besp-signal-peptide',
      qEn: 'Removing the N-terminal hydrophobic signal peptide from pre-proinsulin mRNA prevents SRP binding. Where does the resulting mutant insulin protein accumulate?',
      qAr: 'حذف الببتيد الإشاري الطرفي من رسول طليعة الأنسولين يمنع ارتباط جسيم التعرف \\(\\text{SRP}\\). أين يتراكم البروتين الطافر الناتج داخل الخلية؟',
      ansEn: 'Free inside the cytoplasm (unable to dock onto Rough ER translocons for secretion)',
      ansAr: 'طليقاً داخل السيتوبلازم (لعجزه عن الالتحام بقنوات الشبكة الإندوبلازمية الخشنة للإفراز)',
      dist: [
        ['Inside Golgi trans secretory vesicles awaiting rapid exocytosis', 'داخل حويصلات جولجي الإفرازية الجاهزة للطرد'],
        ['Trapped inside inner mitochondrial cristae matrix', 'محبوساً داخل أعراف الميتوكندريا'],
        ['Embedded inside nuclear lamin pores alongside DNA histones', 'منغرساً داخل ثقوب الغلاف النووي'],
      ],
      solEn: 'Signal recognition particle (SRP) pauses translation upon reading the N-terminal ER signal peptide and docks the ribosome onto the Rough ER; without that zip code, translation finishes on free cytosolic ribosomes.',
      solAr: 'يقود الببتيد الإشاري الرايبوسوم للالتحام بالشبكة الإندوبلازمية الخشنة؛ وبغيابه تستكمل الترجمة في السيتوبلازم الحر دون دخول مسار الإفراز.',
      hintsEn: ['What directs a translating ribosome from cytosol onto Rough ER?', 'Without the ER address tag, where do free ribosomes release proteins?', 'Remains in cytosol.'],
      hintsAr: ['ما وظيفة الببتيد الإشاري في توجيه الرايبوسوم؟', 'أين تبقى البروتينات الخالية من بطاقة التوجيه؟', 'تبقى في السيتوبلازم الحر.'],
    },
    {
      sub: 'besp-ice-graph',
      qEn: 'Examine the membrane fluidity vs. temperature graph: curve B (arctic char fish) stays fluid down to \\(0^{\\circ}\\text{C}\\), whereas curve A (tropical tilapia) stiffens below \\(18^{\\circ}\\text{C}\\). What lipid adaptation explains curve B?',
      qAr: 'وفق منحنى سيولة الغشاء مقابل الحرارة في الرسم البياني، يحافظ سمك القطب B على سيولة أغشيته حتى صفر مئوية بعكس السمك الاستوائي A. ما التكيف الدهني المفسّر للمنحنى B؟',
      ansEn: 'Enrichment of short-chain polyunsaturated fatty acids and calibrated membrane cholesterol',
      ansAr: 'ارتفاع نسبة الأحماض الدهنية غير المشبعة قصيرة السلسلة وتوازن الكوليسترول في الغشاء',
      dist: [
        ['Replacement of phospholipids with long saturated stearic chains', 'استبدال الدهون بسلاسل مشبعة طويلة متصلبة'],
        ['Removal of all transmembrane ion channel proteins below 10°C', 'إزالة جميع البروتينات الناقلة تحت ١٠ مئوية'],
        ['Covalent cross-linking of cellulose microfibrils inside fish scales', 'ربط ألياف السيليلوز داخل قشور السمكة'],
      ],
      solEn: 'Cold-adapted organisms perform <strong>homeoviscous adaptation</strong> by elevating unsaturated fatty-acid kinks and shorter acyl chains so bilayers stay fluid at freezing water temperatures.',
      solAr: 'تزيد الأسماك القطبية من الروابط المزدوجة غير المشبعة وتقصر السلاسل الدهنية لمنع تجمد الأغشية في المياه المتجمدة.',
      hintsEn: ['Think homeoviscous adaptation to cold water.', 'Shorter & kinked unsaturated tails pack poorly.', 'Maintains fluidity at 0°C.'],
      hintsAr: ['فكّر في التكيف اللزوجي للبرودة.', 'الروابط المزدوجة والسلاسل القصيرة تمنع التصلب.', 'تحفظ السيولة عند الصفر.'],
      ...H.figPlot('Cold Membrane Fluidity Adaptation Curve y = 100/(1+exp(-0.2*(x-12)))', 'منحنى تكيف سيولة الغشاء مع البرودة', [0, 35], [0, 105], ['100/(1+exp(-0.2*(x-5)))', '100/(1+exp(-0.2*(x-20)))'], [[5, 50], [20, 50]]),
    },
    {
      sub: 'besp-vesicle-two',
      qEn: 'Examine the two-way lipid-vesicle fusion table: adding v-SNARE mutant blockers halts neurotransmitter release while leaving action potentials intact. What step failed?',
      qAr: 'من جدول اندماج الحويصلات الثنائي، أوقف مثبط بروتينات \\(\\text{v-SNARE}\\) إفراز النواقل العصبية رغم بقاء جهد الفعل سليماً. أي خطوة تعطلت؟',
      ansEn: 'Specific docking and membrane fusion of secretory vesicles with the target plasma membrane',
      ansAr: 'الالتحام النوعي واندماج الحويصلات الإفرازية مع الغشاء البلازمي المستهدف',
      dist: [
        ['Transcription of ribosomal RNA inside the nucleolus', 'نسخ الحمض الرايبوزي داخل النويّة'],
        ['Glycolytic conversion of glucose to pyruvate inside cytosol', 'تحلل الجلوكوز في السيتوسول'],
        ['DNA helicase unwinding during interphase S phase', 'فك التفاف الـ DNA في الطور البيني'],
      ],
      solEn: 'Vesicular v-SNARE proteins zipper together with target membrane t-SNAREs to force lipid bilayer fusion during regulated exocytosis.',
      solAr: 'تترابط بروتينات الحويصلة مع بروتينات الغشاء الهدف لدمج الطبقتين الدهنيتين وإتمام الإخراج الخلوي المنظم.',
      hintsEn: ['Recall how secretory vesicles recognize target membranes.', 'SNARE complexes drive membrane fusion.', 'Exocytic vesicle docking fails.'],
      hintsAr: ['كيف تتعرف الحويصلة على غشائها المستهدف؟', 'معقدات \\(\\text{SNARE}\\) تقود اندماج الغشاءين.', 'فشل الالتحام والإخراج الخلوي.'],
      ...H.figTwoWay('Vesicle SNARE Block Assay Table', 'جدول اختبار تعطيل بروتينات الالتحام الحويصلي', 'SNARE Status', 'حالة البروتين', ['Wild-Type SNARE', 'Blocked v-SNARE'], ['طبيعي', 'معطّل'], ['Ca2+ Influx', 'Vesicle Exocytosis'], ['دخول الكالسيوم', 'الإخراج الخلوي'], [['Normal', '100%'], ['Normal', '0%']], [['طبيعي', '١٠٠٪'], ['طبيعي', 'صفر٪']]),
    },
    {
      sub: 'besp-prion-denat',
      qEn: 'Why do autoclaving temperatures (121°C) and standard nucleases that destroy viruses and bacteria often fail to inactivate infectious prions?',
      qAr: 'لماذا تفشل إنزيمات تفكيك الأحماض النووية ودرجات التعقيم المعتادة في القضاء على البريونات المعدية المسببة لاعتلال الدماغ؟',
      ansEn: 'Prions lack DNA/RNA completely and form hyper-stable insoluble β-sheet protein amyloid aggregates',
      ansAr: 'لأن البريونات تخلو تماماً من الأحماض النووية وتلتف في صفائح بيتا بروتينية متجمعة فائقة الثبات الحراري',
      dist: [
        ['Prions protect circular genomes inside thick fungal chitin spores', 'تحمي البريونات جينومها داخل أبواغ كايتين سميكة'],
        ['Prions synthesize reverse transcriptase from surrounding phospholipids', 'تصنع إنزيم النسخ العكسي من الدهون'],
        ['Nucleases activate prion replication inside healthy lysosomes', 'تنشط الإنزيمات النووية تضاعف البريون'],
      ],
      solEn: 'Prions are purely misfolded proteins (\\(\\text{PrP}^{\\text{Sc}}\\)) devoid of genetic nucleic acids; dense cross-\\(\\beta\\) amyloid sheets resist proteases and boiling.',
      solAr: 'البريونات بروتينات مطوية خطأً دون أي \\(\\text{DNA}\\) أو \\(\\text{RNA}\\)، وتكسبها صفائح بيتا المتراصة مقاومة شديدة للحرارة والإنزيمات.',
      hintsEn: ['Do prions possess any DNA or RNA for nucleases to digest?', 'Examine misfolded amyloid β-sheet stability.', 'Protein-only infectious agent.'],
      hintsAr: ['هل تملك البريونات أي حمض نووي لتهضمه النيوكليازات؟', 'تذكر ثبات صفائح بيتا المطوية خطأً.', 'عامل معدٍ بروتيني صرف.'],
    },
    {
      sub: 'besp-aqp-bars',
      qEn: 'Look at the Xenopus oocyte swelling bar chart: injecting aquaporin-1 mRNA causes oocytes in hypotonic water to swell and lyse within 3 minutes while water-injected controls stay intact. What did Peter Agre prove?',
      qAr: 'وفق مخطط الأعمدة لانتفاخ بيوض الضفدع، حقن رسول الأكوابورين-١ جعلها تنتفخ وتنفجر خلال ٣ دقائق في الماء المخفف بعكس الضابط. ماذا أثبتت التجربة؟',
      ansEn: 'Aquaporin transmembrane protein channels accelerate rapid osmotic water flux far beyond slow phospholipid bilayer diffusion',
      ansAr: 'تسرّع قنوات البروتين الغشائية (الأكوابورين) تدفق الماء الأسموزي بمعدلات تفوق الانتشار البطيء عبر الطبقة الدهنية',
      dist: [
        ['Aquaporins actively hydrolyze ATP to pump water molecules against osmotic gradients', 'تستهلك الأكوابورينات طاقة ATP لضخ الماء عكس التدرج'],
        ['Phospholipid membranes are completely impervious to oxygen and carbon dioxide', 'تمنع الدهون مرور الغازات تماماً'],
        ['Oocytes burst because injected mRNA translates into digestive lysosomes', 'انفجرت البيوض لتحول الرسول إلى ليسوسومات هاضمة'],
      ],
      solEn: 'Aquaporin channels permit passive osmotic movement of billions of water molecules per second down water-potential gradients without consuming ATP.',
      solAr: 'توفر قنوات الأكوابورين ممرات قطبية سريعة لانتشار الماء السلبي مع منحدر الجهد المائي دون صرف طاقة.',
      hintsEn: ['Compare control lipid bilayer rate vs aquaporin-expressing membrane rate.', 'Aquaporins are passive channels (zero ATP).', 'Explains rapid renal & plant root water uptake.'],
      hintsAr: ['قارن سرعة نفاذ الغشاء الدهني العادي بوجود قناة الأكوابورين.', 'القنوات تنقل سلبياً دون ATP.', 'تفسر سرعة امتصاص الماء في الكلية والجذر.'],
      ...H.figBars('Oocyte Volume Expansion in Hypotonic Bath (After 3 min)', 'توسع حجم الخلية في الوسط منخفض التركيز', ['Control Oocyte', 'Aquaporin-1 mRNA'], ['ضابط بالماء', 'محقون بأكوابورين'], [4, 68]),
    },
    {
      sub: 'besp-chaperone',
      qEn: 'How do heat-shock molecular chaperonins (e.g., GroEL/Hsp60) prevent newly translated polypeptides from aggregating inside crowded cytoplasm?',
      qAr: 'كيف تمنع بروتينات المرافقة الجزيئية (الشابيرونين) تجمع السلاسل الببتيدية حديثة التكوين والتصاقها داخل السيتوبلازم المزدحم؟',
      ansEn: 'They provide an isolated hydrophilic folding chamber shielding exposed hydrophobic R-groups until native 3D tertiary folding completes',
      ansAr: 'توفر حجرة طي معزولة محبة للماء تحمي السلاسل الجانبية الكارهة للماء حتى يكتمل الطي الثلاثي السليم',
      dist: [
        ['They covalently attach ubiquitin chains to destroy all newly synthesized enzymes', 'تربط اليوبيكويتين لتدمير كل الإنزيمات الجديدة فوراً'],
        ['They translate mRNA backward from 3′ to 5′ inside smooth ER', 'تترجم mRNA بالاتجاه المعاكس'],
        ['They alter the primary amino acid sequence by mutating tRNA anticodons', 'تبدل تسلسل الأحماض الأمينية في السلسلة الأولية'],
      ],
      solEn: 'Chaperonins encapsulate nascent unfolded chains inside an ATP-gated barrel, preventing aberrant hydrophobic clumping without specifying the folding code itself.',
      solAr: 'تحيط المرافقات البروتينية بالسلسلة الحديثة داخل أسطوانة واقية تمنع تكتلها الخاطئ حتى تنطوي بالشكل الثلاثي الصحيح.',
      hintsEn: ['Does a chaperonin change primary amino acid order?', 'Hydrophobic patches stick together if unprotected.', 'Creates a sheltered folding chamber.'],
      hintsAr: ['هل يغير الشابيرونين ترتيب الأحماض الأمينية؟', 'تتكتل الأجزاء الكارهة للماء إذا تُركت مكشوفة.', 'يوفر بيئة محمية للطي الصحيح.'],
    },
    {
      sub: 'besp-phagocytosis',
      qEn: 'Look at the leukocyte endocytosis vs. ion-pump pie chart: how does macrophage engulfment of whole 2-micrometer bacteria differ mechanically from Na⁺/K⁺ ATPase transport?',
      qAr: 'انظر المخطط الدائري لآليات النقل؛ بمَ تختلف بلعمة البكتيريا الكاملة لدى البلعميات الكبيرة ميكانيكياً عن مضخة الصوديوم والبوتاسيوم؟',
      ansEn: 'Phagocytosis uses actin-driven plasma membrane remodeling to enclose large particles into a phagosome, whereas ATPase pumps individual ions through transmembrane proteins',
      ansAr: 'تعتمد البلعمة على إعادة تشكيل الغشاء بألياف الأكتين لابتلاع جسم كامل في حويصلة بينما تنقل المضخة أيونات مفردة عبر بروتين غشائي',
      dist: [
        ['Phagocytosis occurs passively down concentration gradients with zero ATP expenditure', 'تحدث البلعمة سلبياً دون استهلاك طاقة أو أكتين'],
        ['Na+/K+ pump engulfs extracellular vesicles inside clathrin coats', 'تبتلع مضخة الصوديوم حويصلات كاملة'],
        ['Both processes pass intact bacteria directly through aquaporin channels', 'كلاهما يمرر البكتيريا عبر قنوات الأكوابورين'],
      ],
      solEn: '<strong>Bulk transport</strong> (phagocytosis/exocytosis) requires ATP and cytoskeletal actin pseudopods wrapping membranes into vesicles, distinct from carrier-mediated ion pumping.',
      solAr: '<strong>النقل الحويصلي الكتلي</strong> يطوي الغشاء بتوجيه خيوط الأكتين لاقتناص أجسام كبيرة بعكس المضخات البروتينية الأيونية.',
      hintsEn: ['Compare bulk vesicle membrane wrapping vs single-ion carrier channel.', 'Macrophages extend actin pseudopodia.', 'Both use ATP, yet differ structurally.'],
      hintsAr: ['قارن طي الغشاء كلياً بناقل أيوني مفرد.', 'تمدد البلعمية أقداماً كاذبة بالأكتين.', 'الاختلاف في الآلية الغشائية الكتلية.'],
      ...H.figPie('Cellular ATP Transport Energy Budget (%)', 'توزيع طاقة النقل الخلوي (٪)', [{ label: 'Ion Pumps (52%)', value: 52 }, { label: 'Phagocytosis / Actin (30%)', value: 30 }, { label: 'Exocytosis (18%)', value: 18 }], [{ label: 'مضخات أيونية (52%)', value: 52 }, { label: 'بلعمة وأكتين (30%)', value: 30 }, { label: 'إخراج خلوي (18%)', value: 18 }]),
    },
  ];

  // 84 Catalog Records: 28 Easy + 28 Med + 28 Hard — EVERY entE unique!
  const cEasy = [
    ['cat-e1', 'Nucleolus', 'النويّة', 'Transcribes rRNA and assembles ribosomal subunits inside nucleus', 'تنسخ rRNA وتجمّع وحدات الرايبوسوم داخل النواة', 'Dense non-membrane region inside eukaryotic nucleus', 'منطقة كثيفة غير محاطة بغشاء داخل النواة', 'Assembles cellulose cell wall sheets', 'تبني صفائح السيليلوز', 'Generates ATP via cristae', 'تنتج ATP بالأعراف', 'Detoxifies alcohol via catalase', 'تزيل السمية بالكاتاليز', 'Organelle Biology', 'بيولوجيا العضيات', 22, 14, 6, 'Eukaryotic Nucleus', 'النواة الحقيقية', 'Nuclear Envelope', 'الغلاف النووي'],
    ['cat-e2', 'Rough ER', 'الشبكة الخشنة', 'Translates and folds secretory/membrane proteins via attached ribosomes', 'تترجم وتطوي البروتينات الإفرازية بالرايبوسومات الملتصقة', 'Studded with 80S ribosomes facing cytosolic face', 'مرصعة برايبوسومات 80S على سطحها', 'Stores central cell-sap turgor water', 'تخزن ماء الامتلاء المركزي', 'Splits glucose anaerobically', 'تشطر الجلوكوز لا هوائياً', 'Synthesizes steroid sex hormones', 'تصنع الهرمونات الستيرويدية', 'Endomembrane System', 'الجهاز الغشائي', 30, 18, 8, 'Cytoplasmic Lumen', 'تجويف السيتوبلازم', 'Smooth ER', 'الشبكة الملساء'],
    ['cat-e3', 'Golgi Apparatus', 'جهاز جولجي', 'Modifies, glycosylates, sorts, and packages vesicles for secretion', 'يعدّل البروتينات ويربطها بالسكريات ويغلّفها في حويصلات', 'Flattened stacked cis-to-trans membrane cisternae', 'أكياس غشائية مسطحة متراصة قطبية', 'Pumps H+ into mitochondrial matrix', 'يضخ البروتونات للميتوكندريا', 'Replicates semi-conservative DNA', 'يضاعف DNA شبه المحافظ', 'Forms actin cleavage furrow', 'يكون التخصر السيتوبلازمي', 'Secretory Pathway', 'مسار الإفراز', 28, 16, 7, 'Secretory Trafficking', 'النقل الإفرازي', 'Secretory Vesicle', 'الحويصلة الإفرازية'],
    ['cat-e4', 'Mitochondrion', 'الميتوكندريا', 'Produces bulk cellular ATP through Krebs cycle and oxidative phosphorylation', 'تنتج معظم ATP الخلوي عبر كريبس والفسفرة التأكسدية', 'Double membrane with folded inner cristae and circular DNA', 'غشاء مزدوج بأعراف مطوية و DNA حلقي', 'Fixes CO2 into RuBP sugar', 'تثبت ثاني أكسيد الكربون', 'Synthesizes chitin cell walls', 'تصنع جدار الكايتين', 'Digests engulfed bacteria with acid', 'تهضم البكتيريا بالحمض', 'Bioenergetics', 'الطاقة الحيوية', 36, 15, 5, 'Eukaryotic Cytosol', 'سيتوسول حقيقيات النوى', 'Chloroplast', 'البلاستيدة الخضراء'],
    ['cat-e5', 'Chloroplast', 'البلاستيدة الخضراء', 'Captures solar photons on thylakoids to synthesize glucose in stroma', 'تمتص الضوء في الثايلاكويد لتصنيع السكر في اللحمة', 'Contains chlorophyll, grana stacks, and 70S ribosomes', 'تحوي الكلوروفيل وأقراص الجرانا ورايبوسومات 70S', 'Digests worn peroxisomes in animals', 'تهضم البيروكسيسومات الحيوانية', 'Assembles mitotic centriole spindles', 'تبني مريكزات المغزل الحيواني', 'Pumps Na+ out across nerve axons', 'تضخ الصوديوم في الأعصاب', 'Plant Plastids', 'البلاستيدات النباتية', 34, 14, 9, 'Plant Mesophyll', 'النسيج الوسطي النباتي', 'Chromoplast', 'البلاستيدة الملونة'],
    ['cat-e6', 'Central Vacuole', 'الفجوة العصارية المركزية', 'Maintains plant turgor pressure and stores water, ions, and pigments', 'تحفظ ضغط الامتلاء النباتي وتخزن الماء والأيونات والأصباغ', 'Bounded by selective tonoplast membrane up to 80% cell volume', 'محاطة بغشاء التونوبلاست وتشغل معظم حجم الخلية', 'Oxidizes fatty acids into peroxide', 'تؤكسد الأحماض الدهنية', 'Translates viral mRNA strands', 'تترجم mRNA الفيروسي', 'Packages collagen for exocytosis', 'تغلف الكولاجين للإفراز', 'Plant Cell Structure', 'بنية الخلية النباتية', 42, 12, 6, 'Mature Plant Cell', 'الخلية النباتية البالغة', 'Contractile Vacuole', 'الفجوة المنقبضة'],
    ['cat-e7', 'Contractile Vacuole', 'الفجوة المنقبضة', 'Expels excess osmotic water continuously in freshwater protists', 'تطرد الماء الأسموزي الفائض باستمرار في طلائعيات المياه العذبة', 'Radiating canals pulse in Paramecium and Amoeba', 'قنوات نجمية تنبض في البراميسيوم والأميبا', 'Maintains hypertonic brine inside marine algae', 'تحفظ الملوحة بالطحالب البحرية', 'Stores starch grains inside potato tubers', 'تخزن حبيبات النشا في الدرنات', 'Replicates plasmid genes during conjugation', 'تنسخ البلازميد أثناء الاقتران', 'Osmoregulation', 'التنظيم الأسموزي', 26, 11, 4, 'Freshwater Protist', 'طلائعي المياه العذبة', 'Food Vacuole', 'الفجوة الغذائية'],
    ['cat-e8', 'Centrosome', 'الجسم المركزي', 'Organizes spindle microtubules during animal cell division', 'ينظم خيوط المغزل من الأنيبيبات الدقيقة أثناء انقسام الحيوان', 'Contains perpendicular pair of 9-triplet centrioles', 'يحوي زوجاً متعامداً من المريكزات التساعية', 'Forms rigid cellulose cell plate in plants', 'يكون الصفيحة الخلوية في النبات', 'Catalyzes peptide bond condensation', 'يحفز الروابط الببتيدية', 'Hydrolyzes extracellular starch into maltose', 'يحلل النشا خارج الخلية', 'Cell Division Scaffold', 'هيكل الانقسام', 24, 15, 7, 'Animal Cytoplasm', 'سيتوبلازم حيواني', 'Kinetochore', 'السنترومير الحركي'],
    ['cat-e9', 'Cellulose Wall', 'جدار السيليلوز', 'Resists hypotonic bursting and confers tensile rigidity to plant cells', 'يقاوم الانفجار الأسموزي ويمنح الخلية النباتية صلابة هيكلية', 'Cross-linked beta-1,4 glucose microfibrils external to membrane', 'ألياف جلوكوز بيتا خارج الغشاء البلازمي', 'Translates nuclear mRNA into polypeptides', 'يترجم mRNA النووي إلى بروتين', 'Stores hydrophobic triglyceride droplets', 'يخزن الدهون الثلاثية', 'Mediates synaptic vesicle exocytosis', 'يتوسط إفراز الحويصلات العصبية', 'Extracellular Matrix', 'المطرق خارج الخلوي', 40, 16, 8, 'Plant Cell Exterior', 'محيط الخلية النباتية', 'Fungal Chitin', 'كايتين الفطريات'],
    ['cat-e10', 'Glycogen Polymer', 'بوليمر الجلايكوجين', 'Stores rapid-mobilization branched glucose energy in liver and muscle', 'يخزن طاقة الجلوكوز المتفرعة سريعة التحرر في الكبد والعضلات', 'Highly branched alpha-1,4 and alpha-1,6 animal polysaccharide', 'عديد تسكر حيواني شديد التفرع من الجلوكوز', 'Builds rigid insect exoskeletons', 'يبني الهيكل الخارجي للحشرات', 'Forms double-helical genetic information', 'يكون اللولب الوراثي المزدوج', 'Stabilizes phospholipid membranes against frost', 'يثبت الأغشية ضد التجمد', 'Carbohydrate Storage', 'تخزين السكريات', 32, 19, 6, 'Hepatocyte & Muscle', 'الكبد والعضلة', 'Plant Starch', 'نشا النبات'],
    ['cat-e11', 'Plant Starch', 'النشا النباتي', 'Stores photosynthetic glucose inside root and seed plastids', 'يخزن الجلوكوز المصنّع ضوئياً داخل بلاستيدات الجذور والبذور', 'Turns blue-black with Lugol iodine test', 'يتلون بالأزرق الداكن مع محلول اليود', 'Forms impermeable waxy leaf cuticles', 'يكون طبقة الكيوتيكل الشمعية', 'Catalyzes active sodium-potassium pumping', 'يحفز مضخة الصوديوم والبوتاسيوم', 'Assembles fungal septate hyphae walls', 'يبني جدران الخيوط الفطرية', 'Polysaccharides', 'السكريات العديدة', 35, 17, 5, 'Amyloplast Granule', 'حبيبات الأميلوبلاست', 'Cellulose Fiber', 'ألياف السيليلوز'],
    ['cat-e12', 'Chitin Polymer', 'بوليمر الكايتين', 'Builds tough nitrogenous fungal cell walls and arthropod exoskeletons', 'يبني جدران الفطريات وهياكل المفصليات الخارجية المتينة', 'Glucose derivative polymer carrying amino-acetyl side groups', 'مشتق جلوكوزي نيتروجيني يدعم الفطريات والحشرات', 'Forms vertebrate collagen bone matrix', 'يكون نسيج العظام الكولاجيني', 'Transports oxygen inside erythrocyte heme', 'ينقل الأكسجين في الهيموغلوبين', 'Conducts nerve impulses along myelin', 'يوصل السيالات على المايلين', 'Structural Carbs', 'السكريات الهيكلية', 29, 13, 6, 'Fungal Hypha & Insect', 'الفطريات والمفصليات', 'Peptidoglycan', 'الببتيدوجلايكان'],
    ['cat-e13', 'Triglyceride', 'الدهون الثلاثية', 'Provides dense long-term energy storage and thermal insulation', 'تخزن طاقة طويلة الأمد وتوفر عزلاً حرارياً ووقائياً للأعضاء', 'Glycerol esterified to three nonpolar fatty-acid chains', 'جليسرول مرتبط بثلاث سلاسل أحماض دهنية غير قطبية', 'Catalyzes enzyme reactions at lower activation energy', 'تحفز التفاعلات وتخفض طاقة التنشيط', 'Forms hydrophilic pores across membranes', 'تكون قنوات مائية عبر الغشاء', 'Encodes triplet amino-acid codons', 'تشفر كودونات الأحماض الأمينية', 'Lipid Chemistry', 'كيمياء الدهون', 38, 14, 7, 'Adipose Tissue', 'النسيج الدهني', 'Phospholipid', 'الدهون المفسفرة'],
    ['cat-e14', 'Phospholipid', 'الدهون المفسفرة', 'Spontaneously self-assembles amphipathic bilayers forming cell membranes', 'تنتظم تلقائياً في طبقة مزدوجة أمفيباثية تشكل الأغشية الخلوية', 'Hydrophilic phosphate head paired with two hydrophobic tails', 'رأس فوسفاتي محب للماء وذيلان دهنيان كارهان للماء', 'Stores glycogen glucose polymers in liver', 'تخزن الجلايكوجين في الكبد', 'Breaks peptide chains inside acidic stomach', 'تفكك الببتيدات في المعدة', 'Drives muscle actin sliding contraction', 'تحرك خيوط الأكتين العضلية', 'Membrane Architecture', 'بنية الأغشية', 44, 15, 5, 'Plasma Membrane', 'الغشاء البلازمي', 'Cholesterol', 'الكوليسترول'],
    ['cat-e15', 'Steroid Cholesterol', 'الكوليسترول الستيرويدي', 'Buffers membrane fluidity across temperatures and serves as hormone precursor', 'ينظم سيولة الغشاء عبر درجات الحرارة ويشكل نواة الهرمونات الستيرويدية', 'Four-fused carbon ring lipid wedged between acyl tails', 'أربع حلقات كربونية ملتحمة تنغرس بين ذيول الدهون', 'Forms hydrophilic aquaporin channel barrels', 'يكون أنابيب قنوات الماء', 'Hydrolyzes ATP inside myosin motor heads', 'يحلل ATP في رؤوس الميوسين', 'Builds helical RNA transfer cloverleaves', 'يبني أوراق tRNA الناقلة', 'Membrane Lipids', 'دهون الغشاء', 27, 13, 8, 'Animal Bilayer', 'الغشاء الحيواني', 'Estrogen Steroid', 'هرمون الإستروجين'],
    ['cat-e16', 'Hemoglobin Protein', 'بروتين الهيموغلوبين', 'Exhibits quaternary structure binding four O2 molecules cooperatively', 'يمتلك تركيباً رباعياً يربط أربعة جزيئات أكسجين تعاونياً', 'Four globin polypeptides surrounding iron-containing heme rings', 'أربع سلاسل جلوبين تحيط بمجموعات الهيم الحديدية', 'Acts as single-chain fibrous keratin hair rod', 'يعمل كسلسلة مفردة من الكيراتين', 'Digests dietary lipids into glycerol', 'يهضم الدهون إلى جليسرول', 'Stores genetic genes inside mitochondria', 'يخزن الجينات في الميتوكندريا', 'Protein Tiers', 'مستويات البروتين', 41, 18, 6, 'Red Blood Cell', 'كرية الدم الحمراء', 'Myoglobin Monomer', 'الميوغلوبين الأحادي'],
    ['cat-e17', 'Simple Diffusion', 'الانتشار البسيط', 'Moves small nonpolar gases (O2, CO2) directly down concentration gradients', 'ينقل الغازات الصغيرة غير القطبية مباشرة مع تدرج التركيز دون بروتينات', 'Passive thermal motion needing zero membrane channels or ATP', 'حركة حرارية سلبية بلا قنوات وبلا صرف طاقة', 'Pumps glucose uphill against gradients', 'يضخ الجلوكوز عكس التدرج', 'Engulfs whole microbes by pseudopodia', 'يبتلع الميكروبات بالأقدام الكاذبة', 'Exports secretory hormones via Golgi vesicles', 'يفرز الهرمونات بحويصلات جولجي', 'Passive Transport', 'النقل السلبي', 31, 16, 4, 'Hydrophobic Core', 'القلب الكاره للماء', 'Facilitated Diffusion', 'الانتشار الميسر'],
    ['cat-e18', 'Facilitated Diffusion', 'الانتشار الميسر', 'Speeds passive passage of polar ions and glucose via channel/carrier proteins', 'يسرّع عبور الأيونات القطبية والجلوكوز سلبياً عبر بروتينات ناقلة أو قنوات', 'Downhill gradient flux showing saturation kinetics without ATP', 'تدفق مع التدرج يظهر تشبعاً دون استهلاك طاقة', 'Transports solutes strictly from low to high concentration', 'ينقل المواد من التركيز الأدنى للأعلى', 'Digests foreign viral capsids inside vacuoles', 'يهضم أغلفة الفيروسات بالبلعمة', 'Assembles ribosomal subunits in nucleoli', 'يجمع وحدات الرايبوسوم بالنوية', 'Membrane Channels', 'القنوات الغشائية', 33, 19, 7, 'Transmembrane Carrier', 'الناقل الغشائي', 'Active Pump', 'المضخة النشطة'],
    ['cat-e19', 'Aquaporin Channel', 'قناة الأكوابورين', 'Permits rapid passive osmotic flux of water across lipid bilayers', 'تسمح بتدفق أسموزي فائق السرعة لجزيئات الماء عبر الأغشية الدهنية', 'Dedicated water-selective transmembrane pore abundant in kidneys', 'مسام غشائية متخصصة للماء تكثر في الكلية', 'Actively pumps Na+ against electrochemical potential', 'تضخ الصوديوم عكس التدرج الكهربائي', 'Hydrolyzes glycogen into free glucose-1-phosphate', 'تحلل الجلايكوجين إلى جلوكوز', 'Replicates lagging Okazaki fragments', 'تضاعف قطع أوكازاكي المتأخرة', 'Osmosis Kinetics', 'حركية الأسموزية', 39, 15, 6, 'Renal Collecting Duct', 'القناة الجامعة الكلوية', 'Ion Gate', 'البوابة الأيونية'],
    ['cat-e20', 'Isotonic Solution', 'المحلول المتساوي الأسموزية', 'Produces zero net water gain or loss, keeping animal cells normal and plant cells flaccid', 'يحقق توازناً دون تغير صافي في الماء فتبقى الخلية الحيوانية طبيعية والنباتية رخوة', 'Equal solute osmolarity across both sides of plasma membrane', 'تساوي الأسمولارية على جانبي الغشاء البلازمي', 'Lyses red blood cells by rapid swelling', 'يفجر كريات الدم الحمراء بالانتفاخ', 'Shrinks plant vacuoles away from cell walls', 'يكمش فجوة النبات بعيداً عن الجدار', 'Drives active endocytosis of starch', 'يحفز بلعمة النشا نشطاً', 'Tonicity States', 'حالات التركيز الأسموزي', 25, 14, 5, 'Clinical Saline (0.9%)', 'المحلول الملحي الفسيولوجي', 'Hypotonic Bath', 'محلول منخفض التركيز'],
    ['cat-e21', 'Hypertonic Solution', 'المحلول عالي التركيز', 'Draws water osmotically out of cells causing animal crenation and plant plasmolysis', 'يسحب الماء أسموزياً خارج الخلية مسبباً انكماش الحيوانية وبلزمة النباتية', 'External solute concentration exceeds intracellular osmolarity', 'تركيز المذاب الخارجي أعلى من السيتوبلازم الداخلي', 'Swells plant cells to maximal turgor firmness', 'ينفخ النبات لأقصى ضغط امتلاء', 'Neutralizes lysosomal pH to 7.4', 'يعادل حموضة الليسوسوم إلى 7.4', 'Activates mitotic cytokinesis cleavage furrows', 'ينشط انخصار السيتوبلازم', 'Osmotic Stress', 'الإجهاد الأسموزي', 37, 16, 6, 'Concentrated Brine', 'المحلول الملحي المركز', 'Isotonic Saline', 'المحلول المتساوي'],
    ['cat-e22', 'Exocytosis Process', 'الإخراج الخلوي', 'Fuses internal secretory vesicles with plasma membrane to release neurotransmitters or hormones', 'يدمج الحويصلات الإفرازية مع الغشاء البلازمي لإطلاق الهرمونات والنواقل للخارج', 'ATP-dependent bulk export expanding outer membrane surface', 'تصدير كتلي مستهلك للطاقة يزيد مساحة الغشاء', 'Imports large bacteria into acidic phagosomes', 'يدخل البكتيريا نحو الليسوسوم', 'Moves oxygen passively through lipid tails', 'يمرر الأكسجين سلبياً عبر الدهون', 'Breaks peptide polymers into single amino acids', 'يكسر البروتين إلى أحماض أمينية', 'Vesicular Transport', 'النقل الحويصلي', 30, 17, 5, 'Synaptic & Endocrine Cells', 'الخلايا العصبية والغدية', 'Endocytosis', 'الإدخال الخلوي'],
    ['cat-e23', 'Nucleoid Region', 'منطقة النوويد البكتيرية', 'Houses circular naked prokaryotic DNA lacking a nuclear envelope', 'تحوي المادة الوراثية الحلقية لبدائيات النوى دون غلاف نووي محيط', 'Unenclosed chromosomal loop within bacterial cytoplasm', 'حلقة كروموسومية غير محاطة بغشاء في البكتيريا', 'Condenses 80S eukaryotic spliceosome enzymes', 'تكثف أجسام التضفير حقيقية النوى', 'Carries out aerobic Krebs ATP synthesis', 'تنفذ حلقة كريبس داخل الميتوكندريا', 'Packages secretory zymogen vesicles', 'تغلف الحويصلات الإفرازية', 'Prokaryote Anatomy', 'تشريح البدائيات', 23, 12, 6, 'Bacterial Cytosol', 'سيتوسول البكتيريا', 'Eukaryotic Nucleus', 'النواة الحقيقية'],
    ['cat-e24', 'Peptidoglycan Wall', 'جدار الببتيدوجلايكان', 'Protects Eubacteria from osmotic lysis using cross-linked amino-sugar chains', 'يحمي البكتيريا الحقيقية من الانفجار الأسموزي بشبكة سكريات أمينية وببتيدات قصيرة', 'Specific biochemical target disrupted by penicillin antibiotics', 'الهدف الكيميائي النوعي الذي يثبطه المضاد الحيوي البنسلين', 'Builds plant vascular xylem tracheids', 'يبني قصيبات الخشب النباتي', 'Forms human epidermal keratin barrier', 'يكون حاجز الكيراتين الجلدي', 'Assembles fungal chitinous fruiting bodies', 'يبني الأجسام الثمرية للفطريات', 'Microbial Envelopes', 'أغلفة الميكروبات', 36, 15, 7, 'Bacterial Cell Wall', 'جدار البكتيريا الحقيقية', 'Archaea Envelope', 'غلاف البدائيات الأركية'],
    ['cat-e25', 'Primary Structure', 'التركيب الأولي للبروتين', 'Specifies linear sequence of amino acids linked by covalent peptide bonds', 'يحدد التسلسل الخطي الدقيق للأحماض الأمينية المرتبطة بالروابط الببتيدية', 'Encoded directly by mRNA codons and resists gentle heat denaturation', 'مشفّر مباشرة بكودونات mRNA ويقاوم الحرارة المعتدلة', 'Stabilized exclusively by disulfide bridges between cysteines', 'تثبته الجسور الكبريتية وحدها', 'Formed only when four subunits aggregate together', 'يتكون فقط بتجمع أربع سلاسل', 'Comprises hydrogen bonds between backbone carbonyls', 'ينتج عن روابط هيدروجينية في العمود الفقري', 'Protein Folding', 'طي البروتينات', 28, 14, 8, 'Polypeptide Backbone', 'العمود الببتيدي', 'Secondary Helix', 'التركيب الثانوي'],
    ['cat-e26', 'Secondary Helix', 'التركيب الثانوي الحلزوني', 'Coils or pleads polypeptide backbones via repeating hydrogen bonds', 'يلتف أو يطوي العمود الفقري للبروتين عبر روابط هيدروجينية متكررة منتظمة', 'Alpha-helix and beta-pleated sheet independent of R-group chemistry', 'لولب ألفا وصفيحة بيتا دون تدخل السلاسل الجانبية', 'Joins phosphate sugars in DNA backbones', 'يربط السكر والفوسفات في DNA', 'Requires covalent iron-heme prosthetic cages', 'يتطلب وجود الحديد والهيم', 'Breaks down during enzymatic starch hydrolysis', 'يتحلل أثناء هضم النشا', 'Protein Geometry', 'هندسة البروتين', 29, 13, 6, 'Polypeptide Segment', 'مقطع السلسلة', 'Tertiary Domain', 'التركيب الثلاثي'],
    ['cat-e27', 'Cisternae Polarity', 'قطبية أكياس جولجي', 'Receives ER vesicles at cis face and dispatches sorted cargo from trans face', 'تستقبل الحويصلات عند الوجه المستقبل (سيس) وتصدّرها معدّلة من الوجه الناضج (ترانس)', 'Directional maturation gradient across stacked Golgi membranes', 'تدرج نضج متجه عبر أغشية جولجي المتراصة', 'Replicates circular mitochondrial DNA', 'يضاعف DNA الميتوكندريا الحلقي', 'Forms nuclear pore baskets for RNA export', 'يكون ثقوب الغلاف النووي', 'Maintains vacuole turgor in root tips', 'يحفظ امتلاء فجوة الجذر', 'Organelle Polarity', 'قطبية العضيات', 31, 16, 7, 'Golgi Stack', 'مجموعة جولجي', 'Endosome', 'الإندوسوم الداخلي'],
    ['cat-e28', 'Pinocytosis Uptake', 'الشرب الخلوي (البلعمة السائلة)', 'Non-selectively gulps extracellular fluid and dissolved solutes into tiny vesicles', 'يدخل السائل خارج الخلوي وما يذوب فيه عشوائياً عبر حويصلات غشائية دقيقة', 'Fluid-phase bulk endocytosis contrasting with solid phagocytosis', 'إدخال سائل كتلي يقابل بلعمة الأجسام الصلبة', 'Selectively filters ions by 1:1 voltage channels', 'يرشح الأيونات عبر قنوات الفولتية', 'Synthesizes glycerol ester bonds on ER', 'يصنع روابط الدهون على الشبكة', 'Maintains static water equilibrium across gills', 'يحفظ الاتزان المائي في الخياشيم', 'Bulk Endocytosis', 'الإدخال الحويصلي', 26, 15, 4, 'Eukaryotic Surface', 'سطح حقيقيات النوى', 'Phagocytosis', 'البلعمة الصلبة'],
  ];

  const cMed = [
    ['cat-m1', 'Tertiary Folding', 'الطي الثلاثي للبروتين', 'Driven by hydrophobic R-group clustering away from water plus ionic and disulfide bonds', 'ينتج عن انطواء المجموعات الجانبية الكارهة للماء نحو الداخل مع الروابط الأيونية والكبريتية', 'Defines the specific 3D active-site pocket of monomeric enzymes', 'يحدد شكل الجيب الثلاثي للموقع النشط في الإنزيم', 'Maintains straight DNA phosphate strands', 'يحفظ استقامة أشرطة الـ DNA', 'Occurs strictly between separate protein chains', 'يحدث فقط بين سلاسل مستقلة', 'Depends solely on peptide bond formation', 'يعتمد حصراً على الروابط الببتيدية', 'Protein Biophysics', 'فيزياء البروتين', 34, 18, 9, 'Enzyme Active Pocket', 'الموقع النشط', 'Quaternary Complex', 'المعقد الرباعي'],
    ['cat-m2', 'Quaternary Assembly', 'التجمع الرباعي للبروتين', 'Integrates two or more separate polypeptide subunits into one functional complex', 'يدمج سلسلتين ببتيديتين مستقلتين أو أكثر في معقد وظيفي واحد متعاون', 'Exhibited by hemoglobin tetramers, antibodies, and collagen triple helices', 'يظهر في رباعي الهيموغلوبين والأجسام المضادة والكولاجين', 'Applies to every single-chain enzyme like myoglobin', 'ينطبق على كل إنزيم أحادي السلسلة', 'Forms only when carbohydrates bond lipids', 'ينشأ بارتباط الكربوهيدرات بالدهون', 'Cleaves DNA phosphodiester backbones', 'يفكك العمود السكري للـ DNA', 'Macromolecular Complexes', 'المعقدات الجزيئية', 38, 16, 7, 'Multimeric Enzymes', 'الإنزيمات متعددة الوحدات', 'Tertiary Monomer', 'الوحدة الثلاثية'],
    ['cat-m3', 'Proton-Potassium Pump', 'مضخة الهيدروجين والبوتاسيوم', 'Generates acidic gastric or guard-cell gradients by pumping H+ against concentration using ATP', 'تولّد تدرجات حمضية أو غشائية بضخ البروتونات عكس التركيز باستهلاك ATP', 'Electrogenic ATPase creating membrane voltage potential across plants and stomach', 'إنزيم يستهلك ATP لبناء فرق جهد بروتوني غشائي', 'Diffuses carbon dioxide passively across alveoli', 'ينقل CO2 سلبياً في الرئة', 'Synthesizes glucose inside leaf stroma', 'يصنع الجلوكوز في لحمة البلاستيدة', 'Packages glycogen granules inside liver', 'يخزن الجلايكوجين في الكبد', 'Active Ion Pumps', 'المضخات الأيونية', 43, 17, 6, 'Plant & Gastric Membranes', 'أغشية النبات والمعدة', 'Passive Channel', 'القناة السلبية'],
    ['cat-m4', 'Receptor Endocytosis', 'البلعمة الموجهة بالمستقبل', 'Concentrates trace target ligands via coated pits lined with clathrin protein', 'تلتقط الجزيئات النوعية النادرة عبر مستقبلات غشائية داخل حفر مبطنة بالكلاذرين', 'Used by mammalian cells to clear LDL cholesterol droplets', 'الآلية التي تمتص بها الخلايا جسيمات الكوليسترول منخفض الكثافة', 'Transports Na+ out during nerve repolarization', 'تخرج الصوديوم أثناء إعادة الاستقطاب', 'Breaks down plant cell walls during abscission', 'تفكك الجدار أثناء تساقط الأوراق', 'Conducts simple water osmosis via aquaporins', 'توصل الماء أسموزياً عبر الأكوابورين', 'Selective Trafficking', 'النقل النوعي', 36, 15, 8, 'Coated Membrane Pits', 'الحفر المغلفة', 'Bulk Pinocytosis', 'الشرب الخلوي'],
    ['cat-m5', 'Gap Junctions', 'الوصلات الفجوية', 'Couples electrical depolarization rapidly between cardiac muscle cells via connexon pores', 'تنقل الإشارات الكهربائية والأيونات فوراً بين خلايا عضلة القلب عبر قنوات بروتينية متصلة', 'Animal tissue cytoplasmic bridges analogous to plant plasmodesmata', 'جسور سيتوبلازمية حيوانية تناظر الروابط البلازمية النباتية', 'Seal bladder walls tightly against urine leakage', 'تغلق جدار المثانة ضد تسرب البول', 'Anchor epidermal skin against mechanical tearing', 'تثبت خلايا الجلد ضد الشد الميكانيكي', 'Digest worn mitochondria via acid enzymes', 'تهضم الميتوكندريا التالفة بالحمض', 'Intercellular Junctions', 'الوصلات الخلوية', 32, 14, 5, 'Cardiac Myocardium', 'عضلة القلب', 'Tight Junction', 'الوصلة المحكمة'],
    ['cat-m6', 'Tight Junctions', 'الوصلات المحكمة', 'Seals epithelial sheets continuously to prevent paracellular fluid leakage between cells', 'تغلق الفراغات بين الخلايا الطلائية بإحكام لمنع تسرب السوائل عبر المسافات البينية', 'Forms blood-brain barrier and intestinal lumen seal', 'تكون الحاجز الدموي الدماغي وعازل الأمعاء', 'Passes action potentials across heart chambers', 'تمرر السيالات بين حجرات القلب', 'Generates ATP via photosynthetic electron flow', 'تولد ATP من الضوء', 'Builds rigid chitinous fungal hyphae', 'تبني خيوط الفطريات', 'Epithelial Barriers', 'الحواجز الطلائية', 35, 16, 6, 'Intestinal & Renal Epithelium', 'طلائية الأمعاء والكلية', 'Desmosome Anchor', 'الديسموزوم المثبت'],
    ['cat-m7', 'Desmosome Junctions', 'الديسموزومات المثبتة', 'Spot-welds cells together via keratin intermediate filaments to resist mechanical shear stress', 'تلحم الخلايا المتجاورة موضعياً عبر خيوط الكيراتين المتوسطة لمقاومة الشد والتمزق', 'Abundant in stretched heart muscle and skin epidermis', 'تغزر في خلايا البشرة والعضلات المعرضة للشد', 'Allows free cytoplasmic RNA exchange between neurons', 'تمرر RNA حراً بين الأعصاب', 'Detoxifies hydrogen peroxide inside hepatocytes', 'تفكك الماء الأكسجيني بالكبد', 'Replicates viral RNA inside bacterial hosts', 'تضاعف RNA الفيروسي', 'Tissue Mechanics', 'ميكانيكا الأنسجة', 33, 18, 7, 'Epidermis & Cardiac Wall', 'البشرة وجدار القلب', 'Gap Pore', 'الفجوة الأيونية'],
    ['cat-m8', '70S vs 80S Ribosomes', 'رايبوسومات 70S و 80S', 'Explains selective antibiotic targeting of bacterial translation without harming human cytosol', 'تفسر استهداف المضادات الحيوية لترجمة البكتيريا انتقائياً دون تعطيل رايبوسومات سيتوسول الإنسان', 'Prokaryotes & mitochondria carry 70S vs 80S in eukaryotic cytosol', 'تحمل البدائيات والميتوكندريا 70S مقابل 80S في السيتوسول الحقيقي', 'Separates cell nuclei during meiotic metaphase', 'تفصل الأنوية في الطور الاستوائي', 'Converts unsaturated fats into glycogen', 'تحول الدهون إلى جلايكوجين', 'Stores genetic blueprints inside nucleoli', 'تخزن المخطط الجيني بالنوية', 'Clinical Microbiology', 'الأحياء الجزيئية السريرية', 45, 19, 8, 'Translation Apparatus', 'جهاز الترجمة', 'Eukaryotic Cytosol', 'السيتوسول الحقيقي'],
    ['cat-m9', 'Water Specific Heat', 'الحرارة النوعية العالية للماء', 'Stabilizes aquatic and cellular temperatures by absorbing heat to break hydrogen bonds', 'تثبت حرارة المحيطات والخلايا بامتصاص طاقة حرارية كبيرة لكسر الروابط الهيدروجينية قبل ارتفاع الحرارة', 'Prevents lethal enzyme denaturation during midday solar exposure', 'تحمي الإنزيمات من التلف الحراري أثناء النهار', 'Lowers freezing density of nonpolar lipid oils', 'تخفض كثافة الزيوت عند التجمد', 'Pumps glucose across dialysis cellulose bags', 'تضخ السكر عبر أكياس الديلزة', 'Replaces peptide linkages with ester bridges', 'تستبدل الببتيد بالإستر', 'Thermal Buffering', 'التنظيم الحراري', 41, 14, 6, 'Aquatic & Cellular Fluid', 'البيئة المائية والخلوية', 'Heat of Vaporization', 'حرارة التبخر'],
    ['cat-m10', 'Evaporative Cooling', 'التبريد بالتبخر', 'Removes hottest water molecules carrying highest kinetic energy from skin or leaf surfaces', 'يزيل أعلى جزيئات الماء طاقةً حركيةً عن الجلد وأوراق النبات ليخفض حرارتهما', 'High heat of vaporization breaks extensive H-bonds during phase change', 'حرارة التبخر العالية تكسر الروابط الهيدروجينية', 'Freezes water rapidly at 4°C inside mitochondria', 'يجمد الماء عند ٤ مئوية داخل الميتوكندريا', 'Raises blood pH by retaining lactic acid', 'يرفع قلوية الدم بحبس اللاكتيك', 'Halts stomatal transpiration during high wind', 'يوقف النتح أثناء الرياح الشديدة', 'Thermoregulation', 'التوازن الحراري', 37, 15, 7, 'Sweat & Leaf Transpiration', 'التعرق ونتح الأوراق', 'Ice Buoyancy', 'طفو الجليد'],
    ['cat-m11', 'Amphipathic Integral Protein', 'البروتين الغشائي المندمج', 'Spans bilayer via hydrophobic nonpolar alpha-helices while exposing polar ends to water', 'يعبر الطبقة المزدوجة بحلقات غير قطبية كارهة للماء ويعرّض أطرافه القطبية للماء على الجانبين', 'Forms ion channels, GPCR receptors, and proton pumps', 'يشكل القنوات الأيونية والمستقبلات والمضخات', 'Floats freely outside cell walls in xylem sap', 'يطفو خارج الجدران في عصارة الخشب', 'Dissolves phospholipids into neutral glycerol', 'يفكك الدهون المفسفرة إلى جليسرول', 'Condenses chromatin inside G1 interphase', 'يكثف الكروماتين في الطور البيني', 'Membrane Proteins', 'بروتينات الغشاء', 39, 17, 5, 'Transmembrane Span', 'عابر الغشاء', 'Peripheral Protein', 'البروتين الطرفي'],
    ['cat-m12', 'Glycoprotein Coat', 'الغلاف السكري البروتيني', 'Serves as cell-surface identity marker enabling immune self-recognition and tissue sorting', 'يعمل كبطاقة هوية سطحية تمكّن جهاز المناعة من تمييز خلايا الذات وتنظيم التحام الأنسجة', 'Short branched oligosaccharides covalently linked to outer membrane proteins', 'سلاسل سكرية متفرعة قصيرة مرتبطة ببروتينات الغشاء الخارجي', 'Generates ATP via anaerobic glycolysis', 'ينتج ATP بالتحلل السكري', 'Stabilizes hydrophobic fatty tails from freezing', 'يحفظ سيولة الذيول الدهنية', 'Translates mitochondrial ribosomes into heme', 'يترجم رايبوسومات الميتوكندريا', 'Cell Recognition', 'التعرف الخلوي', 28, 16, 4, 'Outer Glycocalyx', 'الكأس السكري الخارجي', 'Glycolipid Tag', 'الدهن السكري'],
    ['cat-m13', 'Buffer Bicarbonate Pair', 'المحلول المنظم البيكربوناتي', 'Resists abrupt blood pH drops by reversibly binding or releasing H+ ions around pH 7.4', 'يقاوم التغير المفاجئ في رقم الدم الهيدروجيني باستقبال البروتونات أو منحها عكسياً حول ٧.٤', 'Carbonic acid (H2CO3) and bicarbonate (HCO3-) equilibrium pair', 'توازن حمض الكربونيك وأيونات البيكربونات', 'Accelerates gastric hydrochloric acid to pH 1', 'يرفع حموضة المعدة إلى ١', 'Converts glucose polymers into neutral fats', 'يحول السكريات إلى دهون متعادلة', 'Pumps calcium ions into sarcomeres', 'يضخ الكالسيوم للعضلات', 'Acid-Base Homeostasis', 'توازن الحمض والقاعدة', 42, 18, 6, 'Blood Plasma', 'بلازما الدم', 'Phosphate Buffer', 'منظم الفوسفات'],
    ['cat-m14', 'Alpha-1,4 vs Beta-1,4', 'روابط ألفا مقابل بيتا', 'Dictates whether glucose polymers coil as digestible starch or pack as rigid straight cellulose', 'يحدد التفاف بوليمر الجلوكوز كنشا قابل للهضم أو استقامته كألياف سيليلوز بنيوية صلبة', 'Stereochemical orientation of C1 hydroxyl bond between hexoses', 'الاتجاه الفراغي لذرة الهيدروكسيل على الكربون الأول', 'Measures nitrogenous base ratio in DNA', 'يقيس نسبة القواعد النيتروجينية', 'Controls mRNA capping inside nucleus', 'يتحكم في تغطية mRNA بالنواة', 'Regulates sodium-potassium pump speed', 'ينظم سرعة مضخة الصوديوم', 'Stereochemistry', 'الكيمياء الفراغية', 31, 14, 8, 'Polysaccharide Chain', 'السلسلة السكرية', 'Glycogen Branch', 'تفرع الجلايكوجين'],
    ['cat-m15', 'Microfilament Actin', 'خيوط الأكتين الدقيقة', 'Drives amoeboid pseudopodia, muscle contraction, and animal cytokinesis cleavage furrow', 'تقود الحركة الأميبية وانقباض العضلات وتخصر انقسام السيتوبلازم في الخلية الحيوانية', 'Thin 7 nm double-helical globular actin cables interacting with myosin', 'خيوط رفيعة من الأكتين الكروي تتفاعل مع الميوسين', 'Builds hollow 9+2 sperm flagellar shafts', 'تبني أسواط الحيوانات المنوية ٩+٢', 'Stores calcium phosphate crystals in bone', 'تخزن فوسفات الكالسيوم', 'Synthesizes ribosomal RNA inside nucleoli', 'تصنع rRNA بالنوية', 'Cytoskeletal Motors', 'محركات الهيكل الخلوي', 35, 16, 7, 'Cell Cortex & Myofibril', 'قشرة الخلية والليف العضلي', 'Intermediate Keratin', 'خيوط الكيراتين'],
    ['cat-m16', 'Intermediate Filaments', 'الخيوط المتوسطة', 'Anchors organelles and nucleus permanently using fibrous keratin or nuclear lamins', 'تثبت النواة والعضيات في مواقعها بثبات دائم باستخدام الكيراتين واللامينات النووية', '10 nm cable-like scaffolds lacking rapid dynamic assembly/disassembly', 'دعامات ليفية متينة دائمة بقطر ١٠ نانومتر', 'Generates cytoplasmic streaming via ATP hydrolysis', 'تولد الانسياب السيتوبلازمي بالطاقة', 'Conducts osmotic water across root cortex', 'تنقل الماء أسموزياً بالجذر', 'Breaks covalent peptide bonds in food', 'تكسر الروابط الببتيدية بالغذاء', 'Structural Cytoskeleton', 'الدعامة الخلوية', 29, 13, 5, 'Nuclear Lamina & Skin', 'الصفيحة النووية والجلد', 'Tubulin Spindle', 'مغزل التيوبيولين'],
    ['cat-m17', 'Autophagy Recycling', 'الالتهام الذاتي الخلوي', 'Encloses damaged organelles inside double membranes fusing with lysosomes to reuse amino acids', 'يغلف العضيات التالفة ويدمجها مع الليسوسومات لتفكيكها وإعادة تدوير أحماضها الأمينية', 'Essential starvation survival and cellular quality-control mechanism', 'آلية حيوية للبقاء ومراقبة جودة العضيات', 'Replicates plastid genomes prior to cytokinesis', 'تضاعف جينوم البلاستيدات', 'Exports extracellular matrix collagen fibers', 'تفرز ألياف الكولاجين للخارج', 'Neutralizes excess blood glucose via insulin', 'تعادل سكر الدم بالأنسولين', 'Organelle Turnover', 'تدوير العضيات', 36, 17, 6, 'Autophagosome-Lysosome', 'الجسيم البلعمي الذاتي', 'Apoptosis Cascade', 'الموت المبرمج'],
    ['cat-m18', 'Osmotic Plasmolysis', 'البلزمة الأسموزية النباتية', 'Pulls plant plasma membrane away from rigid cell wall when immersed in hypertonic salt', 'يسحب الغشاء البلازمي النباتي مبتعداً عن الجدار الخلوي الصلب عند وضعه في محلول ملحي مركز', 'Reversible wilting drop in turgor pressure caused by vacuole water loss', 'انخفاض عكسي في ضغط الامتلاء لفقد ماء الفجوة', 'Bursts plant vacuoles by rapid water entry', 'يفجر الفجوة النباتية بدخول الماء', 'Converts chloroplasts into mitochondria', 'يحول البلاستيدات لميتوكندريا', 'Halts active sucrose phloem transport upward', 'يعكس نقل اللحاء للأعلى', 'Plant Osmosis', 'أسموزية النبات', 40, 15, 7, 'Wilted Leaf Cell', 'خلية الورقة الذابلة', 'Turgid Guard Cell', 'الخلية الحارسة الممتلئة'],
    ['cat-m19', 'Crenation Shrinkage', 'انكماش كريات الدم', 'Shrivels animal erythrocytes into spiked shapes inside hypertonic intravenous fluids', 'يجعّد كريات الدم الحمراء ويكمشها عند تعرضها لسوائل وريدية عالية التركيز الملحية', 'Loss of intracellular water without protective cell wall', 'فقدان الماء الداخلي دون جدار خلوي واقٍ', 'Causes rapid hemolysis by osmotic swelling', 'يسبب تحلل وانفجار الخلايا بالتضخم', 'Increases hemoglobin O2 saturation permanently', 'يرفع تشبع الهيموغلوبين دائماً', 'Stimulates mitotic bone-marrow proliferation', 'يحفز انقسام نخاع العظم', 'Clinical Osmolarity', 'الأسمولارية السريرية', 33, 14, 5, 'Venous Bloodstream', 'مجرى الدم الوريدي', 'Hemolysis Lysis', 'التحلل بالانتفاخ'],
    ['cat-m20', 'Signal Recognition SRP', 'جسيم التعرف الإشاري', 'Pauses nascent peptide translation and docks ribosome onto Rough ER translocon pore', 'يوقف الترجمة مؤقتاً عند قراءة الببتيد الإشاري ويلحم الرايبوسوم بقناة الشبكة الإندوبلازمية الخشنة', 'Ribonucleoprotein guide recognizing hydrophobic N-terminal ER address tags', 'موجه بروتيني يتعرف تسلسل التوجيه للشبكة الخشنة', 'Splices nuclear introns from pre-mRNA', 'يزيل الإنترونات من الرسول الأولي', 'Replicates lagging DNA Okazaki fragments', 'يضاعف قطع أوكازاكي المتأخرة', 'Generates proton gradient inside cristae', 'يبني تدرج البروتون بالأعراف', 'Protein Targeting', 'توجيه البروتينات', 34, 16, 6, 'ER Membrane Dock', 'مرسى الشبكة الخشنة', 'Nuclear Importin', 'ناقل النواة'],
    ['cat-m21', 'Renaturation Folding', 'استعادة الطي النشط', 'Shows primary amino-acid sequence alone contains complete 3D folding information (Anfinsen)', 'يثبت أن التسلسل الأولي للأحماض الأمينية وحده يحتوي كامل المعلومات اللازمة للطي الثلاثي الوظيفي', 'Observed when denatured ribonuclease regains 100% catalytic activity after urea removal', 'يعود الإنزيم الممسوخ لنشاطه الكامل بعد إزالة اليوريا', 'Proves DNA polymerase builds RNA primers', 'يثبت بناء بادئات RNA بالبوليميريز', 'Demonstrates irreversible lipid bilayer crystallization', 'يثبت تبلور الدهون غير العكسي', 'Converts quaternary hemoglobin into glycogen', 'يحول الهيموغلوبين لجلايكوجين', 'Anfinsen Principle', 'مبدأ أنفينسن', 37, 15, 7, 'Ribonuclease Assay', 'اختبار الريبونوكلييز', 'Thermal Denaturation', 'التمسخ الحراري'],
    ['cat-m22', 'Nuclear Pore Complex', 'معقد الثقب النووي', 'Selectively gates mRNA export and ribosomal subunit/transcription factor import across double nuclear envelope', 'ينظم انتقائياً خروج mRNA ودخول البروتينات النووية ووحدات الرايبوسوم عبر الغلاف النووي المزدوج', 'Octagonal protein basket spanning inner and outer nuclear membranes', 'سلة بروتينية ثمانية تخترق غشاءي النواة', 'Pumps glucose against gradients into chloroplasts', 'يضخ السكر داخل البلاستيدة', 'Synthesizes phospholipid fatty-acid chains', 'يصنع سلاسل الأحماض الدهنية', 'Drives mitotic cytokinesis cell-plate vesicles', 'يحرك حويصلات الصفيحة الخلوية', 'Nuclear Transport', 'النقل النووي', 30, 14, 6, 'Nuclear Envelope', 'الغلاف النووي', 'Nuclear Lamina', 'الصفيحة النووية'],
    ['cat-m23', 'ATP Hydrolysis Coupling', 'اقتران تحلل ATP', 'Transfers terminal phosphate onto substrates or pumps, turning endergonic work exergonic', 'ينقل مجموعة الفوسفات الطرفية لتنشيط الركائز والمضخات محوّلاً التفاعلات الماصة إلى طاردة موفرة للطاقة', 'Negative free-energy ΔG ≈ -30.5 kJ/mol drives cellular work', 'طاقة حرة سالبة تقود النقل والبناء والحركة', 'Forms covalent disulfide bonds in hair keratin', 'يكون الجسور الكبريتية في الشعر', 'Prevents osmosis inside freshwater amoeba', 'يمنع الأسموزية في الأميبا', 'Stores double-helical genes inside ribosomes', 'يخزن الجينات في الرايبوسومات', 'Energy Coupling', 'اقتران الطاقة', 43, 18, 7, 'Cellular Work', 'العمل الخلوي', 'Phosphorylation', 'الفسفرة'],
    ['cat-m24', 'Electrogenic Voltage Pump', 'المضخة المولدة للجهد', 'Builds net membrane electrical potential (negative inside) by exporting unequal cation charges', 'تولّد فرق جهد كهربائي عبر الغشاء (سالب داخلياً) بضخ شحنات موجبة غير متكافئة العدد', 'Exemplified by 3 Na+ out vs 2 K+ in and plant H+-ATPases', 'مثالها مضخة ٣ صوديوم مقابل ٢ بوتاسيوم ومضخات البروتون', 'Equalizes chloride concentrations across dialysis tubes', 'تساوي تركيز الكلور عبر الديلزة', 'Catalyzes passive CO2 alveolar diffusion', 'تحفز انتشار الغازات السنخي', 'Fuses lysosomes onto food vacuoles', 'تدمج الليسوسوم بالفجوة الغذائية', 'Membrane Bioelectricity', 'كهربية الغشاء', 35, 16, 6, 'Axon & Root Membranes', 'أغشية الأعصاب والجذر', 'Cotransporter', 'الناقل المزدوج'],
    ['cat-m25', 'Ubiquitin-Proteasome', 'مسار اليوبيكويتين والبروتيزوم', 'Tags misfolded or obsolete cytosolic proteins with ubiquitin for ATP-driven proteolysis', 'يسم البروتينات التالفة أو المنتهية باليوبيكويتين لتفكيكها داخل معقد البروتيزوم المستهلك للطاقة', 'Cytosolic selective protein quality-control and cyclin degradation pathway', 'نظام تدوير وتكسير السايكلين والبروتينات المعطوبة', 'Engulfs whole invading bacteria by phagocytosis', 'يبتلع البكتيريا بالبلعمة الكلية', 'Synthesizes glycosidic cellulose microfibrils', 'يصنع ألياف السيليلوز الجدارية', 'Transports water across xylem vessel plates', 'ينقل الماء عبر صفائح الخشب', 'Protein Degradation', 'تكسير البروتينات', 32, 15, 5, 'Eukaryotic Cytosol', 'السيتوسول الحقيقي', 'Lysosomal Autophagy', 'الهضم الليسوسومي'],
    ['cat-m26', 'Cis-Trans Fat Isomers', 'الدهون المتحولة مقابل المقرونة', 'Packs artificial trans-unsaturated chains straight like saturated fats, elevating plaque risk', 'تتراص سلاسل الدهون المتحولة بشكل مستقيم يشبه الدهون المشبعة مما يرفع خطر تصلب الشرايين', 'Hydrogenation straightens double-bond geometry without saturating carbons', 'الهدرجة الجزئية تعدل هندسة الرابطة المزدوجة', 'Increases membrane fluidity far above cis oils', 'تزيد سيولة الغشاء فوق الزيوت الطبيعية', 'Supplies essential ribosomal RNA nucleotides', 'تمد الرايبوسوم بالنيوكليوتيدات', 'Prevents freezing in Antarctic icefish', 'تحمي أسماك القطب من التجمد', 'Lipid Nutrition', 'تغذية الدهون', 28, 13, 6, 'Cardiovascular Membranes', 'أغشية الأوعية', 'Polyunsaturated Oil', 'الزيت غير المشبع'],
    ['cat-m27', 'Electron vs Light Scope', 'المجهر الإلكتروني مقابل الضوئي', 'Achieves nanometer resolution (~0.2 nm) using short-wavelength electron beams on dead vacuum-fixed specimens', 'يبلغ دقة تفصيل نانومترية باستخدام حزم إلكترونية قصيرة الطول الموجي على عينات ميتة مفرغة من الهواء', 'TEM maps internal organelles whereas SEM visualizes 3D cell topography', 'النافذ يظهر العضيات الداخلية والماسح يصور السطح ثلاثياً', 'Tracks living cytoplasmic streaming in Elodea leaves', 'يتتبع حركة البلاستيدات الحية في الورقة', 'Uses glass lenses and visible 550 nm photons', 'يستخدم عدسات زجاجية وضوءاً مرئياً', 'Magnifies objects without vacuum dehydration', 'يكبر العينات الرطبة الحية بلا تفريغ', 'Microscopy Resolution', 'دقة المجاهر', 44, 19, 8, 'Ultrastructure Lab', 'مختبر البنية الدقيقة', 'Phase-Contrast Scope', 'مجهر تباين الطور'],
    ['cat-m28', 'Fluorescence Tagging', 'الوسم الفلوري المجهري', 'Localizes specific proteins inside living cells using antibody-linked fluorescent dyes', 'يحدد مواقع بروتينات معينة داخل الخلايا الحية باستخدام أجسام مضادة أو بروتينات مضيئة نوعية', 'Visualizes dynamic actin or tubulin sorting under UV/laser excitation', 'يصور حركة الأكتين والتيوبيولين بالليزر', 'Melts double-stranded nucleic acids at 95°C', 'يفكك أشرطة DNA عند ٩٥ مئوية', 'Separates cell organelles by density gradient', 'يفصل العضيات بالتدرج الكثافي', 'Measures turgor pressure in root hairs', 'يقيس ضغط الامتلاء في الجذور', 'Live-Cell Imaging', 'التصوير الخلوي الحي', 31, 14, 7, 'Confocal Microscopy', 'المجهر البؤري', 'Transmission EM', 'المجهر الإلكتروني النافذ'],
  ];

  const cHard = [
    ['cat-h1', 'Sodium-Glucose Symport', 'النقل المشترك للصوديوم والسكر', 'Imports glucose uphill across gut epithelium coupled to inward downhill Na+ gradient', 'ينقل الجلوكوز عكس تدرجه داخل طلائية الأمعاء مقترناً بدخول الصوديوم مع منحدره التركيزي', 'Depends indirectly on basolateral Na+/K+-ATPase to keep cytosolic Na+ low', 'يعتمد غير مباشر على مضخة الصوديوم القاعدية', 'Pumps glucose out via passive aquaporins', 'يخرج الجلوكوز عبر قنوات الماء', 'Requires direct ATP hydrolysis by glucose itself', 'يحلل ATP مباشرة على جزيء الجلوكوز', 'Breaks down cellulose chains inside blood', 'يفكك السيليلوز في مجرى الدم', 'Epithelial Transport', 'النقل الطلائي', 38, 17, 6, 'Intestinal Brush Border', 'الحافة المعوية', 'GLUT1 Uniport', 'ناقل الجلوكوز الميسر'],
    ['cat-h2', 'Membrane Asymmetry', 'عدم تماثل طبقتي الغشاء', 'Exposes glycolipid/glycoprotein carbohydrates strictly on extracellular leaflet for signaling', 'يعرض الكربوهيدرات السطحية حصرياً على الوجه الخارجي للغشاء لتسهيل التعرف والإشارات الخلوية', 'Preserved by flippase enzymes restricting random phospholipid flip-flop', 'تحفظه إنزيمات متخصصة تمنع الانقلاب العشوائي للدهون', 'Forces equal cholesterol concentration inside nuclei', 'يساوي الكوليسترول داخل النواة', 'Eliminates hydrophobic fatty-acid tails from inner leaflet', 'يزيل الذيول الكارهة للماء من الداخل', 'Allows glucose free diffusion without protein pores', 'يمرر السكر حراً بلا بروتينات', 'Bilayer Topology', 'طوبولوجيا الغشاء', 35, 16, 5, 'Plasma Bilayer', 'الطبقة المزدوجة', 'Symmetric Liposome', 'الحويصلة المتماثلة'],
    ['cat-h3', 'Water Potential Solute Term', 'حساب جهد المذاب الأسموزي', 'Predicts steeper negative osmotic pull when solutes ionize (higher van t Hoff factor i) and temperature rises', 'يتوقع سحباً أسموزياً أشد سالبية كلما زاد تأين المذاب (عامل فانت هوف) أو ارتفع التركيز المولي', 'Governed quantitatively by Ψs = -iCRT in open and walled cells', 'تحكمه العلاقة الكمية \\(\\Psi_s = -iCRT\\)', 'Becomes positive (+iCRT) as sucrose molarity rises', 'يصبح موجباً بارتفاع تركيز السكروز', 'Equals zero regardless of dissolved NaCl molarity', 'يساوي صفراً مهما زادت الملوحة', 'Pushes water out into pure distilled baths', 'يدفع الماء نحو الماء المقطر النقي', 'Quantitative Osmosis', 'الأسموزية الكمية', 42, 18, 7, 'Plant Cell Solution', 'محلول الخلية النباتية', 'Pressure Potential', 'ضغط الامتلاء'],
    ['cat-h4', 'SRP Translation Arrest', 'توقف الترجمة عند الإشارة', 'Halts elongation transiently until ribosome docks on ER translocon, preventing cytosolic misfolding', 'يوقف إطالة البروتين مؤقتاً حتى يرسو الرايبوسوم على الشبكة الخشنة لمنع طيّ السلسلة مبكراً في السيتوبلازم', 'Ensures secretory hydrolases never spill into neutral cytoplasm', 'يمنع تسرب الإنزيمات الهاضمة للسيتوبلازم', 'Degrades target mRNA immediately inside lysosomes', 'يفكك mRNA فوراً في الليسوسوم', 'Replaces methionine start codons with stop UAA', 'يبدل كودون البدء بكودون إيقاف', 'Accelerates mitochondrial ATP synthase turnover', 'يسرع دوران إنزيم بناء ATP', 'Co-Translational Import', 'الاستيراد المتزامن', 33, 15, 6, 'ER Translocon', 'قناة الشبكة الخشنة', 'Post-Translational Import', 'الاستيراد اللاحق'],
    ['cat-h5', 'Homeoviscous Adaptation', 'التكيف اللزوجي للغشاء', 'Remodels lipid saturation and chain length across temperatures to keep membrane permeability optimal', 'يعيد تشكيل تشبع الدهون وطول سلاسلها مع تغير حرارة البيئة للحفاظ على سيولة ونفاذية مثاليتين', 'Observed in hibernating mammals, winter wheat, and polar fishes', 'يظهر في الحيوانات المشتية وأسماك القطب', 'Converts plasma phospholipids into peptidoglycan', 'يحول الدهون إلى ببتيدوجلايكان', 'Eliminates all transmembrane channel proteins', 'يزيل القنوات البروتينية عند التبريد', 'Freezes cytoplasm to preserve enzymes', 'يجمد السيتوبلازم لحفظ الإنزيمات', 'Thermal Membrane Ecology', 'بيئة الأغشية الحرارية', 41, 19, 8, 'Ectotherm Bilayers', 'أغشية متغيرات الحرارة', 'Rigid Gel Phase', 'الطور الهلامي الصلب'],
    ['cat-h6', 'KDEL ER Retention Tag', 'إشارة استرجاع الشبكة الإندوبلازمية', 'Retrieves escaped resident ER chaperones back from cis-Golgi via retrograde COPI vesicles', 'تعيد البروتينات المقيمة المتسربة من أول أكياس جولجي إلى الشبكة الخشنة عبر حويصلات راجعة', 'Maintains resident folding machinery inside rough ER lumen', 'تحافظ على إنزيمات الطي داخل تجويف الشبكة', 'Exports digestive zymogens out into pancreatic ducts', 'تطرد الإنزيمات الهاضمة للخارج', 'Directs hydrolytic enzymes to peroxisome crystals', 'توجه الإنزيمات نحو البيروكسيسوم', 'Targets damaged histones for chromosomal splicing', 'تستهدف الهستونات التالفة', 'Vesicle Sorting Signals', 'إشارات فرز الحويصلات', 30, 14, 6, 'ER-Golgi Interface', 'الواجهة بين الشبكة وجولجي', 'Mannose-6-Phosphate', 'إشارة الليسوسوم'],
    ['cat-h7', 'Mannose-6-Phosphate Tag', 'وسم مانوز-٦-فوسفات', 'Marks soluble hydrolases in Golgi stacks for selective delivery into acidic lysosomes', 'يسم الإنزيمات الهاضمة الذائبة داخل جولجي لتوجيهها بدقة نحو الليسوسومات الحمضية', 'Defects cause I-cell disease where lysosomal enzymes leak into blood', 'خلله يسبب تسرب إنزيمات الليسوسوم للدم', 'Routes mitochondrial proteins into chloroplast thylakoids', 'يوجه بروتينات الميتوكندريا للثايلاكويد', 'Seals tight junctions between cardiac myocytes', 'يغلق الوصلات المحكمة في القلب', 'Polymerizes glucose monomers into liver glycogen', 'يبلمر الجلوكوز إلى جلايكوجين', 'Lysosomal Targeting', 'توجيه الليسوسوم', 36, 17, 5, 'Trans-Golgi Network', 'شبكة جولجي الناضجة', 'Signal Peptide', 'الببتيد الإشاري'],
    ['cat-h8', 'I-Cell Inclusion Defect', 'خلل داء الخلايا المشتملة', 'Secretes unphosphorylated lysosomal enzymes out of the cell, leaving lysosomes stuffed with undigested waste', 'يؤدي لتسرب الإنزيمات الليسوسومية غير الموسومة خارج الخلية فتتكدس الفضلات غير المهضومة بالداخل', 'Caused by missing GlcNAc phosphotransferase in cis-Golgi', 'ينجم عن غياب إنزيم إضافة وسم المانوز في جولجي', 'Blocks DNA polymerase replication in S phase', 'يعطل تضاعف DNA في الطور البيني', 'Accelerates active sodium pumping in neurons', 'يسرّع ضخ الصوديوم العصبي', 'Converts plant cellulose walls into fungal chitin', 'يحول السيليلوز النباتي لكايتين', 'Organelle Pathology', 'أمراض العضيات', 31, 15, 7, 'Golgi-Lysosome Axis', 'محور جولجي-الليسوسوم', 'Tay-Sachs Lipidosis', 'تراكم تاي-ساكس'],
    ['cat-h9', 'Peroxisome Catalase Assay', 'فحص كاتاليز البيروكسيسوم', 'Disproportionates toxic H2O2 generated by fatty-acid oxidation cleanly into H2O and O2 bubbles', 'يفكك فوق أكسيد الهيدروجين السام الناتج عن أكسدة الدهون إلى ماء وفقاعات غاز الأكسجين', 'Rapid effervescence when tissue homogenate contacts hydrogen peroxide', 'فوران فوري عند ملامسة النسيج لبيروكسيد الهيدروجين', 'Hydrolyzes extracellular starch into glucose', 'يحلل النشا خارج الخلية', 'Fixes carbon dioxide inside chloroplast stroma', 'يثبت الكربون داخل اللحمة', 'Links actin microfilaments during cytokinesis', 'يربط الأكتين أثناء الانقسام', 'Oxidative Detox', 'إزالة السمية التأكسدية', 39, 16, 6, 'Liver Peroxisomes', 'بيروكسيسومات الكبد', 'Acid Hydrolase', 'الإنزيم المحلل الحمضي'],
    ['cat-h10', 'V-ATPase Acidification', 'تحميض مضخة البروتون V', 'Hydrolyzes cytosolic ATP to pump H+ inward, maintaining endosome and lysosome pH near 4.8', 'تحلل ATP في السيتوسول لضخ البروتونات داخلياً وحفظ حموضة الليسوسوم والإندوسوم عند ٤.٨', 'Blocking V-ATPase with bafilomycin raises pH and halts receptor uncoupling', 'تثبيطها يرفع الحموضة ويعطل فصل المستقبلات', 'Pumps Na+ and K+ across muscle sarcolemma', 'تضخ الصوديوم والبوتاسيوم بالعضلة', 'Drives passive CO2 exit across alveoli', 'تقود خروج ثاني أكسيد الكربون سلبياً', 'Synthesizes ATP inside mitochondrial cristae', 'تصنع ATP على الأعراف', 'Organelle pH Pumps', 'مضخات حموضة العضيات', 34, 15, 7, 'Lysosomal Membrane', 'غشاء الليسوسوم', 'F-ATP Synthase', 'إنزيم بناء ATP'],
    ['cat-h11', 'Nuclear Lamin Mutation', 'طفرة اللامين النووي', 'Weakens intermediate-filament meshwork under inner nuclear membrane, causing fragile nuclear blebbing (progeria)', 'يضعف الشبكة الليفية الداعمة تحت الغلاف النووي الداخلي مسبباً تشوه النواة والشيخوخة المبكرة', 'Disrupts lamina disassembly/reassembly during mitosis', 'يعرقل تفكك الغلاف النووي وإعادة بنائه بالانقسام', 'Stops actin-myosin sliding in cardiac sarcomeres', 'يوقف انزلاق الأكتين والميوسين', 'Destroys outer plant cell wall cellulose synthesis', 'يدمر بناء جدار السيليلوز', 'Blocks mitochondrial electron transport Complex I', 'يسد المعقد التنفسي الأول', 'Nuclear Mechanics', 'ميكانيكا النواة', 29, 14, 5, 'Inner Nuclear Mesh', 'الشبكة النووية الداخلية', 'Microtubule Kinesin', 'حركي الكينيسين'],
    ['cat-h12', 'Kinesin vs Dynein Motors', 'محركات الكينيسين والداينين', 'Walks along polarized microtubule tracks toward (+) cell periphery (kinesin) or (-) centrosome (dynein) using ATP', 'تسير على الأنيبيبات الدقيقة المستقطبة نحو الطرف الخارجي (كينيسين) أو نحو المركز (داينين) باستهلاك ATP', 'Transports neurotransmitter vesicles down long motor axons', 'تنقل حويصلات النواقل العصبية عبر المحاور الطويلة', 'Rotates bacterial flagellar basal rings using H+ flow', 'تدير أسواط البكتيريا بتدفق البروتونات', 'Catalyzes passive diffusion of urea across kidney ducts', 'تحفز انتشار اليوريا السلبي', 'Cross-links extracellular collagen triple helices', 'تربط ألياف الكولاجين بالخارج', 'Intracellular Transport', 'النقل داخل الخلوي', 40, 18, 6, 'Axonal Microtubules', 'أنيبيبات المحور العصبي', 'Myosin V Track', 'مسار الميوسين'],
    ['cat-h13', 'Primary Cilia Sensory', 'الأهداب الأولية الحسية', 'Acts as solitary non-motile 9+0 mechano- and chemosensory antenna on kidney and retinal cells', 'تعمل كهوائيات استشعارية منفردة غير متحركة بنمط ٩+٠ في خلايا الكلية والشبكية', 'Defects cause polycystic kidney disease due to lost fluid-flow sensing', 'تلفها يسبب التكيس الكلوي لفقد استشعار التدفق', 'Pushes mucus rapidly using 9+2 motile dynein arms', 'تدفع المخاط بنظام ٩+٢ المتحرك', 'Synthesizes ribosomal RNA inside nucleoli', 'تصنع rRNA بالنوية', 'Converts fatty acids into sucrose via glyoxylate', 'تحول الدهون إلى سكروز', 'Organelle Sensory Roles', 'الأدوار الحسية للعضيات', 32, 13, 6, 'Renal Epithelium', 'ظهارة الكلية', 'Motile 9+2 Cilia', 'الأهداب المتحركة ٩+٢'],
    ['cat-h14', 'Glyoxysome Fatty Conversion', 'الجليوكسيسوم في البذور', 'Converts stored seed lipids into transportable sucrose sugars during germination prior to photosynthesis', 'يحوّل دهون البذور المخزنة إلى سكريات قابلة للنقل لدعم الإنبات قبل بدء البناء الضوئي', 'Specialized plant peroxisome active in oil-rich peanut and castor seeds', 'بيروكسيسوم نباتي متخصص بالبذور الزيتية', 'Breaks down old hemoglobin inside mammalian spleen', 'يفكك الهيموغلوبين في الطحال', 'Digests bacterial cell walls via peptidoglycanase', 'يهضم جدر البكتيريا', 'Maintains resting -70 mV axon membrane polarity', 'يحفظ جهد الراحة العصبي', 'Seed Biochemistry', 'كيمياء البذور', 37, 16, 7, 'Germinating Oil Seed', 'البذرة الزيتية النابتة', 'Amyloplast', 'البلاستيدة النشوية'],
    ['cat-h15', 'Ionophore Valinomycin', 'ناقل البوتاسيوم فالينومايسين', 'Shuttles K+ ions passively across membranes, collapsing mitochondrial and resting membrane potentials', 'يهرب أيونات البوتاسيوم سلبياً عبر الأغشية مبدداً فرق الجهد الغشائي في الميتوكندريا والأعصاب', 'Lipid-soluble ring carrier bypassing gated protein channels', 'حامل حلقي يذوب في الدهون متجاوزاً القنوات', 'Cross-links actin filaments into rigid stress fibers', 'يربط خيوط الأكتين بألياف صلبة', 'Activates Rough ER ribosome attachment', 'ينشط التصاق الرايبوسوم بالشبكة', 'Synthesizes cellulose beta-1,4 walls in moss', 'يصنع جدران السيليلوز', 'Membrane Pharmacology', 'صيدلة الأغشية', 35, 14, 5, 'Lipid Bilayer Carrier', 'ناقل الطبقة الدهنية', 'Channel Blocker', 'حاجب القناة'],
    ['cat-h16', 'FRAP Membrane Fluidity', 'استعادة الفلورة بعد التبييض', 'Measures lateral lipid and protein diffusion speed in live membranes after laser photobleaching', 'يقيس سرعة الانتشار الجانبي للدهون والبروتينات في الأغشية الحية بعد تبييض بقعة بالليزر', 'Rapid fluorescence recovery proves fluid mosaic mobility', 'الاستعادة السريعة تثبت حركية الفسيفساء السائلة', 'Fixes dead tissue in vacuum for electron beams', 'يثبت الأنسجة الميتة للتصوير الإلكتروني', 'Measures DNA melting temperature in thermal cycler', 'يقيس حرارة تفكك DNA', 'Quantifies urine osmolarity via freezing point', 'يقيس أسمولارية البول بالتجميد', 'Biophysical Assays', 'الفحوص الفيزيائية الحيوية', 43, 18, 6, 'Live Cell Surface', 'سطح الخلية الحية', 'Freeze-Fracture EM', 'التجميد والكسر المجهري'],
    ['cat-h17', 'Freeze-Fracture Bilayer', 'التجميد والكسر الغشائي', 'Splits plasma membrane down its weak hydrophobic middle plane, exposing embedded transmembrane proteins', 'يشطر الغشاء البلازمي عبر منتصفه الضعيف الكاره للماء كاشفاً البروتينات المندمجة على الصفيحتين', 'Provided physical proof that integral proteins span the lipid core', 'أثبت مادياً اختراق البروتينات لقلب الغشاء الدهني', 'Isolates cytosolic ribosomes at 200,000 × g', 'يفصل الرايبوسومات بالطرد الفائق', 'Separates amino acids by paper chromatography', 'يفصل الأحماض الأمينية بالكروماتوغرافيا', 'Quantifies sucrose molarity in potato dialysis', 'يقيس تركيز السكروز في البطاطس', 'Membrane Evidence', 'أدلة بنية الغشاء', 31, 15, 7, 'Hydrophobic Midplane', 'المنتصف الكاره للماء', 'Cryo-EM Slice', 'المجهر الإلكتروني المبرد'],
    ['cat-h18', 'Apoptosis Blebbing', 'الموت الخلوي المبرمج', 'Dismantles DNA and organelles cleanly into macrophage-engulfed apoptotic bodies without inflammatory leakage', 'يفكك المادة الوراثية والعضيات بنظام إلى أجسام تبتلعها البلعميات دون تسرب التهابي مؤذٍ', 'Triggered by cytochrome c release activating caspase proteases', 'يحفزه خروج سيتوكروم c وتنشيط الكاسبازات', 'Ruptures cell violently causing necrotic tissue inflammation', 'يفجر الخلية بعنف محدثاً التهاباً نسيجياً', 'Doubles mitotic cyclin rate indefinitely', 'يضاعف انقسام الخلايا بلا توقف', 'Converts epithelial desmosomes into cilia', 'يحول الديسموزومات لأهداب', 'Programmed Cell Death', 'الموت الخلوي المنظم', 38, 17, 6, 'Caspase Cascade', 'شلال الكاسباز', 'Accidental Necrosis', 'النخر العشوائي'],
    ['cat-h19', 'Cytochalasin B Action', 'تأثير السايتوكالازين B', 'Depolymerizes actin microfilaments, blocking animal cleavage-furrow cytokinesis and forming binucleate cells', 'يفكك خيوط الأكتين الدقيقة فيمنع التخصر السيتوبلازمي في الخلية الحيوانية منتجاً خلايا ثنائية الأنوية', 'Leaves mitotic spindle microtubule separation intact', 'يبقي مغزل التيوبيولين وانقسام النواة سليمين', 'Freezes spindle chromosomes at Metaphase I', 'يجمد الكروموسومات في الاستوائي الأول', 'Prevents cell-plate Golgi fusion only in plants', 'يمنع الصفيحة الخلوية في النبات وحده', 'Dissolves nuclear envelope pore baskets', 'يذيب ثقوب الغلاف النووي', 'Cytoskeletal Drugs', 'مثبطات الهيكل الخلوي', 33, 14, 5, 'Cytokinesis Ring', 'حلقة الانقسام', 'Colchicine Spindle Drug', 'الكولشيسين'],
    ['cat-h20', 'Colchicine Microtubule Block', 'تثبيط الكولشيسين للمغزل', 'Binds tubulin dimers to block spindle assembly, arresting dividing cells cleanly at metaphase for karyotyping', 'يرتبط بوحدات التيوبيولين ليمنع بناء خيوط المغزل؛ فيوقف الخلايا في الطور الاستوائي لالتقاط المخطط الكروموسومي', 'Can induce polyploidy in plant breeding when sister chromatids fail to segregate', 'يُستخدم لاستحداث التضاعف الصبغي في النباتات', 'Cross-links actin filaments during muscle rigor', 'يربط الأكتين في التيبس العضلي', 'Stimulates lysosome autophagy during starvation', 'يحفز الالتهام الذاتي', 'Activates aquaporin water pores in roots', 'ينشط قنوات الماء بالجذور', 'Mitotic Arrest', 'إيقاف الانقسام', 42, 19, 7, 'Spindle Microtubules', 'أنيبيبات المغزل', 'Taxol Stabilizer', 'مثبت التاكسول'],
    ['cat-h21', 'Glycoprotein Folding QC', 'رقابة جودة الطي في الشبكة', 'Uses calnexin chaperones inside Rough ER to retain misfolded proteins until corrected or routed to ERAD degradation', 'تستخدم بروتينات مراقبة داخل الشبكة الخشنة لاحتجاز البروتينات سيئة الطي أو توجيهها للتحلل في السيتوسول', 'Prevents toxic aggregated secretions like mutant cystic fibrosis CFTR', 'تمنع إفراز البروتينات المشوهة السامة', 'Splices introns out of pre-mRNA inside Golgi', 'تقطع الإنترونات داخل جولجي', 'Translates nuclear DNA directly without RNA', 'تترجم DNA مباشرة بلا رسول', 'Synthesizes glycogen granules on lysosomes', 'تصنع الجلايكوجين على الليسوسوم', 'ER Quality Control', 'رقابة جودة الشبكة', 34, 15, 6, 'Rough ER Lumen', 'تجويف الشبكة الخشنة', 'Cytosol Proteasome', 'البروتيزوم'],
    ['cat-h22', 'Donnan Gibbs Equilibrium', 'توازن دونان الأسموزي', 'Creates baseline osmotic swelling force inside cells due to impermeable anionic proteins trapping diffusible cations', 'يولد ضغطاً أسموزياً داخلياً بسبب حبس البروتينات السالبة غير النافذة للأيونات الموجبة بالداخل', 'Counterbalanced continuously in animal cells by Na+/K+-ATPase pumping', 'توازنه مضخة الصوديوم والبوتاسيوم باستمرار لمنع التضخم', 'Removes potassium ions from open plant stomata', 'يزيل البوتاسيوم من الثغور المفتوحة', 'Drives proton synthesis in bacterial walls', 'يدفع بناء جدر البكتيريا', 'Eliminates cholesterol from lipid rafts', 'يزيل الكوليسترول من الأغشية', 'Cellular Osmotic Physics', 'فيزياء الأسموزية الخلوية', 30, 14, 5, 'Animal Cytosol', 'سيتوسول الخلية الحيوانية', 'Active Volume Guard', 'حامي الحجم النشط'],
    ['cat-h23', 'Lipid Raft Microdomains', 'الطوافات الدهنية الغشائية', 'Clusters cholesterol and saturated sphingolipids into rigid signaling platforms concentrating receptor kinases', 'تجمع الكوليسترول والدهون السفينغولية المشبعة في منصات صلبة لتركيز مستقبلات الإشارة الخلوية', 'More ordered and thicker than surrounding fluid unsaturated bilayers', 'أكثر انتظاماً وسماكة من محيط الغشاء السائل', 'Permeabilizes nuclear envelopes for mitotic breakdown', 'تثقب الغلاف النووي في الانقسام', 'Hydrolyzes polysaccharides inside amyloplasts', 'تحلل النشا داخل البلاستيدات', 'Transports water through xylem bordered pits', 'تنقل الماء عبر نقر الخشب', 'Membrane Microdomains', 'النطاقات الغشائية', 36, 16, 6, 'Signaling Platforms', 'منصات الإشارة', 'Fluid Bulk Bilayer', 'الغشاء السائل المحيط'],
    ['cat-h24', 'Aquaporin Selectivity Filter', 'مرشح انتقائية الأكوابورين', 'Blocks hydronium (H3O+) proton hopping while passing single-file water molecules to protect membrane pH gradients', 'يمنع تسرب أيونات الهيدرونيوم والبروتونات أثناء تمرير الماء في صف واحد لحفظ تدرج الحموضة والجهد', 'Conserved NPA arginine-asparagine constriction repels charged cations', 'اختناق موجب الشحنة يطرد الأيونات الموجبة', 'Pumps protons actively using mitochondrial NADH', 'يضخ البروتونات بنشاط NADH', 'Splits water photolytically inside stroma', 'يشطر الماء ضوئياً في اللحمة', 'Cross-links peptidoglycan amino bridges', 'يربط جسور الببتيدوجلايكان', 'Channel Biophysics', 'فيزياء القنوات', 39, 17, 7, 'Aquaporin Pore', 'قناة الأكوابورين', 'Proton Leak', 'تسرب البروتونات'],
    ['cat-h25', 'ER Calcium Reservoir', 'مخزن كالسيوم الشبكة الملساء', 'Sequesters cytoplasmic Ca2+ via SERCA ATP pumps and releases waves on IP3 signals to trigger contraction or secretion', 'يخزن أيونات الكالسيوم بمضخات نشطة ويحررها بموجات استجابةً لإشارات داخلية لبدء الانقباض أو الإفراز', 'Expanded into specialized sarcoplasmic reticulum inside muscle fibers', 'يتخصص كشبكة ساركوبلازمية في العضلات', 'Synthesizes nuclear histones during G2', 'يصنع الهستونات في طور G2', 'Converts lactic acid back into glycogen', 'يحول اللاكتيك إلى جلايكوجين', 'Replicates chloroplast plastid DNA', 'يضاعف DNA البلاستيدات', 'Calcium Signaling', 'إشارات الكالسيوم', 31, 15, 6, 'Sarcoplasmic & Smooth ER', 'الشبكة الساركوبلازمية والملساء', 'Mitochondrial Ca2+', 'كالسيوم الميتوكندريا'],
    ['cat-h26', 'Endosome Sorting Hub', 'محطة فرز الإندوسوم', 'Uses mild acidity (pH ~6.0) to dissociate ligands from recycled receptors returning to plasma membrane', 'يستخدم حموضة معتدلة لفصل الجزيئات المبتلعة عن مستقبلاتها وإعادة المستقبلات سالمة للغشاء البلازمي', 'Precursor sorting vesicle maturing into late endosome-lysosome', 'حويصلة فرز مبكرة تسبق الهضم الليسوسومي', 'Generates electrical resting membrane potential', 'يولّد جهد الراحة الكهربائي', 'Translates mitochondrial cytochrome subunits', 'يترجم وحدات السيتوكروم', 'Assembles plant secondary xylem lignin', 'يبني لجنين الخشب الثانوي', 'Receptor Recycling', 'تدوير المستقبلات', 34, 16, 5, 'Early Endosome', 'الإندوسوم المبكر', 'Late Lysosome', 'الليسوسوم المتأخر'],
    ['cat-h27', 'G-Protein Coupled Switch', 'مفتاح المستقبل المقترن ببروتين G', 'Relays extracellular hormone signals across membranes via GTP binding to activate adenylyl cyclase and cAMP', 'ينقل إشارات الهرمونات عبر الغشاء بارتباط GTP لتنشيط تصنيع الرسول الثانوي الحلقي', 'Seven-transmembrane helix superfamily targeted by ~35% of modern drugs', 'مستقبل سباعي العبور يمثل هدفاً لثلث الأدوية', 'Forms covalent disulfide linkages in insulin', 'يكوّن الجسور الكبريتية في الأنسولين', 'Drives passive osmosis across plant tonoplasts', 'يقود الأسموزية في الفجوة النباتية', 'Cleaves double-stranded viral DNA', 'يقطع DNA الفيروسي المزدوج', 'Cell Signaling', 'توصيل الإشارة الخلوية', 44, 18, 7, 'Membrane Receptor', 'المستقبل الغشائي', 'Tyrosine Kinase', 'مستقبل كيناز التيروسين'],
    ['cat-h28', 'Hydrogen Bond Network', 'شبكة الروابط الهيدروجينية', 'Explains cohesion, adhesion, capillary meniscus rise, and ice lattice expansion in one unifying intermolecular force', 'يفسر التماسك والتلاصق والخاصية الشعرية وتمدد الجليد بقوة تجاذب بين-جزيئية واحدة', 'Breaks and reforms dynamically every picosecond in liquid water', 'تتكسر وتتشكل ديناميكياً باستمرار في الماء السائل', 'Forms covalent electron-sharing bridges inside dry salts', 'تكوّن روابط تساهمية في الأملاح الجافة', 'Disappears completely below 4°C in ice crystals', 'تختفي تماماً تحت ٤ مئوية', 'Requires enzymatic ATP hydrolysis to unite water molecules', 'تتطلب تحلل ATP لربط الماء', 'Water Biophysics', 'فيزياء الماء الحيوية', 37, 15, 6, 'Aqueous Cytosol', 'السيتوسول المائي', 'Hydrophobic Effect', 'التأثير الكاره للماء'],
  ];

  return assembleChapter160(EST2BIO_DOMAINS, 'est2bio-cell-biochemistry', {
    qEasy, qMed, qHard, bEasy, bMed, bHard, cEasy, cMed, cHard,
  }, 1);
}

module.exports = {
  mkNum,
  mkCon,
  arrChoices,
  buildCatalogItem,
  assembleChapter160,
  buildEst2Cell,
};

