'use strict';

const H = require('./pgat_bank_helpers');

const CONTEXTS_EN = [
  ['graduate admissions committee', 'لجنة القبول للدراسات العليا'],
  ['research laboratory', 'مختبر الأبحاث العلمية'],
  ['scholarship evaluation board', 'هيئة تقييم الابتعاث'],
  ['university statistical center', 'المركز الإحصائي الجامعي'],
  ['engineering fellowship cohort', 'دفعة زمالة الهندسة'],
  ['national aptitude mock session', 'جلسة المحاكاة الوطنية'],
  ['data science seminar', 'حلقة بحث علوم البيانات'],
  ['quantitative finance workshop', 'ورشة التمويل الكمي'],
  ['biomedical faculty panel', 'لجنة كلية العلوم الحيوية'],
  ['postgraduate training institute', 'معهد تدريب الدراسات العليا'],
];

const LEAD_EN = [
  'Determine', 'Calculate', 'Evaluate', 'Compute', 'Identify', 'Obtain', 'Establish', 'Derive',
];
const LEAD_AR = [
  'حدّد', 'احسب', 'أوجد', 'استخرج', 'بيّن', 'قدّر', 'استنتج', 'تعرّف على',
];

function diffForIdx(i) {
  return i < 54 ? 'easy' : (i < 108 ? 'medium' : 'hard');
}

function makeQcItem(opts) {
  const ansIdx = opts.ansIdx; // 0: A>B, 1: B>A, 2: Eq, 3: Insufficient
  const solsEn = [
    `${opts.reasonEn} Therefore Quantity A is strictly greater than Quantity B.`,
    `${opts.reasonEn} Therefore Quantity B is strictly greater than Quantity A.`,
    `${opts.reasonEn} Hence both quantities are identically equal.`,
    `${opts.reasonEn} Because valid substitutions yield conflicting orderings, the relationship cannot be determined.`,
  ];
  const solsAr = [
    `${opts.reasonAr} الطريقة السريعة: بمقارنة القيمتين المباشرة تكون القيمة الأولى أكبر.`,
    `${opts.reasonAr} الطريقة السريعة: بمقارنة القيمتين المباشرة تكون القيمة الثانية أكبر.`,
    `${opts.reasonAr} تكتيك الحل السريع: تتساوى القيمتان تماماً بعد التبسيط.`,
    `${opts.reasonAr} تكتيك الحل السريع: بتغيير التعويض تتبدل النتيجة، فالمعطيات غير كافية.`,
  ];
  return H.buildItem({
    id: opts.id,
    topic_id: opts.topic_id,
    subskill_id: opts.subskill_id,
    domain: opts.domain,
    difficulty: opts.difficulty,
    text: `${opts.stemEn} Compare Quantity A and Quantity B.`,
    text_ar: `${opts.stemAr} قارن بين القيمتين.`,
    choices: H.QC_CHOICES_EN.slice(),
    choices_ar: H.QC_CHOICES_AR.slice(),
    answer: ansIdx,
    sol: solsEn[ansIdx],
    sol_ar: solsAr[ansIdx],
    hints: opts.hints,
    hints_ar: opts.hints_ar,
    figure: opts.figure,
    qc_col_a: opts.colA,
    qc_col_b: opts.colB,
    qc_col_a_ar: opts.colAAr,
    qc_col_b_ar: opts.colBAr,
    fixedChoices: true,
    idx: opts.idx,
  });
}

