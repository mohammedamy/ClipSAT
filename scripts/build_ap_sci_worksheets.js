#!/usr/bin/env node
'use strict';

/**
 * Generates bilingual (EN + AR) topic worksheet JSONs in
 * `tools/worksheet_gen/topics/{apchem,apbio,apphys1,apphys2,apphyscm,apphyscem}/`
 * with 30 unique MCQ items per unit (10 Foundational + 10 AP Core + 10 Exam Mastery).
 * Leaves >= 1,026 MCQs untouched per track for 100%-disjoint Preparation Books (200 Qs)
 * and 20 Timed Practice Exams (800 Qs).
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const TOPICS_ROOT = path.join(ROOT, 'tools', 'worksheet_gen', 'topics');

const TRACKS = {
  apchem: {
    nameEn: 'AP Chemistry',
    nameAr: 'كيمياء AP',
    subEn: 'College Board AP Chemistry CED · 60 MCQ + 7 FRQ · Calculator & Periodic Table Permitted',
    subAr: 'منهج كيمياء AP من College Board · 60 سؤال اختيار + 7 مقالي · الحاسبة والجدول الدوري متاحان',
  },
  apbio: {
    nameEn: 'AP Biology',
    nameAr: 'أحياء AP',
    subEn: 'College Board AP Biology CED · 60 MCQ + 6 FRQ · Calculator & Formula Sheet Permitted',
    subAr: 'منهج أحياء AP من College Board · 60 سؤال اختيار + 6 مقالي · الحاسبة وورقة القوانين متاحتان',
  },
  apphys1: {
    nameEn: 'AP Physics 1 (Algebra-Based)',
    nameAr: 'فيزياء AP 1 (جبري)',
    subEn: 'Revised 2025–2026 AP Physics 1 CED (incl. Unit 8 Fluids) · 40 MCQ + 4 FRQ · Calculator Permitted',
    subAr: 'منهج فيزياء AP 1 المحدّث 2025–2026 (شامل وحدة الموائع) · 40 اختيار + 4 مقالي',
  },
  apphys2: {
    nameEn: 'AP Physics 2 (Algebra-Based)',
    nameAr: 'فيزياء AP 2 (جبري)',
    subEn: 'Revised 2025–2026 AP Physics 2 CED (Units 9–15 + Lab Linearization) · 40 MCQ + 4 FRQ',
    subAr: 'منهج فيزياء AP 2 المحدّث 2025–2026 (الوحدات 9–15 وتصميم التجارب) · 40 اختيار + 4 مقالي',
  },
  apphyscm: {
    nameEn: 'AP Physics C: Mechanics',
    nameAr: 'فيزياء AP C: الميكانيكا',
    subEn: 'Revised 2025–2026 Calculus-Based AP Physics C: Mechanics · 40 MCQ + 4 FRQ · Calculator Permitted',
    subAr: 'منهج فيزياء AP C الميكانيكا (بالتفاضل والتكامل) 2025–2026 · 40 اختيار + 4 مقالي',
  },
  apphyscem: {
    nameEn: 'AP Physics C: Electricity & Magnetism',
    nameAr: 'فيزياء AP C: الكهرباء والمغناطيسية',
    subEn: 'Revised 2025–2026 Calculus-Based AP Physics C: E&M · 40 MCQ + 4 FRQ · Calculator Permitted',
    subAr: 'منهج فيزياء AP C الكهرباء والمغناطيسية (بالتفاضل والتكامل) 2025–2026 · 40 اختيار + 4 مقالي',
  },
};

function sanitizeFigForWorksheet(fig) {
  if (!fig || typeof fig !== 'object') return undefined;
  // Pass table figures cleanly; skip raw custom SVG strings if reportlab worksheet gen prefers tables/plots
  if (fig.type === 'table' && Array.isArray(fig.headers) && Array.isArray(fig.rows)) {
    return {
      type: 'table',
      caption: fig.caption || fig.title || 'Reference Data',
      headers: fig.headers.map(String),
      rows: fig.rows.map((r) => (Array.isArray(r) ? r.map(String) : [String(r)])),
    };
  }
  return undefined;
}

function buildTrackWorksheets(trackId) {
  const cfg = TRACKS[trackId];
  const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', trackId, '_meta.json'), 'utf8'));
  const bank = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data', `${trackId}.json`), 'utf8'));
  const pool = bank.pool || [];
  const outDir = path.join(TOPICS_ROOT, trackId);
  fs.mkdirSync(outDir, { recursive: true });

  // Clean any old files
  for (const f of fs.readdirSync(outDir)) {
    if (f.endsWith('.json')) fs.unlinkSync(path.join(outDir, f));
  }

  let totalFiles = 0;
  meta.chapterOrder.forEach((chId, idx) => {
    const chDoc = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', trackId, `${chId}.json`), 'utf8'));
    const num = `${idx + 1}.01`;
    const titleEn = (chDoc.title && chDoc.title.en) || chId;
    const titleAr = (chDoc.title && chDoc.title.ar) || titleEn;

    const unitMcqs = pool.filter((q) => q.topic_id === chId && q.type === 'mcq');
    const easy = unitMcqs.filter((q) => q.difficulty === 'easy');
    const med = unitMcqs.filter((q) => q.difficulty === 'medium');
    const hard = unitMcqs.filter((q) => q.difficulty === 'hard');

    // Select 30 distinct items evenly distributed across difficulties (indices 0..9 of each bucket)
    const picked = [];
    const used = new Set();
    const takeFrom = (arr, n) => {
      for (const q of arr) {
        if (picked.length >= 30 || n <= 0) break;
        if (used.has(q.id)) continue;
        used.add(q.id);
        picked.push(q);
        n--;
      }
    };
    takeFrom(easy, 10);
    takeFrom(med, 10);
    takeFrom(hard, 10);
    takeFrom(unitMcqs, 30 - picked.length);

    if (picked.length !== 30) {
      throw new Error(`${trackId}/${chId}: expected 30 MCQs, got ${picked.length}`);
    }

    const mapQ = (q, isAr) => {
      const obj = {
        qtype: 'MCQ',
        q: isAr ? (q.text_ar || q.text) : q.text,
        choices: isAr ? (q.choices_ar || q.choices) : q.choices,
        correct: q.answer,
        answer: isAr ? (q.sol_ar || q.sol || '') : (q.sol || ''),
        explanation: isAr ? (q.sol_ar || q.sol || '') : (q.sol || ''),
        difficulty: q.difficulty || 'medium',
      };
      const fig = sanitizeFigForWorksheet(isAr ? (q.figure_ar || q.figure) : q.figure);
      if (fig) obj.figure = fig;
      return obj;
    };

    const enPayload = {
      track: trackId,
      num,
      slug: chId,
      title: titleEn,
      sub: cfg.subEn,
      lang: 'en',
      subtitle: `ClipSAT ${cfg.nameEn} • Unit ${num} • 30 Problems + Worked Solutions`,
      sections: [
        { heading: 'Part I — Foundational Fluency (1–10)', questions: picked.slice(0, 10).map((q) => mapQ(q, false)) },
        { heading: 'Part II — AP Core Application (11–20)', questions: picked.slice(10, 20).map((q) => mapQ(q, false)) },
        { heading: 'Part III — AP Exam Mastery & Synthesis (21–30)', questions: picked.slice(20, 30).map((q) => mapQ(q, false)) },
      ],
    };

    const arPayload = {
      track: trackId,
      num,
      slug: chId,
      title: titleAr,
      sub: cfg.subAr,
      lang: 'ar',
      subtitle: `${cfg.nameAr} • الوحدة ${num} • 30 سؤالاً + الحلول الشارحة الكاملة`,
      sections: [
        { heading: 'القسم الأول — التأسيس السريع (1–10)', questions: picked.slice(0, 10).map((q) => mapQ(q, true)) },
        { heading: 'القسم الثاني — التطبيق المحوري (11–20)', questions: picked.slice(10, 20).map((q) => mapQ(q, true)) },
        { heading: 'القسم الثالث — الإتقان بمستوى اختبار AP (21–30)', questions: picked.slice(20, 30).map((q) => mapQ(q, true)) },
      ],
    };

    fs.writeFileSync(path.join(outDir, `${num}-${chId}.json`), JSON.stringify(enPayload, null, 2), 'utf8');
    fs.writeFileSync(path.join(outDir, `${num}-${chId}-ar.json`), JSON.stringify(arPayload, null, 2), 'utf8');
    totalFiles += 2;
  });

  console.log(`✅ ${trackId}: wrote ${totalFiles} bilingual worksheet JSONs (${meta.chapterOrder.length} units × 30 Qs)`);
}

for (const tid of Object.keys(TRACKS)) {
  buildTrackWorksheets(tid);
}
