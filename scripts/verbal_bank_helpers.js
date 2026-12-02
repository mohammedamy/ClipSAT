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

  return function verifyFigure(fig, item) {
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
      if (!/table|grid|schedule|matrix|جدول/i.test(`${item.text} ${item.text_ar}`)) {
        throw new Error(`Uncoupled table on ${item.id}: stem must reference table`);
      }
    }
  };
}

function rebalanceMcqAnswers(pool) {
  const counts = [0, 0, 0, 0];
  pool.forEach((q) => {
    if (!q.fixedChoices) counts[q.answer]++;
    else counts[q.answer]++;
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

function makeNumericDistractorsPure(val, unitEn, unitAr) {
  const offs = [1, -1, 2, -2, 3, -3, 4, 5, -4, 6, 8, 10];
  const seen = new Set([String(val)]);
  const out = [];
  for (const d of offs) {
    const cand = val + d;
    if (cand > 0 && !seen.has(String(cand))) {
      seen.add(String(cand));
      const en = unitEn ? `\\(${cand}\\) ${unitEn}` : `\\(${cand}\\)`;
      const ar = unitAr ? `\\(${cand}\\) ${unitAr}` : `\\(${cand}\\)`;
      out.push([en, ar]);
      if (out.length === 3) break;
    }
  }
  let bump = 11;
  while (out.length < 3) {
    const cand = val + bump++;
    if (!seen.has(String(cand))) {
      seen.add(String(cand));
      out.push([unitEn ? `\\(${cand}\\) ${unitEn}` : `\\(${cand}\\)`, unitAr ? `\\(${cand}\\) ${unitAr}` : `\\(${cand}\\)`]);
    }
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
    if (cleanTok.length >= 4 && (`= ${cleanTok}` in [q.hints[0], q.hints[1]] || String(q.hints[0]).includes(`= ${cleanTok}`) || String(q.hints[1]).includes(`= ${cleanTok}`))) {
      throw new Error(`Hint answer leak on ${q.id}`);
    }
  }
}

module.exports = {
  ...H,
  createFigureValidator,
  rebalanceMcqAnswers,
  makeSympyIntCert,
  makeNumericDistractorsPure,
  assertCleanBilingual,
};