/* ── CHAPTER 0: pgat-about (160 items: 32 QC + 128 Quantitative Pacing/Scale/Estimation) ── */
function genCh0() {
  const topic_id = 'pgat-about';
  const domain = 'PGAT Quantitative Pacing & Estimation';
  const items = [];
  for (let i = 0; i < 160; i++) {
    const diff = diffForIdx(i);
    const id = `pgat-about-${String(i + 1).padStart(4, '0')}`;
    const ctx = CONTEXTS_EN[i % CONTEXTS_EN.length];
    const leadEn = LEAD_EN[i % LEAD_EN.length];
    const leadAr = LEAD_AR[i % LEAD_AR.length];
    const ansTarget = i % 4;

    if (i < 32) {
      // QC items on pacing, scale comparison, expected score gain, ratio allocation
      const nSec = 20 + (i % 6) * 2;
      const tMin = 24 + (i % 5);
      if (i % 4 === 0) {
        const secFast = 10 + (i % 4);
        const remT = tMin - secFast;
        const remQ = nSec - 12;
        const rateSec = Math.round((remT * 60) / remQ);
        const bench = ansTarget === 0 ? rateSec - 10 : (ansTarget === 1 ? rateSec + 12 : (ansTarget === 2 ? rateSec : rateSec - 5));
        const actualAns = rateSec > bench ? 0 : (rateSec < bench ? 1 : 2);
        items.push(makeQcItem({
          id, topic_id, subskill_id: 'pacing-budget', domain, difficulty: diff, idx: i,
          stemEn: `At a ${ctx[0]} sitting of ${nSec} items in ${tMin} minutes, a candidate completes 12 items during the initial ${secFast} minutes (#${i + 1}).`,
          stemAr: `في ${ctx[1]} المكوّنة من ${nSec} سؤالاً خلال ${tMin} دقيقة، أنجز متقدم ١٢ سؤالاً في أول ${secFast} دقيقة (نموذج ${i + 1}).`,
          colA: `Remaining seconds per item`,
          colB: `\\(${bench}\\) seconds`,
          colAAr: `الثواني المتبقية لكل سؤال`,
          colBAr: `\\(${bench}\\) ثانية`,
          ansIdx: i % 8 === 3 ? 3 : actualAns,
          reasonEn: i % 8 === 3
            ? `Without knowing how many remaining items will be skipped or flagged twice, exact active speed fluctuates.`
            : `Remaining time = (${tMin} - ${secFast}) × 60 = ${remT * 60}s across ${nSec} - 12 = ${remQ} items -> ${rateSec}s/item vs ${bench}s.`,
          reasonAr: i % 8 === 3
            ? `دون تحديد توزيع الوقت المتبقي على الأسئلة الصعبة تتغير السرعة الفعلية.`
            : `الزمن المتبقي = ${remT * 60} ثانية على ${remQ} سؤالاً = ${rateSec} ثانية مقارنة بـ ${bench}.`,
          stemEnExtra: i % 8 === 3 ? ' Suppose a random subset of questions takes double time.' : '',
          hints: ['Find leftover minutes after subtracting elapsed minutes.', 'Convert leftover minutes to seconds cleanly before dividing.', 'Compare rounded seconds per leftover question with Column B.'],
          hints_ar: ['احسب الدقائق المتبقية بطرح الزمن المنقضي.', 'حوّل الدقائق المتبقية إلى ثوانٍ بالضرب في ٦٠.', 'قارن الزمن المتاح للسؤال الواحد بالقيمة الثانية.'],
        }));
      } else {
        const p1 = 60 + (i % 7) * 5;
        const p2 = 60 + ((i + 3) % 7) * 5;
        const scaleA = 50 + Math.round(0.5 * p1);
        const scaleB = ansTarget === 2 ? scaleA : (ansTarget === 0 ? scaleA - 4 : scaleA + 4);
        const aChoice = scaleA > scaleB ? 0 : (scaleA < scaleB ? 1 : 2);
        items.push(makeQcItem({
          id, topic_id, subskill_id: 'scale-compare', domain, difficulty: diff, idx: i,
          stemEn: `For a ${ctx[0]} benchmark using norm scale \\(S = 50 + 0.5r\\) with raw accuracy \\(r = ${p1}\\%\\) across variant ${i + 1}:`,
          stemAr: `وفق مقياس ${ctx[1]} بالصيغة \\(S = 50 + 0.5r\\) ونسبة دقة \\(r = ${p1}\\%\\) (صيغة ${i + 1}):`,
          colA: `Norm score \\(S\\)`,
          colB: `\\(${scaleB}\\)`,
          colAAr: `الدرجة المعيارية \\(S\\)`,
          colBAr: `\\(${scaleB}\\)`,
          ansIdx: aChoice,
          reasonEn: `Evaluate \\(50 + 0.5(${p1}) = ${scaleA}\\), then compare directly with ${scaleB}.`,
          reasonAr: `نحسب الدرجة المعيارية \\(50 + 0.5(${p1}) = ${scaleA}\\) ثم نقارنها بالعدد ${scaleB}.`,
          hints: ['Take half of accuracy percentage r.', 'Add 50 to compute Qiyas norm approximation.', 'Compare the integer result with Column B.'],
          hints_ar: ['خذ نصف نسبة الدقة r.', 'أضف الناتج إلى ٥٠ لحساب الدرجة التقديرية.', 'قارن الناتج بالقيمة الثانية.'],
        }));
      }
      continue;
    }

    // Standard Quantitative items (128 items across 8 distinct families + figures/tables)
    const fam = i % 8;
    let text, text_ar, ansVal, valStr, cert, solEn, solAr, figure = null, subskill = 'pacing';
    const d1 = 2 + (i % 5), d2 = 3 + (i % 4);
    const v1 = 12 + (i % 9) * 2;
    const v2 = 40 + (i % 8) * 5;

    if (fam === 0) {
      subskill = 'time-allocation';
      const totalQ = 20 + (i % 5) * 4;
      const doneQ = 8 + (i % 3) * 4;
      const usedM = 6 + (i % 4) * 2;
      const totalM = usedM + (totalQ - doneQ) * (i % 2 === 0 ? 1 : 2);
      ansVal = Math.round(((totalM - usedM) * 60) / (totalQ - doneQ));
      text = `${leadEn} how many seconds remain per unanswered item when a candidate at a ${ctx[0]} finishes ${doneQ} of ${totalQ} items in ${usedM} minutes out of ${totalM} minutes allotted?`;
      text_ar = `${leadAr} عدد الثواني المتبقية لكل سؤال متبقٍ إذا أنهى مرشح في ${ctx[1]} عدد ${doneQ} سؤالاً من أصل ${totalQ} خلال ${usedM} دقائق من أصل ${totalM} دقيقة؟`;
      solEn = `Remaining time = (${totalM} - ${usedM}) × 60 = ${(totalM - usedM) * 60} seconds across ${totalQ - doneQ} remaining questions, yielding ${ansVal} seconds per question.`;
      solAr = `الزمن المتبقي = ${totalM - usedM} دقائق تساوي ${(totalM - usedM) * 60} ثانية؛ الطريقة السريعة: بالقسمة على ${totalQ - doneQ} سؤالاً نحصل على ${ansVal} ثانية.`;
      cert = `EXPECTED = (${totalM} - ${usedM}) * 60 / (${totalQ} - ${doneQ})`;
      if (i % 16 === 0) {
        figure = {
          type: 'bars', title: `Section ${i + 1} Pacing Log (Items vs Minutes)`,
          xLabel: 'Phase', yLabel: 'Count',
          labels: ['Completed Qs', 'Remaining Qs', 'Mins Used', 'Mins Left'],
          values: [doneQ, totalQ - doneQ, usedM, totalM - usedM],
        };
      }
    } else if (fam === 1) {
      subskill = 'scale-gain';
      const rOld = 50 + (i % 5) * 4;
      const gainPct = 8 + (i % 6) * 4;
      ansVal = Math.round(gainPct * 0.5);
      text = `In the ${ctx[0]} model summarized in the data table, raw score formula is \\(S = 50 + 0.5r\\). By how many scaled points does a candidate advance if accuracy rises from ${rOld}% to ${rOld + gainPct}%?`;
      text_ar = `في بيانات الجدول المرفق لـ${ctx[1]} باستخدام القاعدة \\(S = 50 + 0.5r\\)، بكم درجة ترتفع النتيجة إذا زادت الدقة من ${rOld}٪ إلى ${rOld + gainPct}٪؟`;
      solEn = `Gain in accuracy Δr = ${gainPct} percentage points. Scaled gain equals 0.5 × ${gainPct} = ${ansVal} points cleanly without needing initial score.`;
      solAr = `زيادة الدقة = ${gainPct}٪؛ الطريقة السريعة: نضرب الفرق مباشرة في ٠٫٥ لينتج ${ansVal} درجات.`;
      cert = `EXPECTED = sp.Rational(1, 2) * ${gainPct}`;
      figure = {
        type: 'table', caption: `Scale Tracking Batch #${i + 1}`,
        headers: ['Sitting', 'Accuracy (%)', 'Formula S'],
        rows: [['Initial', String(rOld), String(50 + 0.5 * rOld)], ['Target', String(rOld + gainPct), '?']],
      };
    } else if (fam === 2) {
      subskill = 'guess-ev';
      const nElim = 4 * (2 + (i % 7));
      ansVal = Math.round(nElim / 2);
      const blind = Math.round(nElim / 4);
      const diffEv = ansVal - blind;
      ansVal = diffEv;
      text = `${leadEn} the net increase in expected correct answers across ${nElim} flagged problems in a ${ctx[0]} drill when ruling out 2 of 4 options rather than guessing randomly across all 4.`;
      text_ar = `${leadAr} الزيادة الصافية في عدد الإجابات الصحيحة المتوقعة عبر ${nElim} سؤالاً مؤجلاً في ${ctx[1]} عند استبعاد خيارين من ٤ بدلاً من التخمين العشوائي.`;
      solEn = `2-choice expectation = ${nElim} × 1/2 = ${nElim / 2}; 4-choice blind guess = ${nElim} × 1/4 = ${blind}. Net expected advantage = ${diffEv} extra points.`;
      solAr = `توقع الخيارين = ${nElim / 2} وتوقع الأربعة = ${blind}؛ الطريقة السريعة: الفرق يساوي ربع عدد الأسئلة أي ${diffEv}.`;
      cert = `EXPECTED = sp.Rational(${nElim}, 2) - sp.Rational(${nElim}, 4)`;
      if (i % 16 === 2) {
        figure = {
          type: 'bars', title: `Option Elimination Impact (${nElim} Flagged Items)`,
          xLabel: 'Strategy', yLabel: 'Expected Score',
          labels: ['Random (1/4)', 'Eliminate 1 (1/3)', 'Eliminate 2 (1/2)'],
          values: [blind, Math.round(nElim / 3), Math.round(nElim / 2)],
        };
      }
    } else if (fam === 3) {
      subskill = 'study-allocation';
      const pA = 2 + (i % 3), pB = 3 + (i % 2), pC = 3;
      const totP = pA + pB + pC;
      const mult = 10 + (i % 6) * 5;
      const totHrs = totP * mult;
      ansVal = pB * mult;
      text = `The ${ctx[0]} preparation data table schedules ${totHrs} total hours in ratio \\(${pA} : ${pB} : ${pC}\\) across Quantitative, Logic, and Spatial drills. How many hours are dedicated to Logic?`;
      text_ar = `يخصص جدول ${ctx[1]} مبلغ ${totHrs} ساعة تدريبية بنسبة \\(${pA} : ${pB} : ${pC}\\) بين الكمي والمنطق والمكاني. كم ساعة مخصصة للمنطق؟`;
      solEn = `Sum ratio parts = ${pA}+${pB}+${pC} = ${totP}. Each part represents ${totHrs}/${totP} = ${mult} hours, so Logic (${pB} parts) takes ${ansVal} hours.`;
      solAr = `مجموع الأجزاء = ${totP} وقيمة الجزء ${mult} ساعات؛ تكتيك الحل السريع: نضرب أجزاء المنطق ${pB} × ${mult} = ${ansVal} ساعة.`;
      cert = `EXPECTED = sp.Integer(${pB} * ${totHrs}) / ${totP}`;
      figure = {
        type: 'table', caption: `Study Hours Breakdown (#${i + 1})`,
        headers: ['Pillar', 'Ratio Part', 'Hours'],
        rows: [['Quantitative', String(pA), String(pA * mult)], ['Logic', String(pB), '?'], ['Spatial', String(pC), String(pC * mult)]],
      };
    } else if (fam === 4) {
      subskill = 'accuracy-target';
      const totalItems = 120;
      const pct = 5 * (12 + (i % 6));
      ansVal = (totalItems * pct) / 100;
      text = `On a 120-item PGAT simulation held by the ${ctx[0]}, a researcher targets ${pct}% overall accuracy across all 6 locked sections. ${leadEn} the exact count of correct responses needed.`;
      text_ar = `في محاكاة من ١٢٠ سؤالاً لدى ${ctx[1]}، يستهدف متقدم دقة كلية ${pct}٪ عبر الأقسام الستة. ${leadAr} عدد الإجابات الصحيحة المطلوبة.`;
      solEn = `Compute ${pct}% of 120 cleanly: (${pct}/100) × 120 = (${pct}/10) × 12 = ${ansVal} correct items.`;
      solAr = `لحساب ${pct}٪ من ١٢٠ ذهنياً: نضرب ${pct / 10} × ١٢ = ${ansVal} إجابة صحيحة (الطريقة السريعة: تجزئة النسبة لعشرات).`;
      cert = `EXPECTED = sp.Rational(${pct}, 100) * 120`;
      if (i % 16 === 4) {
        figure = {
          type: 'pie', title: `PGAT Accuracy Goal Split (${pct}% Pass)`,
          slices: [{ label: `Target ${pct}%`, value: pct }, { label: `Margin ${100 - pct}%`, value: 100 - pct }],
        };
      }
    } else if (fam === 5) {
      subskill = 'section-error-budget';
      const nSec = 6;
      const qPer = 24;
      const missedPer = 2 + (i % 5);
      ansVal = nSec * (qPer - missedPer);
      text = `If an applicant averages ${missedPer} errors per 24-item section across ${nSec} equal sections at the ${ctx[0]}, how many items in total are answered correctly?`;
      text_ar = `إذا أخطأ متقدم في متوسط ${missedPer} أسئلة في كل قسم من أقسام ${ctx[1]} الستة (٢٤ سؤالاً لكل قسم)، فكم مجموع إجاباته الصحيحة؟`;
      solEn = `Correct per section = 24 - ${missedPer} = ${24 - missedPer}. Across ${nSec} sections, total = ${nSec} × ${24 - missedPer} = ${ansVal}.`;
      solAr = `الإجابات الصحيحة في القسم الواحد ${24 - missedPer}؛ الطريقة السريعة: ${nSec} × ${24 - missedPer} = ${ansVal} إجابة.`;
      cert = `EXPECTED = ${nSec} * (${qPer} - ${missedPer})`;
    } else if (fam === 6) {
      subskill = 'mental-rounding';
      const base = 100 + (i % 7) * 20;
      const pctErr = 5 + (i % 4) * 5;
      ansVal = (base * pctErr) / 100;
      text = `In an estimation check for the ${ctx[0]}, a mental rounded calculation equals ${base} whereas adding ${pctErr}% recovers the exact integer value. ${leadEn} that added positive integer correction.`;
      text_ar = `في اختبار التقدير الذهني ضمن ${ctx[1]}، نتج تقدير أولي مقداره ${base} وتلزم إضافة ${pctErr}٪ للوصول للقيمة الدقيقة. ${leadAr} مقدار الزيادة العددية.`;
      solEn = `Calculate ${pctErr}% of ${base}: (${pctErr} × ${base}) / 100 = ${ansVal}.`;
      solAr = `الطريقة السريعة: (${pctErr} × ${base}) ÷ ١٠٠ = ${ansVal}.`;
      cert = `EXPECTED = sp.Rational(${pctErr} * ${base}, 100)`;
      if (i % 16 === 6) {
        figure = {
          type: 'pie', title: `Mental Estimate Adjustment Share (${pctErr}% Correction)`,
          slices: [{ label: `Initial Base`, value: 100 }, { label: `Correction +${pctErr}%`, value: pctErr }],
        };
      }
    } else {
      subskill = 'speed-sprint';
      const fastItems = 10 + (i % 5);
      const secEach = 20 + (i % 4) * 5;
      ansVal = Math.round((fastItems * secEach) / 60);
      const cleanSec = 30 * (1 + (i % 3)); // ensure exact integer minutes!
      const cleanItems = 2 * (3 + (i % 5));
      ansVal = (cleanItems * cleanSec) / 60;
      text = `Completing ${cleanItems} rapid-recall questions at an average pace of ${cleanSec} seconds each at the ${ctx[0]} consumes exactly how many minutes?`;
      text_ar = `إنجاز ${cleanItems} سؤالاً ذهنياً سريعاً بمعدل ${cleanSec} ثانية لكل سؤال في ${ctx[1]} يستغرق كم دقيقة بالضبط؟`;
      solEn = `Total time = ${cleanItems} × ${cleanSec} seconds = ${cleanItems * cleanSec} seconds. Divide by 60 seconds/min: ${ansVal} minutes.`;
      solAr = `الزمن بالثواني = ${cleanItems} × ${cleanSec} = ${cleanItems * cleanSec}؛ الطريقة السريعة: بالقسمة على ٦٠ ثانية ينتج ${ansVal} دقائق.`;
      cert = `EXPECTED = sp.Integer(${cleanItems} * ${cleanSec}) / 60`;
      if (i % 16 === 7) {
        figure = {
          type: 'bars', title: `Sprint Pace Benchmark #${i + 1}`,
          xLabel: 'Metric', yLabel: 'Seconds',
          labels: ['Item Pace', 'One Minute'],
          values: [cleanSec, 60],
        };
      }
    }

    valStr = `\\(${ansVal}\\)`;
    const dist = H.makeNumericDistractors(ansVal, [2, -2, 4, -4, 5, 6, 8]);
    const rot = H.rotateChoices(valStr, valStr, dist, ansTarget);
    items.push(H.buildItem({
      id, topic_id, subskill_id: subskill, domain, difficulty: diff, idx: i,
      text, text_ar,
      choices: rot.choices, choices_ar: rot.choices_ar, answer: rot.answer,
      sol: solEn, sol_ar: solAr,
      hints: [
        'Extract the given rate, count, or percentage directly from the context.',
        'Keep seconds-to-minutes (×60 or ÷60) and percent multipliers clean before multiplying.',
        'Verify your final unit matches the integer requested in the prompt.',
      ],
      hints_ar: [
        'استخرج المعطيات الزمنية أو النسبية بدقة من نص السؤال.',
        'حوّل الدقائق إلى ثوانٍ أو النسب إلى كسور عشرية قبل الضرب.',
        'تأكد من توافق الوحدة النهائية مع المطلوب.',
      ],
      figure,
      sympy_cert: cert,
    }));
  }
  return items;
}

