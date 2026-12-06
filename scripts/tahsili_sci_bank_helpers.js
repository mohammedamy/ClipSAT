'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const H = require('./pgat_bank_helpers');

const ROOT = path.resolve(__dirname, '..');

function createFigureValidator() {
  const sandbox = {
    window: {},
    Math, JSON, Array, Object, Number, String, Boolean, isFinite, isNaN, parseFloat, parseInt, console,
  };
  sandbox.window = sandbox;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src', 'scripts', 'modules', '02c-figures.js'), 'utf8'), sandbox);
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'public', 'js', 'figures.js'), 'utf8'), sandbox);
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src', 'scripts', 'modules', '05b-ai-question-verifier.js'), 'utf8'), sandbox);
  const { validateFigureSpec } = require('./lib/exam-diagrams');
  const figureProblem = sandbox.ClipSATVerifyAI._internal.figureProblem;
  const renderFig = sandbox._renderFig;

  function _checkSingleFigure(fig, item, stemText) {
    const errs = validateFigureSpec(fig);
    if (errs.length) throw new Error(`Invalid figure spec on ${item.id}: ${errs.join('; ')}`);
    const rendered = renderFig(fig);
    if (!rendered || /NaN|undefined|\[object Object\]/.test(rendered)) {
      throw new Error(`_renderFig failed on ${item.id}`);
    }
    const prob = figureProblem(JSON.parse(JSON.stringify(fig)), item);
    if (prob) {
      throw new Error(`figureProblem failed on ${item.id} (${fig.type}): ${prob}`);
    }
    if (fig.type === 'table' || fig.type === 'two_way_table') {
      if (!/table|grid|schedule|matrix|جدول|مصفوفة/i.test(stemText)) {
        throw new Error(`Uncoupled table on ${item.id}: stem must reference table`);
      }
    }
  }

  return function verifyFigure(fig, item) {
    _checkSingleFigure(fig, item, `${item.text} ${item.text_ar}`);
    if (item && item.figure_ar) {
      const arItem = {
        ...item,
        text: `${item.text || ''} ${item.text_ar || ''}`,
        choices: item.choices_ar || item.choices,
        sol: item.sol_ar || item.sol,
      };
      _checkSingleFigure(item.figure_ar, arItem, `${item.text_ar || ''} ${item.text || ''}`);
    }
  };
}

function rebalanceMcqAnswers(pool) {
  const counts = [0, 0, 0, 0];
  pool.forEach((q) => {
    counts[q.answer]++;
  });
  const target = pool.length / 4;
  for (let pass = 0; pass < 4; pass++) {
    for (let i = 0; i < pool.length; i++) {
      const q = pool[i];
      if (q.fixedChoices) continue;
      if (counts[q.answer] <= target) continue;
      const minB = counts.indexOf(Math.min(...counts));
      if (counts[minB] < target) {
        const old = q.answer;
        [q.choices[old], q.choices[minB]] = [q.choices[minB], q.choices[old]];
        [q.choices_ar[old], q.choices_ar[minB]] = [q.choices_ar[minB], q.choices_ar[old]];
        q.answer = minB;
        counts[old]--;
        counts[minB]++;
      }
    }
  }
  const exp = pool.length / 4;
  const chi2 = counts.reduce((s, c) => s + Math.pow(c - exp, 2) / exp, 0);
  if (chi2 >= 1.5) {
    throw new Error(`Answer distribution imbalanced: counts=${JSON.stringify(counts)}, chi2=${chi2.toFixed(3)}`);
  }
  return { counts, chi2 };
}

function makeSympyIntCert(exprPy, val) {
  return `EXPECTED = sp.Integer(${val})\nRESULT = ${exprPy}\nassert sp.simplify(EXPECTED - RESULT) == 0`;
}

function makeSympyRatCert(exprPy, num, den) {
  return `EXPECTED = sp.Rational(${num}, ${den})\nRESULT = ${exprPy}\nassert sp.simplify(EXPECTED - RESULT) == 0`;
}

function gcd(a, b) {
  let x = Math.abs(a), y = Math.abs(b);
  while (y) { const t = y; y = x % y; x = t; }
  return x || 1;
}

function fmtNumTex(val) {
  if (Number.isInteger(val)) return `\\(${val}\\)`;
  return `\\(${Number(val.toFixed(4))}\\)`;
}

