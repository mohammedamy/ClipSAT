#!/usr/bin/env node
'use strict';

/**
 * Validates authored modular JSON parts in `scripts/en_rw_data/{track}/{topic_id}/part[1-4].json`.
 * Usage:
 *   node scripts/validate_en_rw_chapter.js <track> <topic_id>
 *   node scripts/validate_en_rw_chapter.js --all
 */

const fs = require('fs');
const path = require('path');
const H = require('./verbal_bank_helpers');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'scripts', 'en_rw_data');

const MIDWORD_RE = /[A-Za-z][\u0621-\u063A\u0641-\u064A]|[\u0621-\u063A\u0641-\u064A][A-Za-z]/;
const ARABGLISH_RE = /\b(?:solve\s+for|find\s+the\s+value|which\s+of\s+the\s+following|calculate\s+the)\b/i;
const BOILERPLATE_AR_RE = /في مسألة رياضية ضمن|بتطبيق القوانين الرياضية المعتمدة|إرشاد منهجي|بالاعتماد على العلاقات الرياضية/;
const AR_RE = /[\u0600-\u06FF]/;
const BANNED_STEM_RE = /\[(?:SAT R&W Dossier|ACT Passage Review|EST Literacy Analysis|Digital SAT R&W Domain Triage|Enhanced ACT English|EST I Literacy)[^\]]*\]|\b(?:Run|Set)\s+\d+\.\d+\b|\btrial\s+\d+\b/i;

const EXPECTED_PART_COUNTS = [
  { file: 'part1.json', total: 40, easy: 40, medium: 0, hard: 0 },
  { file: 'part2.json', total: 40, easy: 14, medium: 26, hard: 0 },
  { file: 'part3.json', total: 40, easy: 0, medium: 28, hard: 12 },
  { file: 'part4.json', total: 40, easy: 0, medium: 0, hard: 40 },
];

const CHAPTER_SPEC = {
  satrw: {
    'satrw-about': { domain: 'Craft and Structure', minFigs: 10, minChoiceSets: 135 },
    'satrw-words-context': { domain: 'Craft and Structure', minChoiceSets: 150, minCorrectKeys: 150 },
    'satrw-structure-purpose': { domain: 'Craft and Structure', minChoiceSets: 135 },
    'satrw-central-ideas': { domain: 'Information and Ideas', minChoiceSets: 135 },
    'satrw-evidence-inf': { domain: 'Information and Ideas', minFigs: 45, minChoiceSets: 135 },
    'satrw-conventions-bounds': { domain: 'Standard English Conventions', minChoiceSets: 120 },
    'satrw-conventions-forms': { domain: 'Standard English Conventions', minChoiceSets: 130 },
    'satrw-rhetorical-trans': { domain: 'Expression of Ideas', minChoiceSets: 100 },
  },
  acter: {
    'acter-about': { domain: 'ACT English & Reading Strategy', minFigs: 10, minChoiceSets: 135 },
    'acter-sentence-struct': { domain: 'Conventions of Standard English', minChoiceSets: 135 },
    'acter-punctuation': { domain: 'Conventions of Standard English', minChoiceSets: 120, checkPunct: true },
    'acter-usage-style': { domain: 'Knowledge of Language', minChoiceSets: 135 },
    'acter-production-org': { domain: 'Production of Writing', minChoiceSets: 120 },
    'acter-key-ideas': { domain: 'Key Ideas and Details', minChoiceSets: 135 },
    'acter-craft-structure': { domain: 'Craft and Structure', minChoiceSets: 135 },
    'acter-integration-paired': { domain: 'Integration of Knowledge and Ideas', minFigs: 40, minChoiceSets: 135 },
  },
  estlw: {
    'estlw-about': { domain: 'EST I Literacy Strategy & Timing', minFigs: 10, minChoiceSets: 135 },
    'estlw-reading-ideas': { domain: 'Literacy I — Information & Ideas', minChoiceSets: 135 },
    'estlw-reading-evidence': { domain: 'Literacy I — Quantitative Evidence', minFigs: 55, minChoiceSets: 135 },
    'estlw-reading-rhetoric': { domain: 'Literacy I — Craft & Rhetoric', minChoiceSets: 135 },
    'estlw-reading-paired': { domain: 'Literacy I — Paired Passages', minChoiceSets: 135 },
    'estlw-writing-expression': { domain: 'Literacy II — Expression & Transitions', minChoiceSets: 110 },
    'estlw-writing-conventions': { domain: 'Literacy II — Grammar & Usage', minChoiceSets: 130 },
    'estlw-writing-punctuation': { domain: 'Literacy II — Punctuation & Boundaries', minChoiceSets: 120 },
  },
};

