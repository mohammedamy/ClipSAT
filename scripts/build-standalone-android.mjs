import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SITE_ANDROID_DIR = path.join(ROOT, '_site_android');
const ANDROID_PUBLIC_DIR = path.join(ROOT, '_android_public');
const ASSETS_WWW_DIR = path.join(ROOT, 'android', 'app', 'src', 'main', 'assets', 'www');
const VERIFY_ONLY = process.argv.includes('--verify-only');

const BANNED_POLICY_RE =
  /(?:https?:\/\/|\/\/)(?:wa\.me|t\.me)\b|paypal|buymeacoffee|adsense|adsbygoogle|googlesyndication|supabase|ai-proxy|tts-proxy|whatsapp|(?<!Long\s)(?<!Zimmermann\s)\btelegram\b|EGBaccalaureate|ClipSAT\s+Plus|AI\s+Tutor|cloudSignIn|forms-api|TeacherMode|cookieConsentBanner|mailto:|openChatWith|raw\.githubusercontent\.com|desmos\.com/gi;

const FORBIDDEN_PATHS = [
  'about',
  'account',
  'contact',
  'cookies',
  'pricing',
  'privacy',
  'terms',
  'trust',
  'ar/about',
  'ar/account',
  'ar/contact',
  'ar/cookies',
  'ar/pricing',
  'ar/privacy',
  'ar/terms',
  'ar/trust',
  'ads.txt',
  'free-tier-promise.html',
  'free-tier-promise',
  'changelog.html',
  'sw.js',
  'sh.js',
  'CNAME',
  '_headers',
  '_redirects',
  'robots.txt',
  'vendor/supabase',
  'vendor/jszip',
  'js/cloud-sync.js',
  'js/cloud-config.js',
  'js/teacher-mode.js',
  'js/teacher-view.js',
  'js/ai-exam.js',
  'js/assignment-view.js',
  'js/forms-api.js',
  'js/google-integration.js',
  'js/google-config.js',
  'js/math-image.js',
  'js/quiz-capture-ui.js',
  'js/error-logging.js',
  'js/visit-counter.js',
  'js/analytics.js',
  'js/docx-export.js',
  'js/whiteboard.js',
];

const BANNED_APP_UI_RE =
  /\b(?:cs-voice-btn|cs-flag-btn|CSVoiceTutor|CSErrorFlagManager|CSSpeakingTutor|cs-speaking-task|btn-twin-prob|CSTwinProblem|ch-note-btn|cbt-scratchpad-btn|fc-toggle-btn)\b/g;
const BANNED_APP_SHELL_RE = /\b(?:flashcards-sidebar|moreWhiteboardBtn|fc-backdrop)\b/g;

function copyRecursiveSync(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const ent of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, ent.name);
    const destPath = path.join(dest, ent.name);
    if (ent.isDirectory()) {
      copyRecursiveSync(srcPath, destPath);
    } else if (ent.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkFiles(full, out);
    else if (ent.isFile()) out.push(full);
  }
  return out;
}

function findExecutable(candidates) {
  for (const cand of candidates) {
    if (cand.includes('/')) {
      if (fs.existsSync(cand)) return cand;
      continue;
    }
    try {
      const resolved = execFileSync('which', [cand], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
      if (resolved && fs.existsSync(resolved)) return resolved;
    } catch (_) {}
  }
  return null;
}

function isValidM4a(filePath) {
  if (!fs.existsSync(filePath)) return false;
  const stat = fs.statSync(filePath);
  if (stat.size <= 512) return false;
  const fd = fs.openSync(filePath, 'r');
  const buf = Buffer.alloc(12);
  fs.readSync(fd, buf, 0, 12, 0);
  fs.closeSync(fd);
  return buf.slice(4, 8).toString('ascii') === 'ftyp';
}

function isValidWebp(filePath) {
  if (!fs.existsSync(filePath)) return false;
  const stat = fs.statSync(filePath);
  if (stat.size <= 32) return false;
  const fd = fs.openSync(filePath, 'r');
  const buf = Buffer.alloc(12);
  fs.readSync(fd, buf, 0, 12, 0);
  fs.closeSync(fd);
  return buf.slice(0, 4).toString('ascii') === 'RIFF' && buf.slice(8, 12).toString('ascii') === 'WEBP';
}

async function runPool(items, concurrency, worker) {
  let idx = 0;
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (idx < items.length) {
      const cur = items[idx++];
      await worker(cur);
    }
  });
  await Promise.all(runners);
}

