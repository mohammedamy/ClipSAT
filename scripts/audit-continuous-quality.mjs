#!/usr/bin/env node
/**
 * scripts/audit-continuous-quality.mjs
 *
 * Continuous Quality Telemetry for ClipSAT:
 *   1. Question Bank Redundancy (exact duplicates, number-template clones, >=5x heavy clusters)
 *   2. Rendered SVG Figure Quality (viewBox font-size < 10.5px, missing text halo, bbox label overlaps)
 *   3. Interactive Explorer Richness (total explorers, 1-control explorers, multi-explorer chapters)
 *
 * Usage: node scripts/audit-continuous-quality.mjs [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const BANK_DIR = path.join(ROOT, 'bank-data');
const CONTENT_DIR = path.join(ROOT, 'content');
const asJson = process.argv.includes('--json');

// Load ClipSAT figure renderer
const win = {};
const figSrcPath = fs.existsSync(path.join(ROOT, 'public', 'js', 'figures.js'))
  ? path.join(ROOT, 'public', 'js', 'figures.js')
  : path.join(ROOT, 'src', 'scripts', 'modules', '02c-figures.js');
vm.runInNewContext(fs.readFileSync(figSrcPath, 'utf8'), { window: win });
const renderFig = win._renderFig;

function normText(s) {
  return String(s || '').replace(/\\[()[\]]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
}

function templateKey(s) {
  return normText(s).replace(/-?\d+(?:\.\d+)?/g, '#');
}

function analyzeSvg(svg) {
  if (!svg || typeof svg !== 'string' || !svg.includes('<svg')) {
    return { texts: 0, tinyFonts: 0, noHalo: 0, overlaps: 0 };
  }
  const boxes = [];
  let texts = 0;
  let tinyFonts = 0;
  let noHalo = 0;

  const textRe = /<text\b([^>]*)>([\s\S]*?)<\/text>/gi;
  let m;
  while ((m = textRe.exec(svg)) !== null) {
    texts++;
    const attrs = m[1] || '';
    const inner = m[2] || '';
    const plain = inner.replace(/<[^>]*>/g, '').trim();
    const fsM = /\bfont-size="([\d.]+)"/i.exec(attrs);
    const fsVal = fsM ? parseFloat(fsM[1]) : 11;
    if (fsVal < 10.5) tinyFonts++;

    const isWhite = /\bfill="\s*(?:#fff\b|#ffffff\b|white|#f8fafc)/i.test(attrs);
    if (!isWhite && !/\bpaint-order="stroke fill"/i.test(attrs)) noHalo++;

    if (!/\btransform=/i.test(attrs) && !/<tspan[^>]*\bx=/i.test(inner)) {
      const xM = /\bx="([-\d.]+)"/i.exec(attrs);
      const yM = /\by="([-\d.]+)"/i.exec(attrs);
      if (xM && yM && plain) {
        const x = parseFloat(xM[1]);
        const y = parseFloat(yM[1]);
        const ancM = /\btext-anchor="([^"]+)"/i.exec(attrs);
        const anc = ancM ? ancM[1].toLowerCase() : 'start';
        const dbM = /\bdominant-baseline="([^"]+)"/i.exec(attrs);
        const db = dbM ? dbM[1].toLowerCase() : '';
        const w = Math.max(fsVal * 0.72, plain.length * fsVal * 0.52);
        const h = fsVal * 1.05;
        const x0 = anc === 'middle' ? x - w / 2 : (anc === 'end' ? x - w : x);
        const y0 = (db === 'middle' || db === 'central') ? y - h * 0.5 : (db === 'hanging' ? y : y - h * 0.8);
        boxes.push({ x0, y0, x1: x0 + w, y1: y0 + h });
      }
    }
  }

  let overlaps = 0;
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j];
      const ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
      const oy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
      if (ox > 1.5 && oy > 1.5) overlaps++;
    }
  }
  return { texts, tinyFonts, noHalo, overlaps };
}

// 1. Audit Question Banks & Figures
const bankFiles = fs.readdirSync(BANK_DIR).filter((f) => f.endsWith('.json')).sort();
const bankStats = [];
let totalQ = 0, totalExact = 0, totalTmpl = 0, totalHeavy = 0;
let totalSvgFigs = 0, totalSvgTexts = 0, totalTinyFonts = 0, totalNoHalo = 0, totalOverlapSvgs = 0;

for (const f of bankFiles) {
  const slug = f.replace(/\.json$/, '');
  const data = JSON.parse(fs.readFileSync(path.join(BANK_DIR, f), 'utf8'));
  const pool = data.pool || [];
  const exMap = new Map();
  const tmMap = new Map();

  for (const q of pool) {
    totalQ++;
    const nt = normText(q.text);
    const tt = templateKey(q.text);
    exMap.set(nt, (exMap.get(nt) || 0) + 1);
    tmMap.set(tt, (tmMap.get(tt) || 0) + 1);

    if (q.figure) {
      const html = renderFig(q.figure);
      if (html && html.includes('<svg')) {
        totalSvgFigs++;
        const st = analyzeSvg(html);
        totalSvgTexts += st.texts;
        totalTinyFonts += st.tinyFonts;
        totalNoHalo += st.noHalo;
        if (st.overlaps > 0) totalOverlapSvgs++;
      }
    }
  }

  let exDup = 0, tmDup = 0, heavy = 0;
  for (const c of exMap.values()) if (c > 1) exDup += c - 1;
  for (const c of tmMap.values()) {
    if (c > 1) tmDup += c - 1;
    if (c >= 5) heavy += c;
  }
  totalExact += exDup;
  totalTmpl += tmDup;
  totalHeavy += heavy;
  bankStats.push({ slug, total: pool.length, exDup, tmDup, tmPct: +(tmDup / pool.length * 100).toFixed(1), heavy });
}

// 2. Audit Chapters (Static Figures & Explorers)
const tracks = fs.readdirSync(CONTENT_DIR).filter((d) => fs.statSync(path.join(CONTENT_DIR, d)).isDirectory()).sort();
let totalChapters = 0, totalExplorers = 0, oneControlExplorers = 0;
const crowdedChapters = [];
const oneCtrlList = [];

for (const tr of tracks) {
  const tdir = path.join(CONTENT_DIR, tr);
  for (const fn of fs.readdirSync(tdir).filter((f) => f.endsWith('.json') && !f.startsWith('_')).sort()) {
    const ch = JSON.parse(fs.readFileSync(path.join(tdir, fn), 'utf8'));
    totalChapters++;
    const blocks = (ch.content && Array.isArray(ch.content.blocks)) ? ch.content.blocks : [];
    let chExps = 0;
    for (const b of blocks) {
      if (b.kind === 'figure' && b.figure) {
        const html = renderFig(b.figure);
        if (html && html.includes('<svg')) {
          totalSvgFigs++;
          const st = analyzeSvg(html);
          totalSvgTexts += st.texts;
          totalTinyFonts += st.tinyFonts;
          totalNoHalo += st.noHalo;
          if (st.overlaps > 0) totalOverlapSvgs++;
        }
      }
      if (b.kind === 'explorer') {
        totalExplorers++;
        chExps++;
        const nCtrl = Array.isArray(b.controls) ? b.controls.length : 0;
        if (nCtrl <= 1) {
          oneControlExplorers++;
          oneCtrlList.push(`${tr}/${ch.id}:${b.canvasId || '3d'} (${nCtrl})`);
        }
      }
    }
    if (chExps >= 3) crowdedChapters.push(`${tr}/${ch.id} (${chExps})`);
  }
}

const summary = {
  banks: {
    tracks: bankStats.length,
    totalQuestions: totalQ,
    exactDuplicates: totalExact,
    templateDuplicates: totalTmpl,
    templateDupPct: +(totalTmpl / totalQ * 100).toFixed(1),
    heavyCloneClusterItems: totalHeavy,
    topRedundantTracks: bankStats.slice().sort((a, b) => b.tmPct - a.tmPct).slice(0, 10),
  },
  svgFigures: {
    totalSvgFigures: totalSvgFigs,
    totalTextNodes: totalSvgTexts,
    tinyFontsUnder10_5: totalTinyFonts,
    unhaloedLabels: totalNoHalo,
    svgsWithLabelOverlap: totalOverlapSvgs,
    overlapRatePct: +(totalOverlapSvgs / Math.max(1, totalSvgFigs) * 100).toFixed(2),
  },
  explorers: {
    totalChapters,
    totalExplorers,
    oneControlExplorers,
    chaptersWith3PlusExplorers: crowdedChapters.length,
    crowdedChapters: crowdedChapters.slice(0, 12),
    sampleOneControlExplorers: oneCtrlList.slice(0, 15),
  },
};

if (asJson) {
  console.log(JSON.stringify(summary, null, 2));
} else {
  console.log('══════════════════════════════════════════════════════════════');
  console.log('        ClipSAT Continuous Quality & Redundancy Telemetry     ');
  console.log('══════════════════════════════════════════════════════════════');
  console.log(`\n1. Question Banks (${summary.banks.tracks} tracks, ${totalQ.toLocaleString()} items):`);
  console.log(`   Exact duplicates: ${totalExact} | Template clones: ${totalTmpl.toLocaleString()} (${summary.banks.templateDupPct}%) | Heavy >=5x items: ${totalHeavy.toLocaleString()}`);
  console.log('   Top 10 remaining tracks by template-clone %:');
  for (const r of summary.banks.topRedundantTracks) {
    console.log(`     - ${r.slug.padEnd(10)} ${String(r.total).padStart(4)} Qs | tmpl_dup=${String(r.tmDup).padStart(4)} (${String(r.tmPct).padStart(5)}%) | heavy>=5x=${r.heavy}`);
  }
  console.log(`\n2. SVG Graph Quality (${totalSvgFigs.toLocaleString()} rendered SVGs, ${totalSvgTexts.toLocaleString()} text nodes):`);
  console.log(`   Tiny font-size (<10.5): ${totalTinyFonts} | Un-haloed labels: ${totalNoHalo} | SVGs with potential overlap: ${totalOverlapSvgs} (${summary.svgFigures.overlapRatePct}%)`);
  console.log(`\n3. Interactive Explorers (${totalChapters} chapters):`);
  console.log(`   Total explorers: ${totalExplorers} | <=1-control explorers: ${oneControlExplorers} | Chapters with >=3 explorers: ${crowdedChapters.length}`);
  if (crowdedChapters.length) console.log(`   Crowded chapters: ${crowdedChapters.join(', ')}`);
}
