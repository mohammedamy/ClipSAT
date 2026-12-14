#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const Red = require('./../src/scripts/modules/05e-redundancy-check.js');

const ROOT = path.resolve(__dirname, '..');
const BANK = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data', 'gmat.json'), 'utf8')).pool;

const TOPICS_OUT = path.join(ROOT, 'tools', 'worksheet_gen', 'topics', 'gmat');
const WSDATA_OUT = path.join(ROOT, 'public', 'worksheet-data', 'gmat');
fs.mkdirSync(TOPICS_OUT, { recursive: true });
fs.mkdirSync(WSDATA_OUT, { recursive: true });

const UNITS = [
  { num: '0.01', slug: 'diagnostic-and-exam-strategy', topic: 'gmat-about', title: 'GMAT Focus QR Diagnostic & Exam Pacing Drill', sub: 'Quantitative Reasoning · 21 Problem Solving · No Calculator' },
  { num: '1.01', slug: 'arithmetic-and-number-properties', topic: 'gmat-number-properties', title: 'Arithmetic, Divisibility, Remainders & Number Properties', sub: 'Quantitative Reasoning · No Calculator Permitted' },
  { num: '2.01', slug: 'percents-ratios-and-rates', topic: 'gmat-percents-ratios-rates', title: 'Percents, Ratios, Mixtures, Work & Motion Rates', sub: 'Quantitative Reasoning · No Calculator Permitted' },
  { num: '3.01', slug: 'algebra-and-quadratic-equations', topic: 'gmat-algebra-equations', title: 'Linear & Quadratic Equations, Identities & Systems', sub: 'Quantitative Reasoning · No Calculator Permitted' },
  { num: '4.01', slug: 'exponents-radicals-and-factoring', topic: 'gmat-exponents-roots', title: 'Exponents, Radicals, Prime Powers & Algebraic Factoring', sub: 'Quantitative Reasoning · No Calculator Permitted' },
  { num: '5.01', slug: 'inequalities-and-absolute-value', topic: 'gmat-inequalities-abs', title: 'Inequalities, Absolute Value & Quadratic Sign Charts', sub: 'Quantitative Reasoning · No Calculator Permitted' },
  { num: '6.01', slug: 'functions-coordinate-plane-and-sequences', topic: 'gmat-functions-sequences', title: 'Functions, Coordinate Lines & Sequences', sub: 'Quantitative Reasoning · No Calculator Permitted' },
  { num: '7.01', slug: 'word-problems-and-overlapping-sets', topic: 'gmat-word-problems-sets', title: 'Word Problems, Venn Sets, Linear Systems & Rates', sub: 'Quantitative Reasoning · No Calculator Permitted' },
  { num: '8.01', slug: 'counting-probability-and-statistics', topic: 'gmat-counting-probability-stats', title: 'Combinatorics, Probability & Descriptive Statistics', sub: 'Quantitative Reasoning · No Calculator Permitted' },
];

const byTopic = {};
for (const q of BANK) {
  if (!byTopic[q.topic_id]) byTopic[q.topic_id] = [];
  byTopic[q.topic_id].push(q);
}

/**
 * Draws up to `n` non-redundant tail items from `bucket` preserving order without overlapping front Prep items.
 */
function takeTailUnique(bucket, n, tracker) {
  const picked = [];
  for (let i = bucket.length - 1; i >= 0 && picked.length < n; i--) {
    const q = bucket[i];
    if (tracker.accepts(q)) {
      tracker.add(q);
      picked.push(q);
    }
  }
  return picked.reverse();
}

const globalTracker = Red.tracker();

for (const u of UNITS) {
  const pool = byTopic[u.topic] || [];
  const easy = pool.filter((q) => q.difficulty === 'easy');
  const med = pool.filter((q) => q.difficulty === 'medium');
  const hard = pool.filter((q) => q.difficulty === 'hard');

  // Draw 10E + 10M + 10H = 30 stratified items from the tail of each difficulty bucket (disjoint from Prep Book)
  const p1 = takeTailUnique(easy, 10, globalTracker);
  const p2 = takeTailUnique(med, 10, globalTracker);
  const p3 = takeTailUnique(hard, 10, globalTracker);

  const usedIds = new Set([...p1, ...p2, ...p3].map((q) => q.id));
  const topUp = (arr, targetLen) => {
    for (let i = pool.length - 1; i >= 0 && arr.length < targetLen; i--) {
      const q = pool[i];
      if (!usedIds.has(q.id) && globalTracker.accepts(q)) {
        globalTracker.add(q);
        usedIds.add(q.id);
        arr.push(q);
      }
    }
  };
  topUp(p1, 10);
  topUp(p2, 10);
  topUp(p3, 10);

  const slice = [...p1, ...p2, ...p3];
  if (slice.length !== 30) {
    throw new Error(`Expected 30 items for ${u.num}, got ${slice.length}`);
  }
  const repCheck = Red.findRepeats(slice);
  if (repCheck.length > 0) {
    throw new Error(`Redundancy repeat inside ${u.num}: ${JSON.stringify(repCheck)}`);
  }

  const toWsItem = (q) => {
    const out = {
      qtype: 'MCQ',
      q: q.text,
      choices: q.choices,
      correct: q.answer,
      answer: q.sol,
      explanation: q.sol,
      difficulty: q.difficulty,
    };
    if (q.figure) out.figure = q.figure;
    return out;
  };
  const parts = [
    { heading: 'Part I — Foundational Fluency (1–10)', questions: p1.map(toWsItem) },
    { heading: 'Part II — Intermediate Application (11–20)', questions: p2.map(toWsItem) },
    { heading: 'Part III — Advanced GMAT Focus Synthesis (21–30)', questions: p3.map(toWsItem) },
  ];

  const topicObj = {
    track: 'gmat',
    num: u.num,
    slug: u.slug,
    title: u.title,
    sub: u.sub,
    subtitle: `ClipSAT GMAT™ Focus Practice Worksheet • Unit ${u.num} • 30 Problems + Worked Solutions`,
    sections: parts,
  };
  fs.writeFileSync(path.join(TOPICS_OUT, `${u.num}-${u.slug}.json`), JSON.stringify(topicObj, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(WSDATA_OUT, `${u.num}.json`), JSON.stringify({
    track: 'gmat',
    num: u.num,
    slug: u.slug,
    title: u.title,
    subtitle: topicObj.subtitle,
    sections: parts,
  }), 'utf8');
}

console.log(`✅ Wrote ${UNITS.length} stratified GMAT worksheet JSONs (30 unique Qs each, 0 global repeats) to topics/gmat/ and public/worksheet-data/gmat/`);
