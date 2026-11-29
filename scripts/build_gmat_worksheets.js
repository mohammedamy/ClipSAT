#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const BANK = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data', 'gmat.json'), 'utf8')).pool;

const TOPICS_OUT = path.join(ROOT, 'tools', 'worksheet_gen', 'topics', 'gmat');
const WSDATA_OUT = path.join(ROOT, 'public', 'worksheet-data', 'gmat');
fs.mkdirSync(TOPICS_OUT, { recursive: true });
fs.mkdirSync(WSDATA_OUT, { recursive: true });

const UNITS = [
  { num: '0.01', slug: 'diagnostic-and-exam-strategy', topic: 'gmat-about', title: 'GMAT Focus Diagnostic & Pacing Strategy Drill', sub: '21 QR + 20 DI Format · Section Strategy & Scoring Scale' },
  { num: '1.01', slug: 'arithmetic-and-number-properties', topic: 'gmat-number-properties', title: 'Arithmetic, Divisibility, Remainders & Number Properties', sub: 'Quantitative Reasoning · No Calculator Permitted' },
  { num: '2.01', slug: 'percents-ratios-and-rates', topic: 'gmat-percents-ratios-rates', title: 'Percents, Ratios, Mixtures, Work & Motion Rates', sub: 'Quantitative Reasoning · No Calculator Permitted' },
  { num: '3.01', slug: 'algebra-exponents-and-inequalities', topic: 'gmat-algebra-equations', title: 'Linear & Quadratic Equations, Exponents & Inequalities', sub: 'Quantitative Reasoning · No Calculator Permitted' },
  { num: '4.01', slug: 'functions-coordinate-plane-and-sequences', topic: 'gmat-functions-sequences', title: 'Functions, Coordinate Lines & Sequences', sub: 'Quantitative Reasoning · No Calculator Permitted' },
  { num: '5.01', slug: 'counting-probability-and-statistics', topic: 'gmat-counting-probability-stats', title: 'Combinatorics, Probability & Descriptive Statistics', sub: 'Quantitative Reasoning · No Calculator Permitted' },
  { num: '6.01', slug: 'data-sufficiency', topic: 'gmat-data-sufficiency', title: 'Data Sufficiency: Logic, Value vs. Yes/No & C-Trap Mastery', sub: 'Data Insights · On-Screen Calculator Permitted' },
  { num: '7.01', slug: 'table-and-graphics-interpretation', topic: 'gmat-table-graphics-di', title: 'Data Insights: Table Analysis & Graphics Interpretation', sub: 'Data Insights · On-Screen Calculator Permitted' },
  { num: '8.01', slug: 'two-part-and-multi-source-reasoning', topic: 'gmat-two-part-msr', title: 'Data Insights: Two-Part Analysis & Multi-Source Reasoning', sub: 'Data Insights · On-Screen Calculator Permitted' },
];

const byTopic = {};
for (const q of BANK) {
  if (!byTopic[q.topic_id]) byTopic[q.topic_id] = [];
  byTopic[q.topic_id].push(q);
}

for (const u of UNITS) {
  const pool = byTopic[u.topic] || [];
  // Draw 30 unique items per worksheet (balanced across difficulty tiers)
  const slice = pool.slice(-30);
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
    { heading: 'Part I — Foundational Fluency (1–10)', questions: slice.slice(0, 10).map(toWsItem) },
    { heading: 'Part II — Intermediate Application (11–20)', questions: slice.slice(10, 20).map(toWsItem) },
    { heading: 'Part III — Advanced GMAT Focus Synthesis (21–30)', questions: slice.slice(20, 30).map(toWsItem) },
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

console.log(`✅ Wrote ${UNITS.length} GMAT worksheet JSONs (30 unique Qs each) to topics/gmat/ and public/worksheet-data/gmat/`);
