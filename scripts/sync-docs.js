#!/usr/bin/env node
// scripts/sync-docs.js — Single Source-of-Truth Documentation Synchronizer (WP-48)
//
// Dynamically computes live curriculum, bank, interactive, and build metrics directly
// from content/{track}/_meta.json, bank-data/{track}.json, src/scripts/ix-data/{track}.js,
// tools/worksheet_gen/topics/{track}/{ws}.json, and public/downloads/{track}/{file}.pdf,
// keeping README.md, AGENTS.md, and docs/ARCHITECTURE.md permanently synchronized.
//
// Usage:
//   node scripts/sync-docs.js           # Rewrite @AUTOGEN sections in-place
//   node scripts/sync-docs.js --check   # Exit 1 if docs drift from content/{track}/_meta.json
//   node scripts/sync-docs.js --json    # Print computed metrics JSON to stdout
'use strict';

const fs = require('fs');
const path = require('path');
const { computePlatformManifest } = require('../src/_data/platformManifest');

const ROOT = path.resolve(__dirname, '..');

const CATEGORY_RULES = [
  { label: 'US & Regional Standardized Testing', tracks: ['sat', 'satrw', 'act', 'acter', 'act2', 'act2l2', 'act2phys', 'act2chem', 'act2bio', 'est', 'estlw', 'est2', 'est2l2', 'est2phys', 'est2chem', 'est2bio', 'gmat', 'gmatdi', 'gmatvr'] },
  { label: 'Saudi National Exams (ETEC / Qiyas)', tracks: ['qudrat', 'qudratv', 'tahsili', 'tahphys', 'tahchem', 'tahbio', 'pgat', 'pgatv', 'gaten', 'step'] },
  { label: 'Advanced Placement (College Board AP)', tracks: ['apab', 'apbc', 'appc', 'apstats', 'apchem', 'apbio', 'apphys1', 'apphys2', 'apphyscm', 'apphyscem', 'apush'] },
  { label: 'UK & International Boards — Cambridge, Edexcel & AQA (GCSE / IGCSE / A-Level)', tracks: ['igcse', 'igcsebio', 'edexcel', 'addmath', 'aslevel', 'a2level', 'asbio', 'a2bio', 'aqao', 'aqaas', 'aqaa2'] },
  { label: 'International Baccalaureate (IBO)', tracks: ['ibsl', 'ibhl'] },
  { label: 'Mathematical Olympiad & Competitions', tracks: ['olympiad'] },
  { label: 'Secondary Mathematics Foundations', tracks: ['algebra', 'alg2', 'geo', 'precalc'] },
  { label: 'University & Applied STEM Mathematics', tracks: ['calculus', 'mvc', 'linalg', 'odes', 'mathai'] }
];

function collectRepoMetrics(rootDir = ROOT) {
  const pm = computePlatformManifest(rootDir);
  return {
    trackCount: pm.totalTracks,
    chapterCount: pm.totalChapters,
    chapterRoutesCount: pm.totalChapterRoutes,
    totalBankItems: pm.totalBankQuestions,
    sympyCertCount: pm.sympyCertCount,
    reviewHashCount: pm.reviewHashCount,
    totalPracticeItems: pm.totalPracticeItems,
    totalActivities: pm.totalActivities,
    totalWorksheets: pm.totalWorksheets,
    totalPdfs: pm.totalPdfs,
    tracks: pm.tracksList.map((t) => ({
      slug: t.slug,
      titleEn: t.titleEn,
      titleAr: t.titleAr,
      examBoard: t.examBoard,
      chapters: t.chapters,
      bankItems: t.bankQuestions,
      structuredItems: t.structuredItems,
      sprItems: t.sprItems,
      bilingualBank: t.bilingualBank,
    })),
  };
}

function renderStatsBlock(m) {
  return [
    '<!-- @AUTOGEN:STATS_START -->',
    `- **Curriculum Tracks:** **${m.trackCount}** tracks (\`content/{track}/_meta.json\`)`,
    `- **Chapters & Locale-Split SSG Routes:** **${m.chapterCount}** chapters → **${m.chapterRoutesCount.toLocaleString()}** indexable EN (\`/{track}/{chapter}/\`) & AR (\`/ar/{track}/{chapter}/\`) pages`,
    `- **Verified Question Bank (Schema v2):** **${m.totalBankItems.toLocaleString()}** items (**${m.sympyCertCount.toLocaleString()}** executable SymPy certificates + **${m.reviewHashCount.toLocaleString()}** SHA-256 educator review hashes; 100% 3PL IRT calibrated)`,
    `- **Interactive Learning & Exports:** **${m.totalActivities.toLocaleString()}** bilingual interactive activities, **${m.totalPracticeItems.toLocaleString()}** chapter practice-set items, **${m.totalWorksheets}** topic worksheets, and **${m.totalPdfs}** printable PDFs`,
    '<!-- @AUTOGEN:STATS_END -->'
  ].join('\n');
}

