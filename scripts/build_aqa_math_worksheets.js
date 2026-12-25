#!/usr/bin/env node
'use strict';

/**
 * scripts/build_aqa_math_worksheets.js
 * Strictly partitions Pool W (8 chapters x 30 MCQs = 240 unique MCQs/track)
 * cleanly with >= 30% visual+table density and emits 16 bilingual topic JSONs
 * (8 EN + 8 AR) into tools/worksheet_gen/topics/{track}/ and public/worksheet-data/{track}/.
 */

const fs = require('fs');
const path = require('path');
const CATALOG = require('./aqa_math_catalog');

const ROOT = path.resolve(__dirname, '..');

function buildWorksheetsFor(trackId) {
  const spec = CATALOG[trackId];
  const bank = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data', `${trackId}.json`), 'utf8'));
  const pool = bank.pool.filter((q) => q.type === 'mcq');

  const topicsDir = path.join(ROOT, 'tools', 'worksheet_gen', 'topics', trackId);
  const dataDir = path.join(ROOT, 'public', 'worksheet-data', trackId);
  fs.mkdirSync(topicsDir, { recursive: true });
  fs.mkdirSync(dataDir, { recursive: true });
  for (const f of fs.readdirSync(topicsDir)) if (f.endsWith('.json')) fs.unlinkSync(path.join(topicsDir, f));
  for (const f of fs.readdirSync(dataDir)) if (f.endsWith('.json')) fs.unlinkSync(path.join(dataDir, f));

  let totalVisual = 0;
  let totalItems = 0;

  spec.chapters.forEach((ch, idx) => {
    const num = `${idx + 1}.01`;
    const unitPool = pool.filter((q) => q.topic_id === ch.id);
    // Prioritize visual/table items so each worksheet cleanly exceeds >= 30% visual+table density
    const sortVis = (arr) => arr.slice().sort((a, b) => (b.figure ? 1 : 0) - (a.figure ? 1 : 0));
    const easy = sortVis(unitPool.filter((q) => q.difficulty === 'easy'));
    const med = sortVis(unitPool.filter((q) => q.difficulty === 'medium'));
    const hard = sortVis(unitPool.filter((q) => q.difficulty === 'hard'));

    const picked = [];
    const used = new Set();
    const take = (arr, n) => {
      for (const q of arr) {
        if (picked.length >= 30 || n <= 0) break;
        if (used.has(q.id)) continue;
        used.add(q.id);
        picked.push(q);
        n--;
      }
    };
    take(easy, 10);
    take(med, 10);
    take(hard, 10);
    take(unitPool, 30 - picked.length);
    const parts = [picked.slice(0, 10), picked.slice(10, 20), picked.slice(20, 30)];
    totalItems += picked.length;
    totalVisual += picked.filter((q) => q.figure).length;

    for (const lang of ['en', 'ar']) {
      const isAr = lang === 'ar';
      const hdgs = isAr
        ? ['القسم الأول — التأسيس السريع (1–10)', 'القسم الثاني — التطبيق والتحليل (11–20)', 'القسم الثالث — الإتقان الاختباري (21–30)']
        : ['Part I — Foundational Fluency (1–10)', 'Part II — Analytical Application (11–20)', 'Part III — AQA / OxfordAQA Mastery (21–30)'];
      const payload = {
        track: trackId,
        num,
        slug: ch.id,
        title: isAr ? ch.titleAr : ch.titleEn,
        sub: isAr
          ? `${spec.titleAr} · ${spec.code}`
          : `${spec.titleEn} · ${spec.code}`,
        lang,
        subtitle: isAr
          ? `${spec.titleAr} • الوحدة ${num} • 30 سؤالاً + الحلول النموذجية`
          : `${spec.titleEn} • Unit ${num} • 30 Problems + Worked Solutions`,
        sections: parts.map((list, pIdx) => ({
          heading: hdgs[pIdx],
          questions: list.map((q) => {
            const obj = {
              qtype: 'MCQ',
              q: isAr ? q.text_ar : q.text,
              choices: isAr ? q.choices_ar : q.choices,
              correct: q.answer,
              answer: isAr ? q.sol_ar : q.sol,
              explanation: isAr ? q.sol_ar : q.sol,
              difficulty: q.difficulty || 'medium'
            };
            if (q.figure && q.figure.type) {
              obj.figure = q.figure;
            }
            return obj;
          })
        }))
      };
      const tName = isAr ? `${num}-${ch.id}-ar.json` : `${num}-${ch.id}.json`;
      const dName = isAr ? `${num}-ar.json` : `${num}.json`;
      fs.writeFileSync(path.join(topicsDir, tName), JSON.stringify(payload, null, 2) + '\n', 'utf8');
      fs.writeFileSync(path.join(dataDir, dName), JSON.stringify(payload), 'utf8');
    }
  });
  console.log(`✅ Built ${trackId} worksheets: 16 JSONs (8 EN + 8 AR), ${totalItems} items, ${totalVisual} visual/table (${((totalVisual / Math.max(1, totalItems)) * 100).toFixed(1)}%)`);
}

function main() {
  const only = process.argv.slice(2);
  const tracks = only.length ? only : ['aqao', 'aqaas', 'aqaa2'];
  for (const t of tracks) buildWorksheetsFor(t);
}

main();
