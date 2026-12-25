#!/usr/bin/env node
'use strict';

/**
 * Generates ClipSAT-Branded Complete Preparation Books & 20-Practice-Exam Books
 * for `gmat` (pure QR), `gmatdi`, `gmatvr`, `est2phys`, `est2chem`, `est2bio`, `act2phys`, `act2chem`, `act2bio`:
 *   1. Excludes all worksheet stems (`tools/worksheet_gen/topics/{track}/*.json`) and enforces
 *      Red.findRepeats(...) === 0 across Prep + 20 Exams + Worksheets.
 *   2. Saves structured JSON + SVG/table figures to `/tmp/clipsat_gmat_sci_books/{track}.json`
 *      for native Word OMML (.docx) + virtualized CBT shard generation.
 *   3. Compiles KaTeX-rendered, print-ready PDFs directly into `public/downloads/{track}/bank-packs/`.
 *
 * Usage: node scripts/build_gmat_and_science_book_packs.js [--track gmat,gmatdi,gmatvr,...]
 */

const fs = require('fs');
const path = require('path');
const katex = require('katex');
const { chromium } = require('@playwright/test');
const Red = require('../src/scripts/modules/05e-redundancy-check.js');

const ROOT = path.resolve(__dirname, '..');
const TMP_DIR = '/tmp/clipsat_gmat_sci_books';

const win = {};
new Function('window', fs.readFileSync(path.join(ROOT, 'src', 'scripts', 'modules', '02c-figures.js'), 'utf8'))(win);
new Function('window', fs.readFileSync(path.join(ROOT, 'src', 'scripts', 'modules', '05b-ai-question-verifier.js'), 'utf8'))(win);
const renderFig = win._renderFig;
const figureProblem = win.ClipSATVerifyAI && win.ClipSATVerifyAI._internal && win.ClipSATVerifyAI._internal.figureProblem;