function rCheck(i) {
  return 50 + (i % 4) * 10;
}

/* ── CHAPTER 1: pgat-arithmetic-ratios (160 items: 40 QC + 120 Quant Ratios/VAT/Work/Mix) ── */
function genCh1() {
  const topic_id = 'pgat-arithmetic-ratios';
  const domain = 'Arithmetic, Ratios & Financial Math';
  const items = [];
  for (let i = 0; i < 160; i++) {
    const diff = diffForIdx(i);
    const id = `pgat-arith-${String(i + 1).padStart(4, '0')}`;
    const ctx = CONTEXTS_EN[i % CONTEXTS_EN.length];
    const leadEn = LEAD_EN[(i + 2) % LEAD_EN.length];
    const leadAr = LEAD_AR[(i + 2) % LEAD_AR.length];

    if (i < 40) {
      // 40 QC items
      if (i % 4 === 0) {
        const p = 10 + (i % 4) * 5;
        const net = 100 - (p * p) / 100;
        const bench = (i % 3 === 0) ? 100 : (i % 3 === 1 ? net + 3 : net - 3);
        const actual = net > bench ? 0 : (net < bench ? 1 : 2);
        items.push(makeQcItem({
          id, topic_id, subskill_id: 'successive-pct-qc', domain, difficulty: diff, idx: i,
          stemEn: `A price starts at \\(P > 0\\) in a ${ctx[0]} procurement, increases by ${p}%, then decreases by ${p}% (#${i + 1}).`,
          stemAr: `سعر أساسي \\(P > 0\\) في ${ctx[1]} ارتفع بنسبة ${p}٪ ثم انخفض بنسبة ${p}٪ (حالة ${i + 1}).`,
          colA: `Final percentage of \\(P\\)`,
          colB: `\\(${bench}\\%\\) of \\(P\\)`,
          colAAr: `النسبة النهائية من \\(P\\)`,
          colBAr: `\\(${bench}\\%\\) من \\(P\\)`,
          ansIdx: actual,
          reasonEn: `Net multiplier = \\((1 + ${p}/100)(1 - ${p}/100) = 1 - ${p}^2/10000 = ${net}\\%\\). Compare ${net}% vs ${bench}%.`,
          reasonAr: `نضرب المعاملين فنحصل على صافي \\(${net}\\%\\) مقارنة بـ \\(${bench}\\%\\).`,
          hints: ['Set P = 100 cleanly to eliminate the variable.', 'Remember symmetric +p% and -p% yields 100 - p²/100%.', 'Compare the resulting percent against Column B.'],
          hints_ar: ['افترض القيمة الأصلية ١٠٠ لتبسيط الحساب.', 'الزيادة والنقصان المتماثلان يعطيان دائماً نقصاً صافياً.', 'قارن النسبة النهائية بالقيمة الثانية.'],
        }));
      } else if (i % 4 === 1) {
        const s1 = 40 + (i % 4) * 10;
        const s2 = s1 + 40;
        const harm = (2 * s1 * s2) / (s1 + s2);
        const arith = (s1 + s2) / 2;
        const chooseIdx = i % 8 === 5 ? 3 : 1; // B = arith is always > harm!
        items.push(makeQcItem({
          id, topic_id, subskill_id: 'harmonic-speed-qc', domain, difficulty: diff, idx: i,
          stemEn: i % 8 === 5
            ? `A courier drives outbound at ${s1} km/h for an unspecified time and returns at ${s2} km/h (item ${i + 1}).`
            : `A courier covers equal distance \\(d\\) outbound at ${s1} km/h and returns \\(d\\) at ${s2} km/h (item ${i + 1}).`,
          stemAr: i % 8 === 5
            ? `قطعت مركبة ذهاباً بسرعة ${s1} كم/س وإياباً بسرعة ${s2} كم/س لمسافات غير محددة (نموذج ${i + 1}).`
            : `قطعت مركبة نفس المسافة ذهاباً بسرعة ${s1} كم/س وإياباً بسرعة ${s2} كم/س (نموذج ${i + 1}).`,
          colA: `Overall average speed (km/h)`,
          colB: `\\(${arith}\\) km/h`,
          colAAr: `السرعة المتوسطة الكلية`,
          colBAr: `\\(${arith}\\) كم/س`,
          ansIdx: chooseIdx,
          reasonEn: i % 8 === 5
            ? `Without equal distance or equal time stated, weights between ${s1} and ${s2} vary freely.`
            : `Equal-distance average speed uses harmonic mean = \\(${harm.toFixed(1)}\\) km/h, always strictly below arithmetic mean ${arith}.`,
          reasonAr: i % 8 === 5
            ? `بدون تحديد تساوي المسافات أو الأزمنة يتغير المتوسط المرجح.`
            : `السرعة التوافقية ${harm.toFixed(1)} أصغر دائماً من المتوسط الحسابي ${arith}.`,
          hints: ['Check whether distances or times are equal.', 'Equal distances invoke the harmonic mean 2v₁v₂/(v₁+v₂).', 'Compare harmonic average speed against arithmetic midpoint.'],
          hints_ar: ['تحقق من تساوي المسافة ذهاباً وإياباً.', 'الوسط التوافقي أصغر دائماً من الوسط الحسابي للسرعتين.', 'استنتج العلاقة بدقة.'],
        }));
      } else if (i % 4 === 2) {
        const a = 3 + (i % 5), b = 4 + (i % 6);
        const den1 = a + 2, den2 = b + 2;
        const L = a * den2, R = b * den1;
        const aIdx = L > R ? 0 : (L < R ? 1 : 2);
        items.push(makeQcItem({
          id, topic_id, subskill_id: 'fraction-cross-qc', domain, difficulty: diff, idx: i,
          stemEn: `Compare positive benchmark fractions used in a ${ctx[0]} audit (#${i + 1}):`,
          stemAr: `قارن الكسرين الموجبين في تقرير ${ctx[1]} (نموذج ${i + 1}):`,
          colA: `\\(\\frac{${a}}{${den1}}\\)`,
          colB: `\\(\\frac{${b}}{${den2}}\\)`,
          colAAr: `\\(\\frac{${a}}{${den1}}\\)`,
          colBAr: `\\(\\frac{${b}}{${den2}}\\)`,
          ansIdx: aIdx,
          reasonEn: `Cross-multiply positive fractions: \\(${a}\\times${den2} = ${L}\\) vs. \\(${b}\\times${den1} = ${R}\\).`,
          reasonAr: `بالضرب التبادلي: \\(${a}\\times${den2} = ${L}\\) مقابل \\(${b}\\times${den1} = ${R}\\).`,
          hints: ['Multiply numerator of A by denominator of B.', 'Multiply numerator of B by denominator of A.', 'Larger cross-product marks the larger positive fraction.'],
          hints_ar: ['اضرب بسط الأولى في مقام الثانية.', 'اضرب بسط الثانية في مقام الأولى.', 'الكسر صاحب الجداء الأكبر هو الأكبر.'],
        }));
      } else {
        const k = 2 + (i % 5);
        const m1 = 100 * k;
        const vatAmt = m1 * 0.15;
        items.push(makeQcItem({
          id, topic_id, subskill_id: 'vat-qc', domain, difficulty: diff, idx: i,
          stemEn: `Invoice A adds 15% VAT to a ${m1} SAR base fee; Reference B is ${vatAmt + (i % 2 === 0 ? 0 : 25)} SAR.`,
          stemAr: `تضاف ضريبة ١٥٪ لمبلغ أساسي ${m1} ريالاً (نموذج ${i + 1}).`,
          colA: `15% VAT amount on ${m1} SAR`,
          colB: `\\(${vatAmt + (i % 2 === 0 ? 0 : 25)}\\) SAR`,
          colAAr: `مقدار الضريبة ١٥٪`,
          colBAr: `\\(${vatAmt + (i % 2 === 0 ? 0 : 25)}\\) ريالاً`,
          ansIdx: i % 2 === 0 ? 2 : 1,
          reasonEn: `15% of ${m1} = 10%(${m1}) + 5%(${m1}) = ${m1 * 0.10} + ${m1 * 0.05} = ${vatAmt} SAR.`,
          reasonAr: `ضريبة ١٥٪ تساوي ١٠٪ + ٥٪ = ${vatAmt} ريالاً.`,
          hints: ['Compute 10% by shifting decimal one spot left.', 'Add half of that 10% value to obtain 15%.', 'Compare VAT figure directly with Column B.'],
          hints_ar: ['احسب ١٠٪ بقسمة العدد على ١٠.', 'أضف نصف الناتج لإيجاد ١٥٪.', 'قارن الضريبة بالقيمة الثانية.'],
        }));
      }
      continue;
    }

    // 120 Quant Items (FAM 0..5)
    const fam = i % 6;
    let ansVal, text, text_ar, solEn, solAr, cert, figure = null, subskill = 'ratios';

    if (fam === 0) {
      subskill = 'reverse-vat';
      const base = 400 * (2 + (i % 12)); // 800 .. 5200
      const total = Math.round(base * 1.15);
      ansVal = base;
      text = `A contract from the ${ctx[0]} totals ${total} SAR inclusive of 15% Saudi VAT. ${leadEn} the pre-VAT base amount (in SAR).`;
      text_ar = `بلغت قيمة فاتورة لدى ${ctx[1]} شاملة ضريبة القيمة المضافة ١٥٪ مبلغ ${total} ريالاً. ${leadAr} المبلغ الأساسي قبل الضريبة (بالريال).`;
      solEn = `Model tax-inclusive total as 1.15 × Base = ${total}. Dividing ${total} / 1.15 yields ${base} SAR.`;
      solAr = `نقسم الإجمالي على ١٫١٥ لاسترداد الأصل؛ الطريقة السريعة: ${total} ÷ 1.15 = ${base} ريالاً.`;
      cert = `EXPECTED = sp.Integer(${total}) / sp.Rational(115, 100)`;
      if (i % 12 === 0) {
        figure = {
          type: 'table', caption: `Procurement VAT Schedule #${i + 1}`,
          headers: ['Component', 'Rate', 'Amount (SAR)'],
          rows: [['Base Fee', '100%', '?'], ['VAT Tax', '15%', String(total - base)], ['Total Paid', '115%', String(total)]],
        };
      }
    } else if (fam === 1) {
      subskill = 'work-rate';
      const a = 6 + (i % 4) * 3;
      const b = a * 2; // guarantees integer ab/(a+b) since 2a^2 / 3a = 2a/3! Wait a divisible by 3! a = 6,9,12,15 -> 2a/3 = 4,6,8,10!
      ansVal = (a * b) / (a + b);
      text = `System Alpha executes a ${ctx[0]} batch in ${a} hours while System Beta needs ${b} hours alone. Running simultaneously, how many hours are required?`;
      text_ar = `ينجز الجهاز الأول مهمة ${ctx[1]} خلال ${a} ساعات والجهاز الثاني خلال ${b} ساعة بمفرده. كم ساعة يستغرقان معاً؟`;
      solEn = `Using ab/(a+b): (${a} × ${b}) / (${a} + ${b}) = ${a * b} / ${a + b} = ${ansVal} hours.`;
      solAr = `الطريقة السريعة: جداء الزمنين على مجموعهما (${a} × ${b}) ÷ ${a + b} = ${ansVal} ساعات.`;
      cert = `EXPECTED = sp.Integer(${a} * ${b}) / (${a} + ${b})`;
      if (i % 12 === 1) {
        figure = {
          type: 'bars', title: `Solo Completion Times (Hours) #${i + 1}`,
          xLabel: 'Unit', yLabel: 'Hours', labels: ['Alpha Solo', 'Beta Solo'], values: [a, b],
        };
      }
    } else if (fam === 2) {
      subskill = 'partnership-split';
      const p1 = 2 + (i % 3), p2 = 3 + (i % 3), p3 = 5;
      const sumP = p1 + p2 + p3;
      const k = 1500 + (i % 5) * 500;
      const profit = sumP * k;
      ansVal = p2 * k;
      text = `From the ${ctx[0]} partnership table above, three partners invest in ratio \\(${p1} : ${p2} : ${p3}\\) and share a net surplus of ${profit} SAR. ${leadEn} the middle partner's share (in SAR).`;
      text_ar = `من جدول الشراكة المرفق في ${ctx[1]} برؤوس أموال بنسب \\(${p1} : ${p2} : ${p3}\\) وبربح صافي ${profit} ريالاً، ${leadAr} نصيب الشريك الأوسط (بالريال).`;
      solEn = `Total shares = ${sumP}. One share = ${profit} / ${sumP} = ${k} SAR, so ${p2} shares equal ${ansVal} SAR.`;
      solAr = `مجموع الأجزاء ${sumP}، قيمة الجزء ${k} ريال؛ الطريقة السريعة: ${p2} × ${k} = ${ansVal} ريالاً.`;
      cert = `EXPECTED = sp.Integer(${p2} * ${profit}) / ${sumP}`;
      figure = {
        type: 'table', caption: `Partner Capital Allocation #${i + 1}`,
        headers: ['Partner', 'Weight', 'Profit Share'],
        rows: [['Partner 1', String(p1), String(p1 * k)], ['Partner 2', String(p2), '?'], ['Partner 3', String(p3), String(p3 * k)]],
      };
    } else if (fam === 3) {
      subskill = 'mixture-alligation';
      const c1 = 10 + (i % 3) * 5;
      const c2 = 40 + (i % 4) * 5;
      const wA = 2 + (i % 3), wB = 3;
      const mix = c1 + Math.round(((c2 - c1) * wB) / (wA + wB));
      // Pick clean exact c1, c2 so mix is integer: c2 - c1 divisible by (wA + wB)!
      const d = 4 + (i % 5);
      const low = 10 + (i % 5) * 2;
      const gapLow = 2 * d;
      const gapHigh = 3 * d;
      const targetC = low + gapLow;
      const high = targetC + gapHigh;
      const volHigh = 10 * (1 + (i % 4)); // 2 parts = volLow? Wait ratio low:high = gapHigh:gapLow = 3:2!
      ansVal = (volHigh * 3) / 2;
      text = `A chemist at a ${ctx[0]} mixes \\(V\\) liters of ${low}% solution with ${volHigh} liters of ${high}% solution to obtain a ${targetC}% solution. ${leadEn} \\(V\\) (in liters).`;
      text_ar = `يمزج باحث في ${ctx[1]} كمية \\(V\\) لتراً من محلول تركيزه ${low}٪ مع ${volHigh} لتراً من تركيز ${high}٪ للوصول إلى تركيز ${targetC}٪. ${leadAr} قيمة \\(V\\).`;
      solEn = `Alligation gaps from ${targetC}: |${high}-${targetC}| = ${gapHigh} and |${targetC}-${low}| = ${gapLow}, so volume ratio = ${gapHigh}:${gapLow} = 3:2. Scaling from ${volHigh} L (2 parts) gives ${ansVal} L.`;
      solAr = `تكتيك الحل السريع (الميزان): نسبة الكميتين عكس الفروق \\(${gapHigh}:${gapLow} = 3:2\\)؛ إذن \\(V = ${ansVal}\\) لتراً.`;
      cert = `EXPECTED = sp.Integer(${volHigh} * ${gapHigh}) / ${gapLow}`;
      if (i % 12 === 3) {
        figure = {
          type: 'bars', title: `Alligation Concentration Target #${i + 1}`,
          xLabel: 'Component', yLabel: 'Percent (%)',
          labels: ['Low Sol', 'Target Mix', 'High Sol'], values: [low, targetC, high],
        };
      }
    } else if (fam === 4) {
      subskill = 'modular-remainder';
      const m = 7 + (i % 3) * 2; // 7, 9, 11
      const r1 = 2 + (i % (m - 3));
      const r2 = 1 + ((i * 3) % (m - 2));
      ansVal = (r1 * r1 + 2 * r2) % m;
      text = `Integer \\(a\\) leaves remainder ${r1} when divided by ${m}, and integer \\(b\\) leaves remainder ${r2} when divided by ${m} (${ctx[0]} problem). ${leadEn} the remainder when \\(a^2 + 2b\\) is divided by ${m}.`;
      text_ar = `باقي قسمة العدد \\(a\\) على ${m} هو ${r1}، وباقي قسمة \\(b\\) على ${m} هو ${r2} (تدريب ${ctx[1]}). ${leadAr} باقي قسمة \\(a^2 + 2b\\) على ${m}.`;
      solEn = `Substitute remainders directly modulo ${m}: (${r1}² + 2(${r2})) mod ${m} = ${r1 * r1 + 2 * r2} mod ${m} = ${ansVal}.`;
      solAr = `الطريقة السريعة: نعوّض بالبواقي مباشرة \\(${r1}^2 + 2(${r2}) = ${r1 * r1 + 2 * r2}\\) وباقي قسمته على ${m} هو ${ansVal}.`;
      cert = `EXPECTED = (${r1}**2 + 2*${r2}) % ${m}`;
    } else {
      subskill = 'divisor-count';
      const e2 = 2 + (i % 4), e3 = 1 + (i % 3), e5 = 1 + ((i >> 1) % 2);
      const N = Math.pow(2, e2) * Math.pow(3, e3) * Math.pow(5, e5);
      ansVal = (e2 + 1) * (e3 + 1) * (e5 + 1);
      text = `Using prime exponents for integer \\(N = ${N}\\) in a ${ctx[0]} coding check, ${leadEn.toLowerCase()} the total number of distinct positive divisors of \\(${N}\\).`;
      text_ar = `بتحليل العدد \\(${N}\\) إلى عوامله الأولية في مسألة ${ctx[1]}، ${leadAr} عدد القواسم الموجبة المختلفة للعدد \\(${N}\\).`;
      solEn = `Factorize ${N} = 2^${e2} × 3^${e3} × 5^${e5}. Divisor count = (${e2}+1)(${e3}+1)(${e5}+1) = ${ansVal}.`;
      solAr = `نحلل العدد إلى \\(2^{${e2}} \\cdot 3^{${e3}} \\cdot 5^{${e5}}\\)؛ الطريقة السريعة: نضيف ١ لكل أس ونضرب النواتج = ${ansVal}.`;
      cert = `EXPECTED = (${e2}+1)*(${e3}+1)*(${e5}+1)`;
      if (i % 12 === 5) {
        figure = {
          type: 'bars', title: `Prime Exponent Spectrum of N = ${N}`,
          xLabel: 'Prime Factor', yLabel: 'Exponent', labels: ['p=2', 'p=3', 'p=5'], values: [e2, e3, e5],
        };
      }
    }

    const ansStr = `\\(${ansVal}\\)`;
    const dist = H.makeNumericDistractors(ansVal, [2, -2, 3, -3, 5, 10, 12]);
    const rot = H.rotateChoices(ansStr, ansStr, dist, i % 4);
    items.push(H.buildItem({
      id, topic_id, subskill_id: subskill, domain, difficulty: diff, idx: i,
      text, text_ar,
      choices: rot.choices, choices_ar: rot.choices_ar, answer: rot.answer,
      sol: solEn, sol_ar: solAr,
      hints: [
        'Break percentage, ratio, or modular expressions into exact benchmark integers.',
        'Avoid full long division; cancel common factors across numerator and denominator.',
        'Double-check whether the prompt asks for original value, difference, or remainder.',
      ],
      hints_ar: [
        'حوّل النسب والكسور إلى أعداد بسيطة أو مضاعفات مشتركة.',
        'اختصر العوامل المشتركة قبل الحساب الذهني.',
        'تحقق مما إذا كان المطلوب السعر الأصلي أو الفرق أو باقي القسمة.',
      ],
      figure, sympy_cert: cert,
    }));
  }
  return items;
}

