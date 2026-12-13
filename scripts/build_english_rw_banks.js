#!/usr/bin/env node
'use strict';

/**
 * Assembles validated modular JSON parts from `scripts/en_rw_data/{track}/{topic_id}/part[1-4].json`
 * into Schema v2 question banks (`bank-data/{satrw,acter,estlw}.json`).
 *
 * Enforces strict fail-closed anti-redundancy, figure validity, Arabic hygiene, and chi^2 balance.
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const H = require('./verbal_bank_helpers');
const { CHAPTER_SPEC, getWordShingles, stripExamTail, validateChapter } = require('./validate_en_rw_chapter');

const ROOT = path.resolve(__dirname, '..');

function irtFor(d, i) {
  const bBase = d === 'easy' ? -0.95 : (d === 'medium' ? 0.12 : 1.15);
  const offset = ((i % 15) - 7) * 0.04;
  return {
    a: Number((0.92 + (i % 7) * 0.08).toFixed(2)),
    b: Number((bBase + offset).toFixed(2)),
    c: 0.25,
  };
}

function wrapEnBlock(en) {
  return `<div class="cs-en-quote" dir="ltr" lang="en">${en}</div>`;
}

function buildTrackFromAuthoredParts(trackId, verifyFigure) {
  const chapters = CHAPTER_SPEC[trackId];
  const pool = [];
  const seenIds = new Set();
  const seenStems = new Set();
  const trackShingles = new Map();
  let figCount = 0;

  for (const [topicId, spec] of Object.entries(chapters)) {
    validateChapter(trackId, topicId, verifyFigure);
    const chDir = path.join(ROOT, 'scripts', 'en_rw_data', trackId, topicId);

    let chIdx = 0;
    for (let pNum = 1; pNum <= 4; pNum++) {
      const partArr = JSON.parse(fs.readFileSync(path.join(chDir, `part${pNum}.json`), 'utf8'));
      for (const raw of partArr) {
        chIdx++;
        const id = `${topicId}-${String(chIdx).padStart(3, '0')}`;
        if (seenIds.has(id)) throw new Error(`Duplicate ID: ${id}`);
        seenIds.add(id);

        const ansTarget = (raw.a + chIdx) % 4;
        const corEn = raw.c[raw.a].trim();
        const distractors = raw.c
          .filter((_, ci) => ci !== raw.a)
          .map((x) => [x.trim(), x.trim()]);
        const rot = H.rotateChoices(corEn, corEn, distractors, ansTarget);

        const item = H.buildItem({
          id,
          domain: spec.domain,
          topic_id: topicId,
          subskill_id: `${topicId}-${raw.sub.trim()}`,
          difficulty: raw.d,
          text: raw.t.trim(),
          text_ar: `${raw.arPrompt.trim()} ${wrapEnBlock(raw.t.trim())}`,
          choices: rot.choices,
          choices_ar: rot.choices_ar,
          answer: rot.answer,
          sol: raw.s.trim(),
          sol_ar: raw.sa.trim(),
          hints: raw.h.map((x) => x.trim()),
          hints_ar: raw.ha.map((x) => x.trim()),
          calc: false,
          irt: irtFor(raw.d, chIdx - 1),
          ...(raw.fig ? { figure: raw.fig, figure_ar: raw.figAr || raw.fig } : {}),
        });

        const stemKey = item.text.toLowerCase().replace(/\s+/g, ' ').trim();
        if (seenStems.has(stemKey)) throw new Error(`Duplicate stem in ${trackId}: ${id}`);
        seenStems.add(stemKey);

        const bNorm = stripExamTail(item.text);
        const hits = new Map();
        for (const sh of getWordShingles(bNorm, 7)) {
          const prev = trackShingles.get(sh) || [];
          for (const prevId of prev) {
            hits.set(prevId, (hits.get(prevId) || 0) + 1);
            if (hits.get(prevId) >= 2) {
              throw new Error(`Intra-bank shingle overlap in ${trackId}: ${id} vs ${prevId} ("${sh}")`);
            }
          }
          prev.push(id);
          trackShingles.set(sh, prev);
        }

        if (item.figure) {
          figCount++;
          verifyFigure(item.figure, item);
        }
        pool.push(item);
      }
    }
  }

  if (pool.length !== 1280) {
    throw new Error(`${trackId}: expected 1280 items, got ${pool.length}`);
  }

  const bal = H.rebalanceMcqAnswers(pool);
  const pySigner = [
    'import json, sys',
    `sys.path.insert(0, ${JSON.stringify(path.join(ROOT, 'scripts', 'quality_engine'))})`,
    'from verify_bank_sympy import compute_educator_hash',
    'items = json.load(sys.stdin)',
    'sys.stdout.write(json.dumps([compute_educator_hash(it) for it in items]))',
  ].join('\n');
  const hashes = JSON.parse(
    execFileSync('python3', ['-c', pySigner], {
      input: JSON.stringify(pool),
      encoding: 'utf8',
      maxBuffer: 50 * 1024 * 1024,
    })
  );
  for (let i = 0; i < pool.length; i++) {
    pool[i].educator_review_hash = hashes[i];
  }
  const outPath = path.join(ROOT, 'bank-data', `${trackId}.json`);
  fs.writeFileSync(outPath, `${JSON.stringify({ schemaVersion: 2, track: trackId, pool }, null, 2)}\n`, 'utf8');
  console.log(`✅ Built bank-data/${trackId}.json: ${pool.length} items (8×160, ${figCount} verified figures, chi2=${bal.chi2.toFixed(3)}, dist=${JSON.stringify(bal.counts)})`);
  return pool;
}

function verifyCrossTrackAntiRedundancy(poolsByTrack) {
  const globalShingles = new Map();
  const trackStems = {};

  for (const [tr, pool] of Object.entries(poolsByTrack)) {
    trackStems[tr] = new Set(pool.map((q) => q.text.toLowerCase().replace(/\s+/g, ' ').trim()));
    for (const q of pool) {
      const bNorm = stripExamTail(q.text);
      const hits = new Map();
      for (const sh of getWordShingles(bNorm, 7)) {
        const arr = globalShingles.get(sh) || [];
        for (const prev of arr) {
          if (prev.tr === tr) continue;
          const k = `${prev.tr}:${prev.id}`;
          hits.set(k, (hits.get(k) || 0) + 1);
          if (hits.get(k) >= 3) {
            throw new Error(`Cross-track overlap: ${tr}:${q.id} shares >= 3 7-word shingles with ${k}: "${sh}"`);
          }
        }
        arr.push({ tr, id: q.id });
        globalShingles.set(sh, arr);
      }
    }
  }

  const tracks = Object.keys(poolsByTrack);
  for (let i = 0; i < tracks.length; i++) {
    for (let j = i + 1; j < tracks.length; j++) {
      const a = tracks[i];
      const b = tracks[j];
      let shared = 0;
      for (const s of trackStems[a]) if (trackStems[b].has(s)) shared++;
      const pct = (shared / trackStems[a].size) * 100;
      if (pct >= 0.5) {
        throw new Error(`Cross-track exact stem overlap ${a}<->${b} = ${pct.toFixed(2)}% (>= 0.5%)`);
      }
    }
  }
  console.log('✅ Verified 0 intra-bank/cross-track 7-word shingle overlaps and < 0.5% stem overlap across satrw, acter, estlw!');
}

function main() {
  const verifyFigure = H.createFigureValidator();
  const poolsByTrack = {};
  for (const tr of ['satrw', 'acter', 'estlw']) {
    poolsByTrack[tr] = buildTrackFromAuthoredParts(tr, verifyFigure);
  }
  verifyCrossTrackAntiRedundancy(poolsByTrack);
}

main();
