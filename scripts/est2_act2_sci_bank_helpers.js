'use strict';

const fs = require('fs');
const path = require('path');
const TH = require('./tahsili_sci_bank_helpers');

const ROOT = path.resolve(__dirname, '..');

function diffAt(k) {
  const i = k % 160;
  return i < 54 ? 'easy' : (i < 107 ? 'medium' : 'hard');
}

function buildSciItem(opts) {
  const item = TH.buildItem(opts);
  item.calc = Boolean(opts.calc);
  if (opts.figure_ar) item.figure_ar = opts.figure_ar;
  return item;
}

function figSig(fig) {
  if (!fig || typeof fig !== 'object') return '';
  const t = fig.type || (fig.headers ? 'table' : 'fig');
  if (t === 'table') {
    return 'tbl:' + (fig.headers || []).join(',') + ':' + JSON.stringify((fig.rows || []).slice(0, 3));
  }
  if (t === 'two_way_table') {
    return 'twt:' + (fig.rows || []).join(',') + ':' + (fig.cols || []).join(',') + ':' + JSON.stringify(fig.data || []);
  }
  if (t === 'bars' || t === 'bar' || t === 'bar_chart') {
    if (fig.bars) return 'bar:' + fig.bars.map((d) => `${d.label}:${d.value != null ? d.value : d.val}`).join(',');
    return 'bar:' + (fig.labels || []).join(',') + ':' + (fig.values || []).join(',');
  }
  if (t === 'plot' || t === 'fn') {
    return `plot:${JSON.stringify(fig.fns || [])}:${JSON.stringify(fig.pts || fig.points || [])}:${JSON.stringify(fig.xl || fig.xrange || [])}`;
  }
  if (t === 'sinusoid') {
    return `sin:${fig.amplitude}:${fig.period}:${fig.title || ''}`;
  }
  if (t === 'pie') {
    return 'pie:' + (fig.slices || []).map((s) => `${s.label}:${s.val != null ? s.val : s.value}`).join(',');
  }
  if (t === 'numberline') {
    return `nl:${fig.min}:${fig.max}:${JSON.stringify(fig.points || [])}`;
  }
  if (t === 'venn') {
    return `venn:${fig.labelA || ''}:${fig.labelB || ''}:${fig.onlyA}:${fig.onlyB}:${fig.both}:${fig.neither}`;
  }
  if (t === 'triangle' || t === 'circle') {
    return JSON.stringify(fig);
  }
  return JSON.stringify(fig).slice(0, 120);
}

function tokenizeNorm(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\\\(|\\\)|\\\[|\\\]|\$/g, ' ')
    .replace(/-?\d+(?:\.\d+)?/g, '#')
    .toLowerCase()
    .split(/[^a-z0-9#]+/)
    .filter(Boolean);
}

function bigramSet(toks) {
  const s = new Set();
  for (let i = 0; i + 1 < toks.length; i++) {
    s.add(`${toks[i]}_${toks[i + 1]}`);
  }
  return s;
}

function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const k of a) if (b.has(k)) inter++;
  return inter / (a.size + b.size - inter);
}

function assertCleanSciBank(trackId, pool, expectedCalc) {
  if (pool.length !== 1280) {
    throw new Error(`${trackId}: expected 1280 items, got ${pool.length}`);
  }
  const byTopic = {};
  const seenFig = new Set();
  const seenSkel = new Set();
  const buckets = new Map();

  for (const q of pool) {
    if (q.calc !== expectedCalc) {
      throw new Error(`${trackId}/${q.id}: expected calc=${expectedCalc}, got ${q.calc}`);
    }
    if (!String(q.subskill_id || '').startsWith(`${q.topic_id}-`)) {
      throw new Error(`${trackId}/${q.id}: subskill_id "${q.subskill_id}" must start with "${q.topic_id}-"`);
    }
    byTopic[q.topic_id] = byTopic[q.topic_id] || { total: 0, easy: 0, medium: 0, hard: 0 };
    byTopic[q.topic_id].total++;
    byTopic[q.topic_id][q.difficulty]++;

    if (q.figure) {
      const fsig = figSig(q.figure);
      if (seenFig.has(fsig)) {
        throw new Error(`${trackId}/${q.id}: duplicate figSig ${fsig.slice(0, 80)}`);
      }
      seenFig.add(fsig);
    }

    const toks = tokenizeNorm(q.text);
    const skel = toks.join(' ');
    if (seenSkel.has(skel)) {
      throw new Error(`${trackId}/${q.id}: duplicate number-masked skeleton: ${q.text.slice(0, 90)}`);
    }
    seenSkel.add(skel);

    const n = toks.length;
    const bg = bigramSet(toks);
    for (let len = Math.max(5, n - 3); len <= n + 3; len++) {
      const arr = buckets.get(len);
      if (!arr) continue;
      for (const prev of arr) {
        if (jaccard(bg, prev) >= 0.695) {
          throw new Error(`${trackId}/${q.id}: high bigram similarity (>=0.70) within bank: ${q.text.slice(0, 90)}`);
        }
      }
    }
    if (!buckets.has(n)) buckets.set(n, []);
    buckets.get(n).push(bg);
  }

  for (const [tid, c] of Object.entries(byTopic)) {
    if (c.total !== 160 || c.easy !== 54 || c.medium !== 53 || c.hard !== 53) {
      throw new Error(`${trackId}/${tid}: invalid quota ${JSON.stringify(c)} (expected 160 total = 54E/53M/53H)`);
    }
  }

  // Run Tahsili's strict bilingual parity validator by temporarily setting calc=false on clones
  const clones = pool.map((q) => ({ ...q, calc: false }));
  TH.assertCleanBilingual(clones);
}

