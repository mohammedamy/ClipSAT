'use strict';

const H = require('./est2_act2_sci_bank_helpers');
const { EST2BIO_DOMAINS, ACT2BIO_DOMAINS } = require('./est2_act2_curr_bio');
const {
  mkNum,
  mkCon,
  arrChoices,
  buildCatalogItem,
  assembleChapter160,
} = require('./est2_act2_pools_bio');

/**
 * Guarantee 3+ distinct positive numeric distractors strictly != val.
 */
function safeIntAlts(val, cands) {
  const seen = new Set([Math.round(val)]);
  const out = [];
  for (const c of cands) {
    const r = Math.round(c);
    if (Number.isFinite(r) && r > 0 && !seen.has(r)) {
      seen.add(r);
      out.push(r);
      if (out.length === 4) break;
    }
  }
  let bump = 3;
  while (out.length < 4) {
    const cand = Math.max(1, Math.round(val) + bump);
    if (!seen.has(cand)) {
      seen.add(cand);
      out.push(cand);
    }
    bump += 2;
  }
  return out;
}

/**
 * Build a batch of 8 quantitative biology items from 8 specs & 8 distinct EN/AR templates.
 * Each spec entry is passed to calcFn(s, i) -> { val, pyExpr, alts, solEn, solAr, hintsEn, hintsAr, ansTex? }.
 */
function buildQuant8({ specs, qEn8, qAr8, calcFn, figFn, sub }) {
  if (specs.length !== 8 || qEn8.length !== 8 || qAr8.length !== 8) {
    throw new Error(`buildQuant8(${sub}) requires exactly 8 specs and 8 EN/AR frames`);
  }
  return specs.map((s, i) => {
    const res = calcFn(s, i);
    const fig = figFn ? figFn(s, i, res) : {};
    const alts = Array.isArray(res.alts) && typeof res.alts[0] === 'number'
      ? safeIntAlts(res.val, res.alts)
      : res.alts;
    const cert = res.sympy_cert || (res.rat
      ? H.makeSympyRatCert(res.pyExpr, res.rat[0], res.rat[1])
      : H.makeSympyIntCert(res.pyExpr, res.val));
    return {
      sub,
      qEn: qEn8[i](s, res, i),
      qAr: qAr8[i](s, res, i),
      val: res.val,
      ...(res.ansTex ? { ansTex: res.ansTex } : {}),
      alts,
      solEn: res.solEn,
      solAr: res.solAr,
      hintsEn: res.hintsEn,
      hintsAr: res.hintsAr,
      sympy_cert: cert,
      ...fig,
    };
  });
}

module.exports = {
  H,
  EST2BIO_DOMAINS,
  ACT2BIO_DOMAINS,
  mkNum,
  mkCon,
  arrChoices,
  buildCatalogItem,
  assembleChapter160,
  safeIntAlts,
  buildQuant8,
};
