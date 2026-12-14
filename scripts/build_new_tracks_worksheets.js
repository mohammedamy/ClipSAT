#!/usr/bin/env node
'use strict';

/**
 * Generates bilingual English & Arabic worksheet JSONs (8 EN + 8 AR units each, 30 items/unit)
 * for the 8 new tracks: `gmatdi`, `gmatvr`, `est2phys`, `est2chem`, `est2bio`, `act2phys`, `act2chem`, `act2bio`.
 * Usage:
 *   node scripts/build_new_tracks_worksheets.js [--track gmatdi,gmatvr,...]
 */

const fs = require('fs');
const path = require('path');
const Red = require('../src/scripts/modules/05e-redundancy-check.js');

const ROOT = path.resolve(__dirname, '..');
const NEW_TRACKS = ['gmatdi', 'gmatvr', 'est2phys', 'est2chem', 'est2bio', 'act2phys', 'act2chem', 'act2bio'];

const TRACK_HDR = {
  gmatdi: {
    subEn: 'GMAT™ Focus Edition · Data Insights · 20 Qs · 45 min · On-Screen Calculator Permitted',
    subAr: 'GMAT™ Focus · تحليل البيانات · ٢٠ سؤالاً · ٤٥ دقيقة · الحاسبة على الشاشة متاحة',
    hdrEn: 'ClipSAT GMAT™ Focus Data Insights',
    hdrAr: 'GMAT™ Focus تحليل البيانات',
  },
  gmatvr: {
    subEn: 'GMAT™ Focus Edition · Verbal Reasoning (CR & RC) · 23 Qs · 45 min · No Calculator',
    subAr: 'GMAT™ Focus · الاستدلال اللفظي · ٢٣ سؤالاً · ٤٥ دقيقة · بدون آلة حاسبة',
    hdrEn: 'ClipSAT GMAT™ Focus Verbal Reasoning',
    hdrAr: 'GMAT™ Focus الاستدلال اللفظي',
  },
  est2phys: {
    subEn: 'EST II Subject Test Physics · 60 MCQs · 60 min · Scientific Calculator Permitted',
    subAr: 'اختبار EST II التخصصي في الفيزياء · ٦٠ سؤالاً · ٦٠ دقيقة · آلة حاسبة علمية مسموحة',
    hdrEn: 'ClipSAT EST II Physics',
    hdrAr: 'EST II الفيزياء',
  },
  est2chem: {
    subEn: 'EST II Subject Test Chemistry · 60 MCQs · 60 min · Calculator & Periodic Table Permitted',
    subAr: 'اختبار EST II التخصصي في الكيمياء · ٦٠ سؤالاً · ٦٠ دقيقة · مسموح بالحاسبة والجدول الدوري',
    hdrEn: 'ClipSAT EST II Chemistry',
    hdrAr: 'EST II الكيمياء',
  },
  est2bio: {
    subEn: 'EST II Subject Test Biology · 60 MCQs · 60 min · No Calculator Permitted',
    subAr: 'اختبار EST II التخصصي في الأحياء · ٦٠ سؤالاً · ٦٠ دقيقة · بدون آلة حاسبة',
    hdrEn: 'ClipSAT EST II Biology',
    hdrAr: 'EST II الأحياء',
  },
  act2phys: {
    subEn: 'ACT® International Subject Test Physics · Two 45-min Sessions (76 Qs) · Calculator Permitted',
    subAr: 'اختبار ACT® II التخصصي في الفيزياء · جلستان × ٤٥ دقيقة (٧٦ سؤالاً) · آلة حاسبة معتمدة',
    hdrEn: 'ClipSAT ACT 2 Physics',
    hdrAr: 'ACT 2 الفيزياء',
  },
  act2chem: {
    subEn: 'ACT® International Subject Test Chemistry · Two 45-min Sessions (76 Qs) · Calculator & Periodic Table',
    subAr: 'اختبار ACT® II التخصصي في الكيمياء · جلستان × ٤٥ دقيقة (٧٦ سؤالاً) · الحاسبة والجدول الدوري',
    hdrEn: 'ClipSAT ACT 2 Chemistry',
    hdrAr: 'ACT 2 الكيمياء',
  },
  act2bio: {
    subEn: 'ACT® International Subject Test Biology · Two 45-min Sessions (76 Qs) · No Calculator',
    subAr: 'اختبار ACT® II التخصصي في الأحياء · جلستان × ٤٥ دقيقة (٧٦ سؤالاً) · بدون آلة حاسبة',
    hdrEn: 'ClipSAT ACT 2 Biology',
    hdrAr: 'ACT 2 الأحياء',
  },
};