/* ── CHAPTER 2: pgat-algebra-equations (160 items: 40 QC + 120 Algebra/Exponents/Inequalities) ── */
function genCh2() {
  const topic_id = 'pgat-algebra-equations';
  const domain = 'Algebra, Exponents & Inequalities';
  const items = [];
  for (let i = 0; i < 160; i++) {
    const diff = diffForIdx(i);
    const id = `pgat-alg-${String(i + 1).padStart(4, '0')}`;
    const ctx = CONTEXTS_EN[i % CONTEXTS_EN.length];
    const leadEn = LEAD_EN[(i + 3) % LEAD_EN.length];
    const leadAr = LEAD_AR[(i + 3) % LEAD_AR.length];

    if (i < 40) {
      if (i % 4 === 0) {
        const g = 10 + (i % 5);
        const aBase = 2, eA = 5 * g, bBase = 3, eB = 4 * g; // 32^g vs 81^g -> B always > A unless swap!
        const swap = i % 8 === 4;
        items.push(makeQcItem({
          id, topic_id, subskill_id: 'power-gcd-qc', domain, difficulty: diff, idx: i,
          stemEn: `Compare exponential magnitudes in ${ctx[0]} problem #${i + 1}:`,
          stemAr: `قارن القيم الأسية في تمرين ${ctx[1]} رقم ${i + 1}:`,
          colA: swap ? `\\(3^{${eB}}\\)` : `\\(2^{${eA}}\\)`,
          colB: swap ? `\\(2^{${eA}}\\)` : `\\(3^{${eB}}\\)`,
          colAAr: swap ? `\\(3^{${eB}}\\)` : `\\(2^{${eA}}\\)`,
          colBAr: swap ? `\\(2^{${eA}}\\)` : `\\(3^{${eB}}\\)`,
          ansIdx: swap ? 0 : 1,
          reasonEn: `Factor shared exponent ${g}: \\(2^{${eA}} = 32^{${g}}\\) vs. \\(3^{${eB}} = 81^{${g}}\\).`,
          reasonAr: `بتقسيم الأسين على ${g} نقارن بين \\(32^{${g}}\\) و\\(81^{${g}}\\).`,
          hints: ['Find the greatest common divisor of both exponents.', 'Rewrite both expressions with the identical outer exponent.', 'Compare the reduced integer bases directly.'],
          hints_ar: ['أوجد القاسم المشترك الأكبر للأسين.', 'أعد كتابة المقدارين بنفس الأس الخارجي.', 'قارن الأساسين بعد التبسيط.'],
        }));
      } else if (i % 4 === 1) {
        const c = 2 + (i % 6);
        const target = c * c;
        items.push(makeQcItem({
          id, topic_id, subskill_id: 'sq-root-ambiguity-qc', domain, difficulty: diff, idx: i,
          stemEn: `Given \\(y^2 = ${target}\\) for real \\(y\\) in test model #${i + 1}:`,
          stemAr: `إذا كان \\(y^2 = ${target}\\) لعدد حقيقي \\(y\\) (مسألة ${i + 1}):`,
          colA: `\\(y\\)`,
          colB: `\\(${c - 1}\\)`,
          colAAr: `\\(y\\)`,
          colBAr: `\\(${c - 1}\\)`,
          ansIdx: 3,
          reasonEn: `Equation \\(y^2 = ${target}\\) permits both \\(y = +${c} > ${c - 1}\\) and \\(y = -${c} < ${c - 1}\\).`,
          reasonAr: `المعادلة تقبل حلين موجب \\(+${c}\\) وسالب \\(-${c}\\) فتتغير المقارنة.`,
          hints: ['Remember even powers produce both positive and negative roots.', `Check y = +${c} against Column B.`, `Check y = -${c} against Column B.`],
          hints_ar: ['الأس الزوجي ينتج جذراً موجباً وآخر سالباً.', 'اختبر الجذر الموجب أمام القيمة الثانية.', 'اختبر الجذر السالب أمام القيمة الثانية.'],
        }));
      } else if (i % 4 === 2) {
        const k = 3 + (i % 6);
        items.push(makeQcItem({
          id, topic_id, subskill_id: 'vieta-sum-qc', domain, difficulty: diff, idx: i,
          stemEn: `Let \\(r_1, r_2\\) be roots of \\(x^2 - ${k}x + 1 = 0\\) (model #${i + 1}):`,
          stemAr: `ليكن \\(r_1, r_2\\) جذري المعادلة \\(x^2 - ${k}x + 1 = 0\\) (نموذج ${i + 1}):`,
          colA: `\\(r_1^2 + r_2^2\\)`,
          colB: `\\(${k * k - 2}\\)`,
          colAAr: `\\(r_1^2 + r_2^2\\)`,
          colBAr: `\\(${k * k - 2}\\)`,
          ansIdx: 2,
          reasonEn: `Via Vieta, \\(r_1+r_2 = ${k}\\) and \\(r_1 r_2 = 1\\), so \\(r_1^2 + r_2^2 = ${k}^2 - 2(1) = ${k * k - 2}\\).`,
          reasonAr: `مجموع الجذرين ${k} وحاصل ضربهما ١؛ مربع المجموع ناقص ٢ يطابق القيمة الثانية.`,
          hints: ['Recall Vieta formulas: sum = -b/a and product = c/a.', 'Use identity r₁² + r₂² = (r₁ + r₂)² - 2r₁r₂.', 'Evaluate without factoring quadratic formula.'],
          hints_ar: ['استخدم علاقات فييت لمجموع الجذرين وجدائهما.', 'طبّق متطابقة مربع المجموع ناقص ضعف الضرب.', 'قارن الناتج مباشرة بالقيمة الثانية.'],
        }));
      } else {
        const a = 5 + (i % 5), b = 8 + (i % 4);
        items.push(makeQcItem({
          id, topic_id, subskill_id: 'abs-dist-qc', domain, difficulty: diff, idx: i,
          stemEn: `For positive reals \\(m, n\\) satisfying \\(|x - ${a}| < ${b}\\) (#${i + 1}):`,
          stemAr: `للمتباينة \\(|x - ${a}| < ${b}\\) (صيغة ${i + 1}):`,
          colA: `Number of integer solutions \\(x\\)`,
          colB: `\\(${2 * b - 1}\\)`,
          colAAr: `عدد الحلول الصحيحة للمتباينة`,
          colBAr: `\\(${2 * b - 1}\\)`,
          ansIdx: 2,
          reasonEn: `Strict inequality spans \\((${a - b}, ${a + b})\\), containing integers from \\(${a - b + 1}\\) to \\(${a + b - 1}\\) = \\(${2 * b - 1}\\) integers.`,
          reasonAr: `المتباينة الصارمة تحصر أعداداً صحيحة من ${a - b + 1} إلى ${a + b - 1} وعددها ${2 * b - 1}.`,
          hints: ['Rewrite |x - a| < b as a - b < x < a + b.', 'Exclude both open boundary endpoints.', 'Count integers with maxInt - minInt + 1.'],
          hints_ar: ['فك القيمة المطلقة إلى متباينة مفتوحة.', 'استبعد طرفي الفترة المفتوحة.', 'احسب عدد الصحيحة بقاعدة (الأكبر - الأصغر + ١).'],
        }));
      }
      continue;
    }

    const fam = i % 6;
    let ansVal, text, text_ar, solEn, solAr, cert, figure = null, subskill = 'algebra';

    if (fam === 0) {
      subskill = 'reciprocal-square';
      const k = 3 + (i % 10);
      ansVal = k * k - 2;
      text = `Given \\(x + \\frac{1}{x} = ${k}\\) in a ${ctx[0]} exercise, ${leadEn.toLowerCase()} the exact value of \\(x^2 + \\frac{1}{x^2}\\).`;
      text_ar = `إذا كان \\(x + \\frac{1}{x} = ${k}\\) في تدريب ${ctx[1]}، ${leadAr} قيمة \\(x^2 + \\frac{1}{x^2}\\).`;
      solEn = `Square both sides: \\(x^2 + 2 + \\frac{1}{x^2} = ${k}^2\\), subtracting 2 yields ${k * k} - 2 = ${ansVal}.`;
      solAr = `بتربيع الطرفين \\(x^2 + 2 + \\frac{1}{x^2} = ${k * k}\\)؛ الطريقة السريعة: نطرح ٢ مباشرة فالناتج ${ansVal}.`;
      cert = `EXPECTED = ${k}**2 - 2`;
    } else if (fam === 1) {
      subskill = 'factor-powers';
      const b = 2 + (i % 4);
      const powDiff = 10 + (i % 6);
      const coeff = b * b - 1;
      ansVal = b * coeff;
      text = `${leadEn} the value of \\(\\frac{${b}^{${powDiff + 2}} - ${b}^{${powDiff}}}{${b}^{${powDiff - 1}}}\\) without a calculator.`;
      text_ar = `${leadAr} قيمة الكسر الأسي \\(\\frac{${b}^{${powDiff + 2}} - ${b}^{${powDiff}}}{${b}^{${powDiff - 1}}}\\) ذهنياً.`;
      solEn = `Factor out \\(${b}^{${powDiff}}\\) from the numerator to get \\(${b}^{${powDiff}}(${b}^2 - 1) / ${b}^{${powDiff - 1}} = ${b}(${coeff}) = ${ansVal}\\).`;
      solAr = `تكتيك الحل السريع: سحب \\(${b}^{${powDiff}}\\) عاملاً مشتركاً ينتج \\(${b} \\times (${b * b} - 1) = ${ansVal}\\).`;
      cert = `EXPECTED = (${b}**(${powDiff + 2}) - ${b}**(${powDiff})) / (${b}**(${powDiff - 1}))`;
    } else if (fam === 2) {
      subskill = 'exp-equation';
      // 4^(x + a) = 8^(x - c) => 2x + 2a = 3x - 3c => x = 2a + 3c
      const a = 1 + (i % 5), c = 1 + (i % 4);
      ansVal = 2 * a + 3 * c;
      text = `Solve for real \\(x\\) in the exponential equation \\(4^{x + ${a}} = 8^{x - ${c}}\\) (${ctx[0]} set).`;
      text_ar = `حل المعادلة الأسية \\(4^{x + ${a}} = 8^{x - ${c}}\\) لإيجاد قيمة \\(x\\) (نموذج ${ctx[1]}).`;
      solEn = `Convert to base 2: \\(2^{2x+${2 * a}} = 2^{3x-${3 * c}} \\implies 2x+${2 * a} = 3x-${3 * c} \\implies x = ${ansVal}\\).`;
      solAr = `تكتيك الحل السريع: توحيد الأساس إلى ٢ يعطي \\(2x + ${2 * a} = 3x - ${3 * c}\\) ومنه \\(x = ${ansVal}\\).`;
      cert = `EXPECTED = 2*${a} + 3*${c}`;
      if (i % 12 === 2) {
        figure = {
          type: 'table', caption: `Base-2 Exponential Equivalents (#${i + 1})`,
          headers: ['Original Term', 'Base-2 Form'],
          rows: [['4^(x+a)', '2^(2x+2a)'], ['8^(x-c)', '2^(3x-3c)']],
        };
      }
    } else if (fam === 3) {
      subskill = 'conjugate-surd';
      const p = 6 + (i % 7), q = p - (2 + (i % 3));
      const d = p - q;
      const k = 2 + (i % 5);
      const top = k * d;
      ansVal = k;
      text = `If \\(\\frac{${top}}{\\sqrt{${p}} - \\sqrt{${q}}} = k(\\sqrt{${p}} + \\sqrt{${q}})\\), ${leadEn.toLowerCase()} integer \\(k\\).`;
      text_ar = `إذا كان \\(\\frac{${top}}{\\sqrt{${p}} - \\sqrt{${q}}} = k(\\sqrt{${p}} + \\sqrt{${q}})\\)، ${leadAr} قيمة \\(k\\).`;
      solEn = `Multiply by conjugate \\(\\sqrt{${p}} + \\sqrt{${q}}\\): denominator simplifies to ${p} - ${q} = ${d}, leaving ${top}/${d} = ${ansVal}.`;
      solAr = `الضرب في المرافق يجعل المقام ${p} − ${q} = ${d}؛ الطريقة السريعة: ${top} ÷ ${d} = ${ansVal}.`;
      cert = `EXPECTED = sp.Integer(${top}) / (${p} - ${q})`;
    } else if (fam === 4) {
      subskill = 'diff-squares';
      const center = 50 + (i % 6) * 50;
      const d = 2 + (i % 5);
      const hi = center + d, lo = center - d;
      ansVal = hi * hi - lo * lo;
      text = `${leadEn} the exact integer result of \\(${hi}^2 - ${lo}^2\\) in a no-calculator ${ctx[0]} sprint.`;
      text_ar = `${leadAr} الناتج الصحيح للمقدار \\(${hi}^2 - ${lo}^2\\) بدون آلة حاسبة في ${ctx[1]}.`;
      solEn = `Factor difference of squares: (${hi} - ${lo})(${hi} + ${lo}) = ${2 * d} × ${2 * center} = ${ansVal}.`;
      solAr = `الطريقة السريعة (الفرق بين مربعين): (${hi} − ${lo})(${hi} + ${lo}) = ${2 * d} × ${2 * center} = ${ansVal}.`;
      cert = `EXPECTED = ${hi}**2 - ${lo}**2`;
      if (i % 12 === 4) {
        figure = {
          type: 'table', caption: `Mental Difference-of-Squares Reference (#${i + 1})`,
          headers: ['Expression', 'a - b', 'a + b'],
          rows: [[`${hi}² - ${lo}²`, String(hi - lo), String(hi + lo)]],
        };
      }
    } else {
      subskill = 'abs-int-count';
      const ctr = 1 + (i % 5), rad = 3 + (i % 5);
      ansVal = 2 * rad + 1;
      text = `From the number line interval above representing \\(|x - ${ctr}| \\le ${rad}\\), ${leadEn.toLowerCase()} how many integers lie inside the closed interval.`;
      text_ar = `من التمثيل العددي للمتباينة \\(|x - ${ctr}| \\le ${rad}\\)، ${leadAr} عدد الأعداد الصحيحة المحصورة داخل الفترة المغلقة.`;
      solEn = `Interval spans [${ctr - rad}, ${ctr + rad}], containing (${ctr + rad}) - (${ctr - rad}) + 1 = ${ansVal} integers.`;
      solAr = `الفترة المغلقة تمتد من ${ctr - rad} إلى ${ctr + rad}؛ الطريقة السريعة: ٢(${rad}) + ١ = ${ansVal} عدداً.`;
      cert = `EXPECTED = 2*${rad} + 1`;
      figure = {
        type: 'numberline', min: ctr - rad - 2, max: ctr + rad + 2, step: 2,
        title: `Interval |x - ${ctr}| <= ${rad}`,
        points: [{ x: ctr - rad, label: String(ctr - rad), color: '#dc2626' }, { x: ctr, label: String(ctr), color: '#2b5ba8' }, { x: ctr + rad, label: String(ctr + rad), color: '#dc2626' }],
      };
    }

    const ansStr = `\\(${ansVal}\\)`;
    const dist = H.makeNumericDistractors(ansVal, [2, -2, 3, -3, 4, -4, 6]);
    const rot = H.rotateChoices(ansStr, ansStr, dist, i % 4);
    items.push(H.buildItem({
      id, topic_id, subskill_id: subskill, domain, difficulty: diff, idx: i,
      text, text_ar,
      choices: rot.choices, choices_ar: rot.choices_ar, answer: rot.answer,
      sol: solEn, sol_ar: solAr,
      hints: [
        'Use factoring or symmetric identities rather than brute-force expansion.',
        'Match prime bases before equating exponents or canceling powers.',
        'Remember inclusive interval integer count adds +1 at the end.',
      ],
      hints_ar: [
        'استخدم التحليل الجبري أو المتطابقات بدلاً من الفك المطول.',
        'وحّد الأساسات الأولية قبل مساواة الأسس أو الاختصار.',
        'تذكر إضافة ١ عند عدّ الأعداد الصحيحة الشاملة.',
      ],
      figure, sympy_cert: cert,
    }));
  }
  return items;
}

