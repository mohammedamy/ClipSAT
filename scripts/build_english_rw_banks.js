#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const H = require('./verbal_bank_helpers');
const pools = require('./english_rw_bank_pools');

const ROOT = path.resolve(__dirname, '..');
const MIDWORD_RE = /[A-Za-z][\u0621-\u063A\u0641-\u064A]|[\u0621-\u063A\u0641-\u064A][A-Za-z]/;
const ARABGLISH_RE = /\b(?:solve\s+for|find\s+the\s+value|which\s+of\s+the\s+following|calculate\s+the)\b/i;

function stripProtected(s) {
  return String(s || '')
    .replace(/\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]|\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/<\/?[A-Za-z!][A-Za-z0-9:-]*(?:\s[^<>]*)?>/g, ' ');
}

function validateAndWriteTrack(trackId, pool) {
  const verifyFigure = H.createFigureValidator();
  const seenIds = new Set();
  const seenStems = new Set();
  const topicCounts = {};
  let figCount = 0;

  for (const item of pool) {
    if (seenIds.has(item.id)) throw new Error(`Duplicate ID in ${trackId}: ${item.id}`);
    seenIds.add(item.id);
    const sk = String(item.text).toLowerCase().replace(/\s+/g, ' ').trim();
    if (seenStems.has(sk)) throw new Error(`Duplicate stem in ${trackId} (${item.id}): ${item.text.slice(0, 80)}`);
    seenStems.add(sk);

    if (item.calc !== false) throw new Error(`calc must be false on ${item.id}`);
    if (!Array.isArray(item.choices) || item.choices.length !== 4 || new Set(item.choices).size !== 4) {
      throw new Error(`Invalid/duplicate choices on ${item.id}`);
    }
    if (!Array.isArray(item.hints) || item.hints.length !== 3 || item.hints.some((h) => String(h).trim().length < 12)) {
      throw new Error(`Invalid hints on ${item.id}`);
    }
    for (const fld of ['text_ar', 'sol_ar', ...item.choices_ar, ...item.hints_ar]) {
      const plain = stripProtected(fld);
      if (MIDWORD_RE.test(plain)) {
        throw new Error(`Mid-word corruption on ${item.id}: ${plain.match(MIDWORD_RE)?.[0]}`);
      }
      if (ARABGLISH_RE.test(plain)) {
        throw new Error(`Arabglish detected on ${item.id}`);
      }
    }

    topicCounts[item.topic_id] = (topicCounts[item.topic_id] || 0) + 1;
    if (item.figure) {
      figCount++;
      verifyFigure(item.figure, item);
    }
  }

  if (pool.length !== 1280) {
    throw new Error(`${trackId} expected 1280 items, got ${pool.length}`);
  }
  for (const [tid, cnt] of Object.entries(topicCounts)) {
    if (cnt !== 160) throw new Error(`${trackId}/${tid} expected 160 items, got ${cnt}`);
  }

  const bal = H.rebalanceMcqAnswers(pool);
  const outPath = path.join(ROOT, 'bank-data', `${trackId}.json`);
  fs.writeFileSync(outPath, `${JSON.stringify({ schemaVersion: 2, track: trackId, pool }, null, 2)}\n`, 'utf8');
  console.log(`✅ Built bank-data/${trackId}.json: ${pool.length} items (8×160, ${figCount} verified figures, chi2=${bal.chi2.toFixed(3)}, dist=${JSON.stringify(bal.counts)})`);
}

function main() {
  validateAndWriteTrack('satrw', pools.buildAllSatrw());
  validateAndWriteTrack('acter', pools.buildAllActer());
  validateAndWriteTrack('estlw', pools.buildAllEstlw());
}

main();