function cleanTextForPdf(s) {
  return String(s || '')
    .replace(/<div[^>]*class=["']cs-en-quote["'][^>]*>/gi, '\n')
    .replace(/<\/div>/gi, '')
    .replace(/&amp;/g, '&')
    .replace(/&mdash;/g, '—')
    .replace(/&nbsp;/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function normStem(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/\\\(|\\\)|\\\[|\\\]|\$/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function wordSet(s) {
  const words = normStem(s).replace(/[^a-z0-9\u0621-\u064a\s]/g, ' ').split(/\s+/).filter((w) => w.length > 2);
  return new Set(words);
}

function jaccard(setA, setB) {
  if (!setA.size || !setB.size) return 0;
  let inter = 0;
  for (const w of setA) if (setB.has(w)) inter++;
  return inter / (setA.size + setB.size - inter);
}

function sample30Stratified(unitPool, trackId, chId, globalUsedStems) {
  const sigCache = new Map();
  const getSig = (q) => {
    if (!sigCache.has(q.id)) {
      const sk = normStem(q.text).replace(/-?\d+(?:\.\d+)?/g, 'N');
      sigCache.set(q.id, sk + '::' + (q.subskill_id || ''));
    }
    return sigCache.get(q.id);
  };
  const wsCache = new Map();
  const getWS = (q) => {
    if (!wsCache.has(q.id)) wsCache.set(q.id, wordSet(q.text));
    return wsCache.get(q.id);
  };
  const choiceSetKey = (q) => JSON.stringify((q.choices || []).map((c) => String(c).trim()).sort());

  const easy = unitPool.filter((q) => q.difficulty === 'easy');
  const med = unitPool.filter((q) => q.difficulty === 'medium');
  const hard = unitPool.filter((q) => q.difficulty === 'hard');

  const chosen = [];
  const usedIds = new Set();
  const usedChoiceSets = new Set();
  const usedSigs = new Set();
  const usedAnsTexts = new Set();

  function pickBatch(candidates, need) {
    const out = [];
    while (out.length < need) {
      let best = null;
      let bestScore = -1e9;
      for (const cand of candidates) {
        if (usedIds.has(cand.id)) continue;
        const nst = normStem(cand.text);
        if (globalUsedStems.has(nst)) continue;
        const cKey = choiceSetKey(cand);
        const sKey = getSig(cand);
        const aKey = String((cand.choices && cand.choices[cand.answer]) || '').trim().toLowerCase();
        const wCand = getWS(cand);
        let maxJac = 0;
        for (const prev of chosen) {
          const j = jaccard(wCand, getWS(prev));
          if (j > maxJac) maxJac = j;
        }
        let score = 0;
        if (usedChoiceSets.has(cKey)) score -= 60;
        if (usedSigs.has(sKey)) score -= 45;
        if (!usedAnsTexts.has(aKey)) score += 8;
        if ((cand.figure || cand.fig) && chosen.filter((x) => x.figure || x.fig).length < 8) score += 10;
        score -= maxJac * 30;
        if (score > bestScore) {
          bestScore = score;
          best = cand;
        }
      }
      if (!best) break;
      usedIds.add(best.id);
      usedChoiceSets.add(choiceSetKey(best));
      usedSigs.add(getSig(best));
      usedAnsTexts.add(String((best.choices && best.choices[best.answer]) || '').trim().toLowerCase());
      globalUsedStems.add(normStem(best.text));
      chosen.push(best);
      out.push(best);
    }
    return out;
  }

  const p1 = pickBatch(easy, 10);
  const p2 = pickBatch(med, 10);
  const p3 = pickBatch(hard, 10);
  const combined = [...p1, ...p2, ...p3];
  if (combined.length < 30) {
    combined.push(...pickBatch(unitPool, 30 - combined.length));
  }
  if (combined.length !== 30) {
    throw new Error(`${trackId}/${chId}: expected 30 worksheet items, got ${combined.length}`);
  }
  const rep = Red.findRepeats(combined.map((q) => ({ text: q.text, choices: q.choices, answer: q.answer, figure: q.figure })));
  if (rep.length > 0) {
    throw new Error(`${trackId}/${chId}: Red.findRepeats found ${rep.length} repeats in worksheet!`);
  }
  return [combined.slice(0, 10), combined.slice(10, 20), combined.slice(20, 30)];
}

function formatQuestion(q, lang) {
  const isAr = lang === 'ar';
  const textRaw = isAr ? (q.text_ar || q.text) : q.text;
  const solRaw = isAr ? (q.sol_ar || q.sol) : q.sol;
  const obj = {
    qtype: 'MCQ',
    q: cleanTextForPdf(textRaw),
    choices: (isAr ? (q.choices_ar || q.choices) : q.choices).map(cleanTextForPdf),
    correct: q.answer,
    answer: cleanTextForPdf(solRaw),
    explanation: cleanTextForPdf(solRaw),
    difficulty: q.difficulty || 'medium',
  };
  const fig = isAr ? (q.figure_ar || q.figure) : q.figure;
  if (fig) obj.figure = fig;
  return obj;
}

function buildTrackWorksheets(trackId) {
  const metaPath = path.join(ROOT, 'content', trackId, '_meta.json');
  const bankPath = path.join(ROOT, 'bank-data', `${trackId}.json`);
  if (!fs.existsSync(metaPath) || !fs.existsSync(bankPath)) {
    throw new Error(`Missing content or bank for ${trackId}`);
  }
  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  const bank = JSON.parse(fs.readFileSync(bankPath, 'utf8'));
  const hdr = TRACK_HDR[trackId];
  if (!hdr) throw new Error(`No worksheet header config for ${trackId}`);

  const topicsDir = path.join(ROOT, 'tools', 'worksheet_gen', 'topics', trackId);
  const dataDir = path.join(ROOT, 'public', 'worksheet-data', trackId);
  fs.mkdirSync(topicsDir, { recursive: true });
  fs.mkdirSync(dataDir, { recursive: true });

  const startsWithAbout = meta.chapterOrder[0] && meta.chapterOrder[0].endsWith('-about');
  const globalUsedStems = new Set();
  const allCombinedCheck = [];

  meta.chapterOrder.forEach((chId, idx) => {
    const num = `${startsWithAbout ? idx : idx + 1}.01`;
    const chFile = path.join(ROOT, 'content', trackId, `${chId}.json`);
    const chJson = JSON.parse(fs.readFileSync(chFile, 'utf8'));
    const titleEn = (chJson.title && chJson.title.en) || chId;
    const titleAr = (chJson.title && chJson.title.ar) || titleEn;
    const unitPool = bank.pool.filter((q) => q.topic_id === chId);
    const parts = sample30Stratified(unitPool, trackId, chId, globalUsedStems);
    for (const part of parts) {
      for (const q of part) {
        allCombinedCheck.push({ text: q.text, choices: q.choices, answer: q.answer, figure: q.figure });
      }
    }

    for (const lang of ['en', 'ar']) {
      const isAr = lang === 'ar';
      const hdgs = isAr
        ? ['القسم الأول — التأسيس السريع (١–١٠)', 'القسم الثاني — التحليل والتطبيق (١١–٢٠)', 'القسم الثالث — الإتقان والتحدي (٢١–٣٠)']
        : ['Part I — Foundational Fluency (1–10)', 'Part II — Intermediate Analysis (11–20)', 'Part III — Advanced Exam Mastery (21–30)'];
      const payload = {
        track: trackId,
        num,
        slug: chId,
        title: isAr ? titleAr : titleEn,
        sub: isAr ? hdr.subAr : hdr.subEn,
        lang,
        subtitle: isAr
          ? `${hdr.hdrAr} • الوحدة ${num} • ٣٠ سؤالاً + الحلول الشارحة الكاملة`
          : `${hdr.hdrEn} • Unit ${num} • 30 Problems + Worked Solutions`,
        sections: parts.map((list, sIdx) => ({
          heading: hdgs[sIdx],
          questions: list.map((item) => formatQuestion(item, lang)),
        })),
      };
      const topicFname = isAr ? `${num}-${chId}-ar.json` : `${num}-${chId}.json`;
      const dataFname = isAr ? `${num}-ar.json` : `${num}.json`;
      fs.writeFileSync(path.join(topicsDir, topicFname), JSON.stringify(payload, null, 2) + '\n', 'utf8');
      fs.writeFileSync(path.join(dataDir, dataFname), JSON.stringify(payload), 'utf8');
    }
  });

  const globalRep = Red.findRepeats(allCombinedCheck);
  if (globalRep.length > 0) {
    throw new Error(`${trackId}: global repeats across 240 worksheet items: ${globalRep.length}`);
  }
  console.log(`✅ Built 16 bilingual worksheets (8 EN + 8 AR, 480 topic-sheet renderings / 240 unique Qs, 0 repeats) for ${trackId}`);
}

function main() {
  const idx = process.argv.indexOf('--track');
  let tracks = NEW_TRACKS;
  if (idx !== -1 && process.argv[idx + 1]) {
    tracks = process.argv[idx + 1].split(',').map((s) => s.trim()).filter(Boolean);
  }
  for (const t of tracks) {
    buildTrackWorksheets(t);
  }
}

main();
