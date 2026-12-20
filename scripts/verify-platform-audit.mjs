#!/usr/bin/env node
/**
 * scripts/verify-platform-audit.mjs
 * Automated end-to-end verification across built Web (`_site/`),
 * Standalone Android (`_site_android/`), Manifest (`public/data/tracks-manifest.json`),
 * and Android metadata (`AndroidManifest.xml`, `build.gradle.kts`, `device-ux.js`).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE_DIR = path.join(ROOT, '_site');
const ANDROID_SITE_DIR = path.join(ROOT, '_site_android');
const MANIFEST_PATH = path.join(ROOT, 'public', 'data', 'tracks-manifest.json');

const failures = [];
function fail(msg) {
  failures.push(msg);
  console.error('FAIL:', msg);
}
function pass(msg) {
  console.log('PASS:', msg);
}

function readText(absPath) {
  return fs.readFileSync(absPath, 'utf8');
}

function stripTags(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractElementBlockById(html, id) {
  const re = new RegExp(`<(?:section|div|span|header|footer|p|h[1-6]|nav|button)[^>]*\\bid=["']${id}["'][^>]*>`, 'i');
  const m = re.exec(html);
  if (!m) return '';
  const start = m.index;
  const tagMatch = /^<([a-zA-Z0-9-]+)/.exec(m[0]);
  if (!tagMatch) return '';
  const tag = tagMatch[1].toLowerCase();
  const openCloseRe = new RegExp(`</?${tag}\\b[^>]*>`, 'gi');
  openCloseRe.lastIndex = start;
  let depth = 0;
  let cur;
  while ((cur = openCloseRe.exec(html)) !== null) {
    if (cur[0].startsWith('</')) {
      depth--;
      if (depth === 0) return html.slice(start, openCloseRe.lastIndex);
    } else if (!cur[0].endsWith('/>')) {
      depth++;
    }
  }
  return html.slice(start, Math.min(html.length, start + 12000));
}

if (!fs.existsSync(SITE_DIR)) {
  console.error('Missing _site/. Run `npm run build` before `node scripts/verify-platform-audit.mjs`.');
  process.exit(1);
}
if (!fs.existsSync(MANIFEST_PATH)) {
  console.error('Missing public/data/tracks-manifest.json. Run `npm run build` first.');
  process.exit(1);
}

const manifest = JSON.parse(readText(MANIFEST_PATH));

// 1. Stale count audit & manifest parity
const STALE_PATTERNS = [
  /\b31 curriculum tracks\b/i,
  /\b35 curriculum tracks\b/i,
  /\b43 courses\b/i,
  /\b52 tracks\b/i,
  /\b58 tracks\b/i,
  /\b220 real worksheets\b/i,
];

const KEY_PAGES = [
  'index.html',
  'ar/index.html',
  'calculus/index.html',
  'qudrat/index.html',
  'tahsili/index.html',
  'act/index.html',
  'igcse/index.html',
  'sat/index.html',
  'ar/qudrat/index.html',
  'ar/tahsili/index.html',
  'ar/act/index.html',
  'ar/igcse/index.html',
  'ar/sat/index.html',
  'terms/index.html',
  'ar/terms/index.html',
  'privacy/index.html',
  'ar/privacy/index.html',
  'about/index.html',
  'ar/about/index.html',
  'pricing/index.html',
  'ar/pricing/index.html',
  'trust/index.html',
  'ar/trust/index.html',
];

let staleCountHits = 0;
for (const rel of KEY_PAGES) {
  const abs = path.join(SITE_DIR, rel);
  if (!fs.existsSync(abs)) {
    fail(`Missing built HTML page: _site/${rel}`);
    continue;
  }
  const html = readText(abs);
  for (const re of STALE_PATTERNS) {
    if (re.test(html)) {
      staleCountHits++;
      fail(`Stale count pattern ${re} matched in _site/${rel}`);
    }
  }
}
if (staleCountHits === 0) {
  pass(`Zero stale track/worksheet count phrases across ${KEY_PAGES.length} core EN/AR pages`);
}

// Per-track stat parity against manifest
const PARITY_TRACKS = ['act', 'igcse', 'qudrat', 'tahsili', 'calculus', 'sat'];
let parityErrs = 0;
for (const trackId of PARITY_TRACKS) {
  const tr = manifest.tracksById && manifest.tracksById[trackId];
  if (!tr) {
    fail(`Track missing from tracks-manifest.json: ${trackId}`);
    parityErrs++;
    continue;
  }
  const abs = path.join(SITE_DIR, trackId, 'index.html');
  const html = readText(abs);
  const text = stripTags(html);
  const expectedChaptersRe = new RegExp(`\\b${tr.chapters}\\s+Chapters\\b`, 'i');
  if (!expectedChaptersRe.test(text)) {
    parityErrs++;
    fail(`_site/${trackId}/index.html missing expected "${tr.chapters} Chapters" from manifest`);
  }
}
if (parityErrs === 0) {
  pass(`Track stat parity verified against tracks-manifest.json (${PARITY_TRACKS.join(', ')})`);
}

// 2. Worksheet library manifests (Web & Android)
const DOWNLOAD_TRACKS = ['calculus', 'qudrat', 'tahsili', 'act', 'igcse', 'sat'];
let wsErrs = 0;
for (const tr of DOWNLOAD_TRACKS) {
  const webManifest = path.join(SITE_DIR, 'downloads', tr, 'manifest.json');
  if (!fs.existsSync(webManifest)) {
    wsErrs++;
    fail(`Missing Web worksheet manifest: _site/downloads/${tr}/manifest.json`);
  } else {
    try {
      const parsed = JSON.parse(readText(webManifest));
      const count = Array.isArray(parsed) ? parsed.length : (Array.isArray(parsed.items) ? parsed.items.length : Object.keys(parsed).length);
      if (!count) {
        wsErrs++;
        fail(`Empty Web worksheet manifest: _site/downloads/${tr}/manifest.json`);
      }
    } catch (err) {
      wsErrs++;
      fail(`Invalid JSON in _site/downloads/${tr}/manifest.json: ${err.message}`);
    }
  }
  if (fs.existsSync(ANDROID_SITE_DIR)) {
    const andManifest = path.join(ANDROID_SITE_DIR, 'downloads', tr, 'manifest.json');
    if (!fs.existsSync(andManifest)) {
      wsErrs++;
      fail(`Missing Android worksheet manifest: _site_android/downloads/${tr}/manifest.json`);
    }
  }
}
if (wsErrs === 0) {
  pass(`Worksheet manifests verified for ${DOWNLOAD_TRACKS.join(', ')} in _site/ and _site_android/`);
}

// 3. Duplicate training book cards check
const BOOK_TRACKS = ['act', 'qudrat', 'tahsili', 'sat'];
let dupErrs = 0;
for (const tr of BOOK_TRACKS) {
  const html = readText(path.join(SITE_DIR, tr, 'index.html'));
  const cardMatches = [...html.matchAll(/<div[^>]+class="[^"]*\bcs-(?:book|sat)-pack-card\b[^"]*"[^>]*>[\s\S]*?<(?:h[34]|strong)[^>]*>([\s\S]*?)<\/(?:h[34]|strong)>/gi)];
  const seen = new Map();
  for (const m of cardMatches) {
    const title = stripTags(m[1]);
    seen.set(title, (seen.get(title) || 0) + 1);
  }
  for (const [title, count] of seen.entries()) {
    if (count > 1) {
      dupErrs++;
      fail(`Duplicate book card "${title}" (${count}x) in _site/${tr}/index.html`);
    }
  }
}
if (dupErrs === 0) {
  pass(`Zero duplicate training/book pack cards on ${BOOK_TRACKS.join(', ')}`);
}

// 4. EN homepage purity + 4-step wizard + Arabic bundle & attributes
const homeEn = readText(path.join(SITE_DIR, 'index.html'));
let purityErrs = 0;
for (const secId of ['whats-new', 'pathway-navigator', 'free-tier-band']) {
  const blk = extractElementBlockById(homeEn, secId);
  if (!blk) {
    purityErrs++;
    fail(`Missing #${secId} on EN homepage`);
    continue;
  }
  const plain = stripTags(blk);
  if (/[\u0600-\u06FF]/.test(plain)) {
    purityErrs++;
    fail(`Unexpected Arabic characters inside EN homepage #${secId}`);
  }
}
if (!/Step\s+1\s+of\s+4/.test(stripTags(extractElementBlockById(homeEn, 'csPwStepCounter') || homeEn))) {
  purityErrs++;
  fail('EN homepage #csPwStepCounter does not show "Step 1 of 4"');
}
if (!/data-cat="english-rw"[^>]*>[\s\S]*?<span class="cat-count">4<\/span>/i.test(homeEn)) {
  purityErrs++;
  fail('EN homepage English R&W category pill count is not 4');
}

const homeAr = readText(path.join(SITE_DIR, 'ar', 'index.html'));
if (!/<html[^>]*\bdir=["']rtl["'][^>]*\blang=["']ar["']|<html[^>]*\blang=["']ar["'][^>]*\bdir=["']rtl["']/i.test(homeAr)) {
  purityErrs++;
  fail('_site/ar/index.html missing lang="ar" and dir="rtl"');
}
if (!/<script\b(?![^>]*\b(?:defer|async)\b)[^>]*\bsrc=["'][^"']*\/js\/i18n-ar\.js/i.test(homeAr)) {
  purityErrs++;
  fail('_site/ar/index.html does not load /js/i18n-ar.js synchronously');
}
const arBundlePath = path.join(SITE_DIR, 'js', 'i18n-ar.js');
if (!fs.existsSync(arBundlePath)) {
  purityErrs++;
  fail('Missing _site/js/i18n-ar.js');
} else {
  const arBundle = readText(arBundlePath);
  for (const key of ['chat.footGuest', 'auth.googleBtn', 'modal.mistakes.title', 'modal.progress.title', 'timer.label', 'fc.loading']) {
    if (!arBundle.includes(key)) {
      purityErrs++;
      fail(`_site/js/i18n-ar.js missing translation key "${key}"`);
    }
  }
}
if (purityErrs === 0) {
  pass('EN language purity, 4-step wizard counter, and /ar/ synchronous i18n-ar.js bundle verified');
}

// 5. Technical SEO: sitemap.xml, robots.txt, canonical, hreflang, JSON-LD
let seoErrs = 0;
const robotsPath = path.join(SITE_DIR, 'robots.txt');
if (!fs.existsSync(robotsPath) || !/Sitemap:\s*https:\/\/clipsat\.org\/sitemap\.xml/i.test(readText(robotsPath))) {
  seoErrs++;
  fail('robots.txt missing or does not reference https://clipsat.org/sitemap.xml');
}
const sitemapPath = path.join(SITE_DIR, 'sitemap.xml');
if (!fs.existsSync(sitemapPath)) {
  seoErrs++;
  fail('Missing _site/sitemap.xml');
} else {
  const sm = readText(sitemapPath);
  const locs = [...sm.matchAll(/<loc>(https:\/\/clipsat\.org([^<]*))<\/loc>/gi)].map((m) => m[2]);
  for (const reqUrl of ['/pricing/', '/about/', '/trust/', '/privacy/', '/terms/', '/qudrat/', '/ar/qudrat/']) {
    if (!locs.includes(reqUrl)) {
      seoErrs++;
      fail(`sitemap.xml missing required URL: ${reqUrl}`);
    }
  }
  let missingFiles = 0;
  for (const p of locs) {
    const trimmed = p.replace(/^\/+|\/+$/g, '');
    const candidateHtml = trimmed ? path.join(SITE_DIR, trimmed, 'index.html') : path.join(SITE_DIR, 'index.html');
    const candidateExact = path.join(SITE_DIR, trimmed);
    if (!fs.existsSync(candidateHtml) && !fs.existsSync(candidateExact)) {
      missingFiles++;
      if (missingFiles <= 5) fail(`sitemap.xml <loc> does not exist on disk: ${p}`);
    }
  }
  if (missingFiles > 5) fail(`...plus ${missingFiles - 5} more missing sitemap targets`);
  if (locs.length < 900) {
    seoErrs++;
    fail(`sitemap.xml only contains ${locs.length} URLs (expected > 900 covering all EN/AR chapters & hubs)`);
  }
  const urlBlocks = [...sm.matchAll(/<url>[\s\S]*?<\/url>/gi)].map((m) => m[0]);
  const missingLastmod = urlBlocks.filter((blk) => !/<lastmod>20\d\d-\d\d-\d\d<\/lastmod>/.test(blk)).length;
  if (missingLastmod > 0) {
    seoErrs++;
    fail(`sitemap.xml has ${missingLastmod} <url> entries missing ISO-8601 <lastmod>`);
  }

  // Crawl-graph BFS from `/`, internal HTML link integrity, and unique meta descriptions
  const htmlFiles = [];
  (function walkHtml(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const fp = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        if (['vendor', 'js', 'css', 'bank-shards', 'worksheet-data', 'downloads'].includes(ent.name)) continue;
        walkHtml(fp);
      } else if (ent.isFile() && ent.name.endsWith('.html')) {
        htmlFiles.push(fp);
      }
    }
  })(SITE_DIR);

  const fpToUrl = (fp) => {
    const rel = '/' + path.relative(SITE_DIR, fp).replace(/\\/g, '/');
    if (rel === '/index.html') return '/';
    return rel.endsWith('/index.html') ? rel.slice(0, -'index.html'.length) : rel;
  };
  const allHtmlUrls = new Set(htmlFiles.map(fpToUrl));
  const adj = new Map();
  const brokenLinks = [];
  const descOwners = new Map();

  for (const fp of htmlFiles) {
    const u = fpToUrl(fp);
    const h = readText(fp);
    const isNoindex = /<meta\s+name=["']robots["']\s+content=["'][^"']*noindex/i.test(h);
    if (!isNoindex) {
      const dm = h.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i);
      const desc = dm ? dm[1].trim() : '';
      if (desc) {
        if (!descOwners.has(desc)) descOwners.set(desc, []);
        descOwners.get(desc).push(u);
      }
    }
    const out = [];
    for (const am of h.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/gi)) {
      const raw = am[1].trim();
      if (!raw || raw.startsWith('#') || raw.startsWith('mailto:') || raw.startsWith('javascript:') || raw.startsWith('tel:')) continue;
      if (/^https?:\/\//i.test(raw) && !raw.startsWith('https://clipsat.org')) continue;
      const clean = raw.replace(/^https?:\/\/clipsat\.org/i, '').split('#')[0].split('?')[0];
      if (!clean || clean.startsWith('/downloads/')) continue;
      out.push(clean);
      const targetFp = clean.endsWith('/') ? path.join(SITE_DIR, clean, 'index.html') : path.join(SITE_DIR, clean);
      if (!fs.existsSync(targetFp)) brokenLinks.push(`${u} -> ${clean}`);
    }
    adj.set(u, out);
  }

  if (brokenLinks.length > 0) {
    seoErrs++;
    fail(`Found ${brokenLinks.length} broken internal HTML links (sample: ${brokenLinks.slice(0, 5).join(', ')})`);
  }

  const visited = new Set(['/']);
  const queue = ['/'];
  while (queue.length) {
    const cur = queue.shift();
    for (const nxt of adj.get(cur) || []) {
      if (!visited.has(nxt) && allHtmlUrls.has(nxt)) {
        visited.add(nxt);
        queue.push(nxt);
      }
    }
  }
  const unreachable = locs.filter((u) => !visited.has(u));
  if (unreachable.length > 0) {
    seoErrs++;
    fail(`${unreachable.length} sitemap URLs unreachable via static <a href> from / (sample: ${unreachable.slice(0, 5).join(', ')})`);
  }

  const dupDescs = [...descOwners.entries()].filter(([, owners]) => owners.length > 1);
  if (dupDescs.length > 0) {
    seoErrs++;
    fail(`Found ${dupDescs.length} duplicate <meta name="description"> groups across indexable pages (sample: ${dupDescs.slice(0, 3).map(([, o]) => o.join(' == ')).join('; ')})`);
  }
}

const SEO_PAIRS = [
  ['index.html', 'ar/index.html', 'https://clipsat.org/', 'https://clipsat.org/ar/'],
  ['qudrat/index.html', 'ar/qudrat/index.html', 'https://clipsat.org/qudrat/', 'https://clipsat.org/ar/qudrat/'],
  ['calculus/index.html', 'ar/calculus/index.html', 'https://clipsat.org/calculus/', 'https://clipsat.org/ar/calculus/'],
  ['privacy/index.html', 'ar/privacy/index.html', 'https://clipsat.org/privacy/', 'https://clipsat.org/ar/privacy/'],
  ['terms/index.html', 'ar/terms/index.html', 'https://clipsat.org/terms/', 'https://clipsat.org/ar/terms/'],
];
for (const [enFile, arFile, enUrl, arUrl] of SEO_PAIRS) {
  for (const [file, selfUrl] of [[enFile, enUrl], [arFile, arUrl]]) {
    const html = readText(path.join(SITE_DIR, file));
    const head = html.slice(0, html.indexOf('</head>') + 7);
    if (!head.includes(`rel="canonical" href="${selfUrl}"`) && !head.includes(`rel=canonical href=${selfUrl}`)) {
      seoErrs++;
      fail(`_site/${file} missing canonical=${selfUrl}`);
    }
    if (!head.includes(`hreflang="en" href="${enUrl}"`) || !head.includes(`hreflang="ar" href="${arUrl}"`)) {
      seoErrs++;
      fail(`_site/${file} missing bidirectional hreflang EN/AR alternates`);
    }
  }
}

function getLdTypes(relHtml) {
  const html = readText(path.join(SITE_DIR, relHtml));
  const scripts = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  const types = new Set();
  for (const s of scripts) {
    try {
      const obj = JSON.parse(s[1]);
      const items = Array.isArray(obj) ? obj : (Array.isArray(obj['@graph']) ? obj['@graph'] : [obj]);
      for (const it of items) {
        if (it && it['@type']) {
          for (const t of (Array.isArray(it['@type']) ? it['@type'] : [it['@type']])) types.add(t);
        }
      }
    } catch (err) {
      seoErrs++;
      fail(`Invalid JSON-LD in _site/${relHtml}: ${err.message}`);
    }
  }
  return types;
}
if (!getLdTypes('index.html').has('EducationalOrganization')) {
  seoErrs++;
  fail('_site/index.html missing EducationalOrganization JSON-LD');
}
for (const hub of ['qudrat', 'tahsili', 'sat', 'igcse', 'calculus', 'act']) {
  const types = getLdTypes(`${hub}/index.html`);
  if (!types.has('Course') || !types.has('BreadcrumbList')) {
    seoErrs++;
    fail(`_site/${hub}/index.html missing Course or BreadcrumbList JSON-LD`);
  }
  if (['qudrat', 'tahsili', 'sat', 'igcse'].includes(hub) && !types.has('FAQPage')) {
    seoErrs++;
    fail(`_site/${hub}/index.html missing FAQPage JSON-LD`);
  }
}
if (seoErrs === 0) {
  pass('Technical SEO (sitemap.xml, robots.txt, reciprocal canonical/hreflang, JSON-LD) verified');
}

// 6. Android manifest & version alignment
let andErrs = 0;
const androidManifest = readText(path.join(ROOT, 'android', 'app', 'src', 'main', 'AndroidManifest.xml'));
if (!/android\.permission\.INTERNET"\s+tools:node="remove"/.test(androidManifest)) {
  andErrs++;
  fail('AndroidManifest.xml does not strip android.permission.INTERNET with tools:node="remove"');
}
const gradle = readText(path.join(ROOT, 'android', 'app', 'build.gradle.kts'));
const deviceUx = readText(path.join(ROOT, 'src', 'scripts', 'standalone', 'device-ux.js'));
const guide = readText(path.join(ROOT, 'PLAY_CONSOLE_PUBLISH_GUIDE.md'));
if (!/versionCode\s*=\s*27/.test(gradle) || !/versionName\s*=\s*"4\.7\.6"/.test(gradle)) {
  andErrs++;
  fail('android/app/build.gradle.kts not bumped to versionCode = 27 / versionName = "4.7.6"');
}
if (!deviceUx.includes('v4.7.6')) {
  andErrs++;
  fail('src/scripts/standalone/device-ux.js does not match v4.7.6');
}
if (!guide.includes('`4.7.6` / `27`')) {
  andErrs++;
  fail('PLAY_CONSOLE_PUBLISH_GUIDE.md does not match 4.7.6 / 27');
}
if (andErrs === 0) {
  pass('Android offline permissions & version 27 / 4.7.6 lockstep verified');
}

if (failures.length > 0) {
  console.error(`\n❌ Platform audit FAILED with ${failures.length} error(s).`);
  process.exit(1);
}
console.log('\n✅ All platform audit assertions PASSED.');