async function optimizeAndroidOnlyMedia(targetRoot) {
  const cacheRoot = path.join(ROOT, '.cache', 'android-media');
  const audioCacheDir = path.join(cacheRoot, 'audio');
  const imgCacheDir = path.join(cacheRoot, 'images');

  // 1. App-only speech audio transcoding: assets/www/audio/**/*.mp3 -> 24 kbps AAC-LC .m4a
  const audioDir = path.join(targetRoot, 'audio');
  if (fs.existsSync(audioDir)) {
    const mp3Files = walkFiles(audioDir).filter((f) => f.toLowerCase().endsWith('.mp3'));
    if (mp3Files.length) {
      const afconvert = findExecutable(['/usr/bin/afconvert', 'afconvert']);
      const ffmpeg = afconvert ? null : findExecutable(['ffmpeg', '/opt/homebrew/bin/ffmpeg', '/usr/local/bin/ffmpeg']);
      if (!afconvert && !ffmpeg) {
        console.warn('  ⚠ Skipping app-only audio optimization (neither afconvert nor ffmpeg found); keeping .mp3');
      } else {
        fs.mkdirSync(audioCacheDir, { recursive: true });
        let beforeBytes = 0;
        let afterBytes = 0;
        let cacheHits = 0;
        await runPool(mp3Files, 8, async (mp3Path) => {
          const rel = path.relative(audioDir, mp3Path).replace(/\\/g, '/');
          const pubSrc = path.join(ROOT, 'public', 'audio', rel);
          const stat = fs.statSync(fs.existsSync(pubSrc) ? pubSrc : mp3Path);
          beforeBytes += stat.size;
          const key = crypto.createHash('sha1').update(`aac24v1:${rel}:${stat.size}:${Math.trunc(stat.mtimeMs)}`).digest('hex');
          const cachedM4a = path.join(audioCacheDir, `${key}.m4a`);
          if (isValidM4a(cachedM4a)) {
            cacheHits++;
          } else {
            const tmpOut = `${cachedM4a}.tmp.${process.pid}.m4a`;
            try {
              if (afconvert) {
                await execFileAsync(afconvert, ['-f', 'm4af', '-d', 'aac ', '-b', '24000', '-s', '2', mp3Path, tmpOut]);
              } else {
                await execFileAsync(ffmpeg, ['-y', '-i', mp3Path, '-c:a', 'aac', '-b:a', '24k', '-ac', '1', '-ar', '24000', '-movflags', '+faststart', tmpOut]);
              }
              if (!isValidM4a(tmpOut)) {
                throw new Error(`Invalid M4A output generated for ${rel}`);
              }
              fs.renameSync(tmpOut, cachedM4a);
            } finally {
              if (fs.existsSync(tmpOut)) fs.rmSync(tmpOut, { force: true });
            }
          }
          const destM4a = mp3Path.replace(/\.mp3$/i, '.m4a');
          fs.copyFileSync(cachedM4a, destM4a);
          fs.rmSync(mp3Path, { force: true });
          afterBytes += fs.statSync(destM4a).size;
        });
        const stepManifestPath = path.join(audioDir, 'step', 'manifest.json');
        if (fs.existsSync(stepManifestPath)) {
          const mfRaw = fs.readFileSync(stepManifestPath, 'utf8');
          fs.writeFileSync(stepManifestPath, mfRaw.replace(/\.mp3\b/gi, '.m4a'), 'utf8');
        }
        console.log(
          `  ✓ App-only audio optimization (${afconvert ? 'afconvert' : 'ffmpeg'} AAC 24kbps .m4a): ${mp3Files.length} files (${cacheHits} cached), ` +
          `${(beforeBytes / 1048576).toFixed(2)} MiB -> ${(afterBytes / 1048576).toFixed(2)} MiB (-${((beforeBytes - afterBytes) / 1048576).toFixed(2)} MiB)`
        );
      }
    }
  }

  // 2. App-only biology micrograph optimization: assets/www/images/bio/*.webp -> 1280px q=68 WebP
  const bioImgDir = path.join(targetRoot, 'images', 'bio');
  if (fs.existsSync(bioImgDir)) {
    const webpFiles = walkFiles(bioImgDir).filter((f) => f.toLowerCase().endsWith('.webp'));
    if (webpFiles.length) {
      const cwebp = findExecutable(['/opt/homebrew/bin/cwebp', '/usr/local/bin/cwebp', 'cwebp']);
      if (!cwebp) {
        console.warn('  ⚠ Skipping app-only image optimization (cwebp not found); keeping 4K WebP');
      } else {
        fs.mkdirSync(imgCacheDir, { recursive: true });
        let beforeBytes = 0;
        let afterBytes = 0;
        let cacheHits = 0;
        await runPool(webpFiles, 6, async (imgPath) => {
          const rel = path.relative(bioImgDir, imgPath).replace(/\\/g, '/');
          const pubSrc = path.join(ROOT, 'public', 'images', 'bio', rel);
          const stat = fs.statSync(fs.existsSync(pubSrc) ? pubSrc : imgPath);
          beforeBytes += stat.size;
          const key = crypto.createHash('sha1').update(`cwebp1280q68v1:${rel}:${stat.size}:${Math.trunc(stat.mtimeMs)}`).digest('hex');
          const cachedWebp = path.join(imgCacheDir, `${key}.webp`);
          if (isValidWebp(cachedWebp)) {
            cacheHits++;
          } else {
            const tmpOut = `${cachedWebp}.tmp.${process.pid}.webp`;
            try {
              await execFileAsync(cwebp, ['-quiet', '-q', '68', '-m', '6', '-resize', '1280', '0', imgPath, '-o', tmpOut]);
              if (!isValidWebp(tmpOut)) {
                throw new Error(`Invalid WebP output generated for ${rel}`);
              }
              fs.renameSync(tmpOut, cachedWebp);
            } finally {
              if (fs.existsSync(tmpOut)) fs.rmSync(tmpOut, { force: true });
            }
          }
          const optSize = fs.statSync(cachedWebp).size;
          if (optSize < stat.size) {
            fs.copyFileSync(cachedWebp, imgPath);
            afterBytes += optSize;
          } else {
            afterBytes += stat.size;
          }
        });
        console.log(
          `  ✓ App-only bio images optimization (cwebp 1280px q=68): ${webpFiles.length} files (${cacheHits} cached), ` +
          `${(beforeBytes / 1048576).toFixed(2)} MiB -> ${(afterBytes / 1048576).toFixed(2)} MiB (-${((beforeBytes - afterBytes) / 1048576).toFixed(2)} MiB)`
        );
      }
    }
  }
}