function stripExamTail(text) {
  return String(text || '')
    .replace(/While researching a topic,\s+a student has taken the following notes:/gi, ' ')
    .replace(/Which choice completes the text with the most logical and precise word or phrase\?/gi, ' ')
    .replace(/Which choice completes the text so that it conforms to the conventions of Standard English\?/gi, ' ')
    .replace(/Which choice completes the text with the most logical transition\?/gi, ' ')
    .replace(/The student wants to [^\n.?]+\??\s*Which choice most effectively uses relevant information from the notes to accomplish this goal\?/gi, ' ')
    .replace(/Which choice most effectively uses data from the (?:table|graph|chart) to [^\n?]+\?/gi, ' ')
    .replace(/Which finding,\s+if true,\s+would most (?:directly )?(?:support|undermine|weaken) [^\n?]+\?/gi, ' ')
    .replace(/Which quotation from [^\n?]+ most effectively illustrates [^\n?]+\?/gi, ' ')
    .replace(/Which choice most logically completes the text\?/gi, ' ')
    .replace(/Which choice best states the (?:main idea|primary purpose|main purpose) of the text\?/gi, ' ')
    .replace(/Which choice best describes the overall structure of the text\?/gi, ' ')
    .replace(/Which choice best describes the function of the (?:underlined|highlighted|bracketed) (?:sentence|portion)[^\n?]*\?/gi, ' ')
    .replace(/Based on the texts?,\s+(?:how would|what does|which choice)[^\n?]+\?/gi, ' ')
    .replace(/According to the (?:text|passage|table|graph),\s+(?:which|what|why|how)[^\n?]+\?/gi, ' ')
    .replace(/As it is used in the (?:passage|text),\s+the word[^\n?]+\?/gi, ' ')
    .replace(/Which of the following alternatives to the (?:underlined|highlighted|bracketed) portion[^\n?]+\?/gi, ' ')
    .replace(/If the writer were to delete the (?:underlined|highlighted|bracketed) portion[^\n?]+\?/gi, ' ')
    .replace(/Should the writer (?:add|make|delete)[^\n?]+\?/gi, ' ')
    .replace(/For the sake of the logic and coherence of this paragraph,\s+Sentence \d+ should be placed:/gi, ' ')
    .replace(/Which choice most effectively combines the sentences at the (?:underlined|highlighted|bracketed) portion\?/gi, ' ')
    .replace(/NO CHANGE|DELETE the (?:underlined|bracketed) portion/gi, ' ')
    .toLowerCase()
    .replace(/[^a-z0-9'\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getWordShingles(bodyNorm, k = 7) {
  const words = bodyNorm.split(' ').filter(Boolean);
  if (words.length < k) return words.length ? [words.join(' ')] : [];
  const out = [];
  for (let i = 0; i <= words.length - k; i++) {
    out.push(words.slice(i, i + k).join(' '));
  }
  return out;
}

function jaccardWords(aNorm, bNorm) {
  const sa = new Set(aNorm.split(' ').filter((w) => w.length > 2));
  const sb = new Set(bNorm.split(' ').filter((w) => w.length > 2));
  if (!sa.size || !sb.size) return 0;
  let inter = 0;
  for (const w of sa) if (sb.has(w)) inter++;
  return inter / (sa.size + sb.size - inter);
}

function validateChapter(trackId, topicId, verifyFigure) {
  const spec = CHAPTER_SPEC[trackId] && CHAPTER_SPEC[trackId][topicId];
  if (!spec) throw new Error(`Unknown chapter: ${trackId}/${topicId}`);
  const chDir = path.join(DATA_DIR, trackId, topicId);
  if (!fs.existsSync(chDir)) throw new Error(`Missing directory: ${chDir}`);

  const allItems = [];
  for (const exp of EXPECTED_PART_COUNTS) {
    const fp = path.join(chDir, exp.file);
    if (!fs.existsSync(fp)) throw new Error(`Missing file: ${fp}`);
    const arr = JSON.parse(fs.readFileSync(fp, 'utf8'));
    if (!Array.isArray(arr) || arr.length !== exp.total) {
      throw new Error(`${fp}: expected ${exp.total} items, got ${Array.isArray(arr) ? arr.length : typeof arr}`);
    }
    const dc = { easy: 0, medium: 0, hard: 0 };
    arr.forEach((it, idx) => {
      if (!dc.hasOwnProperty(it.d)) throw new Error(`${fp}[${idx}] invalid difficulty: ${it.d}`);
      dc[it.d]++;
      allItems.push({ ...it, _src: `${exp.file}[${idx}]` });
    });
    if (dc.easy !== exp.easy || dc.medium !== exp.medium || dc.hard !== exp.hard) {
      throw new Error(`${fp}: difficulty split mismatch got ${JSON.stringify(dc)}, expected easy=${exp.easy}, medium=${exp.medium}, hard=${exp.hard}`);
    }
  }

  const shingleMap = new Map();
  const bodyNorms = [];
  const stems = new Set();
  const choiceSets = new Set();
  const correctKeys = new Set();
  let figCount = 0;
  let flagshipSolCount = 0;
  let punctCount = 0;

  allItems.forEach((it, idx) => {
    const where = `${topicId}/${it._src}`;
    if (!it.sub || typeof it.sub !== 'string' || !it.sub.trim()) throw new Error(`${where}: missing sub`);
    if (!it.t || typeof it.t !== 'string' || it.t.trim().length < 30) throw new Error(`${where}: short/missing text t`);
    if (AR_RE.test(it.t)) throw new Error(`${where}: Arabic leaked into English stem t`);
    if (/<\/?[a-z][^>]*>/i.test(it.t)) throw new Error(`${where}: HTML tags forbidden in t (use [[...]] or quotes for emphasis/underlining)`);
    if (BANNED_STEM_RE.test(it.t)) throw new Error(`${where}: banned boilerplate tag/Run/trial in stem`);
    if (!it.arPrompt || typeof it.arPrompt !== 'string' || !AR_RE.test(it.arPrompt)) {
      throw new Error(`${where}: missing/non-Arabic arPrompt`);
    }
    if (!Array.isArray(it.c) || it.c.length !== 4 || it.c.some((x) => typeof x !== 'string' || !x.trim()) || new Set(it.c.map((x) => x.trim())).size !== 4) {
      throw new Error(`${where}: c must contain 4 distinct non-empty choices`);
    }
    if (it.c.some((x) => AR_RE.test(x))) throw new Error(`${where}: Arabic leaked into choices c`);
    if (!Number.isInteger(it.a) || it.a < 0 || it.a > 3) throw new Error(`${where}: invalid answer index a=${it.a}`);
    if (!it.s || it.s.trim().length < 70) throw new Error(`${where}: English solution s too short (<70 chars)`);
    if (!it.sa || it.sa.trim().length < 70 || !AR_RE.test(it.sa)) throw new Error(`${where}: Arabic solution sa too short or missing Arabic`);
    if (!Array.isArray(it.h) || it.h.length !== 3 || it.h.some((x) => String(x || '').trim().length < 12)) {
      throw new Error(`${where}: h must have 3 hints >= 12 chars`);
    }
    if (!Array.isArray(it.ha) || it.ha.length !== 3 || it.ha.some((x) => String(x || '').trim().length < 12 || !AR_RE.test(x))) {
      throw new Error(`${where}: ha must have 3 Arabic hints >= 12 chars`);
    }

    for (const fld of [it.arPrompt, it.sa, ...it.ha]) {
      const plain = String(fld).replace(/<[^>]+>/g, ' ');
      if (MIDWORD_RE.test(plain)) {
        throw new Error(`${where}: MIDWORD corruption (${plain.match(MIDWORD_RE)[0]}) in: ${plain.slice(0, 80)}`);
      }
      if (ARABGLISH_RE.test(plain)) throw new Error(`${where}: Arabglish detected`);
      if (BOILERPLATE_AR_RE.test(plain)) throw new Error(`${where}: boilerplate Arabic detected`);
    }

    const stemKey = it.t.toLowerCase().replace(/\s+/g, ' ').trim();
    if (stems.has(stemKey)) throw new Error(`${where}: duplicate exact stem`);
    stems.add(stemKey);

    choiceSets.add(JSON.stringify(it.c.map((x) => x.trim()).sort()));
    correctKeys.add(it.c[it.a].trim().toLowerCase());
    if (it.s.trim().length >= 140 && it.sa.trim().length >= 140) flagshipSolCount++;
    if (/[;:,—–'()]/.test(it.c[it.a]) || /comma|semicolon|colon|apostrophe|dash|parenthes/i.test(`${it.t} ${it.s}`)) {
      punctCount++;
    }

    const bNorm = stripExamTail(it.t);
    const shingles = getWordShingles(bNorm, 7);
    const hitCount = new Map();
    for (const sh of shingles) {
      const prev = shingleMap.get(sh) || [];
      for (const pIdx of prev) {
        hitCount.set(pIdx, (hitCount.get(pIdx) || 0) + 1);
        if (hitCount.get(pIdx) >= 2) {
          throw new Error(`${where}: overlaps >= 2 7-word body shingles with item #${pIdx} (${allItems[pIdx]._src}): "${sh}"`);
        }
      }
      prev.push(idx);
      shingleMap.set(sh, prev);
    }
    for (let j = 0; j < bodyNorms.length; j++) {
      const jac = jaccardWords(bNorm, bodyNorms[j]);
      if (jac >= 0.48) {
        throw new Error(`${where}: body Jaccard similarity ${jac.toFixed(2)} >= 0.48 with ${allItems[j]._src}`);
      }
    }
    bodyNorms.push(bNorm);

    if (it.fig) {
      figCount++;
      const figMock = {
        id: `${topicId}-${idx + 1}`,
        text: it.t,
        text_ar: `${it.arPrompt} ${it.t}`,
        choices: it.c,
        choices_ar: it.c,
        answer: it.a,
        sol: it.s,
        sol_ar: it.sa,
        figure: it.fig,
        figure_ar: it.figAr || it.fig,
      };
      verifyFigure(it.fig, figMock);
      if (it.fig.type === 'table' && !/table|schedule|grid|matrix/i.test(it.t)) {
        throw new Error(`${where}: table figure must mention "table" in English stem t`);
      }
      if (it.fig.type === 'table' && !/جدول|مصفوفة/.test(it.arPrompt)) {
        throw new Error(`${where}: table figure must mention "جدول" in arPrompt`);
      }
    }
  });

  if (spec.minFigs && figCount < spec.minFigs) {
    throw new Error(`${topicId}: expected >= ${spec.minFigs} verified figures, got ${figCount}`);
  }
  if (spec.minChoiceSets && choiceSets.size < spec.minChoiceSets) {
    throw new Error(`${topicId}: expected >= ${spec.minChoiceSets} unique choice sets, got ${choiceSets.size}`);
  }
  if (spec.minCorrectKeys && correctKeys.size < spec.minCorrectKeys) {
    throw new Error(`${topicId}: expected >= ${spec.minCorrectKeys} unique correct words/keys, got ${correctKeys.size}`);
  }
  if (spec.checkPunct && punctCount < 145) {
    throw new Error(`${topicId}: expected >= 145 true punctuation/mechanics items, got ${punctCount}`);
  }
  if (flagshipSolCount < 12) {
    throw new Error(`${topicId}: expected >= 12 flagship items with >=140 char EN & AR solutions, got ${flagshipSolCount}`);
  }

  return { count: allItems.length, figCount, uniqueChoiceSets: choiceSets.size, uniqueCorrectKeys: correctKeys.size, flagshipSolCount, bodyNorms };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const verifyFigure = H.createFigureValidator();
  if (args[0] === '--all' || args[0] === '--track') {
    const targetTracks = args[0] === '--track' ? [args[1]] : Object.keys(CHAPTER_SPEC);
    if (args[0] === '--track' && !CHAPTER_SPEC[args[1]]) {
      console.error(`Unknown track: ${args[1]}`);
      process.exit(1);
    }
    const globalShingles = new Map();
    let total = 0;
    for (const tr of targetTracks) {
      const chs = CHAPTER_SPEC[tr];
      for (const cid of Object.keys(chs)) {
        const res = validateChapter(tr, cid, verifyFigure);
        total += res.count;
        res.bodyNorms.forEach((bn, idx) => {
          const seenPrev = new Map();
          for (const sh of getWordShingles(bn, 7)) {
            const arr = globalShingles.get(sh) || [];
            for (const p of arr) {
              if (p.cid === cid) continue;
              const k = `${p.tr}/${p.cid}#${p.idx}`;
              seenPrev.set(k, (seenPrev.get(k) || 0) + 1);
              if (seenPrev.get(k) >= 3) {
                throw new Error(`Cross-chapter overlap: ${tr}/${cid}[${idx}] shares >= 3 7-word shingles with ${k}: "${sh}"`);
              }
            }
            arr.push({ tr, cid, idx });
            globalShingles.set(sh, arr);
          }
        });
        console.log(`✓ ${tr}/${cid}: ${res.count} items, figs=${res.figCount}, choiceSets=${res.uniqueChoiceSets}, keys=${res.uniqueCorrectKeys}, flagship=${res.flagshipSolCount}`);
      }
    }
    console.log(`\n✅ ALL ${total} authored English R&W items passed strict anti-redundancy & figure validation!`);
  } else {
    const [tr, cid] = args;
    if (!tr || !cid) {
      console.error('Usage: node scripts/validate_en_rw_chapter.js <track> <topic_id> | --track <track> | --all');
      process.exit(1);
    }
    const res = validateChapter(tr, cid, verifyFigure);
    console.log(`✅ ${tr}/${cid} VALIDATED: ${res.count} items, figs=${res.figCount}, choiceSets=${res.uniqueChoiceSets}, keys=${res.uniqueCorrectKeys}, flagship=${res.flagshipSolCount}`);
  }
}

module.exports = { CHAPTER_SPEC, stripExamTail, getWordShingles, jaccardWords, validateChapter };
