#!/usr/bin/env node
'use strict';

/**
 * Generates ClipSAT-Branded Complete Preparation Books & 20-Practice-Exam Books
 * for all 6 tracks (EST I, EST II L1, EST II L2, ACT, ACT 2 L1, ACT 2 L2):
 *   1. Saves structured JSON + SVG figures to /tmp/clipsat_est_act_books/{track}.json
 *      for the native Word OMML (.docx) generator.
 *   2. Compiles KaTeX-rendered, print-ready PDFs via Playwright Chromium directly into
 *      /Users/mohammedamy/Library/CloudStorage/GoogleDrive-mr.mohammed.abdallah@gmail.com/My Drive/EST & ACT Math ClipSAT/
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const katex = require('katex');
const { chromium } = require('@playwright/test');
const Red = require('./../src/scripts/modules/05e-redundancy-check.js');

const ROOT = path.resolve(__dirname, '..');
const GDRIVE_SRC_DOCX = '/Users/mohammedamy/Library/CloudStorage/GoogleDrive-mr.mohammed.abdallah@gmail.com/My Drive/Qudrat GAT ClipSAT/Qudrat_1_GAT_ClipSAT.docx';
const OUT_GDRIVE_DIR = '/Users/mohammedamy/Library/CloudStorage/GoogleDrive-mr.mohammed.abdallah@gmail.com/My Drive/EST & ACT Math ClipSAT';
const OUT_GMAT_GDRIVE_DIR = '/Users/mohammedamy/Library/CloudStorage/GoogleDrive-mr.mohammed.abdallah@gmail.com/My Drive/GMAT Math ClipSAT';
const TMP_DIR = '/tmp/clipsat_est_act_books';

// Load ClipSAT SVG / table figure engine & figure verifier (answer-leak protection)
const win = {};
new Function('window', fs.readFileSync(path.join(ROOT, 'src', 'scripts', 'modules', '02c-figures.js'), 'utf8'))(win);
new Function('window', fs.readFileSync(path.join(ROOT, 'src', 'scripts', 'modules', '05b-ai-question-verifier.js'), 'utf8'))(win);
const renderFig = win._renderFig;
const figureProblem = win.ClipSATVerifyAI && win.ClipSATVerifyAI._internal && win.ClipSATVerifyAI._internal.figureProblem;

const TRACK_CONFIGS = {
  est: {
    prefix: 'EST_1_Math',
    brandTitle: 'EST I Mathematics',
    prepSub: 'Complete EST I Quantitative Preparation Textbook',
    prepSub2: 'Complete Edition · 9 Chapters · Rules, Worked Examples, Diagrams & 225 Practice Questions',
    examsSub: 'Twenty Complete Timed Model Tests (Section 3 No-Calc & Section 4 Calc)',
    examsSub2: 'Model Tests 1–20 · 38 Questions per Test (760 Questions) · Complete Answer Keys & Worked Solutions',
    questionsPerExam: 38,
    splitNoCalc: 15,
    minutesPerExam: 80,
    calcNote: 'Section 3: No Calculator (15 Qs · 25 min) + Section 4: Calculator Permitted (23 Qs · 55 min).',
    prepQPerChapter: 25
  },
  est2: {
    prefix: 'EST_2_Math_Level_1',
    brandTitle: 'EST II Math Level 1',
    prepSub: 'Complete EST II Subject Test Mathematics Level 1 Preparation Textbook',
    prepSub2: 'Complete Edition · 9 Chapters · Rules, Worked Examples, Diagrams & 225 Practice Questions',
    examsSub: 'Twenty Complete Timed Model Tests (Math Level 1)',
    examsSub2: 'Model Tests 1–20 · 40 Questions per Test (800 Questions) · Complete Answer Keys & Worked Solutions',
    questionsPerExam: 40,
    splitNoCalc: 0,
    minutesPerExam: 60,
    calcNote: 'Scientific or Graphing Calculator permitted.',
    prepQPerChapter: 25
  },
  est2l2: {
    prefix: 'EST_2_Math_Level_2',
    brandTitle: 'EST II Math Level 2',
    prepSub: 'Complete EST II Subject Test Mathematics Level 2 Preparation Textbook',
    prepSub2: 'Complete Edition · 8 Chapters · Advanced Precalculus, Vectors, Matrices & 200 Practice Questions',
    examsSub: 'Twenty Complete Timed Model Tests (Math Level 2)',
    examsSub2: 'Model Tests 1–20 · 40 Questions per Test (800 Questions) · Complete Answer Keys & Worked Solutions',
    questionsPerExam: 40,
    splitNoCalc: 0,
    minutesPerExam: 60,
    calcNote: 'Scientific or Graphing Calculator permitted.',
    prepQPerChapter: 25
  },
  act: {
    prefix: 'ACT_Math',
    brandTitle: 'ACT Mathematics',
    prepSub: 'Complete Enhanced ACT® Math Preparation Textbook',
    prepSub2: 'Complete Edition · 9 Chapters · Rules, Formulas, Worked Examples & 225 Practice Questions',
    examsSub: 'Twenty Complete Timed Model Tests (ACT Mathematics)',
    examsSub2: 'Model Tests 1–20 · 40 Questions per Test (800 Questions) · Complete Answer Keys & Worked Solutions',
    questionsPerExam: 40,
    splitNoCalc: 0,
    minutesPerExam: 50,
    calcNote: 'Approved Calculator permitted.',
    prepQPerChapter: 25
  },
  act2: {
    prefix: 'ACT_2_Math_Level_1',
    brandTitle: 'ACT 2 Math Level 1',
    prepSub: 'Complete ACT® International Subject Test Mathematics 1 Preparation Textbook',
    prepSub2: 'Complete Edition · 9 Chapters · Rules, Worked Examples, Diagrams & 225 Practice Questions',
    examsSub: 'Twenty Complete Timed Model Tests (ACT 2 Math Level 1)',
    examsSub2: 'Model Tests 1–20 · 40 Questions per Test (800 Questions) · Complete Answer Keys & Worked Solutions',
    questionsPerExam: 40,
    splitNoCalc: 0,
    minutesPerExam: 60,
    calcNote: 'Calculator permitted.',
    prepQPerChapter: 25
  },
  act2l2: {
    prefix: 'ACT_2_Math_Level_2',
    brandTitle: 'ACT 2 Math Level 2',
    prepSub: 'Complete ACT® International Subject Test Mathematics 2 Preparation Textbook',
    prepSub2: 'Complete Edition · 8 Chapters · Complex Numbers, Matrices, Vectors, Limits & 200 Practice Questions',
    examsSub: 'Twenty Complete Timed Model Tests (ACT 2 Math Level 2)',
    examsSub2: 'Model Tests 1–20 · 40 Questions per Test (800 Questions) · Complete Answer Keys & Worked Solutions',
    questionsPerExam: 40,
    splitNoCalc: 0,
    minutesPerExam: 60,
    calcNote: 'Graphing or Scientific Calculator permitted.',
    prepQPerChapter: 25
  },
  gmat: {
    prefix: 'GMAT_Focus_Math',
    brandTitle: 'GMAT™ Focus Quant & Data Insights',
    prepSub: 'Complete GMAT™ Focus Quantitative Reasoning & Data Insights Textbook',
    prepSub2: 'Complete Edition · 9 Chapters · Data Sufficiency, Table/Graphics DI, Rules & 225 Practice Questions',
    examsSub: 'Twenty Complete Timed Model Tests (Section 1 QR No-Calc & Section 2 DI Calc)',
    examsSub2: 'Model Tests 1–20 · 41 Questions per Test (820 Questions) · Complete Answer Keys & Worked Solutions',
    questionsPerExam: 41,
    splitNoCalc: 21,
    sec1Tag: 'Section 1 · Quantitative Reasoning (21 Qs · 45 min · No Calculator)',
    sec2Tag: 'Section 2 · Data Insights (20 Qs · 45 min · On-Screen Calculator)',
    secSplitIntro: '41 questions (Section 1: 21 Quantitative Reasoning No-Calculator · Section 2: 20 Data Insights Calculator Permitted) · Suggested time: 90 minutes.',
    minutesPerExam: 90,
    calcNote: 'Section 1: Quantitative Reasoning (21 Qs · 45 min · No Calculator) + Section 2: Data Insights (20 Qs · 45 min · On-Screen Calculator).',
    prepQPerChapter: 25
  }
};

function simplifyMathFormatting(str) {
  if (!str) return '';
  let out = String(str);
  // Simplify template sign wrappers like (x - (3))^2 or (y - (-3)) or (x + (-2))
  out = out.replace(/\(([a-zA-Z])\s*-\s*\(-(\d+(?:\.\d+)?)\)\)/g, '($1 + $2)');
  out = out.replace(/\(([a-zA-Z])\s*\+\s*\(-(\d+(?:\.\d+)?)\)\)/g, '($1 - $2)');
  out = out.replace(/\(([a-zA-Z])\s*-\s*\((\d+(?:\.\d+)?)\)\)/g, '($1 - $2)');
  out = out.replace(/\(([a-zA-Z])\s*\+\s*\((\d+(?:\.\d+)?)\)\)/g, '($1 + $2)');
  out = out.replace(/-\s*\(-(\d+(?:\.\d+)?)\)/g, '+ $1');
  out = out.replace(/\+\s*\(-(\d+(?:\.\d+)?)\)/g, '- $1');
  out = out.replace(/([+\-])\s*\((\d+(?:\.\d+)?)\)/g, '$1 $2');
  out = out.replace(/\+\s*-(\d+(?:\.\d+)?)/g, '- $1');
  out = out.replace(/([=\s(,{\[])--\s*(\d+(?:\.\d+)?)/g, '$1$2');
  out = out.replace(/([a-zA-Z0-9)\]}])\s*--\s*(\d+(?:\.\d+)?)/g, '$1 + $2');
  return out;
}

function cleanDisplayText(s) {
  if (!s) return '';
  let out = String(s);
  // Convert literal "\n" prose breaks (including before \( math) WITHOUT corrupting LaTeX commands like \ne, \neq, \nu, \nabla, \not, \newline, \nmid
  out = out.replace(/\\n(?=[A-Z0-9\s\\(])/g, '\n');
  // Strip leaked internal bank/figure IDs like (EST-152), (ALGEBRA-12619), (EST2L2-481478909), (cartography, ACT-5503) everywhere
  out = out.replace(/\s*\([^()\n]*?\b[A-Z][A-Z0-9]{1,12}-G?\d{1,12}\)\s*/g, ' ');
  // Strip leaked HTML closing/opening list or paragraph fragments in prose blocks
  out = out.replace(/<\/?(?:ul|ol|p|div|span)\b[^>]*>/gi, ' ');
  out = out.replace(/<\s*li\b[^>]*>/gi, '\n• ');
  out = out.replace(/<\/\s*li\s*>/gi, '');
  out = out.replace(/\s*\(\s*(?:Model|Item|Card|Bay|Branch|Exhibit)?\s*#\s*\d{2,4}\s*\)/gi, '');
  out = out.replace(/\s*\b(?:bay|Item|Model)\s*#\d+\b/gi, '');
  out = out.replace(/\s+#\d{2,4}\b/g, '');
  out = simplifyMathFormatting(out);
  out = out.replace(/[ \t]+([,;:.?!])(?=\s|$)/g, '$1');
  out = out
    .split('\n')
    .map((ln) => ln.replace(/[ \t]{2,}/g, ' ').trim())
    .filter((ln, idx, arr) => ln || (idx > 0 && idx < arr.length - 1 && arr[idx - 1]))
    .join('\n')
    .trim();
  return out;
}

const PARTICIPIAL_REPLACEMENTS = {
  showing: 'The figure shows ',
  representing: 'The diagram represents ',
  modeling: 'The model represents ',
  comparing: 'The table compares ',
  illustrating: 'The figure illustrates ',
  depicting: 'The figure depicts ',
  plotting: 'The graph plots '
};

function cleanQuestionStem(raw) {
  let out = cleanDisplayText(raw);
  // Strip synthetic engineering/lab scenario wrappers that once held internal IDs
  out = out.replace(
    /^(?:During|In|For|From|Referring to|Based on|Under|Within|According to)\b[^.;?!]{0,120}\b(?:experiment|dataset|telemetry|assessment|lab|trial|observation|monitoring|simulation|calibration)\b[^;.]*[;,]\s*/i,
    ''
  );
  // Strip synthetic diagram/blueprint wrappers like "From the plotted cad blueprint figure above showing ..." or "Using the labeled measurements in the turbine profile diagram showing ..."
  out = out.replace(
    /^(?:From|Using|In|On|Referring to|Based on)\s+the\s+(?:(?:plotted|labeled|given|recorded|measured)\s+)?(?:[^.,;?!]{0,60}?\b)?(?:figure|diagram|blueprint|profile|channel|circuit|grid|graph)\s+(?:above|below|shown)?\s*,?\s*(showing|representing|modeling|comparing|illustrating|depicting|plotting)?\s*/i,
    (_, part) => (part ? (PARTICIPIAL_REPLACEMENTS[part.toLowerCase()] || 'The figure shows ') : 'In the figure shown, ')
  );
  out = out.replace(
    /^Examine\s+the\s+(?:[\w-]+\s+){0,3}(?:dataset|data|values|entries)\s+arranged\s+in\s+the\s+table\s+(?:below|above)\s*[;,:.]\s*/i,
    'Using the table below, '
  );
  // Strip redundant lab bridge clauses left after prefix removal
  out = out.replace(
    /^(?:observers|researchers|engineers|analysts|technicians|students|scientists)\s+(?:compiled|recorded|measured|observed|tracked|logged)\s+the\s+following\s+(?:table|data|figure|diagram|chart|values?)\s*[;,.]\s*/i,
    ''
  );
  out = out.replace(/^the\s+table\s+reports\s+key\s+quantities\s*[;,.]\s*/i, '');
  out = out.replace(/^(?:using\s+these\s+entries|using\s+it)\s*[;,.]?\s*/i, '');
  // Normalize leftover participial / lowercase starts into clean mathematical prose
  out = out.replace(
    /^for\s+the\s+(two-way table|table|data|distribution|histogram|box plot|scatter plot|system|matrix)\s+above[.,;]\s*/i,
    'Based on the $1 above, '
  );
  out = out.replace(
    /^(showing|representing|modeling|comparing|illustrating|depicting|plotting)\s+/i,
    (_, part) => PARTICIPIAL_REPLACEMENTS[part.toLowerCase()] || 'The figure shows '
  );
  out = out.replace(/^\s*\[Practice\s+\d+\s*[·\-–]\s*(?:Easy|Medium|Hard)\]\s*/i, '');
  out = out.replace(/[ \t]+([,;:.?!])(?=\s|$)/g, '$1');
  out = out.replace(/[ \t]{2,}/g, ' ').trim();
  out = out.replace(/^[a-z]/, (c) => c.toUpperCase());
  return simplifyMathFormatting(out);
}

function cleanSolutionText(raw) {
  let out = cleanDisplayText(raw);
  out = out.replace(/\s*Examiner Verification\s*(?:&|and)\s*Pitfall Check:[\s\S]*$/i, '');
  out = out.replace(/^\s*Applying\s+[^,]{3,55}\s+principles,\s*/i, '');
  out = out.replace(/\s*Therefore,\s+the\s+verified\s+correct\s+option\s+is\s+[^.]+\.\s*$/i, '');
  out = out.replace(/[ \t]{2,}/g, ' ').trim();
  out = out.replace(/^[a-z]/, (c) => c.toUpperCase());
  return out;
}

function normStem(text) {
  return cleanQuestionStem(text || '')
    .toLowerCase()
    .replace(/[\s]+/g, ' ')
    .replace(/[^a-z0-9\\\s()+\-*/=<>.,^_{}]/g, '')
    .trim();
}

function deepSkel(text) {
  return cleanQuestionStem(text || '')
    .toLowerCase()
    .replace(/^(?:suppose|assume(?:\s+that)?|given\s+that|consider|let)\s+/i, '')
    .replace(/\b(?:increases?|decreases?|grows?|decays?|depreciates?|appreciates?|gains?|loses?)\b/g, 'changes')
    .replace(/\b(?:minimum|maximum)\b/g, 'extrema')
    .replace(/\\\(|\\\)|\\\[|\\\]|\$/g, ' ')
    .replace(/\\[a-z]+/g, ' cmd ')
    .replace(/-?\d+(?:\.\d+)?/g, '#')
    .replace(/\b[a-z]\b/g, 'v')
    .replace(/[^a-z0-9#]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
}

function stripTagsToPlainWithMath(htmlStr) {
  if (!htmlStr) return '';
  let s = String(htmlStr);
  s = s.replace(/<\s*br\s*\/?>/gi, '\n');
  s = s.replace(/<\/\s*(?:p|div|li|tr|h[1-6])\s*>/gi, '\n');
  s = s.replace(/<\s*li[^>]*>/gi, '• ');
  s = s.replace(/<[^>]+>/g, ' ');
  s = s
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&times;/gi, '×')
    .replace(/&divide;/gi, '÷')
    .replace(/&minus;/gi, '−')
    .replace(/&plusmn;/gi, '±')
    .replace(/&le;/gi, '≤')
    .replace(/&ge;/gi, '≥')
    .replace(/&ne;/gi, '≠')
    .replace(/&pi;/gi, 'π')
    .replace(/&theta;/gi, 'θ')
    .replace(/&deg;/gi, '°')
    .replace(/&rarr;/gi, '→')
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–');
  // Preserve newlines while collapsing spaces on each line
  return s
    .split('\n')
    .map((line) => line.replace(/[ \t]{2,}/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
}

function sanitizeMathStr(expr) {
  return String(expr || '')
    .replace(/⋄/g, '\\diamond ')
    .replace(/[–—−]/g, '-')
    .replace(/[•·]/g, '\\cdot ')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'");
}

function escHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderTextToKatexHtml(input) {
  if (!input) return '';
  // Protect literal currency amounts like $62, $1,250.50 from being parsed as LaTeX $...$
  let str = String(input).replace(/\$(\d+(?:,\d{3})*(?:\.\d+)?)(?=\s|[.,;:!?\)]|$)/g, '&#36;$1');
  const tokenRe = /\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)|\$\$([\s\S]*?)\$\$|\$([^$\n]+?)\$/g;
  let out = '';
  let last = 0;
  let m;
  while ((m = tokenRe.exec(str)) !== null) {
    if (m.index > last) {
      out += formatProseHtml(str.slice(last, m.index));
    }
    const isDisplay = m[1] !== undefined || m[3] !== undefined;
    const rawTex = sanitizeMathStr(m[1] ?? m[2] ?? m[3] ?? m[4] ?? '');
    try {
      out += katex.renderToString(rawTex, {
        displayMode: isDisplay,
        throwOnError: false,
        strict: 'ignore'
      });
    } catch (_e) {
      out += '<code>' + escHtml(rawTex) + '</code>';
    }
    last = tokenRe.lastIndex;
  }
  if (last < str.length) {
    out += formatProseHtml(str.slice(last));
  }
  return out;
}

function formatProseHtml(chunk) {
  // If chunk already contains clean semantic tags (<p>, <strong>, <ul>, <li>, <br>, <em>, <sup>, <sub>), keep them and convert markdown **bold**
  let s = chunk
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');
  if (!/<[a-z]+[^>]*>/i.test(s)) {
    return escHtml(chunk).replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
  }
  return s;
}

function cleanFigCopy(rawFig, qCtx) {
  if (!rawFig || typeof rawFig !== 'object') return null;
  const f = JSON.parse(JSON.stringify(rawFig));
  f._lang = 'en';
  for (const k of ['title', 'caption']) {
    if (typeof f[k] === 'string') {
      f[k] = cleanDisplayText(f[k]);
    }
  }
  if (f.type === 'fn' && !f.xlim && Array.isArray(f.xl)) {
    f.xlim = f.xl;
  }
  if (f.type === 'fn' && !f.ylim && Array.isArray(f.yl)) {
    f.ylim = f.yl;
  }
  if ((f.type === 'boxplot' || f.type === 'box_plot') && Array.isArray(f.boxes) && f.boxes[0]) {
    const b0 = f.boxes[0];
    f.type = 'box_plot';
    if (f.min == null && b0.min != null) f.min = b0.min;
    if (f.q1 == null && b0.q1 != null) f.q1 = b0.q1;
    if (f.med == null && (b0.med != null || b0.median != null)) f.med = b0.med != null ? b0.med : b0.median;
    if (f.q3 == null && b0.q3 != null) f.q3 = b0.q3;
    if (f.max == null && b0.max != null) f.max = b0.max;
  }
  if ((f.type === 'venn' || f.type === 'venn_populated') && Array.isArray(f.sets)) {
    if (f.sets[0]) {
      if (f.labelA == null && f.sets[0].label != null) f.labelA = f.sets[0].label;
      if (f.onlyA == null && f.sets[0].only != null) f.onlyA = f.sets[0].only;
    }
    if (f.sets[1]) {
      if (f.labelB == null && f.sets[1].label != null) f.labelB = f.sets[1].label;
      if (f.onlyB == null && f.sets[1].only != null) f.onlyB = f.sets[1].only;
    }
    if (f.neither == null && f.outside != null) f.neither = f.outside;
  }
  if (qCtx) {
    if (typeof figureProblem === 'function') {
      try { figureProblem(f, qCtx); } catch (_e) {}
    }
    // Also mask circle radiusLabel / rLabel if stem asks for radius and answer matches
    const ansChoice = (Array.isArray(qCtx.choices) && typeof qCtx.answer === 'number') ? String(qCtx.choices[qCtx.answer] || '').trim() : '';
    const stem = String(qCtx.text || '');
    if (f.type === 'circle' && ansChoice && /radius/i.test(stem)) {
      if ((f.radiusLabel && f.radiusLabel.includes(ansChoice)) || (f.r != null && String(f.r) === ansChoice) || (f.radius != null && String(f.radius).includes(ansChoice))) {
        f.radiusLabel = 'r = ?';
        f.rLabel = 'r = ?';
        f.labelR = 'r = ?';
        f.radius = 'r = ?';
      }
    }
  }
  return f;
}

const SISTER_SOURCES = {
  est: {
    banks: ['sat', 'algebra', 'alg2', 'geo'],
    rejectDomainRe: /matrices|complex|conic|vector|polar|limits/i
  },
  act: {
    banks: ['sat', 'algebra', 'alg2', 'geo'],
    rejectDomainRe: /polar|limits/i
  },
  est2: {
    banks: ['alg2', 'geo', 'precalc', 'sat'],
    rejectDomainRe: /polar|limits|vectors/i
  },
  act2: {
    banks: ['alg2', 'geo', 'precalc', 'sat'],
    rejectDomainRe: /polar/i
  },
  est2l2: {
    banks: ['precalc', 'appc', 'linalg', 'apstats', 'calculus'],
    allowCalculusDomains: new Set(['Limits and Continuity', 'Limits', 'Continuity', 'Precalculus']),
    allowLinalgDomains: new Set(['Matrices & Matrix Algebra', 'Determinants', 'Vectors', 'Systems of Linear Equations']),
    allowApstatsDomains: new Set(['Unit 3 · Probability, Random Variables & Distributions'])
  },
  act2l2: {
    banks: ['precalc', 'appc', 'linalg', 'apstats', 'calculus'],
    allowCalculusDomains: new Set(['Limits and Continuity', 'Limits', 'Continuity', 'Precalculus']),
    allowLinalgDomains: new Set(['Matrices & Matrix Algebra', 'Determinants', 'Vectors', 'Systems of Linear Equations']),
    allowApstatsDomains: new Set(['Unit 3 · Probability, Random Variables & Distributions'])
  },
  gmat: {
    banks: ['sat', 'algebra', 'alg2', 'apstats', 'gaten'],
    rejectDomainRe: /geometry|trigonometry|trig|circle|polygon|triangle|complex|conic|vector|polar|limits/i
  }
};

function stripConicSpoilerCoords(svg, stemText) {
  let out = svg;
  if (/focus|foci/i.test(stemText || '')) {
    out = out.replace(/>F\s*\([^)<]+\)</g, '>F<');
  }
  if (/vertex|vertices/i.test(stemText || '')) {
    out = out.replace(/>V\s*\([^)<]+\)</g, '>V<');
  }
  if (/center/i.test(stemText || '')) {
    out = out.replace(/>C\s*\([^)<]+\)</g, '>C<');
  }
  return out;
}

function svgContainsCaptionText(svg, caption) {
  if (!svg || !caption) return false;
  const plainCap = cleanDisplayText(caption).replace(/[^a-z0-9]/gi, '').toLowerCase();
  if (plainCap.length < 8) return false;
  const plainSvgText = svg
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&minus;|&#8722;/g, '-')
    .replace(/[^a-z0-9]/gi, '')
    .toLowerCase();
  return plainSvgText.includes(plainCap.slice(0, Math.min(28, plainCap.length)));
}

function registerFigure(rawFig, figMap, qCtx) {
  const fig = cleanFigCopy(rawFig, qCtx);
  if (!fig) return null;
  // Normalize table figures cleanly so both PDF & DOCX render crisp native tables
  if (fig.type === 'table' || fig.type === 'two_way_table') {
    const key = 'tbl_' + crypto.createHash('md5').update(JSON.stringify(fig)).digest('hex').slice(0, 12);
    if (!figMap[key]) {
      let headers = Array.isArray(fig.headers) ? fig.headers.map((x) => cleanDisplayText(x)) : [];
      let rows = Array.isArray(fig.rows) ? fig.rows.map((r) => (Array.isArray(r) ? r.map((c) => cleanDisplayText(c)) : [cleanDisplayText(r)])) : [];
      if (fig.type === 'two_way_table') {
        const rLbls = fig.rowLabels || fig.row_labels || (Array.isArray(fig.rows) && !Array.isArray(fig.rows[0]) ? fig.rows : null) || fig.categories || fig.labels;
        const cLblsRaw = fig.colLabels || fig.col_labels || fig.cols || fig.columns || fig.column_labels || fig.columnLabels || fig.headers;
        const cLbls = Array.isArray(cLblsRaw) ? cLblsRaw : [];
        const matrix = fig.data || fig.cell_values || fig.observed;
        if (Array.isArray(rLbls) && Array.isArray(matrix)) {
          const corner = cleanDisplayText(fig.corner || 'Category') || 'Category';
          headers = [corner, ...cLbls].map((x) => cleanDisplayText(x));
          rows = matrix.map((r, ri) => [cleanDisplayText(rLbls[ri] || ''), ...(Array.isArray(r) ? r : []).map((c) => cleanDisplayText(String(c)))]);
        }
      }
      figMap[key] = {
        id: key,
        isTable: true,
        caption: fig.title || fig.caption || '',
        headers,
        rows,
        html: renderFig(fig)
      };
    }
    return key;
  }

  let html = '';
  try {
    html = renderFig(fig) || '';
  } catch (_e) {
    return null;
  }
  if (!html || !html.includes('<svg')) return null;

  // Extract inline <svg ...>...</svg> (including any wrapper title/legend)
  const svgMatch = html.match(/<svg[\s\S]*?<\/svg>/i);
  if (!svgMatch) return null;
  let svg = svgMatch[0];
  if (!/\bxmlns=/.test(svg)) {
    svg = svg.replace(/^<svg\b/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  if (fig.type === 'conic_section' && qCtx && qCtx.text) {
    svg = stripConicSpoilerCoords(svg, qCtx.text);
  }
  const wM = svg.match(/\bwidth="([\d.]+)"/i);
  const hM = svg.match(/\bheight="([\d.]+)"/i);
  const vbM = svg.match(/\bviewBox="\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)\s*"/i);
  const w = wM ? parseFloat(wM[1]) : (vbM ? parseFloat(vbM[1]) : 320);
  const h = hM ? parseFloat(hM[1]) : (vbM ? parseFloat(vbM[2]) : 210);

  const caption = fig.title || fig.caption || '';
  const hasEmbeddedTitle = svgContainsCaptionText(svg, caption);

  const key = 'svg_' + crypto.createHash('md5').update(svg).digest('hex').slice(0, 12);
  if (!figMap[key]) {
    figMap[key] = {
      id: key,
      isTable: false,
      caption,
      hasEmbeddedTitle,
      w: Math.round(w),
      h: Math.round(h),
      svg,
      html
    };
  }
  return key;
}

const BAD_TPL_CHOICE_RE = /\*\*|\{\{|\{[^{}\\]*\*[^{}\\]*\}|(?<![\\a-zA-Z0-9^_])[+\-]\s*\{[a-z]\}/;
const BAD_TPL_TEXT_RE = /\{\{|\{[^{}\\]*\*[^{}\\]*\}|(?<![\\a-zA-Z0-9^_])[+\-]\s*\{[a-z]\}/;

function mapRawItem(q, defaultDomain, figMap, tier) {
  const choices = (q.choices || []).map((c) => cleanDisplayText(c));
  if (choices.length !== 4) return null;
  if (choices.some((c) => !c || BAD_TPL_CHOICE_RE.test(c))) return null;
  const ansIdx = typeof q.answer === 'number'
    ? q.answer
    : (typeof q.correct === 'number' ? q.correct : 0);
  const rawStem = (q.text && typeof q.text === 'object' ? q.text.en : q.text) || q.q || (q.question && q.question.en) || '';
  const textClean = cleanQuestionStem(rawStem);
  if (!textClean || textClean.length < 12) return null;
  if (BAD_TPL_TEXT_RE.test(textClean) || /\\\([^)]*\*\*/.test(textClean)) return null;
  const rawFig = q.figure || q.fig || null;
  const figId = rawFig ? registerFigure(rawFig, figMap, { text: textClean, choices, answer: ansIdx }) : null;
  const rawSol = (q.sol && typeof q.sol === 'object' ? q.sol.en : q.sol)
    || (q.solution && typeof q.solution === 'object' ? q.solution.en : q.solution)
    || q.expl
    || (typeof q.answer === 'string' ? q.answer : '')
    || '';
  const solClean = cleanSolutionText(rawSol);
  if (!solClean || solClean.length < 10) return null;
  if (BAD_TPL_TEXT_RE.test(solClean)) return null;
  return {
    id: q.id || ('item_' + crypto.createHash('md5').update(textClean).digest('hex').slice(0, 10)),
    topic_id: q.topic_id || q.topic || '',
    domain: q.domain || defaultDomain || 'Mathematics',
    difficulty: String(q.difficulty || 'medium').toLowerCase(),
    calc: q.calc !== false,
    text: textClean,
    stemNorm: normStem(textClean),
    skel: deepSkel(textClean),
    choices,
    answer: ansIdx,
    sol: solClean,
    figId,
    tier: tier || 1
  };
}

function loadExpandedTrackPool(track, meta, figMap) {
  const candidates = [];

  // Tier 1a: Primary track bank
  const rawBank = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data', `${track}.json`), 'utf8'));
  for (const q of rawBank.pool || []) {
    const item = mapRawItem(q, q.domain, figMap, 1);
    if (item) candidates.push(item);
  }

  // Tier 1b: Track worksheet question bank (skip for GMAT so Prep Book stays 100% disjoint from Worksheets)
  const wsDir = path.join(ROOT, 'tools', 'worksheet_gen', 'topics', track);
  if (track !== 'gmat' && fs.existsSync(wsDir)) {
    const chOrder = meta.chapterOrder || [];
    for (const fname of fs.readdirSync(wsDir).filter((f) => f.endsWith('.json')).sort()) {
      const ws = JSON.parse(fs.readFileSync(path.join(wsDir, fname), 'utf8'));
      const slugGuess = chOrder.find((s) => fname.includes(s.replace(`${track}-`, ''))) || '';
      const domGuess = ws.title || 'Mathematics';
      for (const sec of ws.sections || []) {
        for (const q of sec.questions || []) {
          const item = mapRawItem(
            Object.assign({}, q, { topic_id: slugGuess, domain: q.domain || domGuess }),
            domGuess,
            figMap,
            0 // worksheets have top readability priority inside Tier 1
          );
          if (item) candidates.push(item);
        }
      }
    }
  }

  // Tier 1c: Chapter practice-set JSON if it has 4 choices
  const psPath = path.join(ROOT, 'content', track, '_practice-set.json');
  if (fs.existsSync(psPath)) {
    const ps = JSON.parse(fs.readFileSync(psPath, 'utf8'));
    for (const q of ps.items || ps.questions || []) {
      const item = mapRawItem(q, q.domain || 'Mathematics', figMap, 1);
      if (item) candidates.push(item);
    }
  }

  // Tier 2: Domain-aligned sister banks (skip for GMAT which has 1,360 pure GMAT Focus items)
  const sisterCfg = track === 'gmat' ? null : SISTER_SOURCES[track];
  if (sisterCfg) {
    for (const sbTrack of sisterCfg.banks) {
      const sbPath = path.join(ROOT, 'bank-data', `${sbTrack}.json`);
      if (!fs.existsSync(sbPath)) continue;
      const sb = JSON.parse(fs.readFileSync(sbPath, 'utf8'));
      for (const q of sb.pool || []) {
        const dom = q.domain || '';
        if (sisterCfg.rejectDomainRe && sisterCfg.rejectDomainRe.test(dom)) continue;
        if (sbTrack === 'calculus' && sisterCfg.allowCalculusDomains && !sisterCfg.allowCalculusDomains.has(dom)) continue;
        if (sbTrack === 'linalg' && sisterCfg.allowLinalgDomains && !sisterCfg.allowLinalgDomains.has(dom)) continue;
        if (sbTrack === 'apstats' && sisterCfg.allowApstatsDomains && !sisterCfg.allowApstatsDomains.has(dom)) continue;
        const item = mapRawItem(q, dom, figMap, 2);
        if (item) candidates.push(item);
      }
    }
  }

  // Sort candidates so lower tier (worksheets/primary track) + items WITH valid figures come first when selecting the 1 representative per skeleton
  candidates.sort((a, b) => {
    if (a.tier !== b.tier) return a.tier - b.tier;
    const af = a.figId ? 0 : 1;
    const bf = b.figId ? 0 : 1;
    if (af !== bf) return af - bf;
    return a.id.localeCompare(b.id);
  });

  // Strict MAX_PER_SKELETON = 1 deduplication (+ ClipSATRedundancy check for GMAT)
  const seenStems = new Set();
  const seenSkels = new Set();
  const redTracker = track === 'gmat' ? Red.tracker() : null;
  const uniquePool = [];
  for (const item of candidates) {
    if (!item.stemNorm || !item.skel || item.skel.length < 12) continue;
    if (seenStems.has(item.stemNorm) || seenSkels.has(item.skel)) continue;
    if (redTracker && !redTracker.accepts(item)) continue;
    seenStems.add(item.stemNorm);
    seenSkels.add(item.skel);
    if (redTracker) redTracker.add(item);
    uniquePool.push(item);
  }
  return uniquePool;
}

function isRedundantBoilerplateCallout(label, body, chSlug, chTitle) {
  const txt = `${label} ${body}`.toLowerCase();
  const chCtx = `${chSlug} ${chTitle}`.toLowerCase();
  const isRatioChapter = /ratio|rate|data|percent|number|about|strategy|foundations/i.test(chCtx);
  if (!isRatioChapter) {
    if (txt.includes('proportional invariance') || txt.includes('harmonic average speed')) return true;
    if (txt.includes('+25%') && txt.includes('-25%')) return true;
    if (txt.includes('claiming +25% followed by -25%')) return true;
  }
  return false;
}

function buildPrepBook(track, cfg, meta, figMap, expandedPool) {
  const chaptersOut = [];
  const diffOrder = { easy: 0, medium: 1, hard: 2 };
  const qTarget = cfg.prepQPerChapter || 25;
  const usedInPrepIds = new Set();
  const wsStemSet = new Set();
  if (track === 'gmat') {
    const gmatWsDir = path.join(ROOT, 'tools', 'worksheet_gen', 'topics', 'gmat');
    if (fs.existsSync(gmatWsDir)) {
      for (const fname of fs.readdirSync(gmatWsDir).filter((f) => f.endsWith('.json'))) {
        const ws = JSON.parse(fs.readFileSync(path.join(gmatWsDir, fname), 'utf8'));
        for (const sec of ws.sections || []) {
          for (const q of sec.questions || []) {
            const ns = normStem(cleanQuestionStem(q.q || q.text || ''));
            if (ns) wsStemSet.add(ns);
          }
        }
      }
    }
  }
  const seenCalloutHashes = new Set();
  const seenTableHashes = new Set();

  meta.chapterOrder.forEach((chSlug, chIdx) => {
    const chNum = chIdx + 1;
    const chData = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', track, `${chSlug}.json`), 'utf8'));
    const chTitle = (chData.title && chData.title.en) || chSlug;
    const blocks = (chData.content && chData.content.blocks) || [];

    const intros = [];
    const rules = [];
    const worked = [];
    const chFigs = [];
    const tables = [];

    let ruleCounter = 1;
    let barChartSeenInCh1 = false;
    let workedIdx = 0;

    for (const bl of blocks) {
      if (bl.kind === 'text') {
        const bodyEn = (bl.body && bl.body.en) || '';
        const headEn = bl.heading || '';
        if (bodyEn || headEn) {
          intros.push({ heading: cleanDisplayText(headEn), body: cleanDisplayText(bodyEn) });
        }
      } else if (bl.kind === 'callout') {
        const lbl = cleanDisplayText((bl.label && bl.label.en) || `Rule ${chNum}.${ruleCounter}`);
        const body = cleanDisplayText((bl.body && bl.body.en) || '');
        if (!body) continue;
        if (isRedundantBoilerplateCallout(lbl, body, chSlug, chTitle)) continue;
        const hash = crypto.createHash('md5').update(`${lbl}::${body.slice(0, 140)}`.toLowerCase()).digest('hex');
        if (seenCalloutHashes.has(hash)) continue;
        seenCalloutHashes.add(hash);
        rules.push({
          style: bl.style || 'def',
          label: lbl,
          body
        });
        ruleCounter++;
      } else if (bl.kind === 'cards' && Array.isArray(bl.items)) {
        const rows = bl.items.map((it) => [
          cleanDisplayText((it.label && it.label.en) || ''),
          cleanDisplayText((it.value && it.value.en) || '')
        ]);
        const cap = bl.heading ? cleanDisplayText(bl.heading) : `Chapter ${chNum} Reference Formulas`;
        const tHash = crypto.createHash('md5').update(JSON.stringify(rows)).digest('hex');
        if (!seenTableHashes.has(tHash)) {
          seenTableHashes.add(tHash);
          tables.push({
            caption: cap,
            headers: ['Concept / Identity', 'Formula / Key Rule'],
            rows
          });
        }
      } else if (bl.kind === 'table' && Array.isArray(bl.columns) && Array.isArray(bl.rows)) {
        const cap = cleanDisplayText((bl.caption && bl.caption.en) || `Chapter ${chNum} Reference Table`);
        const rows = bl.rows.map((r) => r.map((c) => cleanDisplayText(c.en || '')));
        if (isRedundantBoilerplateCallout(cap, JSON.stringify(rows), chSlug, chTitle)) continue;
        const tHash = crypto.createHash('md5').update(JSON.stringify(rows)).digest('hex');
        if (!seenTableHashes.has(tHash)) {
          seenTableHashes.add(tHash);
          tables.push({
            caption: cap,
            headers: bl.columns.map((c) => cleanDisplayText(c.en || '')),
            rows
          });
        }
      } else if (bl.kind === 'figure' && bl.figure) {
        if (chIdx === 0 && (bl.figure.type === 'bar' || /distribution/i.test(bl.figure.title || ''))) {
          if (barChartSeenInCh1) continue;
          barChartSeenInCh1 = true;
        }
        const fId = registerFigure(bl.figure, figMap);
        if (fId) {
          chFigs.push({
            figId: fId,
            caption: cleanDisplayText((bl.caption && bl.caption.en) || (bl.figure.title || ''))
          });
        }
      } else if (bl.kind === 'workedExampleCard') {
        const prob = cleanQuestionStem((bl.problem && bl.problem.en) || '');
        const sol = cleanSolutionText((bl.solution && bl.solution.en) || '');
        if (!prob || !sol) continue;
        workedIdx++;
        worked.push({
          label: `Example ${workedIdx}`,
          problem: prob,
          solution: sol,
          figId: bl.figure ? registerFigure(bl.figure, figMap, { text: prob }) : null
        });
      } else if (bl.kind === 'practiceProblem') {
        const prob = cleanQuestionStem((bl.question && bl.question.en) || '');
        const sol = cleanSolutionText((bl.solution && bl.solution.en) || '');
        if (!prob || !sol) continue;
        workedIdx++;
        worked.push({
          label: `Guided Practice ${workedIdx}`,
          problem: prob,
          solution: sol,
          figId: bl.figure ? registerFigure(bl.figure, figMap, { text: prob }) : null
        });
      }
    }

    // Select qTarget disjoint practice questions for this chapter (excluding Worksheet stems for GMAT)
    const doms = new Set((chData.quizWidget && chData.quizWidget.domains) || []);
    const available = expandedPool.filter((q) => !usedInPrepIds.has(q.id) && !wsStemSet.has(q.stemNorm));
    let chBank = available.filter((q) => q.topic_id === chSlug || doms.has(q.domain));
    if (chBank.length < qTarget) {
      const chKeyword = chSlug.replace(`${track}-`, '').replace(/-/g, '|');
      const kwRe = chKeyword ? new RegExp(chKeyword, 'i') : null;
      const picked = new Set(chBank.map((q) => q.id));
      for (const q of available) {
        if (track === 'gmat' && chIdx < 6 && q.calc !== false) continue;
        if (!picked.has(q.id) && kwRe && (kwRe.test(q.domain) || kwRe.test(q.topic_id))) {
          chBank.push(q);
          picked.add(q.id);
        }
      }
      for (const q of available) {
        if (track === 'gmat' && chIdx < 6 && q.calc !== false) continue;
        if (!picked.has(q.id)) {
          chBank.push(q);
          picked.add(q.id);
          if (chBank.length >= qTarget * 2) break;
        }
      }
    }

    // Balance Easy / Medium / Hard + include clear diagrams
    const easy = chBank.filter((q) => q.difficulty === 'easy');
    const med = chBank.filter((q) => q.difficulty === 'medium');
    const hard = chBank.filter((q) => q.difficulty === 'hard');
    const takeTier = (arr, n) => {
      const wFig = arr.filter((x) => x.figId);
      const noFig = arr.filter((x) => !x.figId);
      const pick = wFig.slice(0, Math.ceil(n * 0.4)).concat(noFig);
      return pick.concat(wFig.slice(Math.ceil(n * 0.4))).slice(0, n);
    };
    let prac = takeTier(easy, Math.round(qTarget * 0.32))
      .concat(takeTier(med, Math.round(qTarget * 0.4)))
      .concat(takeTier(hard, qTarget));
    const pracIds = new Set();
    prac = prac.filter((q) => {
      if (pracIds.has(q.id)) return false;
      pracIds.add(q.id);
      return true;
    }).slice(0, qTarget);

    if (prac.length < qTarget) {
      for (const q of chBank) {
        if (!pracIds.has(q.id)) {
          prac.push(q);
          pracIds.add(q.id);
          if (prac.length >= qTarget) break;
        }
      }
    }
    prac.sort((a, b) => (diffOrder[a.difficulty] ?? 1) - (diffOrder[b.difficulty] ?? 1));
    for (const q of prac) usedInPrepIds.add(q.id);

    chaptersOut.push({
      chNum,
      slug: chSlug,
      title: `Chapter ${chNum}: ${chTitle}`,
      intros,
      rules,
      tables,
      chFigs,
      worked,
      practiceQuestions: prac
    });
  });

  const remainingPool = expandedPool.filter((q) => !usedInPrepIds.has(q.id));
  return {
    prepBook: {
      kind: 'prep',
      track,
      title: `${cfg.brandTitle} — Complete Preparation Book`,
      headerTitle: `${cfg.brandTitle}: Complete Preparation Edition`,
      subTitle: cfg.prepSub,
      subTitle2: cfg.prepSub2,
      note: 'Complete rules, theorems & formulas · Worked examples with step-by-step solutions · Classified chapter practice sets with answer keys',
      chapters: chaptersOut
    },
    remainingPool
  };
}

function buildExamsBook(track, cfg, figMap, remainingPool) {
  const nExams = 20;
  const qPerExam = cfg.questionsPerExam;
  const totalNeeded = nExams * qPerExam;
  const diffOrder = { easy: 0, medium: 1, hard: 2 };

  if (remainingPool.length < totalNeeded) {
    throw new Error(`[${track}] Insufficient unique-skeleton questions for 20 exams: have ${remainingPool.length}, need ${totalNeeded}`);
  }

  const sortStrat = (arr) => arr.slice().sort((a, b) => {
    if (a.tier !== b.tier) return a.tier - b.tier;
    if (a.domain !== b.domain) return a.domain.localeCompare(b.domain);
    const da = diffOrder[a.difficulty] ?? 1;
    const db = diffOrder[b.difficulty] ?? 1;
    if (da !== db) return da - db;
    return a.id.localeCompare(b.id);
  });

  const stridePerm = (arr) => {
    const out = [];
    const stride = 19;
    const used = new Set();
    for (let offset = 0; offset < stride; offset++) {
      for (let i = offset; i < arr.length; i += stride) {
        if (!used.has(arr[i].id)) {
          used.add(arr[i].id);
          out.push(arr[i]);
        }
      }
    }
    return out;
  };

  const usedInExams = new Set();
  const drawUnique = (sourceArr, count) => {
    const picked = [];
    for (const q of sourceArr) {
      if (!usedInExams.has(q.id)) {
        usedInExams.add(q.id);
        picked.push(q);
        if (picked.length >= count) break;
      }
    }
    if (picked.length < count) {
      // Top up from general pool only if calc/no-calc split bucket ran slightly short
      for (const q of remainingPool) {
        if (!usedInExams.has(q.id)) {
          usedInExams.add(q.id);
          picked.push(q);
          if (picked.length >= count) break;
        }
      }
    }
    if (picked.length < count) {
      throw new Error(`[${track}] Ran out of unique exam items: picked ${picked.length} of ${count}`);
    }
    return picked;
  };

  const ringAll = stridePerm(sortStrat(remainingPool));
  const ringNoCalc = stridePerm(sortStrat(remainingPool.filter((q) => q.calc === false)));
  const ringCalc = stridePerm(sortStrat(remainingPool.filter((q) => q.calc !== false)));

  const exams = [];
  for (let m = 1; m <= nExams; m++) {
    let qs = [];
    if (cfg.splitNoCalc > 0) {
      const p1 = drawUnique(ringNoCalc, cfg.splitNoCalc)
        .sort((a, b) => (diffOrder[a.difficulty] ?? 1) - (diffOrder[b.difficulty] ?? 1))
        .map((q) => Object.assign({}, q, { sectionTag: cfg.sec1Tag || 'Section 3 · No Calculator' }));
      const p2 = drawUnique(ringCalc, qPerExam - cfg.splitNoCalc)
        .sort((a, b) => (diffOrder[a.difficulty] ?? 1) - (diffOrder[b.difficulty] ?? 1))
        .map((q) => Object.assign({}, q, { sectionTag: cfg.sec2Tag || 'Section 4 · Calculator Permitted' }));
      qs = p1.concat(p2);
    } else {
      qs = drawUnique(ringAll, qPerExam)
        .sort((a, b) => (diffOrder[a.difficulty] ?? 1) - (diffOrder[b.difficulty] ?? 1));
    }

    const figCount = qs.filter((q) => q.figId).length;
    exams.push({
      examNum: m,
      title: `Model Test ${m}`,
      minutes: cfg.minutesPerExam,
      qCount: qs.length,
      figCount,
      intro: cfg.splitNoCalc > 0
        ? (cfg.secSplitIntro || `${qs.length} questions (Section 3: ${cfg.splitNoCalc} No-Calculator · Section 4: ${qs.length - cfg.splitNoCalc} Calculator Permitted) · Suggested time: ${cfg.minutesPerExam} minutes.`)
        : `${qs.length} questions · Suggested time: ${cfg.minutesPerExam} minutes · ${cfg.calcNote}`,
      questions: qs
    });
  }

  return {
    kind: 'exams',
    track,
    title: `${cfg.brandTitle} — 20 Practice Exams`,
    headerTitle: `${cfg.brandTitle}: 20 Timed Model Tests`,
    subTitle: cfg.examsSub,
    subTitle2: cfg.examsSub2,
    note: 'Authentic exam blueprint · High-resolution scale diagrams & tables · Complete 12-column Answer Keys & Worked Solutions',
    calcNote: cfg.calcNote,
    exams
  };
}

function renderFigureBlockHtml(figId, figMap) {
  if (!figId || !figMap[figId]) return '';
  const f = figMap[figId];
  if (f.isTable) {
    let h = '<div class="tbl-wrap">';
    if (f.caption) h += `<div class="tbl-cap">${renderTextToKatexHtml(f.caption)}</div>`;
    h += '<table class="data-tbl"><thead><tr>';
    (f.headers || []).forEach((hd) => { h += `<th>${renderTextToKatexHtml(hd)}</th>`; });
    h += '</tr></thead><tbody>';
    (f.rows || []).forEach((row) => {
      h += '<tr>';
      row.forEach((cell) => { h += `<td>${renderTextToKatexHtml(cell)}</td>`; });
      h += '</tr>';
    });
    h += '</tbody></table></div>';
    return h;
  }
  const showCap = f.caption && !f.hasEmbeddedTitle;
  return `<div class="fig-wrap">${f.svg}${showCap ? `<div class="fig-cap">${escHtml(f.caption)}</div>` : ''}</div>`;
}

function renderAnswerKeyTableHtml(questions) {
  const letters = ['A', 'B', 'C', 'D'];
  let h = '<table class="ak-tbl"><thead><tr>';
  for (let c = 0; c < 6; c++) {
    h += '<th>Q</th><th>Ans</th>';
  }
  h += '</tr></thead><tbody>';
  const rowsCount = Math.ceil(questions.length / 6);
  for (let r = 0; r < rowsCount; r++) {
    h += '<tr>';
    for (let c = 0; c < 6; c++) {
      const idx = r + c * rowsCount;
      if (idx < questions.length) {
        const q = questions[idx];
        const ansLet = letters[typeof q.answer === 'number' ? q.answer : 0] || 'A';
        h += `<td class="ak-q">${idx + 1}</td><td class="ak-a">${ansLet}</td>`;
      } else {
        h += '<td></td><td></td>';
      }
    }
    h += '</tr>';
  }
  h += '</tbody></table>';
  return h;
}

function renderQuestionsAndKeyHtml(questions, keyHeading, figMap, isSplitSections) {
  const letters = ['A', 'B', 'C', 'D'];
  let h = '';
  let lastSec = '';
  questions.forEach((q, qi) => {
    if (isSplitSections && q.sectionTag && q.sectionTag !== lastSec) {
      lastSec = q.sectionTag;
      h += `<div class="sec-banner">${escHtml(lastSec)}</div>`;
    }
    const shortChoices = q.choices.every((c) => stripTagsToPlainWithMath(c).length <= 18);
    h += `<div class="q-item">`;
    h += `<div class="q-stem"><span class="q-num">${qi + 1}.</span> ${renderTextToKatexHtml(q.text)}</div>`;
    if (q.figId) {
      h += renderFigureBlockHtml(q.figId, figMap);
    }
    h += `<div class="choices ${shortChoices ? 'c4' : 'c2'}">`;
    q.choices.forEach((ch, ci) => {
      h += `<div class="choice"><strong>${letters[ci]})</strong> ${renderTextToKatexHtml(ch)}</div>`;
    });
    h += '</div></div>';
  });

  h += `<div class="ak-section"><div class="h2-bar">${escHtml(keyHeading)}</div>`;
  h += renderAnswerKeyTableHtml(questions);
  h += `<div class="subhead">Worked solutions</div>`;
  questions.forEach((q, qi) => {
    const ansLet = letters[typeof q.answer === 'number' ? q.answer : 0] || 'A';
    h += `<div class="keysol"><strong>${qi + 1}. (${ansLet})</strong> ${renderTextToKatexHtml(q.sol)}</div>`;
  });
  h += '</div>';
  return h;
}

function buildBookHtml(book, figMap, logoUri, katexBaseUri, katexCssText) {
  let tocHtml = '';
  let bodyHtml = '';

  if (book.kind === 'prep') {
    tocHtml += '<div class="toc-box"><div class="h1-bar">Contents</div>';
    book.chapters.forEach((ch) => {
      tocHtml += `<div class="toc-row"><strong>${escHtml(ch.title)}</strong> <span>${ch.rules.length} rules &amp; laws · ${ch.worked.length} worked examples · ${ch.practiceQuestions.length} practice Qs</span></div>`;
    });
    tocHtml += '</div>';

    const totalPrac = book.chapters.reduce((s, c) => s + c.practiceQuestions.length, 0);
    const perChPrac = (book.chapters[0] && book.chapters[0].practiceQuestions.length) || 25;
    tocHtml += '<div class="subhead">How to use this preparation book</div>'
      + `<p class="intro">Each chapter begins with clear definitions, core laws, formula reference tables, and common exam-trap alerts in highlighted ClipSAT boxes. Study the worked questions step-by-step, then complete the ${perChPrac}-question chapter mastery practice set (${totalPrac} unique questions across ${book.chapters.length} chapters) under timed conditions before checking the 12-column answer key and worked solutions.</p>`;

    book.chapters.forEach((ch) => {
      bodyHtml += `<div class="chapter-break">`;
      bodyHtml += `<div class="part-pill">${escHtml(book.title.split('—')[0].trim())} · CHAPTER ${ch.chNum}</div>`;
      bodyHtml += `<div class="h1-bar">${escHtml(ch.title)}</div>`;
      ch.intros.forEach((intr) => {
        if (intr.heading) bodyHtml += `<div class="subhead">${escHtml(intr.heading)}</div>`;
        if (intr.body) bodyHtml += `<p class="intro">${renderTextToKatexHtml(intr.body)}</p>`;
      });

      ch.rules.forEach((r) => {
        const cls = r.style === 'warn' ? 'rule-box warn-box' : (r.style === 'pf' ? 'rule-box pf-box' : 'rule-box');
        bodyHtml += `<div class="${cls}"><div class="rule-title">${renderTextToKatexHtml(r.label)}</div><div class="rule-body">${renderTextToKatexHtml(r.body)}</div></div>`;
      });

      ch.tables.forEach((tbl) => {
        bodyHtml += '<div class="tbl-wrap">';
        if (tbl.caption) bodyHtml += `<div class="tbl-cap">${renderTextToKatexHtml(tbl.caption)}</div>`;
        bodyHtml += '<table class="data-tbl"><thead><tr>';
        tbl.headers.forEach((hd) => { bodyHtml += `<th>${renderTextToKatexHtml(hd)}</th>`; });
        bodyHtml += '</tr></thead><tbody>';
        tbl.rows.forEach((row) => {
          bodyHtml += '<tr>';
          row.forEach((cell) => { bodyHtml += `<td>${renderTextToKatexHtml(cell)}</td>`; });
          bodyHtml += '</tr>';
        });
        bodyHtml += '</tbody></table></div>';
      });

      ch.chFigs.forEach((fg) => {
        bodyHtml += renderFigureBlockHtml(fg.figId, figMap);
        const fMeta = figMap[fg.figId];
        if (fg.caption && !(fMeta && fMeta.hasEmbeddedTitle)) {
          bodyHtml += `<div class="fig-note">${renderTextToKatexHtml(fg.caption)}</div>`;
        }
      });

      if (ch.worked.length) {
        bodyHtml += `<div class="subhead">Worked Questions</div>`;
        ch.worked.forEach((w, wi) => {
          bodyHtml += `<div class="worked-item">`;
          bodyHtml += `<div class="q-stem"><span class="q-num">${wi + 1}.</span> <span class="worked-lbl">[${renderTextToKatexHtml(w.label)}]</span> ${renderTextToKatexHtml(w.problem)}</div>`;
          if (w.figId) bodyHtml += renderFigureBlockHtml(w.figId, figMap);
          bodyHtml += `<div class="sol-box"><strong>Solution.</strong> ${renderTextToKatexHtml(w.solution)}</div>`;
          bodyHtml += `</div>`;
        });
      }

      bodyHtml += `<div class="subhead">Chapter ${ch.chNum} Practice Set (${ch.practiceQuestions.length} Questions)</div>`;
      bodyHtml += renderQuestionsAndKeyHtml(ch.practiceQuestions, `Answer Key: Chapter ${ch.chNum}`, figMap, false);
      bodyHtml += '</div>';
    });
  } else {
    tocHtml += '<div class="toc-box"><div class="h1-bar">Contents</div>';
    book.exams.forEach((ex) => {
      tocHtml += `<div class="toc-row"><strong>${escHtml(ex.title)}</strong> <span>${ex.qCount} questions · ${ex.minutes} minutes · ${ex.figCount} diagrams &amp; tables</span></div>`;
    });
    tocHtml += '</div>';
    tocHtml += '<div class="subhead">How to use these 20 model tests</div>'
      + `<p class="intro">Every Model Test replicates the full topic mix, difficulty progression, and calculator specifications for ${escHtml(book.title.split('—')[0].trim())}. ${escHtml(book.calcNote)} Sit each test in a single timed session, record your choices, and review every item against the 12-column Answer Key and Worked Solutions.</p>`;

    book.exams.forEach((ex) => {
      bodyHtml += `<div class="chapter-break">`;
      bodyHtml += `<div class="h1-bar">${escHtml(ex.title)}</div>`;
      bodyHtml += `<p class="intro">${escHtml(ex.intro)}</p>`;
      bodyHtml += renderQuestionsAndKeyHtml(
        ex.questions,
        `Answer Key: ${ex.title}`,
        figMap,
        ex.questions.some((q) => Boolean(q.sectionTag))
      );
      bodyHtml += '</div>';
    });
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<base href="${katexBaseUri}">
<title>${escHtml(book.title)}</title>
<style>
${katexCssText}
@page {
  size: A4;
  margin: 21mm 16mm 19mm 16mm;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: "Calibri", "Segoe UI", "Helvetica Neue", Arial, sans-serif;
  color: #1F2937;
  font-size: 10.2pt;
  line-height: 1.44;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.cover {
  page-break-after: always;
  min-height: 245mm;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 20mm 12mm;
  border: 2.5px solid #1B2A4A;
  border-radius: 10px;
  background: linear-gradient(180deg, #ffffff 0%, #fffaf4 100%);
}
.cover-logo { width: 135px; height: auto; margin-bottom: 16px; }
.brand-name { font-size: 26pt; font-weight: 800; color: #F28C28; letter-spacing: 0.6px; margin-bottom: 10px; }
.title-main { font-size: 27pt; font-weight: 800; color: #1B2A4A; line-height: 1.18; margin: 4px 0 8px; }
.title-sub { font-size: 13.5pt; font-weight: 700; color: #334155; margin-bottom: 14px; max-width: 520px; }
.title-bar {
  background: #1B2A4A;
  color: #FFFFFF;
  font-weight: 700;
  font-size: 9.8pt;
  padding: 10px 20px;
  border-radius: 6px;
  border-bottom: 3px solid #F28C28;
  margin: 8px 0 24px;
}
.cover-author { font-size: 13pt; font-weight: 700; color: #1B2A4A; font-style: italic; margin-top: 12px; }
.cover-note { font-size: 9.5pt; color: #4B5563; max-width: 480px; margin-top: 26px; border-top: 1.5px solid #F28C28; padding-top: 12px; }
.toc-box { page-break-after: auto; margin-bottom: 14px; }
.toc-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 5px 8px;
  border-bottom: 1px solid #E5E7EB;
  font-size: 9.5pt;
}
.toc-row strong { color: #1B2A4A; }
.toc-row span { color: #4B5563; font-size: 8.8pt; white-space: nowrap; }
.chapter-break { page-break-before: always; }
.part-pill {
  display: inline-block;
  background: #F28C28;
  color: #FFFFFF;
  font-weight: 800;
  font-size: 8pt;
  letter-spacing: 0.8px;
  padding: 3px 10px;
  border-radius: 4px;
  margin-bottom: 5px;
}
.h1-bar {
  font-size: 15.5pt;
  font-weight: 800;
  color: #1B2A4A;
  border-bottom: 2.5px solid #F28C28;
  padding-bottom: 4px;
  margin: 4px 0 10px;
  page-break-after: avoid;
}
.h2-bar {
  font-size: 12.5pt;
  font-weight: 800;
  color: #1B2A4A;
  border-left: 4px solid #F28C28;
  padding: 2px 0 2px 9px;
  margin: 14px 0 8px;
  page-break-after: avoid;
}
.subhead {
  font-size: 11pt;
  font-weight: 800;
  color: #1B2A4A;
  margin: 12px 0 6px;
  page-break-after: avoid;
}
.sec-banner {
  background: #1B2A4A;
  color: #FFFFFF;
  font-weight: 700;
  font-size: 9.5pt;
  padding: 5px 10px;
  border-left: 4px solid #F28C28;
  margin: 12px 0 8px;
  page-break-after: avoid;
}
.intro { color: #374151; font-size: 9.8pt; margin: 4px 0 10px; }
.rule-box {
  background: #FFF4E8;
  border-left: 4px solid #F28C28;
  padding: 8px 12px;
  margin: 7px 0;
  border-radius: 4px;
  break-inside: avoid;
}
.warn-box { background: #FEF2F2; border-left-color: #DC2626; }
.pf-box { background: #F0FDF4; border-left-color: #15803D; }
.rule-title { font-weight: 800; color: #1B2A4A; font-size: 10pt; margin-bottom: 3px; }
.rule-body { font-size: 9.5pt; color: #1F2937; }
.tbl-wrap { margin: 8px 0 12px; break-inside: avoid; }
.tbl-cap { font-weight: 700; font-size: 9.2pt; color: #1B2A4A; margin-bottom: 4px; }
.data-tbl { width: 100%; border-collapse: collapse; font-size: 9pt; }
.data-tbl th { background: #1B2A4A; color: #FFFFFF; padding: 5px 7px; border: 1px solid #CBD5E1; text-align: left; font-weight: 700; }
.data-tbl td { padding: 5px 7px; border: 1px solid #CBD5E1; vertical-align: top; }
.data-tbl tr:nth-child(even) td { background: #F8FAFC; }
.fig-wrap { margin: 6px 0 8px; text-align: center; break-inside: avoid; }
.fig-wrap svg { max-width: 86%; height: auto; display: block; margin: 0 auto; }
.fig-cap, .fig-note { font-size: 8.6pt; color: #4B5563; text-align: center; margin-top: 3px; }
.worked-item, .q-item { margin: 8px 0 10px; break-inside: avoid; }
.q-stem { font-size: 10pt; margin-bottom: 4px; }
.q-num { font-weight: 800; color: #1B2A4A; }
.worked-lbl { font-size: 8.8pt; font-weight: 700; color: #B45309; margin-right: 4px; }
.choices { display: grid; gap: 3px 14px; margin-left: 16px; font-size: 9.6pt; }
.choices.c4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.choices.c2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.sol-box {
  background: #EEF5F4;
  border-left: 3.5px solid #0F766E;
  padding: 6px 10px;
  border-radius: 4px;
  margin: 5px 0 6px 14px;
  font-size: 9.2pt;
  color: #1E293B;
}
.ak-section { page-break-before: always; }
.ak-tbl { width: 100%; border-collapse: collapse; margin: 6px 0 12px; font-size: 8.8pt; break-inside: avoid; }
.ak-tbl th { background: #1B2A4A; color: #FFFFFF; text-align: center; padding: 4px; border: 1px solid #CBD5E1; font-weight: 700; }
.ak-tbl td { text-align: center; padding: 3px 4px; border: 1px solid #CBD5E1; }
.ak-tbl td.ak-q { font-weight: 700; background: #F8FAFC; color: #1B2A4A; }
.ak-tbl td.ak-a { font-weight: 700; color: #0F766E; }
.keysol { font-size: 9pt; margin: 4px 0; padding: 3px 8px; background: #F8FAFC; border-left: 2.5px solid #CBD5E1; break-inside: avoid; }
.keysol strong { color: #1B2A4A; }
.katex { font-size: 1em; }
.katex-display { margin: 0.4em 0; }
</style>
</head>
<body>
  <div class="cover">
    <img class="cover-logo" src="${logoUri}" alt="ClipSAT">
    <div class="brand-name">ClipSAT</div>
    <div class="title-main">${escHtml(book.title)}</div>
    <div class="title-sub">${escHtml(book.subTitle)}</div>
    <div class="title-bar">${escHtml(book.subTitle2)}</div>
    <div class="cover-author">Mr Mohamed Abdallah</div>
    <div class="cover-note">${escHtml(book.note)}</div>
  </div>
  ${tocHtml}
  ${bodyHtml}
</body>
</html>`;
}

async function main() {
  const jsonOnly = process.argv.includes('--json-only');
  const onlyArg = process.argv.find((a) => a.startsWith('--only='));
  const onlyTrack = onlyArg ? onlyArg.split('=')[1].trim() : null;
  fs.mkdirSync(TMP_DIR, { recursive: true });
  if (!jsonOnly) {
    if (!onlyTrack || onlyTrack !== 'gmat') fs.mkdirSync(OUT_GDRIVE_DIR, { recursive: true });
    if (!onlyTrack || onlyTrack === 'gmat') fs.mkdirSync(OUT_GMAT_GDRIVE_DIR, { recursive: true });
  }

  let logoUri = '';
  let katexCssText = '';
  let katexBaseUri = '';
  let browser = null;

  if (!jsonOnly) {
    // Extract ClipSAT logo from Qudrat_1_GAT_ClipSAT.docx
    const logoPath = path.join(TMP_DIR, 'clipsat_logo.png');
    execSync(`/usr/bin/python3 -c "import zipfile; z=zipfile.ZipFile('${GDRIVE_SRC_DOCX}'); open('${logoPath}','wb').write(z.read('word/media/rId20.png'))"`);
    logoUri = 'data:image/png;base64,' + fs.readFileSync(logoPath).toString('base64');

    const katexCssPath = path.join(ROOT, 'public', 'vendor', 'katex', 'katex.min.css');
    katexCssText = fs.readFileSync(katexCssPath, 'utf8');
    katexBaseUri = 'file://' + path.join(ROOT, 'public', 'vendor', 'katex') + '/';

    browser = await chromium.launch({ headless: true });
  }

  try {
    for (const [track, cfg] of Object.entries(TRACK_CONFIGS)) {
      if (onlyTrack && track !== onlyTrack) continue;
      const trackDriveDir = track === 'gmat' ? OUT_GMAT_GDRIVE_DIR : OUT_GDRIVE_DIR;
      const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', track, '_meta.json'), 'utf8'));
      const figMap = {};

      const expandedPool = loadExpandedTrackPool(track, meta, figMap);
      console.log(`[${track}] Unique-skeleton pool size: ${expandedPool.length} items`);
      const { prepBook, remainingPool } = buildPrepBook(track, cfg, meta, figMap, expandedPool);
      const examsBook = buildExamsBook(track, cfg, figMap, remainingPool);

      const jsonPayload = { track, cfg, prepBook, examsBook, figMap };
      fs.writeFileSync(path.join(TMP_DIR, `${track}.json`), JSON.stringify(jsonPayload));
      if (jsonOnly) {
        console.log(`✓ JSON payload written: ${track}.json (${prepBook.chapters.length} chapters, ${examsBook.exams.length} exams)`);
        continue;
      }

      for (const [bookKey, bookObj, suffix] of [
        ['prep', prepBook, 'Preparation_Book_ClipSAT'],
        ['exams', examsBook, '20_Practice_Exams_ClipSAT']
      ]) {
        const htmlName = `${cfg.prefix}_${suffix}.html`;
        const htmlPath = path.join(TMP_DIR, htmlName);
        const pdfPath = path.join(trackDriveDir, `${cfg.prefix}_${suffix}.pdf`);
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
          margin: { top: '21mm', bottom: '19mm', left: '16mm', right: '16mm' }
        });
        await page.close();
        const szMb = (fs.statSync(pdfPath).size / (1024 * 1024)).toFixed(2);
        console.log(`✓ PDF rendered: ${path.basename(pdfPath)} (${szMb} MB, ${Object.keys(figMap).length} figs cached)`);
      }
    }
  } finally {
    if (browser) await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
