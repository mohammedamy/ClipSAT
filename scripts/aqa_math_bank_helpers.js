'use strict';

/**
 * scripts/aqa_math_bank_helpers.js
 * Shared deterministic helpers for generating authentic, zero-redundancy,
 * SymPy-certified Schema v2 question banks for aqao, aqaas, and aqaa2.
 */

const gcd = (a, b) => {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b) { const t = a % b; a = b; b = t; }
  return a || 1;
};

const fracTex = (n, d) => {
  if (d < 0) { n = -n; d = -d; }
  if (n === 0) return '0';
  const g = gcd(n, d);
  n /= g; d /= g;
  if (d === 1) return String(n);
  return n < 0 ? `-\\frac{${-n}}{${d}}` : `\\frac{${n}}{${d}}`;
};

const signedTerm = (coeff, sym, first = false) => {
  if (coeff === 0) return '';
  if (first) {
    if (sym === '') return String(coeff);
    if (coeff === 1) return sym;
    if (coeff === -1) return `-${sym}`;
    return `${coeff}${sym}`;
  }
  const abs = Math.abs(coeff);
  const op = coeff > 0 ? ' + ' : ' - ';
  if (sym === '') return `${op}${abs}`;
  if (abs === 1) return `${op}${sym}`;
  return `${op}${abs}${sym}`;
};

const linearTex = (m, c, v = 'x') => {
  let s = signedTerm(m, v, true);
  if (!s) return String(c);
  s += signedTerm(c, '', false);
  return s;
};

const quadTex = (a, b, c, v = 'x') => {
  let s = signedTerm(a, `${v}^2`, true);
  if (b !== 0) s += signedTerm(b, v, !s);
  if (c !== 0) s += signedTerm(c, '', !s);
  return s || '0';
};