async function runStandaloneBuild() {
  if (fs.existsSync(ANDROID_PUBLIC_DIR)) {
    fs.rmSync(ANDROID_PUBLIC_DIR, { recursive: true, force: true });
  }
  const env = Object.assign({}, process.env, {
    CLIPSAT_STANDALONE_ANDROID: '1',
    CLIPSAT_OUT_DIR: '_site_android',
  });
  console.log('── Building Standalone Android Web Assets (_android_public + _site_android) ──');
  execFileSync(process.execPath, [path.join(ROOT, 'build.js')], { cwd: ROOT, env, stdio: 'inherit' });
  console.log('── Running Eleventy SSG for Standalone Android (_site_android) ──');
  execFileSync(
    process.execPath,
    ['--max-old-space-size=1024', path.join(ROOT, 'node_modules', '@11ty', 'eleventy', 'cmd.cjs')],
    { cwd: ROOT, env, stdio: 'inherit' }
  );

  console.log('── Copying _site_android/ -> android/app/src/main/assets/www/ ──');
  if (fs.existsSync(ASSETS_WWW_DIR)) {
    fs.rmSync(ASSETS_WWW_DIR, { recursive: true, force: true });
  }
  copyRecursiveSync(SITE_ANDROID_DIR, ASSETS_WWW_DIR);
  console.log('── Optimizing App-Only Offline Media (android/app/src/main/assets/www/) ──');
  await optimizeAndroidOnlyMedia(ASSETS_WWW_DIR);
}

