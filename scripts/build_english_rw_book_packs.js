#!/usr/bin/env node
'use strict';

/**
 * Generates ClipSAT-Branded Complete Preparation Books & 20-Practice-Exam Books
 * for the 3 English Reading & Writing tracks (`satrw`, `acter`, `estlw`):
 *   1. Saves structured JSON + SVG/table figures to /tmp/clipsat_en_rw_books/{track}.json
 *      for native Word (.docx) + virtualized CBT shard generation (`compile_en_rw_docx_and_cbt.py`).
 *   2. Compiles print-ready ClipSAT PDFs directly into `public/downloads/{track}/bank-packs/`
 *      via Playwright Chromium.
 */

const fs = require('fs');
const path = require('path');
const { chromium } = require('@playwright/test');

const ROOT = path.resolve(__dirname, '..');
const TMP_DIR = '/tmp/clipsat_en_rw_books';

const win = {};
new Function('window', fs.readFileSync(path.join(ROOT, 'src', 'scripts', 'modules', '02c-figures.js'), 'utf8'))(win);
const renderFig = win._renderFig;

const TRACK_CONFIGS = {
  satrw: {
    prefix: 'SAT_RW',
    brandTitle: 'Digital SAT® Reading & Writing',
    prepSub: 'Complete Bluebook Preparation Textbook & Annotated Rules',
    prepSub2: '8 Chapters · Rules, Trap Matrices, Annotated Walkthroughs & 200 Unique Practice Qs',
    examsSub: 'Twenty Timed Adaptive-Module Simulation Tests (27 Qs · 32 min each)',
    examsSub2: '540 Unique Bank Questions · All 4 Bluebook Domains · Full Keys & Elimination Rationales',
    calcNote: 'No Calculator — Digital SAT Reading & Writing adaptive module format (54 total across 2 modules).',
    minutesPerExam: 32,
    qPerExam: 27,
    splitTagField: false,
  },
  acter: {
    prefix: 'ACT_ER',
    brandTitle: 'Enhanced ACT® English & Reading',
    prepSub: 'Complete ACT English & Reading Preparation Textbook',
    prepSub2: '8 Chapters · Punctuation, Style, Production, Passages & 200 Unique Practice Qs',
    examsSub: 'Twenty Timed Combined English & Reading Sprint Papers (40 Qs · 45 min each)',
    examsSub2: '800 Unique Bank Questions · 20 English Editing + 20 Reading Qs per Test · Full Rationales',
    calcNote: 'No Calculator — Section 1 (20 English Mechanics & Rhetoric Qs) + Section 2 (20 Reading Comprehension Qs).',
    minutesPerExam: 45,
    qPerExam: 40,
    splitTagField: true,
    sec1Prefix: ['Conventions of Standard English', 'Knowledge of Language', 'Production of Writing', 'ACT English & Reading Strategy'],
    sec1Tag: 'Section 1 · ACT English Mechanics & Rhetoric (20 Qs · 18 min)',
    sec2Tag: 'Section 2 · ACT Reading Comprehension & Paired Texts (20 Qs · 27 min)',
  },
  estlw: {
    prefix: 'EST_Literacy',
    brandTitle: 'EST I® Literacy (Reading & Writing)',
    prepSub: 'Complete EST Literacy I & II Preparation Textbook',
    prepSub2: '8 Chapters · Quantitative Evidence, Rhetoric, Paired Texts & 200 Unique Practice Qs',
    examsSub: 'Twenty Timed Combined Literacy I & II Simulation Papers (40 Qs · 45 min each)',
    examsSub2: '800 Unique Bank Questions · 22 Literacy I Reading + 18 Literacy II Writing Qs · Full Keys',
    calcNote: 'No Calculator — Part 1 (22 Literacy I Reading Qs) + Part 2 (18 Literacy II Writing & Language Qs).',
    minutesPerExam: 45,
    qPerExam: 40,
    sec1Count: 22,
    splitTagField: true,
    sec1Prefix: ['EST I Literacy Strategy & Timing', 'Literacy I — Information & Ideas', 'Literacy I — Quantitative Evidence', 'Literacy I — Craft & Rhetoric', 'Literacy I — Paired Passages'],
    sec1Tag: 'Part 1 · Literacy I Reading & Quantitative Evidence (22 Qs · 25 min)',
    sec2Tag: 'Part 2 · Literacy II Expression, Conventions & Punctuation (18 Qs · 20 min)',
  },
  step: {
    prefix: 'STEP',
    brandTitle: 'ETEC / Qiyas STEP — English Proficiency',
    prepSub: 'Complete Qiyas STEP Preparation Textbook (Scale 0–100 · CEFR A2–C1)',
    prepSub2: '8 Chapters · Reading (40%), Structure (30%), Listening (20%), Comp Analysis (10%) & 200 Unique Qs',
    examsSub: 'Twenty Timed STEP Official-Weight Simulation Papers (40 Qs · 65 min each)',
    examsSub2: '800 Unique Bank Questions · 16 Reading + 12 Grammar + 8 Listening + 4 Comp Analysis per Test',
    calcNote: 'No Calculator — Exact 40/30/20/10 ETEC STEP Blueprint (zero negative marking, 0–100 composite scale).',
    minutesPerExam: 65,
    qPerExam: 40,
    multiSplits: [
      { domains: ['Reading Comprehension', 'STEP Exam Strategy & Blueprint'], count: 16, tag: 'Part 1 · Reading Comprehension (16 Qs · 26 min)' },
      { domains: ['Structure & Grammar'], count: 12, tag: 'Part 2 · Structure & Grammar (12 Qs · 16 min)' },
      { domains: ['Listening Comprehension'], count: 8, tag: 'Part 3 · Listening Comprehension Scripts (8 Qs · 14 min)' },
      { domains: ['Compositional Analysis'], count: 4, tag: 'Part 4 · Compositional Analysis (4 Qs · 9 min)' },
    ],
  },
  igcsebio: {
    prefix: 'Cambridge_IGCSE_Biology_0610',
    brandTitle: 'Cambridge IGCSE® Biology (0610)',
    prepSub: 'Complete Cambridge International IGCSE Biology 0610 Preparation Book',
    prepSub2: '8 Syllabus Chapters · Core & Extended Rules, Worked Examples & 200 Unique Practice Qs',
    examsSub: 'Twenty Timed Cambridge 0610 Paper 2 Extended Practice Exams (40 Qs · 45 min each)',
    examsSub2: '800 Unique Bank Questions · All 8 Cambridge 0610 Chapters · Full Mark-Scheme Keys',
    calcNote: 'Calculator Permitted — Strictly Cambridge Assessment International Education (CAIE) 0610 ONLY.',
    minutesPerExam: 45,
    qPerExam: 40,
    splitTagField: false,
  },
  asbio: {
    prefix: 'Cambridge_AS_Biology_9700',
    brandTitle: 'Cambridge International AS Level Biology (9700)',
    prepSub: 'Complete Cambridge International AS Level Biology 9700 Preparation Book',
    prepSub2: '8 Syllabus Chapters (Topics 1–11) · TEM Ultrastructure, Enzymes, Transport & 200 Unique Qs',
    examsSub: 'Twenty Timed Cambridge 9700 Paper 1 AS MCQ Practice Exams (40 Qs · 75 min each)',
    examsSub2: '800 Unique Bank Questions · Topics 1–11 Coverage · Full Examiner Rationales',
    calcNote: 'Calculator Permitted — Strictly Cambridge Assessment International Education (CAIE) 9700 AS ONLY.',
    minutesPerExam: 75,
    qPerExam: 40,
    splitTagField: false,
  },
  a2bio: {
    prefix: 'Cambridge_A2_Biology_9700',
    brandTitle: 'Cambridge International A2 Level Biology (9700)',
    prepSub: 'Complete Cambridge International A2 Level Biology 9700 Preparation Book',
    prepSub2: '8 Syllabus Chapters (Topics 12–19) · Respiration, Homeostasis, Genetics, CRISPR & 200 Unique Qs',
    examsSub: 'Twenty Timed Cambridge 9700 Paper 4 A2 Theory Simulation Exams (40 Qs · 120 min each)',
    examsSub2: '800 Unique Bank Questions · Topics 12–19 Coverage · Full Examiner Rationales',
    calcNote: 'Calculator Permitted — Strictly Cambridge Assessment International Education (CAIE) 9700 A2 ONLY.',
    minutesPerExam: 120,
    qPerExam: 40,
    splitTagField: false,
  },
};

function escHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripTagsToPlain(s) {
  return String(s || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>\s*<p[^>]*>/gi, '\n')
    .replace(/<div[^>]*class=["']cs-en-quote["'][^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&mdash;/g, '—')
    .replace(/&rarr;/g, '→')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function formatTextHtml(s) {
  return escHtml(s).replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
}

function registerFigure(figObj, caption, figMap) {
  if (!figObj || !figObj.type || figObj.type === 'image') return null;
  const sig = JSON.stringify(figObj);
  for (const [k, v] of Object.entries(figMap)) {
    if (v._sig === sig) return k;
  }
  const id = `fig_${Object.keys(figMap).length + 1}`;
  const html = typeof renderFig === 'function' ? renderFig(figObj) : '';
  const isTable = figObj.type === 'table' || /<table\b/i.test(html);
  const svgMatch = !isTable ? html.match(/<svg\b[\s\S]*?<\/svg>/i) : null;
  figMap[id] = {
    id,
    _sig: sig,
    isTable,
    svg: isTable ? '' : (svgMatch ? svgMatch[0] : html),
    caption: caption || figObj.caption || figObj.title || '',
    headers: isTable ? (figObj.headers || []) : [],
    rows: isTable ? (figObj.rows || []) : [],
    hasEmbeddedTitle: /<(?:text|title)\b/i.test(html),
  };
  return id;
}

function buildPrepBook(track, cfg, meta, figMap, pool) {
  const chIds = meta.chapterOrder || [];
  const usedInPrep = new Set();
  const chapters = [];

  chIds.forEach((cid, ci) => {
    const ch = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', track, `${cid}.json`), 'utf8'));
    const intros = [];
    const rules = [];
    const tables = [];
    const chFigs = [];
    const worked = [];

    for (const b of (ch.content && ch.content.blocks) || []) {
      if (b.kind === 'text') {
        const plain = stripTagsToPlain(b.body && b.body.en);
        if (plain) intros.push({ heading: '', body: plain });
      } else if (b.kind === 'cards' && Array.isArray(b.items)) {
        const body = b.items.map((it) => `**${stripTagsToPlain(it.label.en)}:** ${stripTagsToPlain(it.value.en)}`).join('\n');
        rules.push({ style: 'def', label: 'Quick Reference Signals & Tactics', body });
      } else if (b.kind === 'callout') {
        const lbl = stripTagsToPlain(b.label && b.label.en);
        const body = stripTagsToPlain(b.body && b.body.en);
        if (lbl && body) rules.push({ style: b.style || 'def', label: lbl, body });
      } else if (b.kind === 'table') {
        tables.push({
          caption: stripTagsToPlain(b.caption && b.caption.en),
          headers: (b.columns || []).map((c) => stripTagsToPlain(c && c.en)),
          rows: (b.rows || []).map((r) => r.map((cell) => stripTagsToPlain(cell && cell.en))),
        });
      } else if (b.kind === 'figure' && b.figure) {
        const fid = registerFigure(b.figure, stripTagsToPlain(b.caption && b.caption.en), figMap);
        if (fid) chFigs.push({ figId: fid, caption: stripTagsToPlain(b.caption && b.caption.en) });
      } else if (b.kind === 'workedExampleCard') {
        worked.push({
          label: stripTagsToPlain(b.label && b.label.en).replace(/^Worked Example — /, ''),
          problem: stripTagsToPlain(b.problem && b.problem.en),
          solution: stripTagsToPlain(b.solution && b.solution.en),
          figId: null,
        });
      }
    }

    // Draw 25 non-overlapping chapter practice items spaced across Easy / Medium / Hard
    const chPool = pool.filter((q) => q.topic_id === cid);
    const byDiff = ['easy', 'medium', 'hard'].map((d) => chPool.filter((q) => q.difficulty === d));
    const chosen = [];
    const pickFrom = (arr, limit) => {
      const step = Math.max(1, Math.floor(arr.length / Math.max(1, limit)));
      for (let i = 0; i < arr.length && chosen.length < 25; i += step) {
        if (!usedInPrep.has(arr[i].id)) {
          usedInPrep.add(arr[i].id);
          chosen.push(arr[i]);
        }
      }
    };
    pickFrom(byDiff[0], 9);
    pickFrom(byDiff[1], 8);
    pickFrom(byDiff[2], 8);
    for (const q of chPool) {
      if (chosen.length >= 25) break;
      if (!usedInPrep.has(q.id)) {
        usedInPrep.add(q.id);
        chosen.push(q);
      }
    }

    const practiceQuestions = chosen.map((q) => {
      const figId = q.figure ? registerFigure(q.figure, q.figure.title || q.figure.caption, figMap) : null;
      return {
        id: q.id,
        domain: q.domain,
        difficulty: q.difficulty,
        text: stripTagsToPlain(q.text),
        choices: (q.choices || []).map(stripTagsToPlain),
        answer: typeof q.answer === 'number' ? q.answer : 0,
        sol: stripTagsToPlain(q.sol),
        figId,
      };
    });

    chapters.push({
      chNum: ci + 1,
      id: cid,
      title: stripTagsToPlain(ch.title && ch.title.en),
      intros,
      rules,
      tables,
      chFigs,
      worked: worked.slice(0, 4),
      practiceQuestions,
    });
  });

  const remainingPool = pool.filter((q) => !usedInPrep.has(q.id));
  return {
    prepBook: {
      kind: 'prep',
      track,
      title: `${cfg.brandTitle} — Complete Preparation Book`,
      headerTitle: `${cfg.brandTitle}: Complete Preparation Book`,
      subTitle: cfg.prepSub,
      subTitle2: cfg.prepSub2,
      note: '2026–2027 Official Exam Blueprint · Annotated Passages, Grammar Rules & 200 Solved Practice Questions',
      calcNote: cfg.calcNote,
      chapters,
    },
    remainingPool,
  };
}

function buildExamsBook(track, cfg, figMap, remainingPool) {
  const nExams = 20;
  const qPerExam = cfg.qPerExam;
  const diffOrder = { easy: 0, medium: 1, hard: 2 };
  const stridePerm = (arr) => {
    const out = [];
    const stride = 13;
    for (let off = 0; off < stride; off++) {
      for (let i = off; i < arr.length; i += stride) out.push(arr[i]);
    }
    return out;
  };
  const used = new Set();
  const draw = (src, count, tag) => {
    const res = [];
    for (const q of src) {
      if (!used.has(q.id)) {
        used.add(q.id);
        res.push(Object.assign({}, q, tag ? { sectionTag: tag } : {}));
        if (res.length >= count) break;
      }
    }
    if (res.length < count) {
      throw new Error(`[${track}] Insufficient remaining items for exams: ${res.length}/${count}`);
    }
    return res.sort((a, b) => (diffOrder[a.difficulty] ?? 1) - (diffOrder[b.difficulty] ?? 1));
  };

  const exams = [];
  if (Array.isArray(cfg.multiSplits) && cfg.multiSplits.length) {
    const rings = cfg.multiSplits.map((sp) => {
      const domSet = new Set(sp.domains);
      return { sp, ring: stridePerm(remainingPool.filter((q) => domSet.has(q.domain))) };
    });
    for (let m = 1; m <= nExams; m++) {
      let qsRaw = [];
      for (const rObj of rings) {
        qsRaw = qsRaw.concat(draw(rObj.ring, rObj.sp.count, rObj.sp.tag));
      }
      const qs = qsRaw.map((q) => ({
        id: q.id,
        domain: q.domain,
        difficulty: q.difficulty,
        sectionTag: q.sectionTag,
        text: stripTagsToPlain(q.text),
        choices: (q.choices || []).map(stripTagsToPlain),
        answer: typeof q.answer === 'number' ? q.answer : 0,
        sol: stripTagsToPlain(q.sol),
        figId: q.figure ? registerFigure(q.figure, q.figure.title || q.figure.caption, figMap) : null,
      }));
      exams.push({
        examNum: m,
        title: `Model Test ${m}`,
        minutes: cfg.minutesPerExam,
        qCount: qs.length,
        figCount: qs.filter((q) => q.figId).length,
        intro: `${qs.length} questions (16 Reading · 12 Grammar · 8 Listening · 4 Comp Analysis — exact 40/30/20/10 STEP weights) · Suggested time: ${cfg.minutesPerExam} minutes.`,
        questions: qs,
      });
    }
  } else if (cfg.splitTagField) {
    const s1Set = new Set(cfg.sec1Prefix);
    const ring1 = stridePerm(remainingPool.filter((q) => s1Set.has(q.domain)));
    const ring2 = stridePerm(remainingPool.filter((q) => !s1Set.has(q.domain)));
    const half = cfg.sec1Count || Math.floor(qPerExam / 2);
    for (let m = 1; m <= nExams; m++) {
      const qsRaw = draw(ring1, half, cfg.sec1Tag).concat(draw(ring2, qPerExam - half, cfg.sec2Tag));
      const qs = qsRaw.map((q) => ({
        id: q.id,
        domain: q.domain,
        difficulty: q.difficulty,
        sectionTag: q.sectionTag,
        text: stripTagsToPlain(q.text),
        choices: (q.choices || []).map(stripTagsToPlain),
        answer: typeof q.answer === 'number' ? q.answer : 0,
        sol: stripTagsToPlain(q.sol),
        figId: q.figure ? registerFigure(q.figure, q.figure.title || q.figure.caption, figMap) : null,
      }));
      exams.push({
        examNum: m,
        title: `Model Test ${m}`,
        minutes: cfg.minutesPerExam,
        qCount: qs.length,
        figCount: qs.filter((q) => q.figId).length,
        intro: `${qs.length} questions (${half} Part 1 + ${qPerExam - half} Part 2) · Suggested time: ${cfg.minutesPerExam} minutes.`,
        questions: qs,
      });
    }
  } else {
    const ringAll = stridePerm(remainingPool);
    for (let m = 1; m <= nExams; m++) {
      const qs = draw(ringAll, qPerExam, '').map((q) => ({
        id: q.id,
        domain: q.domain,
        difficulty: q.difficulty,
        text: stripTagsToPlain(q.text),
        choices: (q.choices || []).map(stripTagsToPlain),
        answer: typeof q.answer === 'number' ? q.answer : 0,
        sol: stripTagsToPlain(q.sol),
        figId: q.figure ? registerFigure(q.figure, q.figure.title || q.figure.caption, figMap) : null,
      }));
      exams.push({
        examNum: m,
        title: `Model Test ${m}`,
        minutes: cfg.minutesPerExam,
        qCount: qs.length,
        figCount: qs.filter((q) => q.figId).length,
        intro: `${qs.length} discrete-passage Reading & Writing items across Craft/Structure, Info/Ideas, Conventions & Expression · ${cfg.minutesPerExam} minutes.`,
        questions: qs,
      });
    }
  }

  return {
    kind: 'exams',
    track,
    title: `${cfg.brandTitle} — 20 Timed Practice Exams`,
    headerTitle: `${cfg.brandTitle}: 20 Timed Model Tests`,
    subTitle: cfg.examsSub,
    subTitle2: cfg.examsSub2,
    note: 'Authentic R&W & Conventions Simulation · Zero Guessing Penalty · Full 12-Column Answer Keys & Elimination Rationales',
    calcNote: cfg.calcNote,
    exams,
  };
}

function renderFigureHtml(figId, figMap) {
  if (!figId || !figMap[figId]) return '';
  const f = figMap[figId];
  if (f.isTable) {
    let h = '<div class="tbl-wrap">';
    if (f.caption) h += `<div class="tbl-cap">${formatTextHtml(f.caption)}</div>`;
    h += '<table class="data-tbl"><thead><tr>' + (f.headers || []).map((x) => `<th>${formatTextHtml(x)}</th>`).join('') + '</tr></thead><tbody>';
    h += (f.rows || []).map((r) => '<tr>' + r.map((c) => `<td>${formatTextHtml(c)}</td>`).join('') + '</tr>').join('');
    return h + '</tbody></table></div>';
  }
  const showCap = f.caption && !f.hasEmbeddedTitle;
  return `<div class="fig-wrap">${f.svg}${showCap ? `<div class="fig-cap">${escHtml(f.caption)}</div>` : ''}</div>`;
}

function renderQuestionsHtml(questions, keyHeading, figMap, splitSecs) {
  const LTR = ['A', 'B', 'C', 'D'];
  let h = '';
  let lastSec = '';
  questions.forEach((q, qi) => {
    if (splitSecs && q.sectionTag && q.sectionTag !== lastSec) {
      lastSec = q.sectionTag;
      h += `<div class="sec-banner">${escHtml(lastSec)}</div>`;
    }
    const shortChoices = q.choices.every((c) => c.length <= 16);
    h += `<div class="q-item"><div class="q-stem"><span class="q-num">${qi + 1}.</span> ${formatTextHtml(q.text)}</div>`;
    if (q.figId) h += renderFigureHtml(q.figId, figMap);
    h += `<div class="choices ${shortChoices ? 'c4' : 'c2'}">`;
    q.choices.forEach((c, ci) => { h += `<div class="choice"><strong>${LTR[ci]})</strong> ${formatTextHtml(c)}</div>`; });
    h += '</div></div>';
  });
  h += `<div class="ak-section"><div class="h2-bar">${escHtml(keyHeading)}</div><table class="ak-tbl"><thead><tr>`;
  for (let c = 0; c < 6; c++) h += '<th>Q</th><th>Ans</th>';
  h += '</tr></thead><tbody>';
  const rowsCount = Math.ceil(questions.length / 6);
  for (let r = 0; r < rowsCount; r++) {
    h += '<tr>';
    for (let c = 0; c < 6; c++) {
      const ix = r + c * rowsCount;
      if (ix < questions.length) {
        h += `<td class="ak-q">${ix + 1}</td><td class="ak-a">${LTR[questions[ix].answer] || 'A'}</td>`;
      } else {
        h += '<td></td><td></td>';
      }
    }
    h += '</tr>';
  }
  h += '</tbody></table><div class="subhead">Worked Rationales &amp; Eliminations</div>';
  questions.forEach((q, qi) => {
    h += `<div class="keysol"><strong>${qi + 1}. (${LTR[q.answer] || 'A'})</strong> ${formatTextHtml(q.sol)}</div>`;
  });
  return h + '</div>';
}

function buildBookHtml(book, figMap, logoUri) {
  let tocHtml = '<div class="toc-box"><div class="h1-bar">Contents</div>';
  let bodyHtml = '';
  if (book.kind === 'prep') {
    book.chapters.forEach((ch) => {
      tocHtml += `<div class="toc-row"><strong>${escHtml(ch.title)}</strong><span>${ch.rules.length} rules · ${ch.worked.length} worked · ${ch.practiceQuestions.length} Qs</span></div>`;
    });
    tocHtml += '</div>';
    book.chapters.forEach((ch) => {
      bodyHtml += `<div class="chapter-break"><div class="part-pill">${escHtml(book.title.split('—')[0].trim())} · CHAPTER ${ch.chNum}</div><div class="h1-bar">${escHtml(ch.title)}</div>`;
      ch.intros.forEach((intr) => { bodyHtml += `<p class="intro">${formatTextHtml(intr.body)}</p>`; });
      ch.rules.forEach((r) => {
        const cls = r.style === 'warn' ? 'rule-box warn-box' : (r.style === 'pf' ? 'rule-box pf-box' : 'rule-box');
        bodyHtml += `<div class="${cls}"><div class="rule-title">${formatTextHtml(r.label)}</div><div class="rule-body">${formatTextHtml(r.body)}</div></div>`;
      });
      ch.tables.forEach((tbl) => {
        bodyHtml += '<div class="tbl-wrap">' + (tbl.caption ? `<div class="tbl-cap">${escHtml(tbl.caption)}</div>` : '') + '<table class="data-tbl"><thead><tr>' + tbl.headers.map((x) => `<th>${escHtml(x)}</th>`).join('') + '</tr></thead><tbody>' + tbl.rows.map((r) => '<tr>' + r.map((c) => `<td>${escHtml(c)}</td>`).join('') + '</tr>').join('') + '</tbody></table></div>';
      });
      ch.chFigs.forEach((fg) => { bodyHtml += renderFigureHtml(fg.figId, figMap); });
      if (ch.worked.length) {
        bodyHtml += '<div class="subhead">Worked Examples</div>';
        ch.worked.forEach((w, wi) => {
          bodyHtml += `<div class="worked-item"><div class="q-stem"><span class="q-num">${wi + 1}.</span> <span class="worked-lbl">[${escHtml(w.label)}]</span> ${formatTextHtml(w.problem)}</div><div class="sol-box"><strong>Solution.</strong> ${formatTextHtml(w.solution)}</div></div>`;
        });
      }
      bodyHtml += `<div class="subhead">Chapter ${ch.chNum} Practice Set (${ch.practiceQuestions.length} Questions)</div>` + renderQuestionsHtml(ch.practiceQuestions, `Answer Key: Chapter ${ch.chNum}`, figMap, false) + '</div>';
    });
  } else {
    book.exams.forEach((ex) => {
      tocHtml += `<div class="toc-row"><strong>${escHtml(ex.title)}</strong><span>${ex.qCount} Qs · ${ex.minutes} min · ${ex.figCount} data figs</span></div>`;
    });
    tocHtml += '</div>';
    book.exams.forEach((ex) => {
      bodyHtml += `<div class="chapter-break"><div class="h1-bar">${escHtml(ex.title)}</div><p class="intro">${escHtml(ex.intro)}</p>` + renderQuestionsHtml(ex.questions, `Answer Key: ${ex.title}`, figMap, ex.questions.some((q) => Boolean(q.sectionTag))) + '</div>';
    });
  }

  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${escHtml(book.title)}</title><style>
@page{size:A4;margin:20mm 16mm 18mm 16mm}
*{box-sizing:border-box}
body{margin:0;font-family:"Calibri","Segoe UI",Arial,sans-serif;color:#1F2937;font-size:10pt;line-height:1.42;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.cover{page-break-after:always;min-height:245mm;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:20mm 12mm;border:2.5px solid #1B2A4A;border-radius:10px;background:linear-gradient(180deg,#fff 0%,#fffaf4 100%)}
.cover-logo{width:128px;height:auto;margin-bottom:14px}
.brand-name{font-size:26pt;font-weight:800;color:#F28C28;margin-bottom:8px}
.title-main{font-size:25pt;font-weight:800;color:#1B2A4A;line-height:1.18;margin:4px 0 8px}
.title-sub{font-size:13pt;font-weight:700;color:#334155;margin-bottom:12px;max-width:520px}
.title-bar{background:#1B2A4A;color:#fff;font-weight:700;font-size:9.6pt;padding:9px 18px;border-radius:6px;border-bottom:3px solid #F28C28;margin:8px 0 22px}
.cover-author{font-size:13pt;font-weight:700;color:#1B2A4A;font-style:italic;margin-top:10px}
.cover-note{font-size:9.3pt;color:#4B5563;max-width:480px;margin-top:22px;border-top:1.5px solid #F28C28;padding-top:10px}
.toc-box{margin-bottom:14px}.toc-row{display:flex;justify-content:space-between;gap:12px;padding:5px 8px;border-bottom:1px solid #E5E7EB;font-size:9.4pt}.toc-row strong{color:#1B2A4A}.toc-row span{color:#4B5563;font-size:8.6pt;white-space:nowrap}
.chapter-break{page-break-before:always}
.part-pill{display:inline-block;background:#F28C28;color:#fff;font-weight:800;font-size:8pt;padding:3px 10px;border-radius:4px;margin-bottom:5px}
.h1-bar{font-size:15pt;font-weight:800;color:#1B2A4A;border-bottom:2.5px solid #F28C28;padding-bottom:4px;margin:4px 0 10px;page-break-after:avoid}
.h2-bar{font-size:12pt;font-weight:800;color:#1B2A4A;border-left:4px solid #F28C28;padding:2px 0 2px 9px;margin:12px 0 8px;page-break-after:avoid}
.subhead{font-size:10.8pt;font-weight:800;color:#1B2A4A;margin:11px 0 6px;page-break-after:avoid}
.sec-banner{background:#1B2A4A;color:#fff;font-weight:700;font-size:9.4pt;padding:5px 10px;border-left:4px solid #F28C28;margin:11px 0 8px;page-break-after:avoid}
.intro{color:#374151;font-size:9.6pt;margin:4px 0 9px}
.rule-box{background:#FFF4E8;border-left:4px solid #F28C28;padding:7px 11px;margin:6px 0;border-radius:4px;break-inside:avoid}
.warn-box{background:#FEF2F2;border-left-color:#DC2626}.pf-box{background:#F0FDF4;border-left-color:#15803D}
.rule-title{font-weight:800;color:#1B2A4A;font-size:9.8pt;margin-bottom:2px}.rule-body{font-size:9.2pt;color:#1F2937}
.tbl-wrap{margin:7px 0 11px;break-inside:avoid}.tbl-cap{font-weight:700;font-size:9pt;color:#1B2A4A;margin-bottom:4px}
.data-tbl{width:100%;border-collapse:collapse;font-size:8.6pt}.data-tbl th{background:#1B2A4A;color:#fff;padding:4px 6px;border:1px solid #CBD5E1;text-align:left}.data-tbl td{padding:4px 6px;border:1px solid #CBD5E1;vertical-align:top}.data-tbl tr:nth-child(even) td{background:#F8FAFC}
.fig-wrap{margin:5px 0 7px;text-align:center;break-inside:avoid}.fig-wrap svg{max-width:85%;height:auto;display:block;margin:0 auto}.fig-cap{font-size:8.4pt;color:#4B5563;margin-top:3px}
.worked-item,.q-item{margin:7px 0 9px;break-inside:avoid}.q-stem{font-size:9.8pt;margin-bottom:4px}.q-num{font-weight:800;color:#1B2A4A}.worked-lbl{font-size:8.6pt;font-weight:700;color:#B45309;margin-right:4px}
.choices{display:grid;gap:3px 12px;margin-left:14px;font-size:9.4pt}.choices.c4{grid-template-columns:repeat(4,minmax(0,1fr))}.choices.c2{grid-template-columns:repeat(2,minmax(0,1fr))}
.sol-box{background:#EEF5F4;border-left:3.5px solid #0F766E;padding:6px 9px;border-radius:4px;margin:4px 0 6px 12px;font-size:9pt;color:#1E293B}
.ak-section{page-break-before:always}.ak-tbl{width:100%;border-collapse:collapse;margin:6px 0 10px;font-size:8.6pt;break-inside:avoid}
.ak-tbl th{background:#1B2A4A;color:#fff;text-align:center;padding:4px;border:1px solid #CBD5E1}.ak-tbl td{text-align:center;padding:3px 4px;border:1px solid #CBD5E1}
.ak-tbl td.ak-q{font-weight:700;background:#F8FAFC;color:#1B2A4A}.ak-tbl td.ak-a{font-weight:700;color:#0F766E}
.keysol{font-size:8.8pt;margin:3px 0;padding:3px 8px;background:#F8FAFC;border-left:2.5px solid #CBD5E1;break-inside:avoid}.keysol strong{color:#1B2A4A}
</style></head><body>
<div class="cover"><img class="cover-logo" src="${logoUri}" alt="ClipSAT"><div class="brand-name">ClipSAT</div><div class="title-main">${escHtml(book.title)}</div><div class="title-sub">${escHtml(book.subTitle)}</div><div class="title-bar">${escHtml(book.subTitle2)}</div><div class="cover-author">Mr Mohamed Abdallah</div><div class="cover-note">${escHtml(book.note)}</div></div>
${tocHtml}${bodyHtml}</body></html>`;
}

async function main() {
  fs.mkdirSync(TMP_DIR, { recursive: true });
  const logoUri = 'data:image/png;base64,' + fs.readFileSync(path.join(ROOT, 'icon-512.png')).toString('base64');
  const SANDBOX_CHROMIUM = process.env.PLAYWRIGHT_CHROME_PATH || '/opt/pw-browsers/chromium';
  const browser = await chromium.launch(fs.existsSync(SANDBOX_CHROMIUM) ? { headless: true, executablePath: SANDBOX_CHROMIUM } : { headless: true });

  const onlyArg = process.argv.find((a) => a.startsWith('--only='));
  const onlySet = onlyArg ? new Set(onlyArg.slice(7).split(',').map((s) => s.trim()).filter(Boolean)) : null;

  try {
    for (const [track, cfg] of Object.entries(TRACK_CONFIGS)) {
      if (onlySet && !onlySet.has(track)) continue;
      const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', track, '_meta.json'), 'utf8'));
      const pool = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data', `${track}.json`), 'utf8')).pool || [];
      const figMap = {};
      const { prepBook, remainingPool } = buildPrepBook(track, cfg, meta, figMap, pool);
      const examsBook = buildExamsBook(track, cfg, figMap, remainingPool);
      fs.writeFileSync(path.join(TMP_DIR, `${track}.json`), JSON.stringify({ track, cfg, prepBook, examsBook, figMap }), 'utf8');

      const outDir = path.join(ROOT, 'public', 'downloads', track, 'bank-packs');
      fs.mkdirSync(outDir, { recursive: true });
      for (const [bookObj, suffix] of [[prepBook, 'Preparation_Book_ClipSAT'], [examsBook, '20_Practice_Exams_ClipSAT']]) {
        const htmlPath = path.join(TMP_DIR, `${cfg.prefix}_${suffix}.html`);
        const pdfPath = path.join(outDir, `${cfg.prefix}_${suffix}.pdf`);
        fs.writeFileSync(htmlPath, buildBookHtml(bookObj, figMap, logoUri), 'utf8');
        const page = await browser.newPage();
        await page.goto('file://' + htmlPath, { waitUntil: 'load', timeout: 120000 });
        await page.pdf({
          path: pdfPath,
          format: 'A4',
          printBackground: true,
          displayHeaderFooter: true,
          headerTemplate: `<div style="width:100%;font-family:Calibri,Arial,sans-serif;font-size:8.5px;padding:0 16mm 3px;border-bottom:1.2px solid #F28C28;display:flex;justify-content:space-between;align-items:center;"><span><img src="${logoUri}" style="height:12px;vertical-align:middle;margin-right:4px"/><strong style="color:#F28C28;">ClipSAT</strong> <span style="color:#1B2A4A;"> | ${escHtml(bookObj.headerTitle)}</span></span><span style="color:#1B2A4A;font-style:italic;">Mr Mohamed Abdallah</span></div>`,
          footerTemplate: `<div style="width:100%;text-align:center;font-family:Calibri,Arial,sans-serif;font-size:8px;color:#6B7280;">ClipSAT &copy; Mr Mohamed Abdallah &nbsp;&middot;&nbsp; Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>`,
          margin: { top: '20mm', bottom: '18mm', left: '16mm', right: '16mm' },
        });
        await page.close();
        console.log(`✓ PDF rendered: ${track}/bank-packs/${path.basename(pdfPath)} (${(fs.statSync(pdfPath).size / (1024 * 1024)).toFixed(2)} MB)`);
      }
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