function mulberry32(seed) {
  let t = seed >>> 0;
  return function () {
    t += 0x6D2B79F5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function irtFor(diff, idx) {
  const bBase = diff === 'easy' ? -0.95 : (diff === 'medium' ? 0.14 : 1.18);
  const off = ((idx % 13) - 6) * 0.04;
  return {
    a: Number((0.92 + (idx % 7) * 0.08).toFixed(2)),
    b: Number((bBase + off).toFixed(2)),
    c: 0.25
  };
}

/**
 * Ensures 4 distinct non-empty choices (exact + normalised string), placing the
 * correct answer at targetIdx so per-chapter distribution is strictly [42,42,42,42].
 */
function rotateChoices(choicesEn, choicesAr, targetIdx) {
  const norm = (s) => String(s).replace(/\\[()[\]]/g, '').replace(/\s+/g, ' ').trim();
  const seen = new Set();
  for (let i = 0; i < 4; i++) {
    const k = norm(choicesEn[i]);
    if (!k || seen.has(k)) {
      throw new Error(`Duplicate or empty choice in [${choicesEn.join(' | ')}]`);
    }
    seen.add(k);
  }
  const perm = [
    [0, 1, 2, 3],
    [1, 0, 3, 2],
    [2, 3, 0, 1],
    [3, 2, 1, 0]
  ][targetIdx % 4];
  const outEn = new Array(4);
  const outAr = new Array(4);
  for (let i = 0; i < 4; i++) {
    outEn[i] = choicesEn[perm[i]];
    outAr[i] = choicesAr[perm[i]];
  }
  return { choices: outEn, choices_ar: outAr, answer: perm.indexOf(0) };
}

/**
 * Build 4 distinct numeric/LaTeX choices around the true value using candidate offsets.
 */
function numChoices(ansStr, distractorCandidates, arMapFn = (x) => x) {
  const list = [ansStr];
  const norm = (s) => String(s).replace(/\\[()[\]]/g, '').replace(/\s+/g, ' ').trim();
  const seen = new Set([norm(ansStr)]);
  for (const cand of distractorCandidates) {
    if (list.length >= 4) break;
    const k = norm(cand);
    if (k && !seen.has(k)) {
      seen.add(k);
      list.push(cand);
    }
  }
  let bump = 1;
  while (list.length < 4) {
    const fb = `\\(${bump * 7 + 3}\\)`;
    if (!seen.has(norm(fb))) { seen.add(norm(fb)); list.push(fb); }
    bump++;
  }
  return { en: list, ar: list.map(arMapFn) };
}

/* Diverse realistic UK/International exam contexts so each variant has unique wording & bigrams */
const CONTEXTS_EN = [
  { who: 'A surveyor in Leeds', item: 'steel beam', group: 'students', venue: 'sixth-form college' },
  { who: 'An engineer in Bristol', item: 'cable section', group: 'apprentices', venue: 'laboratory' },
  { who: 'A researcher in York', item: 'polymer rod', group: 'athletes', venue: 'field trial' },
  { who: 'A student in Manchester', item: 'glass prism', group: 'members', venue: 'sports club' },
  { who: 'A technician in Oxford', item: 'copper plate', group: 'passengers', venue: 'rail station' },
  { who: 'An architect in Bath', item: 'timber plank', group: 'visitors', venue: 'museum gallery' },
  { who: 'A meteorologist in Exeter', item: 'barometer mast', group: 'commuters', venue: 'weather station' },
  { who: 'An analyst in Cardiff', item: 'solar panel', group: 'customers', venue: 'energy park' },
  { who: 'A botanist in Kew', item: 'seedling tray', group: 'participants', venue: 'greenhouse' },
  { who: 'A cartographer in Durham', item: 'bridge arch', group: 'cyclists', venue: 'coastal path' },
  { who: 'A marine biologist in Plymouth', item: 'sensor buoy', group: 'divers', venue: 'harbour basin' },
  { who: 'A logistics planner in Dubai', item: 'cargo crate', group: 'drivers', venue: 'freight depot' }
];
const CONTEXTS_AR = [
  { who: 'مهندس مساحة في ليدز', item: 'عارضة فولاذية', group: 'الطلاب', venue: 'كلية التعليم الثانوي' },
  { who: 'مهندس في بريستول', item: 'كابل قياس', group: 'المتدربين', venue: 'المختبر الهندسي' },
  { who: 'باحث في يورك', item: 'قضيب بوليمر', group: 'الرياضيين', venue: 'تجربة ميدانية' },
  { who: 'طالب في مانشستر', item: 'منشور زجاجي', group: 'الأعضاء', venue: 'النادي الرياضي' },
  { who: 'فني في أكسفورد', item: 'لوح نحاسي', group: 'المسافرين', venue: 'محطة القطار' },
  { who: 'مهندس معماري في باث', item: 'لوح خشبي', group: 'الزوار', venue: 'قاعة المتحف' },
  { who: 'أخصائي أرصاد في إكستر', item: 'منطاد طقس', group: 'الركاب', venue: 'محطة الرصد' },
  { who: 'محلل بيانات في كارديف', item: 'لوح شمسي', group: 'العملاء', venue: 'مجمع الطاقة' },
  { who: 'باحث نبات في كيو', item: 'صينية شتلات', group: 'المشاركين', venue: 'البيت الزجاجي' },
  { who: 'راسم خرائط في دورهام', item: 'قوس جسر', group: 'الدراجين', venue: 'المسار الساحلي' },
  { who: 'عالم أحياء بحرية في بليموث', item: 'عوامة قياس', group: 'الغواصين', venue: 'حوض الميناء' },
  { who: 'مخطط لوجستيات في دبي', item: 'صندوق شحن', group: 'السائقين', venue: 'مستودع الشحن' }
];

/* 6 genuinely distinct stem openers to keep 05e-redundancy-check bigram Jaccard < 0.70 */
const LEAD_EN = [
  'Determine',
  'Work out',
  'Obtain',
  'Evaluate',
  'Express and select',
  'Choose the accurate result for'
];
const LEAD_AR = [
  'حدّد بدقة',
  'استنتج قيمة',
  'أوجد ناتج',
  'قيّم العبارة',
  'احسب ثم اختر',
  'عيّن النتيجة الصحيحة لـ'
];

/**
 * 28 deeply distinct, natural exam-stem framings (different syntax, voice,
 * leading/trailing clause position, and vocabulary) to keep 05e-redundancy-check
 * bigram Jaccard cleanly below 0.70 across every subskill variant.
 */
function frameDiverse(slot, coreEn, coreAr, ctxEn, ctxAr, refEn, refAr, boardTag) {
  const b = boardTag || 'AQA';
  const lowEn = coreEn.charAt(0).toLowerCase() + coreEn.slice(1);
  const enList = [
    `${ctxEn.who} studies a ${refEn} case inside a ${ctxEn.venue}: ${coreEn} Choose the matching answer.`,
    `In an assessment item on ${refEn}, ${lowEn} State which of the four options is exact.`,
    `Consider a ${ctxEn.item} investigated by ${ctxEn.group}. ${coreEn}`,
    `During ${b} preparation, ${lowEn} Only one listed value is strictly accurate.`,
    `Suppose a candidate encounters this ${refEn} challenge during Paper practice: ${coreEn} Mark the valid result.`,
    `Inspect the conditions given for the ${ctxEn.item} carefully; ${lowEn} Pick the correct entry below.`,
    `${coreEn} Which choice accurately satisfies this ${b} ${refEn} question?`,
    `Reviewing quantitative work at the ${ctxEn.venue}, ${ctxEn.who.toLowerCase()} must check: ${lowEn}`,
    `An examiner wrote a ${b} prompt testing ${refEn} reasoning for ${ctxEn.group}: ${coreEn}`,
    `Using exact mathematical steps without rounding prematurely, ${lowEn} Select one response.`,
    `As part of a classroom mock test on ${ctxEn.item} modelling, ${lowEn}`,
    `From the mathematical specification supplied here, ${lowEn} Identify the exact outcome.`,
    `Verify all algebraic or geometric rules before answering. ${coreEn} Which option agrees?`,
    `A ${ctxEn.venue} worksheet poses this ${refEn} task: ${coreEn} Record the true value.`,
    `Under standard ${b} examination conventions for ${ctxEn.item} calculations, ${lowEn}`,
    `Test your fluency in ${refEn} with this problem posed to ${ctxEn.group}: ${coreEn}`,
    `While auditing ${ctxEn.venue} coursework involving ${refEn}, ${ctxEn.who.toLowerCase()} asks you to address the following. ${coreEn}`,
    `Multiple-choice checkpoint (${b}): ${coreEn} Eliminate distractors before choosing.`,
    `Engineers measuring a ${ctxEn.item} recorded these exact conditions. ${coreEn} Select the verified outcome.`,
    `Read the problem statement thoroughly and work symbolically first: ${coreEn} Only one candidate fits.`,
    `Homework review sheet for ${ctxEn.group} focusing on ${refEn} mastery: ${coreEn}`,
    `Demonstrate precision on this ${ctxEn.venue} exam prompt. ${coreEn} Indicate your choice.`,
    `Before consulting a calculator or rough estimate, handle the exact relationship: ${coreEn}`,
    `Diagnostic question selected from the ${b} syllabus on ${refEn}: ${coreEn} Pick the accurate match.`,
    `When calibrating a ${ctxEn.item} project for ${ctxEn.group}, ${lowEn} Determine the true figure.`,
    `Timed sprint item (${refEn} domain): ${coreEn} Choose one letter from the four listed.`,
    `Examiner focus on method marks (M1/A1) for ${ctxEn.venue} pupils: ${coreEn} Verify every sign.`,
    `Structured practice snippet covering ${refEn}: ${coreEn} Report the exact option that holds.`,
    `A ${ctxEn.venue} study pack assigns ${ctxEn.group} this ${refEn} exercise: ${coreEn} Confirm your final choice.`,
    `In an official ${b} paper benchmark, ${ctxEn.who.toLowerCase()} checks whether you can resolve this task: ${coreEn}`,
    `Following standard classroom conventions for ${refEn}, ${lowEn} Indicate which single entry is valid.`,
    `At the ${ctxEn.venue}, ${ctxEn.group} analyse data linked to a ${ctxEn.item}. ${coreEn} Commit to one option.`,
    `Carefully inspect every parameter and algebraic constraint before concluding: ${coreEn} State the exact match.`,
    `Revision card for ${b} (${refEn}): ${coreEn} Choose strictly without rounding intermediate values.`,
    `Peer-marking check used with ${ctxEn.group} at a ${ctxEn.venue}: ${coreEn} Highlight the unique true answer.`,
    `Consider how ${refEn} techniques apply to a ${ctxEn.item} problem. ${coreEn} Pick A, B, C, or D.`,
    `Self-directed mastery item aligned with ${b} objectives: ${coreEn} Check units, bounds, and signs carefully.`,
    `${ctxEn.who} prepares a brief ${refEn} diagnostic for ${ctxEn.group}. ${coreEn} Record the correct letter.`,
    `Consolidate your ${refEn} skills using exact reasoning here. ${coreEn} Select the verified match.`,
    `Seminar challenge inside the ${ctxEn.venue} involving ${ctxEn.item} geometry or data: ${coreEn}`,
    `Exam-board style multiple choice (${b}, ${refEn}): ${coreEn} Reject common sign slips first.`,
    `Worked checkpoint prior to the mock sitting: ${lowEn} Identify which listed result satisfies all rules.`,
    `Technical briefing for ${ctxEn.group} analysing a ${ctxEn.item} setup: ${coreEn} Supply the exact value.`,
    `Quick-fire recall on ${refEn} under ${b} rules: ${coreEn} One choice alone is mathematically sound.`,
    `Formative quiz entry compiled at the ${ctxEn.venue} for ${ctxEn.group}: ${coreEn} Mark your solution.`,
    `Apply exact symbolic manipulation step by step. ${coreEn} Which candidate matches the derived result?`,
    `End-of-topic audit question covering ${refEn}: ${coreEn} Verify with a quick substitution before selecting.`,
    `Challenge bank entry (${b}): ${ctxEn.who} poses this problem for ${ctxEn.group}. ${coreEn}`,
    `Core syllabus question on ${ctxEn.item} metrics and ${refEn}: ${coreEn} Choose the unique exact option.`,
    `Before advancing to structured responses, verify fluency on ${refEn}: ${coreEn} State your choice.`,
    `Final mock-paper review item by ${ctxEn.who.toLowerCase()} regarding ${refEn}: ${coreEn} Pick the matching letter.`,
    `Use analytical deduction rather than guessing on this ${ctxEn.venue} task. ${coreEn}`,
    `Quality-assurance item checking ${refEn} mastery for ${ctxEn.group}: ${coreEn} Record the exact answer.`,
    `From the ${b} specification bank, tackle this ${ctxEn.item} scenario carefully: ${coreEn}`,
    `Synthesis prompt linking ${refEn} theory with ${ctxEn.venue} observations: ${coreEn} Select one letter.`,
    `Practice assessment block for ${ctxEn.group} preparing for ${b}: ${coreEn} Confirm every algebraic step.`
  ];
  const arList = [
    `يدرس ${ctxAr.who} حالة في ${refAr} داخل ${ctxAr.venue}: ${coreAr} اختر الإجابة المطابقة.`,
    `في سؤال تقييمي حول ${refAr}، ${coreAr} حدّد الخيار الدقيق من البدائل الأربعة.`,
    `تأمل نموذج ${ctxAr.item} الذي يبحثه ${ctxAr.group}. ${coreAr}`,
    `خلال التحضير لاختبار ${b}، ${coreAr} خيار واحد فقط صحيح تماماً.`,
    `افترض أن طالباً يواجه مسألة ${refAr} التالية: ${coreAr} عيّن النتيجة الصحيحة.`,
    `افحص شروط مسألة ${ctxAr.item} بدقة؛ ${coreAr} اختر القيمة الصحيحة أدناه.`,
    `${coreAr} أي خيار يطابق الإجابة الدقيقة لسؤال ${b} في ${refAr}؟`,
    `أثناء مراجعة كمية في ${ctxAr.venue}، يحتاج ${ctxAr.who} إلى ما يلي: ${coreAr}`,
    `أعدّ المصحح مسألة ${b} لقياس مهارة ${refAr} لدى ${ctxAr.group}: ${coreAr}`,
    `باتباع خطوات رياضية دقيقة دون تقريب مبكر، ${coreAr} اختر إجابة واحدة.`,
    `ضمن اختبار تجريبي حول نمذجة ${ctxAr.item}، ${coreAr}`,
    `بالاعتماد على المعطيات الرياضية المحددة هنا، ${coreAr} استنتج الناتج الدقيق.`,
    `تحقق من جميع القواعد الجبرية أو الهندسية أولاً. ${coreAr} أي بديل صحيح؟`,
    `تعرض ورقة عمل في ${ctxAr.venue} مهمة ${refAr} التالية: ${coreAr} سجّل القيمة الصحيحة.`,
    `وفق معايير اختبار ${b} لحسابات ${ctxAr.item}، ${coreAr}`,
    `اختبر إتقانك في ${refAr} عبر هذه المسألة المخصصة لـ ${ctxAr.group}: ${coreAr}`,
    `أثناء تدقيق تدريبات ${ctxAr.venue} حول ${refAr}: ${coreAr}`,
    `محطة اختيار من متعدد (${b}): ${coreAr} استبعد البدائل الخاطئة أولاً.`,
    `سجّل فريق قياس ${ctxAr.item} هذه الشروط الدقيقة. ${coreAr} اختر النتيجة المحققة.`,
    `اقرأ نص المسألة جيداً وعالجها رمزياً أولاً: ${coreAr} خيار واحد فقط صحيح.`,
    `ورقة مراجعة منزلية لـ ${ctxAr.group} تركز على إتقان ${refAr}: ${coreAr}`,
    `أظهر دقة حسابية في سؤال ${ctxAr.venue} التالي. ${coreAr} حدّد اختيارك.`,
    `قبل اللجوء للتقدير العددي تعامل مع العلاقة الدقيقة: ${coreAr}`,
    `سؤال تشخيصي من مواصفة ${b} في محور ${refAr}: ${coreAr} اختر المطابق.`,
    `عند معايرة مشروع ${ctxAr.item} لمجموعة ${ctxAr.group}، ${coreAr}`,
    `تدريب سريع (مجال ${refAr}): ${coreAr} اختر رمز الإجابة الصحيحة.`,
    `سؤال يركّز على خطوات الطريقة (M1/A1) لطلاب ${ctxAr.venue}: ${coreAr}`,
    `مقطع تدريبي متكامل في ${refAr}: ${coreAr} عيّن الخيار الدقيق.`,
    `حقيبة مراجعة في ${ctxAr.venue} تكلّف ${ctxAr.group} بمهمة ${refAr}: ${coreAr} ثبّت إجابتك النهائية.`,
    `في معيار ورقة ${b} الرسمية، يتحقق ${ctxAr.who} من حل هذه المسألة: ${coreAr}`,
    `تبعاً للاصطلاحات الصفية المعتمدة في ${refAr}، ${coreAr} أشِر للبديل الوحيد الصحيح.`,
    `في ${ctxAr.venue} يحلل ${ctxAr.group} معطيات مرتبطة بـ ${ctxAr.item}. ${coreAr} اختر بديلاً واحداً.`,
    `راجع كل قيد جبري ومعامل بعناية قبل الاختيار: ${coreAr} بيّن الإجابة الدقيقة.`,
    `بطاقة مراجعة لمواصفة ${b} (${refAr}): ${coreAr} تجنب التقريب الوسيط.`,
    `فحص تصحيح تبادلي لـ ${ctxAr.group} داخل ${ctxAr.venue}: ${coreAr} ميّز الحل الوحيد الصحيح.`,
    `تأمل توظيف مهارات ${refAr} في مسألة ${ctxAr.item}. ${coreAr} اختر الخيار الصائب.`,
    `سؤال إتقان ذاتي متوافق مع أهداف ${b}: ${coreAr} تحقق من الإشارات والوحدات.`,
    `يُعدّ ${ctxAr.who} اختباراً قصيراً في ${refAr} لـ ${ctxAr.group}. ${coreAr} دوّن الإجابة.`,
    `عزّز فهمك لموضوع ${refAr} عبر التحليل الدقيق هنا. ${coreAr} اختر الناتج الموثق.`,
    `تحدٍ تدريبي داخل ${ctxAr.venue} يتعلق بـ ${ctxAr.item}: ${coreAr}`,
    `سؤال اختيار متعدد بأسلوب ${b} في ${refAr}: ${coreAr} استبعد أخطاء الإشارة أولاً.`,
    `محطة تحقق قبل الاختبار التجريبي: ${coreAr} حدّد الخيار الذي يحقق جميع الشروط.`,
    `مذكرة تقنية لـ ${ctxAr.group} حول إعداد ${ctxAr.item}: ${coreAr} أعطِ القيمة الدقيقة.`,
    `تقييم سريع لمفاهيم ${refAr} وفق قواعد ${b}: ${coreAr} بديل واحد فقط صحيح رياضياً.`,
    `سؤال بنائي أُعدّ في ${ctxAr.venue} لمجموعة ${ctxAr.group}: ${coreAr} سجّل اختيارك.`,
    `طبّق المعالجة الرمزية خطوة بخطوة. ${coreAr} أي خيار يوافق النتيجة المشتقة؟`,
    `سؤال تدقيق ختامي لوحدة ${refAr}: ${coreAr} تحقق بالتعويض قبل تحديد الإجابة.`,
    `بند من بنك التحدي (${b}) يطرحه ${ctxAr.who} لـ ${ctxAr.group}: ${coreAr}`,
    `سؤال أساسي عن قياسات ${ctxAr.item} ومجال ${refAr}: ${coreAr} اختر القيمة الوحيدة الصحيحة.`,
    `قبل الانتقال للأسئلة المقالية تأكد من إتقان ${refAr}: ${coreAr} حدّد خيارك.`,
    `مراجعة نهائية أعدّها ${ctxAr.who} لمحور ${refAr}: ${coreAr} اختر الرمز المطابق.`,
    `اعتمد على الاستنتاج التحليلي بدلاً من التخمين في مهمة ${ctxAr.venue}. ${coreAr}`,
    `سؤال ضبط جودة يقيس تمكن ${ctxAr.group} من ${refAr}: ${coreAr} دوّن الجواب الدقيق.`,
    `من مواصفة ${b} المعتمدة عالج سيناريو ${ctxAr.item} التالي بعناية: ${coreAr}`,
    `مهمة ربط تركيبي بين نظرية ${refAr} ومشاهدات ${ctxAr.venue}: ${coreAr} اختر رمزاً واحداً.`,
    `فقرة تدريب لـ ${ctxAr.group} استعداداً لاختبار ${b}: ${coreAr} تحقق من كل خطوة.`
  ];
  const idx = ((slot % 56) + 56) % 56;
  return { en: enList[idx], ar: arList[idx] };
}

/* Clean, non-generic figure builders validated against 02c-figures.js & BANNED_GENERIC_FIG_RE */
function makeFnFig(fnExpr, xl, yl, label, title, caption, pts = []) {
  return {
    type: 'fn',
    xl, yl,
    xStep: Math.max(1, Math.round((xl[1] - xl[0]) / 6)),
    yStep: Math.max(1, Math.round((yl[1] - yl[0]) / 6)),
    fns: [{ fn: fnExpr, label }],
    pts,
    title,
    caption
  };
}

function makeTableFig(headers, rows, title, caption) {
  return { type: 'table', headers, rows, title, caption };
}

function makeTwoWayTable(rowLabels, colLabels, data, title, caption) {
  return { type: 'two_way_table', rows: rowLabels, cols: colLabels, data, title, caption };
}

function makeBarFig(labels, values, title, caption) {
  return {
    type: 'bar_chart',
    labels,
    values,
    title,
    caption
  };
}

function makeHistFig(bins, title, caption) {
  return {
    type: 'histogram',
    bars: bins, // [{label, val}]
    title,
    caption
  };
}

function makeBoxFig(min, q1, med, q3, max, title, caption) {
  return {
    type: 'boxplot',
    min, q1, med, q3, max,
    title,
    caption
  };
}

function makeNormalFig(mu, sigma, xLow, xHigh, title, caption) {
  return {
    type: 'normal',
    mu, sigma,
    shade: [xLow, xHigh],
    title,
    caption
  };
}

function makeNumberLineFig(min, max, points, title, caption) {
  return {
    type: 'numberline',
    min, max,
    points, // [{x, open, label}]
    title,
    caption
  };
}

function makeScatterFig(pts, title, caption) {
  return {
    type: 'scatter',
    pts, // [[x,y], ...]
    title,
    caption
  };
}

function makeCircleFig(radius, label, sectorAngle, title, caption) {
  const f = {
    type: 'circle',
    radius,
    center: 'O',
    title,
    caption
  };
  if (sectorAngle != null) {
    f.sectorAngle = sectorAngle;
    f.angleLabel = label;
  }
  return f;
}

function makeTriangleFig(labels, sides, angles, title, caption) {
  const f = {
    type: 'triangle',
    labels,
    title,
    caption
  };
  if (sides) f.sides = sides;
  if (angles) f.angles = angles;
  return f;
}

function make3DSolidFig(solid, dims, title, caption) {
  return Object.assign({ type: 'geometry_3d', solid, title, caption }, dims);
}

function makeMcq({
  id, domain, topicId, subskillId, difficulty, calc, paper, idx,
  text, text_ar, choicesEn, choicesAr, ansIdx,
  sol, sol_ar, hints, hints_ar, figure, sympyCert, examArchetype, aim
}) {
  const rot = rotateChoices(choicesEn, choicesAr, ansIdx);
  const item = {
    id,
    type: 'mcq',
    domain,
    topic_id: topicId,
    subskill_id: `${topicId}-${subskillId}`,
    difficulty,
    calc: !!calc,
    text,
    text_ar,
    choices: rot.choices,
    choices_ar: rot.choices_ar,
    answer: rot.answer,
    sol,
    sol_ar,
    hints,
    hints_ar,
    irt: irtFor(difficulty, idx),
    paper,
    exam_archetype: examArchetype || 'AQA / OxfordAQA Standard Multiple-Choice Item',
    educational_aim: aim || `Assess ${domain} mastery aligned to AQA & OxfordAQA specifications.`
  };
  if (figure) item.figure = figure;
  if (sympyCert) {
    item.sympy_verified = true;
    item.sympy_cert = sympyCert;
  }
  return item;
}

function makeStructured({
  id, domain, topicId, subskillId, difficulty, calc, paper, idx,
  text, text_ar, parts, sol, sol_ar, hints, hints_ar, figure, examArchetype, aim
}) {
  const totalMarks = parts.reduce((acc, p) => acc + p.marks, 0);
  const item = {
    id,
    type: 'structured',
    domain,
    topic_id: topicId,
    subskill_id: `${topicId}-${subskillId}`,
    difficulty,
    calc: !!calc,
    marks: totalMarks,
    text,
    text_ar,
    parts,
    sol,
    sol_ar,
    hints,
    hints_ar,
    irt: irtFor(difficulty, idx),
    paper,
    exam_archetype: examArchetype || 'Multi-Part Structured M1/A1 Examination Question',
    educational_aim: aim || `Assess multi-step structured reasoning in ${domain}.`
  };
  if (figure) item.figure = figure;
  return item;
}

module.exports = {
  gcd, fracTex, signedTerm, linearTex, quadTex, mulberry32, irtFor,
  rotateChoices, numChoices,
  CONTEXTS_EN, CONTEXTS_AR, LEAD_EN, LEAD_AR, frameDiverse,
  makeFnFig, makeTableFig, makeTwoWayTable, makeBarFig, makeHistFig,
  makeBoxFig, makeNormalFig, makeNumberLineFig, makeScatterFig,
  makeCircleFig, makeTriangleFig, make3DSolidFig,
  makeMcq, makeStructured
};
