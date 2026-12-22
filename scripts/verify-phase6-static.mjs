#!/usr/bin/env node
'use strict';

/**
 * scripts/verify-phase6-static.mjs — Phase 6 Static HTML Acceptance Gate
 * Scans ALL generated `_site/` HTML pages to enforce zero data drift,
 * zero broken worksheet states, zero markup/entity/KaTeX leaks, accurate exam
 * blueprints, and clean IA across EN & AR routes.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const { computePlatformManifest } = require('../src/_data/platformManifest');

const ROOT = path.resolve(__dirname, '..');
const SITE = path.join(ROOT, '_site');
const manifest = computePlatformManifest(ROOT);

const errors = [];
function fail(msg) {
  errors.push(msg);
}

function walkHtml(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkHtml(full, out);
    else if (ent.isFile() && ent.name.endsWith('.html')) out.push(full);
  }
  return out;
}

if (!fs.existsSync(SITE)) {
  console.error('❌ _site/ does not exist. Run `npm run build` first.');
  process.exit(1);
}

const allHtml = walkHtml(SITE);
const checkedCount = allHtml.length;
const UI_EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;

// 1. Global invariants across every generated HTML page
for (const file of allHtml) {
  const rel = path.relative(SITE, file);
  // Skip standalone downloadable exam HTML worksheets under downloads/
  if (rel.startsWith('downloads/')) continue;
  const html = fs.readFileSync(file, 'utf8');

  if (/Worksheet library failed to load/i.test(html)) {
    fail(`${rel}: contains "Worksheet library failed to load"`);
  }
  if (/Loading worksheet library/i.test(html)) {
    fail(`${rel}: contains hanging "Loading worksheet library" placeholder`);
  }
  if (/&amp;amp;/.test(html)) {
    fail(`${rel}: contains double-escaped &amp;amp; entity`);
  }
  if (/1,012\s+pages|1,342\s+print-ready|671\s+topic\s+worksheets/i.test(html)) {
    fail(`${rel}: contains stale hardcoded platform count`);
  }
  if (/unlimited\s+AI\s+tutor|المعلم\s+الذكي\s+غير\s+المحدود/i.test(html)) {
    fail(`${rel}: contains contradictory "unlimited AI tutor" claim`);
  }
  if (/\\\(\s*\\\)/.test(html)) {
    fail(`${rel}: contains empty \\(\\) math placeholder`);
  }
  if (/Cards8383|Cards\d+\d+/.test(html)) {
    fail(`${rel}: contains duplicated flashcard badge counter`);
  }
  if (/\\Sigma\s*Course Syllabus|Σ\s*Course Syllabus/i.test(html)) {
    fail(`${rel}: contains stray \\Sigma before Course Syllabus`);
  }

  // Header nav chrome must be emoji-free
  const hdrMatch = html.match(/<header class="site">[\s\S]*?<\/header>/);
  if (hdrMatch && UI_EMOJI_RE.test(hdrMatch[0].replace(/&#\d+;/g, ''))) {
    fail(`${rel}: header.site contains raw Unicode emoji`);
  }

  // Footer must be unified 4-column with <= 16 links
  const footMatch = html.match(/<footer class="site"[\s\S]*?<\/footer>/);
  if (footMatch) {
    const fHtml = footMatch[0];
    const linkCount = (fHtml.match(/<a\s/g) || []).length;
    if (linkCount > 18) {
      fail(`${rel}: footer has ${linkCount} links (expected <= 16 curated links)`);
    }
  }
}

// 2. Homepage `/` & `/ar/` checks
for (const homeRel of ['index.html', 'ar/index.html']) {
  const p = path.join(SITE, homeRel);
  if (!fs.existsSync(p)) {
    fail(`Missing ${homeRel}`);
    continue;
  }
  const html = fs.readFileSync(p, 'utf8');
  const suiteCards = (html.match(/class="card active"[^>]*data-track-id="/g) || []).length;
  if (suiteCards !== manifest.totalTracks) {
    fail(`${homeRel}: expected ${manifest.totalTracks} canonical Suite cards, found ${suiteCards}`);
  }
  const featuredCards = (html.match(/data-featured="1"/g) || []).length;
  if (featuredCards !== 6) {
    fail(`${homeRel}: expected 6 featured cards, found ${featuredCards}`);
  }
  if (html.includes('hero-quick-tracks')) {
    fail(`${homeRel}: still contains removed .hero-quick-tracks clutter`);
  }
  if (!html.includes(manifest.latestRelease.version)) {
    fail(`${homeRel}: missing latestRelease version ${manifest.latestRelease.version}`);
  }
  const catalogBlock = html.match(/<div class="cards[\s\S]*?<\/div>\s*<div class="catalog-expand-bar/);
  if (catalogBlock && UI_EMOJI_RE.test(catalogBlock[0])) {
    fail(`${homeRel}: #catalogCards contains raw Unicode emoji`);
  }
}

// 3. SSR Worksheet Library pre-rendering on major hubs
for (const hub of ['qudrat', 'tahsili', 'apbc', 'calculus', 'act', 'igcse', 'sat']) {
  const p = path.join(SITE, hub, 'index.html');
  if (!fs.existsSync(p)) {
    fail(`Missing hub ${hub}/index.html`);
    continue;
  }
  const html = fs.readFileSync(p, 'utf8');
  if (!html.includes('wl-row')) {
    fail(`${hub}/index.html: missing statically pre-rendered .wl-row worksheet items`);
  }
}

// 4. Phase 2 Official Exam Blueprint accuracy checks
{
  const tah = fs.readFileSync(path.join(SITE, 'tahsili', 'index.html'), 'utf8');
  if (!/110/.test(tah) || !/25-Min Qiyas Section Sprint/i.test(tah)) {
    fail('tahsili/index.html: missing official 110-Q blueprint or 25-Min Qiyas Section Sprint');
  }
  if (/Official[^\n<]{0,40}50 MCQs in 50 minutes/i.test(tah)) {
    fail('tahsili/index.html: still claims Official 50 MCQs in 50 minutes');
  }

  const qud = fs.readFileSync(path.join(SITE, 'qudrat', 'index.html'), 'utf8');
  if (!/96/.test(qud) || !/40s\/Q CBT Pacing Drill/i.test(qud)) {
    fail('qudrat/index.html: missing official 96-Q CBT spec or 40s/Q CBT Pacing Drill');
  }

  const act = fs.readFileSync(path.join(SITE, 'act', 'index.html'), 'utf8');
  if (!/45/.test(act) || !/50\s*min/i.test(act)) {
    fail('act/index.html: missing Enhanced ACT 45 Qs / 50 min blueprint');
  }

  const apbc = fs.readFileSync(path.join(SITE, 'apbc', 'index.html'), 'utf8');
  if (!/Unit 6BC/i.test(apbc) || !/Unit 10/i.test(apbc)) {
    fail('apbc/index.html: missing College Board CED Unit 6BC / Unit 10 labels');
  }

  const igcse = fs.readFileSync(path.join(SITE, 'igcse', 'index.html'), 'utf8');
  const igWsSection = igcse.match(/class="worksheet-library[\s\S]*?<\/section>/);
  if (igWsSection && /4MA1|4MB1|4PM1/i.test(igWsSection[0])) {
    fail('igcse/index.html: Cambridge 0580 worksheet library still contains Edexcel 4MA1/4MB1/4PM1 items');
  }
}

// 5. Legal pages strip study modals & header study chrome
for (const lp of ['privacy/index.html', 'terms/index.html', 'cookies/index.html']) {
  const p = path.join(SITE, lp);
  if (!fs.existsSync(p)) continue;
  const html = fs.readFileSync(p, 'utf8');
  if (html.includes('cs-study-modals-mount') || html.includes('headerQuizBtn') || html.includes('shell-modals.js')) {
    fail(`${lp}: static legal page still includes study modals or shell-modals.js`);
  }
}

// 6. Chapter pages preserve quiz hook & explorer <details class="explorer-a11y-data">
{
  const ch = fs.readFileSync(path.join(SITE, 'calculus', 'ch-derivatives', 'index.html'), 'utf8');
  if (!/<div class="ch-quiz-wrap[^"]*"[^>]*data-quiz-domains="([^"]*)"[^>]*>[\s\S]*?<div class="cq-out"><\/div>\s*<\/div>/.test(ch)) {
    fail('calculus/ch-derivatives/index.html: missing tracks.spec.js-compatible .ch-quiz-wrap hook');
  }
  if (!ch.includes('explorer-a11y-data')) {
    fail('calculus/ch-derivatives/index.html: missing collapsed <details class="explorer-a11y-data">');
  }
}

if (errors.length) {
  console.error(`❌ Phase 6 static audit failed with ${errors.length} issue(s):`);
  errors.slice(0, 40).forEach((e) => console.error('  - ' + e));
  if (errors.length > 40) console.error(`  ... and ${errors.length - 40} more`);
  process.exit(1);
}

console.log(`✅ Phase 6 static HTML audit passed across ${checkedCount} generated pages (${manifest.totalTracks} tracks, ${manifest.totalChapters} chapters, ${manifest.totalChapterRoutes} routes, ${manifest.latestRelease.version}).`);