function makePureNumDistractors(val, alts) {
  const seen = new Set([String(val)]);
  const out = [];
  const candidates = alts && alts.length
    ? alts
    : [val + 1, val - 1, val + 2, val - 2, val * 2, val + 4, val + 5, val + 8, val + 10, val + 12];
  for (const cand of candidates) {
    if (typeof cand !== 'number' || !Number.isFinite(cand) || cand <= 0) continue;
    const normCand = Number.isInteger(cand) ? cand : Number(cand.toFixed(4));
    const k = String(normCand);
    if (!seen.has(k)) {
      seen.add(k);
      const tex = fmtNumTex(normCand);
      out.push([tex, tex]);
      if (out.length === 3) break;
    }
  }
  let bump = 3;
  while (out.length < 3) {
    const cand = Number.isInteger(val) ? Math.abs(val) + bump : Number((Math.abs(val) + bump * 0.5).toFixed(2));
    const k = String(cand);
    if (!seen.has(k)) {
      seen.add(k);
      const tex = fmtNumTex(cand);
      out.push([tex, tex]);
    }
    bump++;
  }
  return out;
}

function _stripHtmlAndMath(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]|\$\$[\s\S]*?\$\$/g, ' ');
}

function _collectFigureLabels(fig) {
  if (!fig || typeof fig !== 'object') return [];
  const out = [];
  const labelKeys = ['title', 'caption', 'corner', 'u_label', 'label', 'labelA', 'labelB', 'label_a', 'label_b', 'xLabel', 'yLabel', 'xlabel', 'ylabel'];
  for (const k of labelKeys) {
    if (typeof fig[k] === 'string') out.push(fig[k]);
  }
  const arrKeys = ['headers', 'categories', 'labels', 'cols', 'row_headers', 'col_headers'];
  for (const k of arrKeys) {
    if (Array.isArray(fig[k])) {
      fig[k].forEach((v) => { if (typeof v === 'string') out.push(v); });
    }
  }
  if (Array.isArray(fig.rows)) {
    fig.rows.forEach((row) => {
      if (Array.isArray(row)) row.forEach((c) => { if (typeof c === 'string') out.push(c); });
      else if (typeof row === 'string') out.push(row);
    });
  }
  if (Array.isArray(fig.slices)) {
    fig.slices.forEach((sl) => { if (sl && typeof sl.label === 'string') out.push(sl.label); });
  }
  if (Array.isArray(fig.marks)) {
    fig.marks.forEach((mk) => { if (mk && typeof mk.label === 'string') out.push(mk.label); });
  }
  return out;
}

