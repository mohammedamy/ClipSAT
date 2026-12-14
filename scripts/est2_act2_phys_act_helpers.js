'use strict';

const H = require('./est2_act2_sci_bank_helpers');
const { ACT2PHYS_DOMAINS } = require('./est2_act2_curr_phys');

function roundNice(val, dp = 6) {
  if (Math.abs(val) < 1e-12) return 0;
  const f = Math.pow(10, dp);
  return Math.round(val * f) / f;
}

function makeExactCert(exprPy, val) {
  const r = roundNice(val, 6);
  if (Number.isInteger(r)) return H.makeSympyIntCert(exprPy, r);
  const scale = 1000000;
  const num = Math.round(r * scale);
  const g = H.gcd(num, scale);
  return H.makeSympyRatCert(exprPy, num / g, scale / g);
}

function makeUniqueAlts(val, cands) {
  const rv = roundNice(val, 6);
  const used = [rv];
  const out = [];
  const tryAdd = (raw) => {
    if (out.length >= 3) return;
    const c = roundNice(raw, 6);
    if (!Number.isFinite(c) || c <= 0) return;
    if (used.some((u) => Math.abs(u - c) < 1e-6)) return;
    used.push(c);
    const tex = `\\(${c}\\)`;
    out.push([tex, tex]);
  };
  for (const c of cands) tryAdd(c);
  const step = Number.isInteger(rv) ? Math.max(1, Math.round(Math.abs(rv) * 0.1) || 1) : 0.5;
  for (let m = 1; out.length < 3 && m < 50; m++) {
    tryAdd(rv + m * step);
    if (out.length < 3) tryAdd(rv - m * step);
  }
  return out;
}

function finalizeAct2Chapter(chId, items) {
  if (items.length !== 160) {
    throw new Error(`${chId}: expected 160 items, got ${items.length}`);
  }
  const counts = { easy: 0, medium: 0, hard: 0 };
  items.forEach((it) => { counts[it.spec.difficulty]++; });
  if (counts.easy !== 54 || counts.medium !== 53 || counts.hard !== 53) {
    throw new Error(`${chId}: invalid difficulty split ${JSON.stringify(counts)}`);
  }
  return items.map(({ spec, sub }, idx) => {
    const fn = spec.val != null ? H.makeSciNum : H.makeSciConcept;
    return fn('a2p', ACT2PHYS_DOMAINS, true, chId, idx, sub, spec);
  });
}

const ACT_OPEN_NOFIG = [
  (a, c) => `During an ACT 2 laboratory investigation, ${a} operates ${c}:`,
  (a, c) => `Lab sensors tracking ${a} ${c} log these readings:`,
  (a, c) => `In an experimental physics run where ${a} moves ${c}:`,
  (a, c) => `Students analyzing ${a} ${c} measure the parameters below:`,
  (a, c) => `For a controlled laboratory trial involving ${a} ${c},`,
  (a, c) => `Experimental apparatus testing ${a} ${c} records these values:`,
];

const ACT_OPEN_NOFIG_AR = [
  (a, c) => `خلال تجربة مخبرية لاختبار ACT 2 يعمل فيها ${a} ${c}،`,
  (a, c) => `سجلت مجسات المختبر لحركة ${a} ${c} القراءات الآتية:`,
  (a, c) => `في تجربة فيزيائية مضبوطة يتحرك فيها ${a} ${c} وفق الآتي:`,
  (a, c) => `يرصد الطلاب أثناء تحليل ${a} ${c} المعطيات المخبرية الآتية:`,
  (a, c) => `في تشغيل مخبري معاير يشمل ${a} ${c}،`,
  (a, c) => `يسجل جهاز القياس المخبري لـ ${a} ${c} القيم التالية:`,
];

