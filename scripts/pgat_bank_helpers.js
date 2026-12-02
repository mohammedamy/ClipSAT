'use strict';

function normSkeleton(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\\\(|\\\)|\\\[|\\\]|\$/g, '')
    .replace(/\d+(?:\.\d+)?/g, '#')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function rotateChoices(correctStr, correctAr, distractors, targetAnsIdx) {
  // distractors: array of 3 pairs [en, ar] distinct from correct
  const ansIdx = ((targetAnsIdx % 4) + 4) % 4;
  const cEn = [];
  const cAr = [];
  let dPos = 0;
  for (let i = 0; i < 4; i++) {
    if (i === ansIdx) {
      cEn.push(correctStr);
      cAr.push(correctAr);
    } else {
      cEn.push(distractors[dPos][0]);
      cAr.push(distractors[dPos][1]);
      dPos++;
    }
  }
  return { choices: cEn, choices_ar: cAr, answer: ansIdx };
}

function makeNumericDistractors(val, offsets) {
  const seen = new Set([String(val)]);
  const out = [];
  const pool = offsets && offsets.length ? offsets : [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, 8, 10, 12];
  for (const off of pool) {
    const cand = typeof val === 'number'
      ? (Number.isInteger(val) ? val + off : Math.round((val + off) * 100) / 100)
      : val;
    const s = String(cand);
    if (!seen.has(s) && cand >= 0) {
      seen.add(s);
      out.push([`\\(${s}\\)`, `\\(${s}\\)`]);
      if (out.length === 3) break;
    }
  }
  let bump = 11;
  while (out.length < 3) {
    const cand = Math.abs(Math.round((Number(val) || 0) + bump));
    const s = String(cand);
    if (!seen.has(s)) {
      seen.add(s);
      out.push([`\\(${s}\\)`, `\\(${s}\\)`]);
    }
    bump++;
  }
  return out;
}

function makeSignedDistractors(val, offsets) {
  const seen = new Set([String(val)]);
  const out = [];
  const pool = offsets || [-2, -1, 1, 2, 3, -3, 4, -4, 5, 6];
  for (const off of pool) {
    const cand = Number(val) + off;
    const s = String(cand);
    if (!seen.has(s)) {
      seen.add(s);
      out.push([`\\(${s}\\)`, `\\(${s}\\)`]);
      if (out.length === 3) break;
    }
  }
  return out;
}

function makeFracDistractors(num, den, pairs) {
  const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
  const fmt = (n, d) => {
    const g = gcd(n, d);
    const rn = n / g, rd = d / g;
    return rd === 1 ? `\\(${rn}\\)` : `\\(\\frac{${rn}}{${rd}}\\)`;
  };
  const cor = fmt(num, den);
  const seen = new Set([cor]);
  const out = [];
  for (const [n2, d2] of pairs) {
    if (d2 === 0) continue;
    const f = fmt(n2, d2);
    if (!seen.has(f)) {
      seen.add(f);
      out.push([f, f]);
      if (out.length === 3) break;
    }
  }
  let k = 1;
  while (out.length < 3) {
    const f = fmt(num + k, den + 1);
    if (!seen.has(f)) {
      seen.add(f);
      out.push([f, f]);
    }
    k++;
  }
  return { cor, distractors: out };
}

const QC_CHOICES_EN = [
  'Quantity A is greater',
  'Quantity B is greater',
  'The two quantities are equal',
  'The relationship cannot be determined from the information given',
];

const QC_CHOICES_AR = [
  'القيمة الأولى أكبر',
  'القيمة الثانية أكبر',
  'القيمتان متساويتان',
  'المعطيات غير كافية',
];

function irtFor(difficulty, idx) {
  const jitter = ((idx * 17) % 10) * 0.04;
  if (difficulty === 'easy') {
    return { a: Number((1.05 + jitter).toFixed(2)), b: Number((-1.35 + jitter * 1.4).toFixed(2)), c: 0.25 };
  }
  if (difficulty === 'hard') {
    return { a: Number((1.35 + jitter).toFixed(2)), b: Number((0.95 + jitter * 1.6).toFixed(2)), c: 0.25 };
  }
  return { a: Number((1.2 + jitter).toFixed(2)), b: Number((-0.15 + jitter * 1.5).toFixed(2)), c: 0.25 };
}

function buildItem({
  id, topic_id, subskill_id, domain, difficulty,
  text, text_ar,
  choices, choices_ar, answer,
  sol, sol_ar,
  hints, hints_ar,
  figure,
  sympy_cert,
  qc_col_a, qc_col_b, qc_col_a_ar, qc_col_b_ar, fixedChoices,
  idx,
}) {
  const item = {
    id,
    type: 'mcq',
    topic_id,
    subskill_id: `${topic_id}-${subskill_id}`,
    domain,
    difficulty,
    calc: false,
    text,
    text_ar,
    choices,
    choices_ar,
    answer,
    sol,
    sol_ar,
    hints,
    hints_ar,
    irt: irtFor(difficulty, idx || 0),
  };
  if (figure) item.figure = figure;
  if (sympy_cert) {
    item.sympy_verified = true;
    item.sympy_cert = sympy_cert;
  }
  if (fixedChoices) {
    item.fixedChoices = true;
    item.qc_col_a = qc_col_a;
    item.qc_col_b = qc_col_b;
    item.qc_col_a_ar = qc_col_a_ar;
    item.qc_col_b_ar = qc_col_b_ar;
  }
  return item;
}

module.exports = {
  normSkeleton,
  rotateChoices,
  makeNumericDistractors,
  makeSignedDistractors,
  makeFracDistractors,
  QC_CHOICES_EN,
  QC_CHOICES_AR,
  buildItem,
};