function assertCleanBilingual(pool) {
  const bannedAr = /في مسألة رياضية ضمن|بتطبيق القوانين الرياضية المعتمدة|إرشاد منهجي|بالاعتماد على العلاقات الرياضية/;
  const arabglish = /\b(?:solve\s+for|find\s+the\s+value|which\s+of\s+the\s+following|calculate\s+the)\b/i;
  const bannedHint = /Identify the relevant theorem|Apply the algebraic setup|Step 1:\s*Identify the formula/i;
  const stems = new Set();

  for (const q of pool) {
    const sk = String(q.text).toLowerCase().replace(/\s+/g, ' ').trim();
    if (stems.has(sk)) throw new Error(`Duplicate stem on ${q.id}: ${q.text}`);
    stems.add(sk);

    if (q.calc !== false) throw new Error(`calc must be false on ${q.id}`);
    if (!Array.isArray(q.choices) || q.choices.length !== 4 || new Set(q.choices).size !== 4) {
      throw new Error(`Invalid/duplicate choices on ${q.id}: ${JSON.stringify(q.choices)}`);
    }
    if (!Array.isArray(q.choices_ar) || q.choices_ar.length !== 4 || new Set(q.choices_ar).size !== 4) {
      throw new Error(`Invalid/duplicate choices_ar on ${q.id}: ${JSON.stringify(q.choices_ar)}`);
    }
    if (bannedAr.test(q.sol_ar) || bannedAr.test(q.text_ar) || arabglish.test(q.text_ar) || arabglish.test(q.sol_ar)) {
      throw new Error(`Boilerplate/Arabglish found on ${q.id}`);
    }
    if (!Array.isArray(q.hints) || q.hints.length !== 3 || !Array.isArray(q.hints_ar) || q.hints_ar.length !== 3) {
      throw new Error(`Expected 3 EN and 3 AR hints on ${q.id}`);
    }
    for (const h of q.hints) {
      if (bannedHint.test(h)) throw new Error(`Banned hint on ${q.id}: ${h}`);
    }
    const cleanTok = String(q.choices[q.answer]).replace(/^\\\(|\\\)$/g, '').trim();
    if (cleanTok.length >= 4 && (String(q.hints[0]).includes(`= ${cleanTok}`) || String(q.hints[1]).includes(`= ${cleanTok}`))) {
      throw new Error(`Hint answer leak on ${q.id}`);
    }

    // Check zero Arabic inside \text{...}
    const allFields = [q.text, q.text_ar, ...q.choices, ...q.choices_ar, q.sol, q.sol_ar, ...q.hints, ...q.hints_ar];
    for (const f of allFields) {
      if (/\\text\{[^}]*[\u0600-\u06FF][^}]*\}/.test(String(f || ''))) {
        throw new Error(`Arabic script inside \\text{} on ${q.id}: ${f}`);
      }
    }

    // EN fields must have zero Arabic script
    const enBlob = [q.text, ...q.choices, q.sol, ...q.hints, ..._collectFigureLabels(q.figure)]
      .map(_stripHtmlAndMath).join(' ');
    if (/[\u0600-\u06FF]/.test(enBlob)) {
      throw new Error(`Arabic script found in English fields of ${q.id}: ${enBlob.match(/[\u0600-\u06FF][^.,;:\n]{0,40}/)?.[0]}`);
    }

    // AR prose (outside KaTeX) must not contain un-wrapped lowercase English prose words >= 3 chars
    // Allowed uppercase/mixed science acronyms: SI, pH, pOH, DNA, RNA, mRNA, tRNA, rRNA, ATP, ADP, NADH, NADPH, FADH2, IUPAC, VSEPR, UV, IR, FM, AM, MRI, LED, AC, DC, STP, Ka, Kb, Kw, Keq, Kc, Kp, ATPase, RuBisCO
    const SCI_TOKS = /\b(?:SI|pH|pOH|DNA|RNA|mRNA|tRNA|rRNA|ATP|ADP|AMP|NADH|NADPH|NADP|FAD|FADH|IUPAC|VSEPR|UV|IR|FM|AM|MRI|LED|AC|DC|STP|Ka|Kb|Kw|Keq|Kc|Kp|Pa|kPa|Hz|kHz|MHz|nm|mm|cm|km|kg|mol|mL|L|MeV|eV|keV|mV|CoA|GTP|HCl|H2SO4|NaOH|KOH|CO2|O2|N2|H2|NH3|CH4|Ar|Hb|uF|uC|uJ|Bq)\b/g;
    const arBlob = [q.text_ar, ...q.choices_ar, q.sol_ar, ...q.hints_ar]
      .map(_stripHtmlAndMath).join(' ')
      .replace(SCI_TOKS, ' ');
    if (/[A-Za-z]{3,}/.test(arBlob)) {
      throw new Error(`English prose found in Arabic fields of ${q.id}: ${arBlob.match(/[A-Za-z]{3,}[^.,;:\n]{0,40}/)?.[0]}`);
    }

    if (q.figure) {
      if (!q.figure_ar || typeof q.figure_ar !== 'object') {
        throw new Error(`Missing figure_ar alongside figure on ${q.id}`);
      }
      const arFigBlob = _collectFigureLabels(q.figure_ar).map(_stripHtmlAndMath).join(' ')
        .replace(SCI_TOKS, ' ');
      if (/[A-Za-z]{3,}/.test(arFigBlob)) {
        throw new Error(`English prose found in figure_ar of ${q.id}: ${arFigBlob}`);
      }
    }
  }
}

function diffAt(i) {
  return i < 54 ? 'easy' : (i < 108 ? 'medium' : 'hard');
}

function buildItem(opts) {
  const item = H.buildItem(opts);
  if (opts && opts.figure_ar) item.figure_ar = opts.figure_ar;
  return item;
}

function makeVisualPair(enFig, arFig) {
  return { figure: enFig, figure_ar: arFig };
}