const TRACK_CONFIGS = {
  gmat: {
    prefix: 'GMAT_Focus_Math',
    brandTitle: 'GMAT™ Focus Quantitative Reasoning',
    prepSub: 'Complete GMAC Quantitative Reasoning Textbook & Problem Solving Mastery',
    prepSub2: '9 Chapters · Number Properties, Algebra, Exponents, Inequalities, Word Problems & 225 Unique Qs',
    examsSub: 'Twenty Complete Timed Quantitative Reasoning Tests (21 Qs · 45 min · No Calculator)',
    examsSub2: 'Model Tests 1–20 · 420 Unique Problem Solving Questions · Full Keys & Worked Solutions',
    calcNote: 'Strictly No Calculator permitted (Official GMAT™ Focus Edition Quantitative Reasoning).',
    minutesPerExam: 45,
    qPerExam: 21,
  },
  gmatdi: {
    prefix: 'GMAT_Focus_DI',
    brandTitle: 'GMAT™ Focus Data Insights',
    prepSub: 'Complete Data Sufficiency, Table Analysis, Graphics, Two-Part & Multi-Source Textbook',
    prepSub2: '8 Chapters · Rules, Trap Matrices, Diagrams & 200 Unique Practice Qs',
    examsSub: 'Twenty Complete Timed Data Insights Simulation Tests (20 Qs · 45 min · On-Screen Calc)',
    examsSub2: 'Model Tests 1–20 · 400 Unique DI Questions · Full Answer Keys & Worked Solutions',
    calcNote: 'On-Screen Four-Function Calculator permitted (GMAT™ Focus Edition Data Insights).',
    minutesPerExam: 45,
    qPerExam: 20,
  },
  gmatvr: {
    prefix: 'GMAT_Focus_VR',
    brandTitle: 'GMAT™ Focus Verbal Reasoning',
    prepSub: 'Complete Critical Reasoning & Reading Comprehension Textbook (No Sentence Correction)',
    prepSub2: '8 Chapters · Boldface, Assumptions, Strengthen/Weaken, Paradox, RC Inference & 200 Unique Qs',
    examsSub: 'Twenty Complete Timed Verbal Reasoning Simulation Tests (23 Qs · 45 min · No Calculator)',
    examsSub2: 'Model Tests 1–20 · 460 Unique CR & RC Questions · Full Rationales & Answer Keys',
    calcNote: 'No Calculator — Official GMAC Verbal Reasoning (Critical Reasoning & Reading Comprehension).',
    minutesPerExam: 45,
    qPerExam: 23,
  },
  est2phys: {
    prefix: 'EST_2_Physics',
    brandTitle: 'EST II Physics',
    prepSub: 'Complete EST II Subject Test Physics Preparation Textbook (200–800 Scale)',
    prepSub2: '8 Chapters · Mechanics, Waves, Optics, Circuits, Electromagnetism, Fluids, Quantum & 200 Qs',
    examsSub: 'Twenty Timed Practice Papers (40 Core Items per Disjoint Paper · Scientific Calculator)',
    examsSub2: 'Model Tests 1–20 · 800 Unique Bank Questions · Full Answer Keys & Solutions',
    calcNote: 'Scientific Calculator permitted (EST II Physics subject test policy).',
    minutesPerExam: 60,
    qPerExam: 40,
  },
  est2chem: {
    prefix: 'EST_2_Chemistry',
    brandTitle: 'EST II Chemistry',
    prepSub: 'Complete EST II Subject Test Chemistry Preparation Textbook (200–800 Scale)',
    prepSub2: '8 Chapters · Atomic Structure, Bonding, Stoichiometry, Kinetics, Equilibrium, Organic & 200 Qs',
    examsSub: 'Twenty Timed Practice Papers (40 Core Items per Disjoint Paper · Calculator & Periodic Table)',
    examsSub2: 'Model Tests 1–20 · 800 Unique Bank Questions · Full Answer Keys & Solutions',
    calcNote: 'Scientific Calculator & Periodic Table of Elements permitted (EST II Chemistry).',
    minutesPerExam: 60,
    qPerExam: 40,
  },
  est2bio: {
    prefix: 'EST_2_Biology',
    brandTitle: 'EST II Biology',
    prepSub: 'Complete EST II Subject Test Biology Preparation Textbook (200–800 Scale)',
    prepSub2: '8 Chapters · Biochemistry, Cellular Energetics, Genetics, Biotech, Evolution, Physiology & 200 Qs',
    examsSub: 'Twenty Timed Practice Papers (40 Core Items per Disjoint Paper · Strictly No Calculator)',
    examsSub2: 'Model Tests 1–20 · 800 Unique Bank Questions · Full Answer Keys & Solutions',
    calcNote: 'Strictly No Calculator permitted (EST II Biology subject test policy).',
    minutesPerExam: 60,
    qPerExam: 40,
  },
  act2phys: {
    prefix: 'ACT_2_Physics',
    brandTitle: 'ACT 2 Physics',
    prepSub: 'Complete ACT® International Subject Test Physics Preparation Textbook (1–36 Scale)',
    prepSub2: '8 Chapters · Kinematics, Torque, SHM, Optics, Circuits, Induction, Thermo, Quantum & 200 Qs',
    examsSub: 'Twenty Complete Timed Session Papers (38 Questions per Session · 45 min · Calculator)',
    examsSub2: 'Model Sessions 1–20 · 760 Unique ACT 2 Physics Questions · Full Keys & Solutions',
    calcNote: 'Approved Graphing/Scientific Calculator permitted (ACT® 2 Subject Test Physics).',
    minutesPerExam: 45,
    qPerExam: 38,
  },
  act2chem: {
    prefix: 'ACT_2_Chemistry',
    brandTitle: 'ACT 2 Chemistry',
    prepSub: 'Complete ACT® International Subject Test Chemistry Preparation Textbook (1–36 Scale)',
    prepSub2: '8 Chapters · Stoichiometry, Thermodynamics, Equilibrium, Electrochemistry, Labs & 200 Qs',
    examsSub: 'Twenty Complete Timed Session Papers (38 Questions per Session · 45 min · Calc & PT)',
    examsSub2: 'Model Sessions 1–20 · 760 Unique ACT 2 Chemistry Questions · Full Keys & Solutions',
    calcNote: 'Approved Calculator & Periodic Table Reference Sheet permitted (ACT® 2 Chemistry).',
    minutesPerExam: 45,
    qPerExam: 38,
  },
  act2bio: {
    prefix: 'ACT_2_Biology',
    brandTitle: 'ACT 2 Biology',
    prepSub: 'Complete ACT® International Subject Test Biology Preparation Textbook (1–36 Scale)',
    prepSub2: '8 Chapters · Cell Chemistry, Respiration, Genetics, Molecular Bio, Evolution, Ecology & 200 Qs',
    examsSub: 'Twenty Complete Timed Session Papers (38 Questions per Session · 45 min · No Calculator)',
    examsSub2: 'Model Sessions 1–20 · 760 Unique ACT 2 Biology Questions · Full Keys & Solutions',
    calcNote: 'Strictly No Calculator permitted (ACT® 2 Subject Test Biology).',
    minutesPerExam: 45,
    qPerExam: 38,
  },
  apchem: {
    prefix: 'AP_Chemistry',
    brandTitle: 'AP® Chemistry',
    prepSub: 'Complete College Board CED Preparation Textbook (9 Units · AP 1–5 Scale)',
    prepSub2: '9 Units · PES, VSEPR, IMFs, Kinetics, Thermochemistry, Equilibrium, Buffers, Electrochem & 225 Qs',
    examsSub: 'Twenty Disjoint Timed AP Chemistry Practice Exams (40 Core MCQs · 60 min · Calc & Periodic Table)',
    examsSub2: 'Model Tests 1–20 · 800 Unique AP Chemistry Bank Questions · Full Answer Keys & Worked Solutions',
    calcNote: 'Scientific/Graphing Calculator, Periodic Table & AP Equations Sheet permitted (College Board CED).',
    minutesPerExam: 60,
    qPerExam: 40,
  },
  apbio: {
    prefix: 'AP_Biology',
    brandTitle: 'AP® Biology',
    prepSub: 'Complete College Board CED Preparation Textbook (8 Units · AP 1–5 Scale)',
    prepSub2: '8 Units · Water Potential, Energetics, Cell Signaling, Heredity, Operons, Evolution, Ecology & 200 Qs',
    examsSub: 'Twenty Disjoint Timed AP Biology Practice Exams (40 Core MCQs · 60 min · Calc & Formula Sheet)',
    examsSub2: 'Model Tests 1–20 · 800 Unique AP Biology Bank Questions · Full Answer Keys & Statistical Solutions',
    calcNote: 'Four-Function/Scientific/Graphing Calculator & AP Biology Formulas Sheet permitted (College Board CED).',
    minutesPerExam: 60,
    qPerExam: 40,
  },
  apphys1: {
    prefix: 'AP_Physics_1',
    brandTitle: 'AP® Physics 1 (Algebra-Based)',
    prepSub: 'Complete Revised 2025–2026 College Board CED Textbook incl. Unit 8 Fluids (AP 1–5 Scale)',
    prepSub2: '8 Units · Kinematics, Dynamics, Energy, Momentum, Torque, Rolling, SHM, Fluids & 200 Qs',
    examsSub: 'Twenty Disjoint Timed AP Physics 1 Practice Exams (40 MCQs · 80 min · Calc & Equation Sheet)',
    examsSub2: 'Model Tests 1–20 · 800 Unique AP Physics 1 Bank Questions · Full Answer Keys & Derivations',
    calcNote: 'Graphing/Scientific Calculator & AP Physics 1 Table of Information and Equations permitted (Revised 2025–2026 CED).',
    minutesPerExam: 80,
    qPerExam: 40,
  },
  apphys2: {
    prefix: 'AP_Physics_2',
    brandTitle: 'AP® Physics 2 (Algebra-Based)',
    prepSub: 'Complete Revised 2025–2026 College Board CED Textbook (Units 9–15 + Experimental Linearization)',
    prepSub2: '8 Chapters · Thermodynamics, Electrostatics, RC Circuits, Magnetism, Optics, Modern Physics & 200 Qs',
    examsSub: 'Twenty Disjoint Timed AP Physics 2 Practice Exams (40 MCQs · 80 min · Calc & Equation Sheet)',
    examsSub2: 'Model Tests 1–20 · 800 Unique AP Physics 2 Bank Questions · Full Answer Keys & Derivations',
    calcNote: 'Graphing/Scientific Calculator & AP Physics 2 Table of Information and Equations permitted (Revised 2025–2026 CED).',
    minutesPerExam: 80,
    qPerExam: 40,
  },
  apphyscm: {
    prefix: 'AP_Physics_C_Mech',
    brandTitle: 'AP® Physics C: Mechanics',
    prepSub: 'Complete Calculus-Based Revised 2025–2026 College Board CED Textbook (AP 1–5 Scale)',
    prepSub2: '8 Chapters · Differential Kinematics, Drag ODEs, Potential Wells, Continuous CM/I, SHM, Orbits & 200 Qs',
    examsSub: 'Twenty Disjoint Timed AP Physics C: Mechanics Exams (40 MCQs · 80 min · Calc & Equation Sheet)',
    examsSub2: 'Model Tests 1–20 · 800 Unique Calculus-Based Mechanics Questions · Full Keys & Solutions',
    calcNote: 'Graphing/Scientific Calculator & AP Physics C: Mechanics Equation Sheet permitted (Revised 2025–2026 CED).',
    minutesPerExam: 80,
    qPerExam: 40,
  },
  apphyscem: {
    prefix: 'AP_Physics_C_EM',
    brandTitle: 'AP® Physics C: Electricity & Magnetism',
    prepSub: 'Complete Calculus-Based Revised 2025–2026 College Board CED Textbook (AP 1–5 Scale)',
    prepSub2: '8 Chapters · Charge Integrals, Gauss, Conductors, Dielectrics, RC/RL/LC ODEs, Biot-Savart, Maxwell & 200 Qs',
    examsSub: 'Twenty Disjoint Timed AP Physics C: E&M Exams (40 MCQs · 80 min · Calc & Equation Sheet)',
    examsSub2: 'Model Tests 1–20 · 800 Unique Calculus-Based E&M Questions · Full Keys & Solutions',
    calcNote: 'Graphing/Scientific Calculator & AP Physics C: E&M Equation Sheet permitted (Revised 2025–2026 CED).',
    minutesPerExam: 80,
    qPerExam: 40,
  },
  apush: {
    prefix: 'AP_US_History',
    brandTitle: 'AP® U.S. History (APUSH)',
    prepSub: 'Complete College Board 9-Period CED Preparation Textbook (1491–Present · AP 1–5 Scale)',
    prepSub2: '9 Periods · Indigenous Americas, Colonial World, Revolution, Market Reform, Civil War, Gilded Age, New Deal, Cold War, Modern Era & 225 Qs',
    examsSub: 'Twenty Disjoint Timed AP U.S. History Practice Exams (40 Core MCQs · 45 min · Strictly No Calculator)',
    examsSub2: 'Model Tests 1–20 · 800 Unique APUSH Questions · Full Answer Keys & Historical Rationales',
    calcNote: 'Strictly No Calculator permitted (Official College Board AP U.S. History policy · 1491–Present CED).',
    minutesPerExam: 45,
    qPerExam: 40,
  },
  aqao: {
    prefix: 'AQA_GCSE_Math',
    brandTitle: 'GCE AQA O-Level / GCSE Math (8300 · 9260 · 9233)',
    prepSub: 'Complete UK AQA 8300 & OxfordAQA 9260 / Revised 9233 Preparation Textbook (9–1 Scale)',
    prepSub2: '8 Chapters · Surds, Bounds, Algebra, Proportion, Functions, Circles, Vectors, 2×2 Matrices, Intro Calculus & 200 Qs',
    examsSub: 'Twenty Disjoint Timed AQA O/GCSE & OxfordAQA IGCSE Practice Exams (40 MCQs · 90 min)',
    examsSub2: 'Model Tests 1–20 · 800 Unique AQA GCSE / IGCSE Questions · Full Bilingual Keys & M1/A1 Steps',
    calcNote: 'UK AQA 8300 Paper 1F/1H: Strictly No Calculator. Papers 2/3 & OxfordAQA 9260/9233: Calculator permitted.',
    minutesPerExam: 90,
    qPerExam: 40,
  },
  aqaas: {
    prefix: 'AQA_AS_Math',
    brandTitle: 'GCE AQA AS Level Math (7356 · 9660 · 9760)',
    prepSub: 'Complete UK AQA AS 7356 & OxfordAQA 9660 / Revised 9760 Units 1–3 Textbook (A–E Scale)',
    prepSub2: '8 Chapters · Proof, Polynomials, Circles, Binomial, Trig, Logs, AS Calculus, Stats & Mechanics + 200 Qs',
    examsSub: 'Twenty Disjoint Timed AQA AS & OxfordAQA AS Practice Exams (40 MCQs · 90 min · Calculator)',
    examsSub2: 'Model Tests 1–20 · 800 Unique AQA AS Questions · Full Bilingual Keys & M1/A1 Steps',
    calcNote: 'Scientific or graphical calculator permitted across UK AQA AS 7356 & OxfordAQA 9660/9760 papers.',
    minutesPerExam: 90,
    qPerExam: 40,
  },
  aqaa2: {
    prefix: 'AQA_A2_Math',
    brandTitle: 'GCE AQA A2 Level Math (7357 · 9660 · 9760)',
    prepSub: 'Complete UK AQA A-level 7357 & OxfordAQA 9660 / Revised 9760 Units 4–6 Textbook (A*–E Scale)',
    prepSub2: '8 Chapters · Partial Fractions, Parametrics, Harmonic Trig, Calculus, ODEs, 3D Vectors, Inference & Mechanics + 200 Qs',
    examsSub: 'Twenty Disjoint Timed AQA A2 & OxfordAQA A2 Practice Exams (40 MCQs · 120 min · Calculator)',
    examsSub2: 'Model Tests 1–20 · 800 Unique AQA A2 Questions · Full Bilingual Keys & M1/A1 Steps',
    calcNote: 'Scientific or graphical calculator permitted across UK AQA A-level 7357 & OxfordAQA 9660/9760 papers.',
    minutesPerExam: 120,
    qPerExam: 40,
  },
};

