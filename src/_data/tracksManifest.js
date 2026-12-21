'use strict';

/**
 * src/_data/tracksManifest.js — Single Source of Truth for Curriculum & Site Metrics
 *
 * Computes live curriculum counts across all content/{track}/_meta.json tracks,
 * chapter JSON files (explorers), bank-data/{track}.json (Schema v2 items),
 * src/scripts/ix-data/{track}.js (interactive activities), and public/downloads/{track}/manifest.json.
 *
 * Exposed to all Eleventy templates as `tracksManifest` and usable directly from
 * build.js, scripts/sync-docs.js, scripts/sync-track-meta.js, and verification suites.
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { NAV_TREE_DATA, getAllNavLeaves } = require('./navTreeData');

const ROOT_DEFAULT = path.resolve(__dirname, '..', '..');

const CATEGORY_META = {
  usStandardized: {
    id: 'tests',
    tracks: ['sat', 'satrw', 'act', 'acter', 'act2', 'act2l2', 'act2phys', 'act2chem', 'act2bio', 'est', 'estlw', 'est2', 'est2l2', 'est2phys', 'est2chem', 'est2bio', 'gmat', 'gmatdi', 'gmatvr'],
  },
  saudiQiyas: {
    id: 'national',
    tracks: ['qudrat', 'qudratv', 'tahsili', 'tahphys', 'tahchem', 'tahbio', 'pgat', 'pgatv', 'gaten', 'step'],
  },
  ap: {
    id: 'ap',
    tracks: ['apab', 'apbc', 'appc', 'apstats', 'apchem', 'apbio', 'apphys1', 'apphys2', 'apphyscm', 'apphyscem'],
  },
  ukCamEdx: {
    id: 'igcse-edexcel',
    tracks: ['igcse', 'igcsebio', 'edexcel', 'addmath', 'aslevel', 'a2level', 'asbio', 'a2bio'],
  },
  ib: {
    id: 'ib',
    tracks: ['ibsl', 'ibhl'],
  },
  coreSecondary: {
    id: 'core',
    tracks: ['algebra', 'alg2', 'geo', 'precalc'],
  },
  olympiad: {
    id: 'olympiad',
    tracks: ['olympiad'],
  },
  university: {
    id: 'univ',
    tracks: ['calculus', 'mvc', 'linalg', 'odes', 'mathai'],
  },
};

function computeTracksManifest(rootDir = ROOT_DEFAULT) {
  const contentDir = path.join(rootDir, 'content');
  const bankDir = path.join(rootDir, 'bank-data');
  const ixDir = path.join(rootDir, 'src', 'scripts', 'ix-data');
  const wsDir = path.join(rootDir, 'tools', 'worksheet_gen', 'topics');
  const dlDir = path.join(rootDir, 'public', 'downloads');

  const trackSlugs = fs.existsSync(contentDir)
    ? fs.readdirSync(contentDir).filter((d) => fs.existsSync(path.join(contentDir, d, '_meta.json'))).sort()
    : [];

  const tracksById = {};
  const tracksList = [];
  let totalChapters = 0;
  let totalExplorers = 0;
  let totalBankQuestions = 0;
  let sympyCertCount = 0;
  let reviewHashCount = 0;
  let totalPracticeItems = 0;
  let totalActivities = 0;
  let totalWorksheets = 0;
  let totalPdfs = 0;
  let totalWsManifestEn = 0;
  let totalExManifestEn = 0;
  let totalExManifestAll = 0;
  let totalManifestItems = 0;

  // Preload ix-data activity counts
  const ixStore = {};
  if (fs.existsSync(ixDir)) {
    for (const f of fs.readdirSync(ixDir).filter((x) => x.endsWith('.js')).sort()) {
      const code = fs.readFileSync(path.join(ixDir, f), 'utf8');
      const win = {};
      vm.runInNewContext(code, { window: win });
      for (const fn of win.__ixData || []) fn(ixStore);
    }
  }

  for (const slug of trackSlugs) {
    const rawMeta = JSON.parse(fs.readFileSync(path.join(contentDir, slug, '_meta.json'), 'utf8'));
    const meta = rawMeta.meta || {};
    const chOrder = Array.isArray(rawMeta.chapterOrder) ? rawMeta.chapterOrder : [];
    totalChapters += chOrder.length;

    let trackExplorers = 0;
    let trackActivities = 0;
    for (const chId of chOrder) {
      const chPath = path.join(contentDir, slug, `${chId}.json`);
      if (fs.existsSync(chPath)) {
        const ch = JSON.parse(fs.readFileSync(chPath, 'utf8'));
        for (const b of ((ch.content && ch.content.blocks) || [])) {
          if (b.kind === 'explorer') trackExplorers++;
        }
      }
      if (Array.isArray(ixStore[chId])) {
        trackActivities += ixStore[chId].length;
      }
    }
    totalExplorers += trackExplorers;

    const psPath = path.join(contentDir, slug, '_practice-set.json');
    let practiceItems = 0;
    if (fs.existsSync(psPath)) {
      const ps = JSON.parse(fs.readFileSync(psPath, 'utf8'));
      practiceItems = Array.isArray(ps.items) ? ps.items.length : 0;
    }
    totalPracticeItems += practiceItems;

    const bankPath = path.join(bankDir, `${slug}.json`);
    let bankQuestions = 0;
    if (fs.existsSync(bankPath)) {
      const bank = JSON.parse(fs.readFileSync(bankPath, 'utf8'));
      const pool = Array.isArray(bank.pool) ? bank.pool : [];
      bankQuestions = pool.length;
      totalBankQuestions += pool.length;
      for (const q of pool) {
        if (q.sympy_cert) sympyCertCount++;
        else if (q.educator_review_hash) reviewHashCount++;
      }
    }

    const wsTopicDir = path.join(wsDir, slug);
    const topicWorksheets = fs.existsSync(wsTopicDir)
      ? fs.readdirSync(wsTopicDir).filter((x) => x.endsWith('.json')).length
      : 0;

    const dlTrackDir = path.join(dlDir, slug);
    const pdfCount = fs.existsSync(dlTrackDir)
      ? fs.readdirSync(dlTrackDir).filter((x) => x.endsWith('.pdf')).length
      : 0;
    totalPdfs += pdfCount;

    const mfPath = path.join(dlTrackDir, 'manifest.json');
    const mf = fs.existsSync(mfPath) ? JSON.parse(fs.readFileSync(mfPath, 'utf8')) : [];
    const mfEn = mf.filter((x) => (x.lang || 'en') === 'en');
    const mfAr = mf.filter((x) => x.lang === 'ar');
    const worksheetsEn = mfEn.filter((x) => !x.isFullExam).length;
    const examsEn = mfEn.filter((x) => Boolean(x.isFullExam)).length;
    const worksheetsAr = mfAr.filter((x) => !x.isFullExam).length;
    const examsAr = mfAr.filter((x) => Boolean(x.isFullExam)).length;

    totalManifestItems += mf.length;
    totalWsManifestEn += worksheetsEn;
    totalExManifestEn += examsEn;
    totalExManifestAll += examsEn + examsAr;

    const info = {
      slug,
      titleEn: (meta.title && meta.title.en) || slug.toUpperCase(),
      titleAr: (meta.title && meta.title.ar) || (meta.title && meta.title.en) || slug.toUpperCase(),
      examBoard: meta.examBoard || '',
      chapters: chOrder.length,
      explorers: trackExplorers,
      bankQuestions,
      practiceItems,
      activities: trackActivities,
      topicWorksheets,
      pdfCount,
      worksheetsEn,
      examsEn,
      worksheetsAr,
      examsAr,
      manifestEnCount: mfEn.length,
      manifestArCount: mfAr.length,
      manifestTotalCount: mf.length,
    };
    tracksById[slug] = info;
    tracksList.push(info);
  }

  for (const arr of Object.values(ixStore)) {
    if (Array.isArray(arr)) totalActivities += arr.length;
  }
  if (fs.existsSync(wsDir)) {
    for (const d of fs.readdirSync(wsDir).sort()) {
      const dp = path.join(wsDir, d);
      if (fs.statSync(dp).isDirectory()) {
        totalWorksheets += fs.readdirSync(dp).filter((x) => x.endsWith('.json')).length;
      }
    }
  }

  const navLeaves = getAllNavLeaves();
  const navTreeCounts = {};
  for (const cat of NAV_TREE_DATA) {
    navTreeCounts[cat.id] = cat.groups.reduce((s, g) => s + g.tracks.length, 0);
  }

  const manifest = {
    schemaVersion: 1,
    lastUpdatedEn: 'December 14, 2026',
    lastUpdatedAr: '14 ديسمبر 2026',
    totalTracks: tracksList.length,
    totalPathways: navLeaves.length,
    totalChapters,
    totalChapterRoutes: totalChapters * 2,
    totalExplorers,
    totalBankQuestions,
    totalBankQuestionsFmt: totalBankQuestions.toLocaleString('en-US'),
    sympyCertCount,
    sympyCertCountFmt: sympyCertCount.toLocaleString('en-US'),
    reviewHashCount,
    reviewHashCountFmt: reviewHashCount.toLocaleString('en-US'),
    totalPracticeItems,
    totalPracticeItemsFmt: totalPracticeItems.toLocaleString('en-US'),
    totalActivities,
    totalActivitiesFmt: totalActivities.toLocaleString('en-US'),
    totalWorksheets,
    totalPdfs,
    totalPdfsFmt: totalPdfs.toLocaleString('en-US'),
    totalManifestItems,
    totalWsManifestEn,
    totalExManifestEn,
    totalExManifestAll,
    totalExManifestAllFmt: totalExManifestAll.toLocaleString('en-US'),
    featuredTracks: ['sat', 'qudrat', 'tahsili', 'igcse', 'calculus', 'gmat'],
    navTreeCounts,
    categoryCounts: {
      all: navLeaves.length,
      canonical: tracksList.length,
      national: CATEGORY_META.saudiQiyas.tracks.length,
      tests: CATEGORY_META.usStandardized.tracks.length + 1, // +1 olympiad in tests pill if tagged
      englishRw: 5, // satrw, acter, estlw, gmatvr, step
      igcseEdexcel: 19, // igcse, igcsebio, addmath, edexcel (+5 subtracks), aslevel, a2level, asbio, a2bio (+6 paper hubs)
      alevel: 10, // aslevel, a2level, asbio, a2bio + 6 component hubs
      ib: 8, // ibsl, ibhl + 6 IB pathway hubs
      core: 5, // calculus, algebra, alg2, geo, precalc
      univ: 4, // linalg, mvc, odes, mathai
      ap: 10, // apab, apbc, appc, apstats, apchem, apbio, apphys1, apphys2, apphyscm, apphyscem
      intl: 27, // 19 igcseEdexcel + 8 ib
    },
    navTree: NAV_TREE_DATA,
    tracksById,
  };

  return manifest;
}

let _cached = null;
module.exports = function () {
  if (!_cached) _cached = computeTracksManifest(ROOT_DEFAULT);
  return _cached;
};
module.exports.computeTracksManifest = computeTracksManifest;