function figBars(titleEn, titleAr, labelsEn, labelsAr, values, xLabelEn, xLabelAr, yLabelEn, yLabelAr) {
  return makeVisualPair(
    { type: 'bars', title: titleEn, categories: labelsEn, labels: labelsEn, values, xLabel: xLabelEn || 'Category', yLabel: yLabelEn || 'Value' },
    { type: 'bars', title: titleAr, categories: labelsAr, labels: labelsAr, values, xLabel: xLabelAr || 'الفئة', yLabel: yLabelAr || 'القيمة' }
  );
}

function figPlot(titleEn, titleAr, xl, yl, fns, pts) {
  return makeVisualPair(
    { type: 'plot', title: titleEn, xl, yl, fns, pts: pts || [], square: false },
    { type: 'plot', title: titleAr, xl, yl, fns, pts: pts || [], square: false }
  );
}

function figSinusoid(titleEn, titleAr, amplitude, period) {
  return makeVisualPair(
    { type: 'sinusoid', amplitude, period, title: titleEn },
    { type: 'sinusoid', amplitude, period, title: titleAr }
  );
}

function figTable(captionEn, captionAr, headersEn, headersAr, rowsEn, rowsAr) {
  return makeVisualPair(
    { type: 'table', caption: captionEn, headers: headersEn, rows: rowsEn },
    { type: 'table', caption: captionAr, headers: headersAr, rows: rowsAr, dir: 'rtl' }
  );
}

function figTwoWay(captionEn, captionAr, cornerEn, cornerAr, rowsEn, rowsAr, colsEn, colsAr, dataEn, dataAr) {
  return makeVisualPair(
    { type: 'two_way_table', caption: captionEn, corner: cornerEn, rows: rowsEn, cols: colsEn, data: dataEn },
    { type: 'two_way_table', caption: captionAr, corner: cornerAr, rows: rowsAr, cols: colsAr, data: dataAr || dataEn, dir: 'rtl' }
  );
}

function figVenn(capEn, capAr, labelAEn, labelAAr, labelBEn, labelBAr, onlyA, onlyB, both, neither) {
  return makeVisualPair(
    { type: 'venn', caption: capEn, labelA: labelAEn, labelB: labelBEn, label_a: labelAEn, label_b: labelBEn, onlyA, onlyB, only_a: onlyA, only_b: onlyB, both, neither },
    { type: 'venn', caption: capAr, labelA: labelAAr, labelB: labelBAr, label_a: labelAAr, label_b: labelBAr, onlyA, onlyB, only_a: onlyA, only_b: onlyB, both, neither }
  );
}

function figPie(titleEn, titleAr, slicesEn, slicesAr) {
  return makeVisualPair(
    { type: 'pie', title: titleEn, slices: slicesEn },
    { type: 'pie', title: titleAr, slices: slicesAr }
  );
}

function figNumberline(titleEn, titleAr, min, max, step, pointsEn, pointsAr) {
  return makeVisualPair(
    { type: 'numberline', title: titleEn, min, max, step, points: pointsEn },
    { type: 'numberline', title: titleAr, min, max, step, points: pointsAr }
  );
}

function figTriangle(capEn, capAr, coords, sides, angles, rightIdx) {
  const base = { type: 'triangle', vertices: coords, labels: ['A', 'B', 'C'], sides, angles: angles || ['', '', ''], right: rightIdx != null ? rightIdx : 0 };
  return makeVisualPair(
    { ...base, caption: capEn, title: capEn },
    { ...base, caption: capAr, title: capAr }
  );
}

function figCircle(capEn, capAr, r, centralDeg, angleLabel, radiusLabel) {
  const base = { type: 'circle', r, centerLabel: 'O', centralDeg, angleLabel, radiusLabel };
  return makeVisualPair(
    { ...base, caption: capEn, title: capEn },
    { ...base, caption: capAr, title: capAr }
  );
}

module.exports = {
  ...H,
  gcd,
  diffAt,
  buildItem,
  figBars,
  figPlot,
  figSinusoid,
  figTable,
  figTwoWay,
  figVenn,
  figPie,
  figNumberline,
  figTriangle,
  figCircle,
  createFigureValidator,
  rebalanceMcqAnswers,
  makeSympyIntCert,
  makeSympyRatCert,
  makePureNumDistractors,
  assertCleanBilingual,
};