function renderTracksTable(m) {
  const bySlug = new Map(m.tracks.map((t) => [t.slug, t]));
  const assigned = new Set();
  const rows = [];

  for (const cat of CATEGORY_RULES) {
    const items = [];
    for (const slug of cat.tracks) {
      const t = bySlug.get(slug);
      if (!t) continue;
      assigned.add(slug);
      items.push(`${t.titleEn} (\`${t.slug}\`, ${t.chapters} ch, ${t.bankItems.toLocaleString()} Qs)`);
    }
    if (items.length > 0) {
      rows.push(`| **${cat.label}** | ${items.join(' · ')} |`);
    }
  }

  const extras = m.tracks.filter((t) => !assigned.has(t.slug));
  if (extras.length > 0) {
    rows.push(
      `| **Additional Tracks** | ${extras
        .map((t) => `${t.titleEn} (\`${t.slug}\`, ${t.chapters} ch, ${t.bankItems.toLocaleString()} Qs)`)
        .join(' · ')} |`
    );
  }

  return [
    '<!-- @AUTOGEN:TRACKS_START -->',
    `### Supported Curriculum Tracks (${m.trackCount} Tracks · ${m.chapterCount} Chapters · ${m.totalBankItems.toLocaleString()} Bank Questions)`,
    '',
    '| Category | Tracks (Slug, Chapters, Verified Bank Items) |',
    '| :--- | :--- |',
    ...rows,
    '<!-- @AUTOGEN:TRACKS_END -->'
  ].join('\n');
}

function replaceAutogenBlocks(content, statsBlock, tracksBlock) {
  let next = content;
  if (/<!-- @AUTOGEN:STATS_START -->[\s\S]*?<!-- @AUTOGEN:STATS_END -->/.test(next)) {
    next = next.replace(/<!-- @AUTOGEN:STATS_START -->[\s\S]*?<!-- @AUTOGEN:STATS_END -->/g, statsBlock);
  }
  if (/<!-- @AUTOGEN:TRACKS_START -->[\s\S]*?<!-- @AUTOGEN:TRACKS_END -->/.test(next)) {
    next = next.replace(/<!-- @AUTOGEN:TRACKS_START -->[\s\S]*?<!-- @AUTOGEN:TRACKS_END -->/g, tracksBlock);
  }
  return next;
}

const STALE_PATTERNS = [
  /\b(?:21|23|24|26)\s+(?:international,\s+standardized,\s+and\s+university\s+mathematics\s+)?tracks\b/i,
  /Supported Curriculum Tracks \(26 Tracks\)/i,
  /Content model is mid-migration/i,
  /ClipSAT is mid-migration/i,
  /Monetization is copy,\s*not code/i
];

function syncDocs({ rootDir = ROOT, checkOnly = false } = {}) {
  const metrics = collectRepoMetrics(rootDir);
  const statsBlock = renderStatsBlock(metrics);
  const tracksBlock = renderTracksTable(metrics);

  const targets = ['README.md', 'AGENTS.md', 'docs/ARCHITECTURE.md'];
  const drifted = [];
  const staleHits = [];

  for (const rel of targets) {
    const abs = path.join(rootDir, rel);
    if (!fs.existsSync(abs)) {
      drifted.push(`${rel} (missing file)`);
      continue;
    }
    const current = fs.readFileSync(abs, 'utf8');
    if (!current.includes('<!-- @AUTOGEN:STATS_START -->')) {
      drifted.push(`${rel} (missing @AUTOGEN:STATS_START marker)`);
    }
    const updated = replaceAutogenBlocks(current, statsBlock, tracksBlock);
    for (const pat of STALE_PATTERNS) {
      if (pat.test(updated)) {
        staleHits.push(`${rel}: matched stale phrase ${pat}`);
      }
    }
    if (updated !== current) {
      if (checkOnly) {
        drifted.push(rel);
      } else {
        fs.writeFileSync(abs, updated, 'utf8');
      }
    }
  }

  return { metrics, drifted, staleHits };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--json')) {
    console.log(JSON.stringify(collectRepoMetrics(ROOT), null, 2));
    process.exit(0);
  }
  const checkOnly = args.includes('--check');
  const { metrics, drifted, staleHits } = syncDocs({ rootDir: ROOT, checkOnly });
  if (staleHits.length > 0 || drifted.length > 0) {
    console.error('❌ Documentation source-of-truth check failed:');
    for (const s of staleHits) console.error('  - Stale text:', s);
    for (const d of drifted) console.error('  - Out-of-sync file:', d, '(run `npm run docs:sync`)');
    process.exit(1);
  }
  console.log(
    `✓ Documentation ${checkOnly ? 'verified' : 'synchronized'} across README.md, AGENTS.md & docs/ARCHITECTURE.md ` +
      `(${metrics.trackCount} tracks, ${metrics.chapterCount} chapters, ${metrics.totalBankItems.toLocaleString()} bank items)`
  );
}

module.exports = {
  collectRepoMetrics,
  renderStatsBlock,
  renderTracksTable,
  syncDocs
};