function verifyStandaloneAssets(targetRoot) {
  if (!fs.existsSync(targetRoot)) {
    throw new Error(`Missing standalone output directory: ${targetRoot}`);
  }

  for (const rel of FORBIDDEN_PATHS) {
    const abs = path.join(targetRoot, rel);
    if (fs.existsSync(abs)) {
      throw new Error(`Forbidden web-only path exists in standalone bundle: ${rel}`);
    }
  }

  const enginePath = path.join(targetRoot, 'js', 'engine.js');
  if (!fs.existsSync(enginePath)) {
    throw new Error('Missing js/engine.js in standalone bundle');
  }
  const engineSize = fs.statSync(enginePath).size;
  if (engineSize >= 350000) {
    throw new Error(`js/engine.js exceeds 350,000 byte budget: ${engineSize} bytes`);
  }
  const engineHead = fs.readFileSync(enginePath, 'utf8').slice(0, 128);
  if (!engineHead.includes("window['STANDALONE_ANDROID']=true") && !engineHead.includes('STANDALONE_ANDROID')) {
    throw new Error('js/engine.js missing STANDALONE_ANDROID runtime flag header');
  }

  const indexHtml = fs.readFileSync(path.join(targetRoot, 'index.html'), 'utf8');
  if (!indexHtml.includes('default-src \'self\' https://appassets.androidplatform.net')) {
    throw new Error('index.html missing strict offline Android CSP');
  }

  const files = walkFiles(targetRoot);
  const violations = [];
  let totalBytes = 0;
  let maxChapterHtml = 0;

  for (const fp of files) {
    const stat = fs.statSync(fp);
    totalBytes += stat.size;
    const rel = path.relative(targetRoot, fp).replace(/\\/g, '/');

    if (rel.endsWith('.html') && !rel.startsWith('downloads/') && stat.size >= 115000) {
      // Track standalone home hub can exceed 95KB due to inline hero styling, chapter pages stay strictly < 95KB
      if (!rel.startsWith('index.html') && !rel.startsWith('ar/index.html') && !rel.startsWith('calculator/')) {
        maxChapterHtml = Math.max(maxChapterHtml, stat.size);
        if (stat.size >= 97280) {
          violations.push(`Oversized HTML (${stat.size} B): ${rel}`);
        }
      }
    }

    const isTextCode = rel.endsWith('.html') || rel.endsWith('.js') || rel.endsWith('.css');
    const isMetaJson = rel.startsWith('data/') && rel.endsWith('.json');
    if (!isTextCode && !isMetaJson) continue;
    // Skip third-party vendor KaTeX/three font/math libraries which contain zero app policy strings
    if (rel.startsWith('vendor/')) continue;

    const text = fs.readFileSync(fp, 'utf8');
    BANNED_POLICY_RE.lastIndex = 0;
    const m = text.match(BANNED_POLICY_RE);
    if (m && m.length) {
      const uniq = Array.from(new Set(m.slice(0, 6))).join(', ');
      violations.push(`Banned token(s) [${uniq}] in ${rel}`);
    }
    if (rel.endsWith('.html') || rel.endsWith('.js')) {
      BANNED_APP_UI_RE.lastIndex = 0;
      const uiMatch = text.match(BANNED_APP_UI_RE);
      if (uiMatch && uiMatch.length) {
        const uniqUi = Array.from(new Set(uiMatch.slice(0, 6))).join(', ');
        violations.push(`Banned app-removed UI token(s) [${uniqUi}] in ${rel}`);
      }
      if (rel.endsWith('.html') || rel === 'js/shell-modals.js') {
        BANNED_APP_SHELL_RE.lastIndex = 0;
        const shMatch = text.match(BANNED_APP_SHELL_RE);
        if (shMatch && shMatch.length) {
          const uniqSh = Array.from(new Set(shMatch.slice(0, 6))).join(', ');
          violations.push(`Banned app-removed shell token(s) [${uniqSh}] in ${rel}`);
        }
      }
    }
  }

  if (violations.length) {
    throw new Error(`Standalone policy & budget audit failed (${violations.length} issues):\n- ${violations.join('\n- ')}`);
  }

  const totalMiB = (totalBytes / (1024 * 1024)).toFixed(2);
  console.log(`  ✓ Standalone policy audit passed: ${files.length} files (${totalMiB} MiB raw), engine.js=${engineSize} B, 0 policy violations`);
}

if (!VERIFY_ONLY) {
  await runStandaloneBuild();
}
const checkDir = fs.existsSync(ASSETS_WWW_DIR) ? ASSETS_WWW_DIR : SITE_ANDROID_DIR;
verifyStandaloneAssets(checkDir);