function getActOpener(k, figKind, aEn, aAr, cEn, cAr) {
  if (figKind === 'table') {
    return {
      en: k === 0
        ? `Consulting the lab data table logged for ${aEn} ${cEn},`
        : `Referring to the experimental table recorded for ${aEn} ${cEn},`,
      ar: k === 0
        ? `بالرجوع إلى جدول البيانات المخبرية المسجل لـ ${aAr} ${cAr}،`
        : `وفق جدول القياسات التجريبية المرصود لـ ${aAr} ${cAr}،`,
    };
  }
  if (figKind === 'graph') {
    return {
      en: k === 1
        ? `As shown in the experimental plot for ${aEn} ${cEn},`
        : `Inspecting the lab curve captured while ${aEn} operates ${cEn},`,
      ar: k === 1
        ? `كما يظهر في الرسم البياني التجريبي لـ ${aAr} ${cAr}،`
        : `من قراءة المنحنى المخبري أثناء عمل ${aAr} ${cAr}،`,
    };
  }
  if (figKind === 'bars') {
    return {
      en: `Inspecting the parameter bar chart logged for ${aEn} ${cEn},`,
      ar: `بفحص مخطط الأعمدة البياني لمعطيات ${aAr} ${cAr}،`,
    };
  }
  if (figKind === 'pie') {
    return {
      en: `From the pie breakdown chart recorded for ${aEn} ${cEn},`,
      ar: `من المخطط الدائري المسجل لتوزيع قيم ${aAr} ${cAr}،`,
    };
  }
  if (figKind === 'numberline') {
    return {
      en: `Reading the labeled number line axis for ${aEn} ${cEn},`,
      ar: `من قراءة خط الأعداد المرقم لـ ${aAr} ${cAr}،`,
    };
  }
  if (figKind === 'triangle') {
    return {
      en: `From the right-triangle vector diagram drawn for ${aEn} ${cEn},`,
      ar: `من مخطط المثلث القائم المرسوم لـ ${aAr} ${cAr}،`,
    };
  }
  if (figKind === 'circle') {
    return {
      en: `Referring to the circular path diagram for ${aEn} ${cEn},`,
      ar: `من مخطط المسار الدائري الموضح لـ ${aAr} ${cAr}،`,
    };
  }
  const idx = (k - 2 + 6) % 6;
  return {
    en: ACT_OPEN_NOFIG[idx](aEn, cEn),
    ar: ACT_OPEN_NOFIG_AR[idx](aAr, cAr),
  };
}

const ACT_ASKS = [
  (w, u) => `Calculate ${w} in ${u}.`,
  (w, u) => `What is ${w}, expressed in ${u}?`,
  (w, u) => `Determine the resulting value of ${w} in ${u}.`,
  (w, u) => `Compute the numerical magnitude of ${w} in ${u}.`,
  (w, u) => `Find ${w} in ${u} with approved-calculator precision.`,
  (w, u) => `Evaluate ${w} cleanly in ${u}.`,
  (w, u) => `Which value in ${u} equals ${w}?`,
  (w, u) => `Report the measured magnitude for ${w} in ${u}.`,
];

const ACT_ASKS_AR = [
  (w, u) => `احسب ${w} بوحدة ${u}.`,
  (w, u) => `ما مقدار ${w} بوحدة ${u}؟`,
  (w, u) => `حدد القيمة الناتجة لمقدار ${w} بوحدة ${u}.`,
  (w, u) => `أوجد القيمة العددية لـ ${w} بوحدة ${u}.`,
  (w, u) => `استخرج ${w} بوحدة ${u} باستخدام الآلة الحاسبة المعتمدة.`,
  (w, u) => `قيّم مقدار ${w} بوحدة ${u}.`,
  (w, u) => `أي قيمة بوحدة ${u} تساوي ${w}؟`,
  (w, u) => `سجل الناتج المخبري لـ ${w} بوحدة ${u}.`,
];

function tbl(capEn, capAr, hEn, hAr, rEn, rAr) {
  return H.figTable(capEn, capAr, hEn, hAr, rEn, rAr);
}

function pushConcepts(out, arr, vennLabelPair, chTag) {
  arr.forEach(([diff, qEn, qAr, ansEn, ansAr, dist, solEn, solAr, [h0, h1, h2], optFig], ci) => {
    const hintsEn = [h0, h2, 'Verify physical definitions, experimental setups, and SI units.'];
    const hintsAr = [h1, 'تحقق من اتساق المبدأ الفيزيائي واتجاهات الكميات المتجهة.', 'تأكد من صحة الوحدات الفيزيائية قبل اعتماد الخيار.'];
    let fig = optFig || {};
    if (!optFig && ci % 7 === 0) {
      const k = Math.floor(ci / 7) + 1;
      fig = H.figVenn(
        `${chTag} Concept Overlap Matrix #${k}`,
        `تصنيف المفاهيم الفيزيائية (${chTag}-${k})`,
        vennLabelPair[0], vennLabelPair[1], vennLabelPair[2], vennLabelPair[3],
        k + 1, k + 2, k + 3, k
      );
      qEn = `${qEn} (Contrast the concept domains classified in the Venn diagram.)`;
      qAr = `${qAr} (قارن بين المجموعتين في شكل فن التوضيحي.)`;
    }
    out.push({
      sub: `${chTag.toLowerCase()}-concept`,
      spec: { difficulty: diff, qEn, qAr, ansEn, ansAr, dist, solEn, solAr, hintsEn, hintsAr, sympy_cert: null, ...fig },
    });
  });
}

module.exports = {
  H,
  ACT2PHYS_DOMAINS,
  roundNice,
  makeExactCert,
  makeUniqueAlts,
  finalizeAct2Chapter,
  getActOpener,
  ACT_ASKS,
  ACT_ASKS_AR,
  tbl,
  pushConcepts,
};