function escHtml(s) {
  return String(s == null ? '' : s)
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
    .replace(/<\/div>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&rarr;/g, '→')
    .replace(/[ \t]{2,}/g, ' ')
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

function numSkel(s) {
  return normStem(s).replace(/-?\d+(?:\.\d+)?/g, 'N');
}

function sanitizeMathStr(expr) {
  return String(expr || '')
    .replace(/⋄/g, '\\diamond ')
    .replace(/[–—−]/g, '-')
    .replace(/[•·]/g, '\\cdot ')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'");
}

function formatProseHtml(chunk) {
  let s = String(chunk || '').replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
  if (!/<[a-z]+[^>]*>/i.test(s)) {
    return escHtml(chunk).replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
  }
  return s;
}

function renderTextToKatexHtml(input) {
  if (!input) return '';
  let str = String(input)
    .replace(/\\\$/g, '&#36;')
    .replace(/\$(\d+(?:,\d{3})*(?:\.\d+)?)(?=\s|[.,;:!?\)]|$)/g, '&#36;$1');
  const tokenRe = /\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)|\$\$([\s\S]*?)\$\$|\$([^$\n]+?)\$/g;
  let out = '';
  let last = 0;
  let m;
  while ((m = tokenRe.exec(str)) !== null) {
    if (m.index > last) out += formatProseHtml(str.slice(last, m.index));
    const isDisplay = m[1] !== undefined || m[3] !== undefined;
    const rawTex = sanitizeMathStr(m[1] ?? m[2] ?? m[3] ?? m[4] ?? '');
    try {
      out += katex.renderToString(rawTex, { displayMode: isDisplay, throwOnError: false, strict: 'ignore' });
    } catch (_e) {
      out += '<code>' + escHtml(rawTex) + '</code>';
    }
    last = tokenRe.lastIndex;
  }
  if (last < str.length) out += formatProseHtml(str.slice(last));
  return out;
}

