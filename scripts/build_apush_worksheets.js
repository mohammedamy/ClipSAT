#!/usr/bin/env node
'use strict';

/**
 * scripts/build_apush_worksheets.js
 * Generates 18 bilingual topic worksheet JSONs under `tools/worksheet_gen/topics/apush/`:
 *   1.01-apush-u1.json + 1.01-apush-u1-ar.json .. 9.01-apush-u9.json + 9.01-apush-u9-ar.json
 * Each worksheet takes 30 unique MCQs (10 Easy, 10 Medium, 10 Hard — disjoint from the
 * remaining 126 MCQs/period used for Prep Book & 20 Practice Exams).
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'tools', 'worksheet_gen', 'topics', 'apush');
fs.mkdirSync(OUT_DIR, { recursive: true });

const bank = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data', 'apush.json'), 'utf8'));

const UNITS = [
  { num: '1.01', slug: 'apush-u1', titleEn: 'Period 1 (1491–1607): Indigenous Americas & Contact', titleAr: 'الفترة 1 (1491–1607): أمريكا الأصلية والاتصال الأوروبي' },
  { num: '2.01', slug: 'apush-u2', titleEn: 'Period 2 (1607–1754): Colonial Societies & Atlantic World', titleAr: 'الفترة 2 (1607–1754): المستعمرات الأمريكية والعالم الأطلسي' },
  { num: '3.01', slug: 'apush-u3', titleEn: 'Period 3 (1754–1800): Revolution & Constitutional Republic', titleAr: 'الفترة 3 (1754–1800): الثورة الأمريكية والجمهورية الدستورية' },
  { num: '4.01', slug: 'apush-u4', titleEn: 'Period 4 (1800–1848): Democracy, Market & Antebellum Reform', titleAr: 'الفترة 4 (1800–1848): الديمقراطية وثورة السوق والإصلاح' },
  { num: '5.01', slug: 'apush-u5', titleEn: 'Period 5 (1844–1877): Manifest Destiny, Civil War & Reconstruction', titleAr: 'الفترة 5 (1844–1877): القدر المتجلي والحرب الأهلية وإعادة الإعمار' },
  { num: '6.01', slug: 'apush-u6', titleEn: 'Period 6 (1865–1898): Gilded Age Industrialization & Populism', titleAr: 'الفترة 6 (1865–1898): العصر المذهب والصناعة والشعبوية' },
  { num: '7.01', slug: 'apush-u7', titleEn: 'Period 7 (1890–1945): Progressivism, New Deal & World Wars', titleAr: 'الفترة 7 (1890–1945): التقدمية والصفقة الجديدة والحربان العالميتان' },
  { num: '8.01', slug: 'apush-u8', titleEn: 'Period 8 (1945–1980): Cold War, Civil Rights & Postwar Society', titleAr: 'الفترة 8 (1945–1980): الحرب الباردة والحقوق المدنية' },
  { num: '9.01', slug: 'apush-u9', titleEn: 'Period 9 (1980–Present): Conservative Shift & Globalization', titleAr: 'الفترة 9 (1980–الحاضر): صعود المحافظين والعولمة' },
];

function toWsQuestion(q, isAr) {
  return {
    qtype: 'MCQ',
    q: isAr ? q.text_ar : q.text,
    choices: isAr ? q.choices_ar : q.choices,
    correct: q.answer,
    answer: isAr ? q.sol_ar : q.sol,
    explanation: isAr ? q.sol_ar : q.sol,
    difficulty: q.difficulty,
  };
}

let written = 0;
for (const u of UNITS) {
  // Prefer non-figure MCQs for clean print worksheets while reserving figure MCQs & remaining items for Books/CBT
  const mcqs = bank.pool.filter((q) => q.topic_id === u.slug && q.type === 'mcq' && !q.figure);
  const easy = mcqs.filter((q) => q.difficulty === 'easy').slice(0, 10);
  const med = mcqs.filter((q) => q.difficulty === 'medium').slice(0, 10);
  const hard = mcqs.filter((q) => q.difficulty === 'hard').slice(0, 10);
  if (easy.length !== 10 || med.length !== 10 || hard.length !== 10) {
    throw new Error(`Insufficient MCQs for ${u.slug}: ${easy.length}E/${med.length}M/${hard.length}H`);
  }

  const enDoc = {
    track: 'apush',
    num: u.num,
    slug: u.slug,
    title: u.titleEn,
    sub: 'College Board AP U.S. History CED · 55 MCQ + 3 SAQ + 1 DBQ + 1 LEQ · Strictly No Calculator',
    lang: 'en',
    subtitle: `ClipSAT AP U.S. History • Period ${u.num} • 30 Problems + Worked Solutions`,
    sections: [
      { heading: 'Part I — Historical Causation & Foundations (1–10)', questions: easy.map((q) => toWsQuestion(q, false)) },
      { heading: 'Part II — Comparison & Primary-Source HIPP Analysis (11–20)', questions: med.map((q) => toWsQuestion(q, false)) },
      { heading: 'Part III — Specific Evidence & CCOT Synthesis (21–30)', questions: hard.map((q) => toWsQuestion(q, false)) },
    ],
  };

  const arDoc = {
    track: 'apush',
    num: u.num,
    slug: u.slug,
    title: u.titleAr,
    sub: 'منهج تاريخ الولايات المتحدة AP من College Board · 55 اختيار + 3 SAQ + DBQ + LEQ · بدون آلة حاسبة',
    lang: 'ar',
    subtitle: `تاريخ الولايات المتحدة AP • الفترة ${u.num} • 30 سؤالاً + الحلول الشارحة الكاملة`,
    sections: [
      { heading: 'القسم الأول — السببية والتأسيس التاريخي (1–10)', questions: easy.map((q) => toWsQuestion(q, true)) },
      { heading: 'القسم الثاني — المقارنة وتحليل المصادر الأولية HIPP (11–20)', questions: med.map((q) => toWsQuestion(q, true)) },
      { heading: 'القسم الثالث — الأدلة المحددة والاستمرارية والتغيير CCOT (21–30)', questions: hard.map((q) => toWsQuestion(q, true)) },
    ],
  };

  fs.writeFileSync(path.join(OUT_DIR, `${u.num}-${u.slug}.json`), JSON.stringify(enDoc, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, `${u.num}-${u.slug}-ar.json`), JSON.stringify(arDoc, null, 2) + '\n', 'utf8');
  written += 2;
}

console.log(`✅ Wrote ${written} APUSH bilingual topic worksheet JSONs to ${OUT_DIR}`);
