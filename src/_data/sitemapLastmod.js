'use strict';

/**
 * src/_data/sitemapLastmod.js
 *
 * Builds an ISO-8601 (YYYY-MM-DD) last-modified lookup table across `content/` and `src/`
 * in a single `git log` pass (~150 ms) with filesystem mtime fallback for locally modified
 * or untracked files and shallow CI clones.
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..', '..');

module.exports = function () {
  const today = new Date().toISOString().slice(0, 10);
  const gitDates = new Map();
  const dirtyFiles = new Set();

  try {
    const out = execFileSync(
      'git',
      ['log', '--format=COMMIT:%cs', '--name-only', '--', 'content', 'src'],
      { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }
    );
    let curDate = '';
    for (const rawLine of out.split('\n')) {
      const line = rawLine.trim();
      if (!line) continue;
      if (line.startsWith('COMMIT:')) {
        curDate = line.slice(7).trim();
      } else if (curDate && !gitDates.has(line)) {
        gitDates.set(line, curDate);
      }
    }
  } catch (_err) {
    // Shallow or non-git build environment: fall back to fs mtime below.
  }

  try {
    const st = execFileSync(
      'git',
      ['status', '--porcelain', '--', 'content', 'src'],
      { cwd: ROOT, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 }
    );
    for (const rawLine of st.split('\n')) {
      if (rawLine.length < 4) continue;
      let rel = rawLine.slice(3).trim();
      const arrow = rel.indexOf(' -> ');
      if (arrow !== -1) rel = rel.slice(arrow + 4).trim();
      if (rel) dirtyFiles.add(rel.replace(/^"|"$/g, ''));
    }
  } catch (_err) {
    // Ignore if git status unavailable.
  }

  function mtimeIso(relPath) {
    try {
      const st = fs.statSync(path.join(ROOT, relPath));
      return st.mtime.toISOString().slice(0, 10);
    } catch (_err) {
      return '';
    }
  }

  function forPath(relPath) {
    if (!relPath) return today;
    const norm = String(relPath).replace(/^\/+/, '');
    if (dirtyFiles.has(norm)) {
      return mtimeIso(norm) || today;
    }
    return gitDates.get(norm) || mtimeIso(norm) || today;
  }

  function forMax(paths) {
    let best = '';
    for (const p of paths || []) {
      const d = forPath(p);
      if (d && d > best) best = d;
    }
    return best || today;
  }

  return {
    today,
    forPath,
    forMax,
    forStatic(urlPath) {
      const clean = String(urlPath || '').replace(/^\/+/, '');
      if (clean === 'changelog.html') return forPath('src/changelog.njk');
      if (clean === 'rigor-standard.html') return forPath('src/rigor-standard.njk');
      if (clean === 'free-tier-promise.html') return forPath('src/free-tier-promise.njk');
      if (clean === '') return forMax(['src/index.njk', 'src/_includes/tracks/home.html']);
      if (clean === 'ar/') return forMax(['src/ar/index.njk', 'src/_includes/tracks/home.html']);
      if (clean === 'calculator/') return forPath('src/calculator/index.njk');
      if (clean === 'ar/calculator/') return forMax(['src/ar/calculator/index.njk', 'src/_includes/partials/calculator-styles-and-script.njk']);
      const slug = clean.replace(/\/+$/, '');
      return forPath(`src/${slug}/index.njk`);
    },
    forTrack(trackId, locale) {
      const candidates = [
        `content/${trackId}/_meta.json`,
        locale === 'ar' ? 'src/_data/arabicTrackHubs.js' : `src/${trackId}/index.njk`,
      ];
      return forMax(candidates);
    },
    forSubtrack(hostTrackId, dataRel) {
      return forMax([`content/${hostTrackId}/_meta.json`, dataRel]);
    },
    forChapter(trackId, chapterId) {
      return forPath(`content/${trackId}/${chapterId}.json`);
    },
    forPractice(trackId) {
      return forPath(`content/${trackId}/_practice-set.json`);
    },
  };
};