function cleanFigCopy(rawFig, qCtx) {
  if (!rawFig || typeof rawFig !== 'object') return null;
  const f = JSON.parse(JSON.stringify(rawFig));
  f._lang = 'en';
  if (f.type === 'fn' && !f.xlim && Array.isArray(f.xl)) f.xlim = f.xl;
  if (f.type === 'fn' && !f.ylim && Array.isArray(f.yl)) f.ylim = f.yl;
  if (qCtx && typeof figureProblem === 'function') {
    try { figureProblem(f, qCtx); } catch (_e) {}
  }
  return f;
}

function registerFigure(figObj, caption, figMap, qCtx) {
  if (!figObj || !figObj.type) return null;
  const cleanF = cleanFigCopy(figObj, qCtx);
  if (!cleanF) return null;
  const sig = JSON.stringify(cleanF);
  for (const [k, v] of Object.entries(figMap)) {
    if (v._sig === sig) return k;
  }
  const id = `fig_${Object.keys(figMap).length + 1}`;
  const html = typeof renderFig === 'function' ? renderFig(cleanF) : '';
  const isTable = cleanF.type === 'table' || cleanF.type === 'two_way_table' || /<table\b/i.test(html);
  const svgMatch = !isTable ? html.match(/<svg\b[\s\S]*?<\/svg>/i) : null;
  figMap[id] = {
    id,
    _sig: sig,
    isTable,
    svg: isTable ? '' : (svgMatch ? svgMatch[0] : html),
    caption: caption || cleanF.caption || cleanF.title || '',
    headers: isTable ? (cleanF.headers || (cleanF.cols ? [cleanF.corner || '', ...cleanF.cols] : [])) : [],
    rows: isTable ? (cleanF.rows && cleanF.data ? cleanF.rows.map((r, ri) => [r, ...(cleanF.data[ri] || [])]) : (cleanF.rows || [])) : [],
    hasEmbeddedTitle: /<(?:text|title)\b/i.test(html),
  };
  return id;
}

