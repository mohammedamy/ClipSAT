#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const H = require('./verbal_bank_helpers');
const { buildAllQudratv } = require('./verbal_bank_pools_q');
const { buildAllPgatv } = require('./verbal_bank_pools_p');

const ROOT = path.resolve(__dirname, '..');

function writeAndVerifyTrack(trackId, pool) {
  const verifyFigure = H.createFigureValidator();
  const seenIds = new Set();
  const topicCounts = {};
  let figCount = 0;

  for (const item of pool) {
    if (seenIds.has(item.id)) throw new Error(`Duplicate ID in ${trackId}: ${item.id}`);
    seenIds.add(item.id);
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

  H.assertCleanBilingual(pool);
  const bal = H.rebalanceMcqAnswers(pool);

  const outPath = path.join(ROOT, 'bank-data', `${trackId}.json`);
  fs.writeFileSync(outPath, `${JSON.stringify({ schemaVersion: 2, track: trackId, pool }, null, 2)}\n`, 'utf8');
  console.log(`✅ Built bank-data/${trackId}.json: ${pool.length} items (8×160, ${figCount} verified figures, chi2=${bal.chi2.toFixed(3)}, dist=${JSON.stringify(bal.counts)})`);
}

function main() {
  writeAndVerifyTrack('qudratv', buildAllQudratv());
  writeAndVerifyTrack('pgatv', buildAllPgatv());
}

main();