/* ── CHAPTER 3: pgat-quant-comparisons (160 items: 100% QC items!) ── */
function genCh3() {
  const topic_id = 'pgat-quant-comparisons';
  const domain = 'Graduate Quantitative Comparisons';
  const items = [];
  for (let i = 0; i < 160; i++) {
    const diff = diffForIdx(i);
    const id = `pgat-qc-${String(i + 1).padStart(4, '0')}`;
    const fam = i % 10;
    const n = 2 + (i % 7), m = 3 + ((i * 2) % 8);
    let stemEn, stemAr, colA, colB, colAAr, colBAr, ansIdx, reasonEn, reasonAr, figure = null, subskill = 'qc-algebra';

    if (fam === 0) {
      subskill = 'sub-unit-power';
      const boundCond = i % 3 === 0 ? '0 < x < 1' : (i % 3 === 1 ? 'x > 1' : 'x > 0');
      const p1 = 2 + (i % 3), p2 = p1 + 1;
      ansIdx = i % 3 === 0 ? 0 : (i % 3 === 1 ? 1 : 3);
      stemEn = `Given \\(${boundCond}\\) along the power function curves shown on the graph (#${i + 1}):`;
      stemAr = `علماً بأن \\(${boundCond}\\) وفق منحنيات الدوال \\(y = x^{${p1}}\\) و\\(y = x^{${p2}}\\) الموضحة بالرسم (#${i + 1}):`;
      colA = `\\(x^{${p1}}\\)`; colB = `\\(x^{${p2}}\\)`;
      colAAr = colA; colBAr = colB;
      reasonEn = i % 3 === 0
        ? `In (0,1), higher positive powers shrink, so \\(x^{${p1}} > x^{${p2}}\\).`
        : (i % 3 === 1 ? `For x > 1, higher positive powers grow strictly faster.` : `x = 1/2 yields A > B whereas x = 2 yields B > A.`);
      reasonAr = i % 3 === 0
        ? `في الفترة بين ٠ و١ تنكمش القيمة برفع الأس، فتكون الأولى أكبر.`
        : (i % 3 === 1 ? `للأعداد الأكبر من ١ يتضاعف الأس الأكبر بسرعة أعلى.` : `عند ١/٢ الأولى أكبر وعند ٢ الثانية أكبر.`);
      figure = {
        type: 'plot', title: `Comparison Function Curves y=x^2 vs y=x^3 (#${i + 1})`,
        xl: [0, 1.8], yl: [0, 2.5], fns: ['x*x', 'x*x*x'], pts: [[0.5, 0.25], [1, 1]],
      };
    } else if (fam === 1) {
      subskill = 'negative-reciprocals';
      const k = 1 + (i % 5);
      const isBothNeg = i % 2 === 0;
      stemEn = isBothNeg ? `Assume \\(a < b < -${k}\\) (negative reals, #${i + 1}):` : `Assume real variables satisfy \\(a < b\\) (#${i + 1}):`;
      stemAr = isBothNeg ? `إذا كان \\(a < b < -${k}\\) أعداداً سالبة (نموذج ${i + 1}):` : `إذا كان \\(a < b\\) أعداداً حقيقية غير صفرية (نموذج ${i + 1}):`;
      colA = `\\(\\frac{1}{a}\\)`; colB = `\\(\\frac{1}{b}\\)`;
      colAAr = colA; colBAr = colB;
      ansIdx = isBothNeg ? 0 : 3;
      reasonEn = isBothNeg
        ? `For two negative numbers a < b, 1/a sits closer to 0 (less negative) than 1/b, so A > B.`
        : `Take a=-1, b=1 (A=-1 < B=1) vs a=-2, b=-1 (A=-0.5 > B=-1) -> relationship changes.`;
      reasonAr = isBothNeg ? `مقلوب الأصغر بالسالب يكون أقرب للصفر وأكبر قيمة من مقلوب الآخر.` : `اختلاف الإشارات بين a و b يقلب النتيجة بين حالتين مختلفتين.`;
    } else if (fam === 2) {
      subskill = 'radical-sums';
      const S = 18 + (i % 6) * 4;
      const a1 = 4 + (i % 4), b1 = S - a1;
      const a2 = a1 + 2, b2 = S - a2;
      const prod1 = a1 * b1, prod2 = a2 * b2;
      ansIdx = prod1 > prod2 ? 0 : (prod1 < prod2 ? 1 : 2);
      stemEn = `Compare radical sums summing to \\(${S}\\) inside the radicands (#${i + 1}):`;
      stemAr = `قارن مجموعي الجذرين الموجبين (#${i + 1}):`;
      colA = `\\(\\sqrt{${a1}} + \\sqrt{${b1}}\\)`; colB = `\\(\\sqrt{${a2}} + \\sqrt{${b2}}\\)`;
      colAAr = colA; colBAr = colB;
      reasonEn = `Square both positive sums: both yield \\(${S} + 2\\sqrt{\\text{prod}}\\). Compare \\(${prod1}\\) vs. \\(${prod2}\\).`;
      reasonAr = `بتربيع الطرفين الموجبين يتساوى المجموع ${S} ونقارن حاصل الضرب داخل الجذر ${prod1} مقابل ${prod2}.`;
    } else if (fam === 3) {
      subskill = 'triangle-scale-d';
      const sBase = 6 + (i % 5) * 2;
      const h = 4 + (i % 4);
      const areaRef = (sBase * h) / 2;
      const rightPinned = i % 3 === 2;
      stemEn = rightPinned
        ? `From the right triangle above with legs ${sBase} and ${h}, right-angled at vertex C (#${i + 1}):`
        : `In the not-to-scale triangle ABC above with base AB = ${sBase} and side BC = ${h + 2} (#${i + 1}):`;
      stemAr = rightPinned
        ? `في المثلث القائم في C أعلاه الذي ضلعاه القائمان ${sBase} و${h} (#${i + 1}):`
        : `في المثلث المرسوم أعلاه (ليس على القياس) حيث الضلعان ${sBase} و${h + 2} دون تحديد الزاوية (#${i + 1}):`;
      colA = `Area of triangle ABC`;
      colB = rightPinned ? `\\(${areaRef + (i % 2 === 0 ? 0 : 4)}\\)` : `\\(${areaRef}\\)`;
      colAAr = `مساحة المثلث`;
      colBAr = colB;
      ansIdx = rightPinned ? (i % 2 === 0 ? 2 : 1) : 3;
      reasonEn = rightPinned ? `Area of right triangle = 0.5(${sBase})(${h}) = ${areaRef}.` : `Without knowing the included angle between sides, area varies from near 0 up to 0.5·a·b.`;
      reasonAr = rightPinned ? `مساحة القائم نصف ضرب الضلعين = ${areaRef}.` : `دون معرفة الزاوية المحصورة تتغير المساحة باستمرار فتكون (د).`;
      figure = rightPinned
        ? { type: 'triangle', verts: ['C', 'B', 'A'], rightAngle: 'C', coords: [[0, 0], [sBase, 0], [0, h]], sides: ['', String(h), String(sBase)], caption: `Right Triangle (${sBase}, ${h})` }
        : { type: 'triangle', verts: ['A', 'B', 'C'], coords: [[0, 0], [sBase, 0], [3, h + 1]], sides: ['', String(h + 2), String(sBase)], caption: `Triangle ABC Not-to-Scale #${i + 1}`, notToScale: true };
    } else if (fam === 4) {
      subskill = 'perimeter-area';
      const sideSq = 6 + (i % 6);
      const perim = 4 * sideSq;
      const maxArea = sideSq * sideSq;
      const testArea = (i % 3 === 0) ? maxArea : (i % 3 === 1 ? maxArea + 5 : maxArea - 5);
      ansIdx = i % 3 === 1 ? 1 : 3; // Area <= maxArea ALWAYS, so vs maxArea+5 => strictly B! vs maxArea or maxArea-5 => D (can be equal/larger or smaller!)
      stemEn = `A rectangle has fixed perimeter ${perim} cm (shape #${i + 1}).`;
      stemAr = `مستطيل محيطه الثابت ${perim} سم (صيغة ${i + 1}).`;
      colA = `Area of the rectangle`;
      colB = `\\(${testArea}\\text{ cm}^2\\)`;
      colAAr = `مساحة المستطيل`;
      colBAr = `\\(${testArea}\\) سم مربع`;
      reasonEn = i % 3 === 1
        ? `AM-GM bounds area at most ${(sideSq * sideSq)} cm², so ${testArea} is strictly larger.`
        : `Square ${sideSq}×${sideSq} hits ${maxArea} while thin rectangles drop area toward 0, reversing comparison with ${testArea}.`;
      reasonAr = i % 3 === 1
        ? `أقصى مساحة ممكنة لمربع محيطه ${perim} هي ${maxArea}، فتبقى القيمة الثانية أكبر.`
        : `يمكن لمستطيل ضيق أن يعطي مساحة أصغر من ${testArea} بينما يعطي المربع ${maxArea}، لذا المعطيات غير كافية.`;
    } else if (fam === 5) {
      subskill = 'circle-sector-qc';
      const r = 4 + (i % 5) * 2;
      const deg = 60 + (i % 3) * 30; // 60, 90, 120
      const numDen = (r * r * deg) / 360;
      const cmp = i % 3 === 0 ? numDen : (i % 3 === 1 ? numDen + 3 : Math.max(1, numDen - 3));
      ansIdx = numDen > cmp ? 0 : (numDen < cmp ? 1 : 2);
      stemEn = `In the circle diagram above of radius \\(r = ${r}\\), a shaded sector spans \\(${deg}^\\circ\\) (#${i + 1}).`;
      stemAr = `في الدائرة أعلاه التي نصف قطرها ${r} وزاوية قطاعها ${deg} درجة (#${i + 1}):`;
      colA = `Sector area`;
      colB = `\\(${cmp}\\pi\\)`;
      colAAr = `مساحة القطاع الدائري`;
      colBAr = `\\(${cmp}\\pi\\)`;
      reasonEn = `Sector area = (${deg}/360) × π(${r}²) = ${numDen.toFixed(2)}π vs ${cmp}π.`;
      reasonAr = `مساحة القطاع = (${deg}/360) × π × ${r * r} مقارنة بـ ${cmp}π.`;
      figure = { type: 'circle', r, centerLabel: 'O', centralDeg: deg, angleLabel: `${deg}°`, radiusLabel: `r=${r}`, caption: `Sector ${deg}° of r=${r}` };
    } else if (fam === 6) {
      subskill = 'complete-square-qc';
      const c = 2 + (i % 5);
      const extra = (i % 3) === 0 ? 1 : 0; // (k-c)^2 + 1 > 0 always -> A! else >= 0 -> D!
      stemEn = `For any real number \\(k\\) (algebraic comparison #${i + 1}):`;
      stemAr = `لأي عدد حقيقي \\(k\\) في المقارنة الجبرية #${i + 1}:`;
      colA = `\\(k^2 + ${c * c + extra}\\)`;
      colB = `\\(${2 * c}k\\)`;
      colAAr = colA; colBAr = colB;
      ansIdx = extra > 0 ? 0 : 3;
      reasonEn = extra > 0
        ? `Difference A - B = (k - ${c})² + ${extra} >= ${extra} > 0 unconditionally.`
        : `Difference A - B = (k - ${c})², which equals 0 at k=${c} and exceeds 0 at k=0.`;
      reasonAr = extra > 0
        ? `بطرح القيمتين ينتج مربع كامل مضافاً إليه ١، فتكون الأولى أكبر دائماً.`
        : `الفرق مربع كامل يتساوى عند الصفر ويكبر عند غيره فتكون المعطيات غير كافية.`;
    } else if (fam === 7) {
      subskill = 'numberline-gap-qc';
      const x0 = -3 - (i % 3), x1 = 4 + (i % 5);
      const mid = (x0 + x1) / 2;
      const cmp = i % 2 === 0 ? mid : mid + 1;
      ansIdx = mid > cmp ? 0 : (mid < cmp ? 1 : 2);
      stemEn = `From the real number line shown above locating endpoints at \\(${x0}\\) and \\(${x1}\\) (#${i + 1}):`;
      stemAr = `من خط الأعداد أعلاه المحدد عليه النقطتان ${x0} و${x1} (#${i + 1}):`;
      colA = `Midpoint coordinate`;
      colB = `\\(${cmp}\\)`;
      colAAr = `إحداثي نقطة المنتصف`;
      colBAr = `\\(${cmp}\\)`;
      reasonEn = `Midpoint = (${x0} + ${x1}) / 2 = ${mid}. Compare directly with ${cmp}.`;
      reasonAr = `إحداثي المنتصف هو (${x0}+${x1})/2 = ${mid}.`;
      figure = { type: 'numberline', min: x0 - 2, max: x1 + 2, step: 2, title: `Midpoint Check #${i + 1}`, points: [{ x: x0, label: String(x0) }, { x: x1, label: String(x1) }] };
    } else if (fam === 8) {
      subskill = 'cancellation-arithmetic';
      const m = 80 + (i % 5) * 20;
      const offset = 1 + (i % 4);
      const Aexpr = `${m - offset} \\times ${m + offset}`; // m^2 - offset^2
      const rhs = m * m - (i % 3 === 0 ? offset * offset : (i % 3 === 1 ? 0 : offset * offset + 5));
      ansIdx = i % 3 === 0 ? 2 : (i % 3 === 1 ? 1 : 0);
      stemEn = `Compare without expanding long multi-digit multiplication (#${i + 1}):`;
      stemAr = `قارن القيمتين ذهنياً باستثمار المتطابقة (#${i + 1}):`;
      colA = `\\(${Aexpr}\\)`;
      colB = `\\(${rhs}\\)`;
      colAAr = colA; colBAr = colB;
      reasonEn = `Using (m - d)(m + d) = m² - d²: ${m}² - ${offset}² = ${m * m - offset * offset} vs ${rhs}.`;
      reasonAr = `نطبّق الفرق بين مربعين: ${m * m} - ${offset * offset} = ${m * m - offset * offset} مقابل ${rhs}.`;
    } else {
      subskill = 'table-data-qc';
      const vA = 35 + (i % 5) * 5, vB = 45 + (i % 4) * 5;
      const cmp = i % 2 === 0 ? vA + 2 : vB - 2;
      const avg = (vA + vB) / 2;
      ansIdx = avg > cmp ? 0 : (avg < cmp ? 1 : 2);
      stemEn = `From the evaluation summary table shown above comparing Batch 1 and Batch 2 (#${i + 1}):`;
      stemAr = `من جدول النتائج المرفق أعلاه للمقارنة بين القيمة المتوسطة والمرجعية (#${i + 1}):`;
      colA = `Mean of Batch 1 and Batch 2`;
      colB = `\\(${cmp}\\)`;
      colAAr = `متوسط المجموعتين`;
      colBAr = `\\(${cmp}\\)`;
      reasonEn = `Mean = (${vA} + ${vB}) / 2 = ${avg}. Compare ${avg} vs ${cmp}.`;
      reasonAr = `متوسط المجموعتين يساوي ${avg} مقارنة بالقيمة ${cmp}.`;
      figure = {
        type: 'table', caption: `Comparison Summary Grid #${i + 1}`,
        headers: ['Batch', 'Score'], rows: [['Batch 1', String(vA)], ['Batch 2', String(vB)]],
      };
    }

    items.push(makeQcItem({
      id, topic_id, subskill_id: subskill, domain, difficulty: diff, idx: i,
      stemEn, stemAr, colA, colB, colAAr, colBAr, ansIdx, reasonEn, reasonAr, figure,
      hints: [
        'Test strategic values across negative, zero, fraction (1/2), and >1 cases if variables appear.',
        'Simplify or cancel identical constant terms before comparing magnitudes.',
        'Remember choice D applies whenever two valid configurations yield different inequalities.',
      ],
      hints_ar: [
        'اختبر قيماً موجبة وكسرية وسالبة إن وجدت متغيرات غير مقيدة.',
        'احذف الحدود المتطابقة وبسّط الجذور والأسس قبل المقارنة.',
        'اختر (د) فوراً إذا اختلفت النتيجة باختلاف التعويض الممكن.',
      ],
    }));
  }
  return items;
}

module.exports = { genCh0, genCh1, genCh2, genCh3 };