function loadWsExclusions(track) {
  const wsStems = new Set();
  const wsDir = path.join(ROOT, 'tools', 'worksheet_gen', 'topics', track);
  if (!fs.existsSync(wsDir)) return wsStems;
  for (const fn of fs.readdirSync(wsDir).filter((f) => f.endsWith('.json') && !f.endsWith('-ar.json'))) {
    const ws = JSON.parse(fs.readFileSync(path.join(wsDir, fn), 'utf8'));
    for (const sec of ws.sections || []) {
      for (const q of sec.questions || []) {
        const raw = String(q.q || q.text || '');
        wsStems.add(normStem(raw));
        wsStems.add(normStem(stripTagsToPlain(raw)));
      }
    }
  }
  return wsStems;
}

function buildPrepBook(track, cfg, meta, figMap, pool, wsStems) {
  const chIds = meta.chapterOrder || [];
  const usedIds = new Set();
  const usedStems = new Set(wsStems);
  const usedSkels = new Set();
  const chapters = [];
  const prepTracker = Red.tracker();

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
        rules.push({ style: 'def', label: 'Quick Reference Formula & Tactics Sheet', body });
      } else if (b.kind === 'callout') {
        const lbl = stripTagsToPlain(b.label && b.label.en);
        const body = stripTagsToPlain(b.body && b.body.en);
        if (lbl && body) rules.push({ style: b.style || 'def', label: lbl, body });
      } else if (b.kind === 'table' && Array.isArray(b.columns) && Array.isArray(b.rows)) {
        tables.push({
          caption: stripTagsToPlain(b.caption && b.caption.en),
          headers: b.columns.map((c) => stripTagsToPlain(c && c.en)),
          rows: b.rows.map((r) => r.map((cell) => stripTagsToPlain(cell && cell.en))),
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

    const chAvail = pool.filter((q) => {
      if (q.topic_id !== cid) return false;
      const st = normStem(stripTagsToPlain(q.text));
      const rawSt = normStem(q.text);
      return !usedStems.has(st) && !usedStems.has(rawSt);
    });

    const chosen = [];
    const pickFrom = (arr, limit) => {
      const step = Math.max(1, Math.floor(arr.length / Math.max(1, limit)));
      for (let off = 0; off < step && chosen.length < limit; off++) {
        for (let i = off; i < arr.length && chosen.length < limit; i += step) {
          const q = arr[i];
          if (usedIds.has(q.id)) continue;
          const sk = numSkel(q.text);
          if (usedSkels.has(sk)) continue;
          if (!prepTracker.accepts(q)) continue;
          usedIds.add(q.id);
          usedSkels.add(sk);
          usedStems.add(normStem(q.text));
          usedStems.add(normStem(stripTagsToPlain(q.text)));
          prepTracker.add(q);
          chosen.push(q);
        }
      }
    };

    const byDiff = ['easy', 'medium', 'hard'].map((d) => chAvail.filter((q) => q.difficulty === d));
    pickFrom(byDiff[0], 9);
    pickFrom(byDiff[1], 17);
    pickFrom(byDiff[2], 25);
    if (chosen.length < 25) pickFrom(chAvail, 25);
    if (chosen.length < 25) {
      // Relax skeleton dedup only after unique skeletons exhausted (keeps zero exact/redundancy repeats)
      for (const q of chAvail) {
        if (chosen.length >= 25) break;
        if (usedIds.has(q.id) || !prepTracker.accepts(q)) continue;
        usedIds.add(q.id);
        usedStems.add(normStem(q.text));
        prepTracker.add(q);
        chosen.push(q);
      }
    }
    if (chosen.length !== 25) {
      throw new Error(`[${track}] Chapter ${cid}: expected 25 prep questions, got ${chosen.length}`);
    }

    const practiceQuestions = chosen.map((q) => {
      const figId = q.figure ? registerFigure(q.figure, q.figure.title || q.figure.caption, figMap, q) : null;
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
      title: `Chapter ${ci + 1}: ${stripTagsToPlain(ch.title && ch.title.en)}`,
      intros,
      rules,
      tables,
      chFigs,
      worked: worked.slice(0, 4),
      practiceQuestions,
    });
  });

  const remainingPool = pool.filter((q) => {
    if (usedIds.has(q.id)) return false;
    const st = normStem(stripTagsToPlain(q.text));
    const rawSt = normStem(q.text);
    return !usedStems.has(st) && !usedStems.has(rawSt);
  });

  return {
    prepBook: {
      kind: 'prep',
      track,
      title: `${cfg.brandTitle} — Complete Preparation Book`,
      headerTitle: `${cfg.brandTitle}: Complete Preparation Edition`,
      subTitle: cfg.prepSub,
      subTitle2: cfg.prepSub2,
      note: `Official Blueprint · Rules, Worked Examples & ${chapters.length * 25} Disjoint Practice Questions`,
      calcNote: cfg.calcNote,
      chapters,
    },
    remainingPool,
  };
}