function makeSciConcept(trackPfx, domainMap, calc, chId, idx, idSuffix, spec) {
  const { choices, choices_ar, answer } = TH.rotateChoices(
    spec.ansEn,
    spec.ansAr,
    spec.dist,
    idx + (spec.ansOffset || 0)
  );
  const hintsEn = spec.hintsEn.length >= 3 ? spec.hintsEn : [...spec.hintsEn, 'Check conservation laws, stoichiometry, or experimental controls against every variable.'];
  const hintsAr = spec.hintsAr.length >= 3 ? spec.hintsAr : [...spec.hintsAr, 'تحقق من اتساق القوانين الفيزيائية أو النسب الكيميائية أو الضوابط التجريبية بدقة.'];
  return buildSciItem({
    id: `${chId}-${String((idx % 160) + 1).padStart(3, '0')}`,
    topic_id: chId,
    subskill_id: idSuffix || 'core',
    domain: domainMap[chId],
    difficulty: spec.difficulty || diffAt(idx),
    calc,
    text: spec.qEn,
    text_ar: spec.qAr,
    choices,
    choices_ar,
    answer,
    sol: spec.solEn,
    sol_ar: spec.solAr,
    hints: hintsEn,
    hints_ar: hintsAr,
    figure: spec.figure,
    figure_ar: spec.figure_ar,
    sympy_cert: spec.sympy_cert,
    idx,
  });
}

function makeSciNum(trackPfx, domainMap, calc, chId, idx, idSuffix, spec) {
  const texAns = Number.isInteger(spec.val) ? `\\(${spec.val}\\)` : (spec.ansTex || `\\(${spec.val}\\)`);
  const alts = spec.alts || TH.makePureNumDistractors(spec.val);
  const { choices, choices_ar, answer } = TH.rotateChoices(texAns, texAns, alts, idx + (spec.ansOffset || 0));
  const hintsEn = spec.hintsEn.length >= 3 ? spec.hintsEn : [...spec.hintsEn, 'Confirm unit conversions, exponents, and significant scales before finalizing.'];
  const hintsAr = spec.hintsAr.length >= 3 ? spec.hintsAr : [...spec.hintsAr, 'تأكد من تحويل الوحدات والأسس ومقدار النتيجة قبل الاختيار.'];
  return buildSciItem({
    id: `${chId}-${String((idx % 160) + 1).padStart(3, '0')}`,
    topic_id: chId,
    subskill_id: idSuffix || 'num',
    domain: domainMap[chId],
    difficulty: spec.difficulty || diffAt(idx),
    calc,
    text: spec.qEn,
    text_ar: spec.qAr,
    choices,
    choices_ar,
    answer,
    sol: spec.solEn,
    sol_ar: spec.solAr,
    hints: hintsEn,
    hints_ar: hintsAr,
    figure: spec.figure,
    figure_ar: spec.figure_ar,
    sympy_cert: spec.sympy_cert,
    idx,
  });
}

function writeAndVerifySciTrack(trackId, expectedCalc, pool) {
  const verifyFigure = TH.createFigureValidator();
  const seenIds = new Set();
  const topicCounts = {};
  let figCount = 0;
  let tblCount = 0;

  pool.forEach((item, seqIdx) => {
    item.id = `${trackId}-${String(seqIdx + 1).padStart(4, '0')}`;
    if (seenIds.has(item.id)) throw new Error(`Duplicate ID in ${trackId}: ${item.id}`);
    seenIds.add(item.id);
    topicCounts[item.topic_id] = (topicCounts[item.topic_id] || 0) + 1;
    if (item.figure) {
      if (item.figure.type === 'table' || item.figure.type === 'two_way_table') tblCount++;
      else figCount++;
      verifyFigure(item.figure, item);
    }
  });

  for (const [tid, cnt] of Object.entries(topicCounts)) {
    if (cnt !== 160) throw new Error(`${trackId}/${tid} expected 160 items, got ${cnt}`);
  }

  assertCleanSciBank(trackId, pool, expectedCalc);
  const bal = TH.rebalanceMcqAnswers(pool);

  const outPath = path.join(ROOT, 'bank-data', `${trackId}.json`);
  fs.writeFileSync(outPath, `${JSON.stringify({ schemaVersion: 2, track: trackId, pool }, null, 2)}\n`, 'utf8');
  console.log(
    `✅ Built bank-data/${trackId}.json: ${pool.length} items | calc=${expectedCalc} | SVG=${((figCount / pool.length) * 100).toFixed(1)}% (${figCount}), Table=${((tblCount / pool.length) * 100).toFixed(1)}% (${tblCount}), chi2=${bal.chi2.toFixed(3)}, dist=${JSON.stringify(bal.counts)}`
  );
}

module.exports = {
  ...TH,
  diffAt,
  buildSciItem,
  assertCleanSciBank,
  makeSciConcept,
  makeSciNum,
  writeAndVerifySciTrack,
};