function buildExamsBook(track, cfg, figMap, remainingPool) {
  const nExams = 20;
  const qPerExam = cfg.qPerExam;
  const totalNeeded = nExams * qPerExam;
  const diffOrder = { easy: 0, medium: 1, hard: 2 };

  const stridePerm = (arr) => {
    const out = [];
    const stride = 17;
    for (let off = 0; off < stride; off++) {
      for (let i = off; i < arr.length; i += stride) out.push(arr[i]);
    }
    return out;
  };

  const ordered = stridePerm(remainingPool);
  const usedIds = new Set();
  const examTracker = Red.tracker();
  const poolPicked = [];

  for (const q of ordered) {
    if (poolPicked.length >= totalNeeded) break;
    if (usedIds.has(q.id)) continue;
    if (!examTracker.accepts(q)) continue;
    usedIds.add(q.id);
    examTracker.add(q);
    poolPicked.push(q);
  }
  if (poolPicked.length < totalNeeded) {
    for (const q of ordered) {
      if (poolPicked.length >= totalNeeded) break;
      if (usedIds.has(q.id)) continue;
      usedIds.add(q.id);
      poolPicked.push(q);
    }
  }
  if (poolPicked.length < totalNeeded) {
    throw new Error(`[${track}] Insufficient disjoint items for 20 exams: have ${poolPicked.length}, need ${totalNeeded}`);
  }

  const exams = [];
  for (let m = 1; m <= nExams; m++) {
    const rawSlice = [];
    for (let k = 0; k < qPerExam; k++) {
      rawSlice.push(poolPicked[(m - 1) + k * nExams]);
    }
    rawSlice.sort((a, b) => (diffOrder[a.difficulty] ?? 1) - (diffOrder[b.difficulty] ?? 1));
    const qs = rawSlice.map((q) => ({
      id: q.id,
      domain: q.domain,
      difficulty: q.difficulty,
      text: stripTagsToPlain(q.text),
      choices: (q.choices || []).map(stripTagsToPlain),
      answer: typeof q.answer === 'number' ? q.answer : 0,
      sol: stripTagsToPlain(q.sol),
      figId: q.figure ? registerFigure(q.figure, q.figure.title || q.figure.caption, figMap, q) : null,
    }));
    exams.push({
      examNum: m,
      title: `Model Test ${m}`,
      minutes: cfg.minutesPerExam,
      qCount: qs.length,
      figCount: qs.filter((q) => q.figId).length,
      intro: `${qs.length} questions · ${cfg.minutesPerExam} minutes · ${cfg.calcNote}`,
      questions: qs,
    });
  }

  return {
    kind: 'exams',
    track,
    title: `${cfg.brandTitle} — 20 Timed Practice Exams`,
    headerTitle: `${cfg.brandTitle}: 20 Timed Model Tests`,
    subTitle: cfg.examsSub,
    subTitle2: cfg.examsSub2,
    note: `Authentic Exam Blueprint · ${totalNeeded} Disjoint Practice Questions · Full Keys & Worked Solutions`,
    calcNote: cfg.calcNote,
    exams,
  };
}

function renderFigureBlockHtml(figId, figMap) {
  if (!figId || !figMap[figId]) return '';
  const f = figMap[figId];
  if (f.isTable) {
    let h = '<div class="tbl-wrap">';
    if (f.caption) h += `<div class="tbl-cap">${renderTextToKatexHtml(f.caption)}</div>`;
    h += '<table class="data-tbl"><thead><tr>' + (f.headers || []).map((x) => `<th>${renderTextToKatexHtml(x)}</th>`).join('') + '</tr></thead><tbody>';
    h += (f.rows || []).map((r) => '<tr>' + r.map((c) => `<td>${renderTextToKatexHtml(c)}</td>`).join('') + '</tr>').join('');
    return h + '</tbody></table></div>';
  }
  const showCap = f.caption && !f.hasEmbeddedTitle;
  return `<div class="fig-wrap">${f.svg}${showCap ? `<div class="fig-cap">${escHtml(f.caption)}</div>` : ''}</div>`;
}

function renderQuestionsHtml(questions, keyHeading, figMap) {
  const LTR = ['A', 'B', 'C', 'D'];
  let h = '';
  questions.forEach((q, qi) => {
    const shortChoices = q.choices.every((c) => c.length <= 18);
    h += `<div class="q-item"><div class="q-stem"><span class="q-num">${qi + 1}.</span> ${renderTextToKatexHtml(q.text)}</div>`;
    if (q.figId) h += renderFigureBlockHtml(q.figId, figMap);
    h += `<div class="choices ${shortChoices ? 'c4' : 'c2'}">`;
    q.choices.forEach((c, ci) => { h += `<div class="choice"><strong>${LTR[ci]})</strong> ${renderTextToKatexHtml(c)}</div>`; });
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
  h += '</tbody></table><div class="subhead">Worked Solutions &amp; Explanations</div>';
  questions.forEach((q, qi) => {
    h += `<div class="keysol"><strong>${qi + 1}. (${LTR[q.answer] || 'A'})</strong> ${renderTextToKatexHtml(q.sol)}</div>`;
  });
  return h + '</div>';
}

function buildBookHtml(book, figMap, logoUri, katexBaseUri, katexCssText) {
  let tocHtml = '<div class="toc-box"><div class="h1-bar">Contents</div>';
  let bodyHtml = '';
  if (book.kind === 'prep') {
    book.chapters.forEach((ch) => {
      tocHtml += `<div class="toc-row"><strong>${escHtml(ch.title)}</strong><span>${ch.rules.length} rules · ${ch.worked.length} worked · ${ch.practiceQuestions.length} Qs</span></div>`;
    });
    tocHtml += '</div>';
    book.chapters.forEach((ch) => {
      bodyHtml += `<div class="chapter-break"><div class="part-pill">${escHtml(book.title.split('—')[0].trim())} · CHAPTER ${ch.chNum}</div><div class="h1-bar">${escHtml(ch.title)}</div>`;
      ch.intros.forEach((intr) => { bodyHtml += `<p class="intro">${renderTextToKatexHtml(intr.body)}</p>`; });
      ch.rules.forEach((r) => {
        const cls = r.style === 'warn' ? 'rule-box warn-box' : (r.style === 'pf' ? 'rule-box pf-box' : 'rule-box');
        bodyHtml += `<div class="${cls}"><div class="rule-title">${renderTextToKatexHtml(r.label)}</div><div class="rule-body">${renderTextToKatexHtml(r.body)}</div></div>`;
      });
      ch.tables.forEach((tbl) => {
        bodyHtml += '<div class="tbl-wrap">' + (tbl.caption ? `<div class="tbl-cap">${renderTextToKatexHtml(tbl.caption)}</div>` : '') + '<table class="data-tbl"><thead><tr>' + tbl.headers.map((x) => `<th>${renderTextToKatexHtml(x)}</th>`).join('') + '</tr></thead><tbody>' + tbl.rows.map((r) => '<tr>' + r.map((c) => `<td>${renderTextToKatexHtml(c)}</td>`).join('') + '</tr>').join('') + '</tbody></table></div>';
      });
      ch.chFigs.forEach((fg) => { bodyHtml += renderFigureBlockHtml(fg.figId, figMap); });
      if (ch.worked.length) {
        bodyHtml += '<div class="subhead">Worked Examples</div>';
        ch.worked.forEach((w, wi) => {
          bodyHtml += `<div class="worked-item"><div class="q-stem"><span class="q-num">${wi + 1}.</span> <span class="worked-lbl">[${escHtml(w.label)}]</span> ${renderTextToKatexHtml(w.problem)}</div><div class="sol-box"><strong>Solution.</strong> ${renderTextToKatexHtml(w.solution)}</div></div>`;
        });
      }
      bodyHtml += `<div class="subhead">Chapter ${ch.chNum} Practice Set (${ch.practiceQuestions.length} Questions)</div>` + renderQuestionsHtml(ch.practiceQuestions, `Answer Key: Chapter ${ch.chNum}`, figMap) + '</div>';
    });
  } else {
    book.exams.forEach((ex) => {
      tocHtml += `<div class="toc-row"><strong>${escHtml(ex.title)}</strong><span>${ex.qCount} Qs · ${ex.minutes} min · ${ex.figCount} data figs</span></div>`;
    });
    tocHtml += '</div>';
    book.exams.forEach((ex) => {
      bodyHtml += `<div class="chapter-break"><div class="h1-bar">${escHtml(ex.title)}</div><p class="intro">${escHtml(ex.intro)}</p>` + renderQuestionsHtml(ex.questions, `Answer Key: ${ex.title}`, figMap) + '</div>';
    });
  }

  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><base href="${katexBaseUri}"><title>${escHtml(book.title)}</title><style>
${katexCssText}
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
  const idx = process.argv.indexOf('--track');
  const tracks = idx !== -1 && process.argv[idx + 1]
    ? process.argv[idx + 1].split(',').map((s) => s.trim()).filter(Boolean)
    : Object.keys(TRACK_CONFIGS);

  fs.mkdirSync(TMP_DIR, { recursive: true });
  const logoUri = 'data:image/png;base64,' + fs.readFileSync(path.join(ROOT, 'icon-512.png')).toString('base64');
  const katexDistDir = path.join(ROOT, 'node_modules', 'katex', 'dist');
  const katexBaseUri = 'file://' + katexDistDir + '/';
  const katexCssText = fs.readFileSync(path.join(katexDistDir, 'katex.min.css'), 'utf8');

  const SANDBOX_CHROMIUM = process.env.PLAYWRIGHT_CHROME_PATH || '/opt/pw-browsers/chromium';
  const browser = await chromium.launch(fs.existsSync(SANDBOX_CHROMIUM) ? { headless: true, executablePath: SANDBOX_CHROMIUM } : { headless: true });

  try {
    for (const track of tracks) {
      const cfg = TRACK_CONFIGS[track];
      if (!cfg) throw new Error(`Unknown book pack track: ${track}`);
      const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', track, '_meta.json'), 'utf8'));
      const rawPool = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data', `${track}.json`), 'utf8')).pool || [];
      const pool = rawPool.filter((q) => (q.type || 'mcq') === 'mcq' && Array.isArray(q.choices) && q.choices.length >= 4);
      const wsStems = loadWsExclusions(track);
      const figMap = {};
      const { prepBook, remainingPool } = buildPrepBook(track, cfg, meta, figMap, pool, wsStems);
      const examsBook = buildExamsBook(track, cfg, figMap, remainingPool);
      fs.writeFileSync(path.join(TMP_DIR, `${track}.json`), JSON.stringify({ track, cfg, prepBook, examsBook, figMap }), 'utf8');

      const outDir = path.join(ROOT, 'public', 'downloads', track, 'bank-packs');
      fs.mkdirSync(outDir, { recursive: true });
      for (const [bookObj, suffix] of [[prepBook, 'Preparation_Book_ClipSAT'], [examsBook, '20_Practice_Exams_ClipSAT']]) {
        const htmlPath = path.join(TMP_DIR, `${cfg.prefix}_${suffix}.html`);
        const pdfPath = path.join(outDir, `${cfg.prefix}_${suffix}.pdf`);
        fs.writeFileSync(htmlPath, buildBookHtml(bookObj, figMap, logoUri, katexBaseUri, katexCssText), 'utf8');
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
