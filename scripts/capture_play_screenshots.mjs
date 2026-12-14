import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const SITE_DIR = path.join(ROOT, '_site_android');
const OUT_ROOT = path.join(ROOT, 'store-assets', 'screenshots');
const ALT_TEXT_FILE = path.join(ROOT, 'store-assets', 'SCREENSHOT_ALT_TEXT.md');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

const CRC_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    tbl[n] = c >>> 0;
  }
  return tbl;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(typeStr, dataBuf) {
  const typeBuf = Buffer.from(typeStr, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(dataBuf.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, dataBuf])), 0);
  return Buffer.concat([lenBuf, typeBuf, dataBuf, crcBuf]);
}

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function decodePngToRgba(pngBuf) {
  let offset = 8;
  let width = 0, height = 0, bitDepth = 0, colorType = 0;
  const idats = [];
  while (offset < pngBuf.length) {
    const len = pngBuf.readUInt32BE(offset);
    const type = pngBuf.toString('ascii', offset + 4, offset + 8);
    const data = pngBuf.subarray(offset + 8, offset + 8 + len);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === 'IDAT') {
      idats.push(data);
    } else if (type === 'IEND') {
      break;
    }
    offset += 12 + len;
  }
  if (bitDepth !== 8 || (colorType !== 2 && colorType !== 6)) {
    throw new Error(`Unsupported source PNG format: bitDepth=${bitDepth} colorType=${colorType}`);
  }
  const srcBpp = colorType === 6 ? 4 : 3;
  const srcStride = width * srcBpp;
  const raw = zlib.inflateSync(Buffer.concat(idats));
  const recon = Buffer.alloc(height * srcStride);
  for (let y = 0; y < height; y++) {
    const inRow = y * (srcStride + 1);
    const filter = raw[inRow];
    const outRow = y * srcStride;
    for (let i = 0; i < srcStride; i++) {
      const x = raw[inRow + 1 + i];
      const a = i >= srcBpp ? recon[outRow + i - srcBpp] : 0;
      const b = y > 0 ? recon[outRow - srcStride + i] : 0;
      const c = (y > 0 && i >= srcBpp) ? recon[outRow - srcStride + i - srcBpp] : 0;
      let val = x;
      if (filter === 1) val = (x + a) & 0xff;
      else if (filter === 2) val = (x + b) & 0xff;
      else if (filter === 3) val = (x + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) val = (x + paethPredictor(a, b, c)) & 0xff;
      recon[outRow + i] = val;
    }
  }
  return { width, height, colorType, pixels: recon };
}

function encodeRgb24Png(width, height, rgbBuffer) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2; // Strictly 24-bit RGB (no alpha channel)
  const stride = 1 + width * 3;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const rowOut = y * stride;
    raw[rowOut] = 0;
    rgbBuffer.copy(raw, rowOut + 1, y * width * 3, (y + 1) * width * 3);
  }
  const idat = zlib.deflateSync(raw, { level: 6 });
  return Buffer.concat([sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', idat), pngChunk('IEND', Buffer.alloc(0))]);
}

function startStaticServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const cleanPath = decodeURIComponent((req.url || '/').split('?')[0]).replace(/^\/+/, '');
      if (cleanPath.includes('..')) {
        res.writeHead(403).end('Forbidden');
        return;
      }
      let rel = cleanPath || 'index.html';
      if (rel.endsWith('/')) rel += 'index.html';
      const candidates = path.extname(rel)
        ? [rel]
        : [path.join(rel, 'index.html'), `${rel}.html`, rel];
      let found = null;
      for (const c of candidates) {
        const abs = path.join(SITE_DIR, c);
        if (fs.existsSync(abs) && fs.statSync(abs).isFile()) {
          found = abs;
          break;
        }
      }
      if (!found) {
        res.writeHead(404).end('Not Found');
        return;
      }
      const ext = path.extname(found).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(found).pipe(res);
    });
    server.on('error', reject);
    server.listen(4173, '127.0.0.1', () => resolve({ server, baseUrl: 'http://127.0.0.1:4173' }));
  }).catch(() => new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const cleanPath = decodeURIComponent((req.url || '/').split('?')[0]).replace(/^\/+/, '');
      let rel = cleanPath || 'index.html';
      if (rel.endsWith('/')) rel += 'index.html';
      const abs = path.join(SITE_DIR, rel);
      if (!fs.existsSync(abs)) return res.writeHead(404).end('Not found');
      const ext = path.extname(abs).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(abs).pipe(res);
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  }));
}

const FORM_FACTORS = [
  {
    id: 'phone',
    nativeFF: 'mobile',
    viewport: { width: 432, height: 768 },
    scale: 2.5,
    expectedW: 1080,
    expectedH: 1920,
    isTv: false,
    isTablet: false,
    hasTouch: true,
  },
  {
    id: 'tablet-7in',
    nativeFF: 'tablet',
    viewport: { width: 960, height: 540 },
    scale: 2,
    expectedW: 1920,
    expectedH: 1080,
    isTv: false,
    isTablet: true,
    hasTouch: true,
  },
  {
    id: 'tablet-10in',
    nativeFF: 'tablet',
    viewport: { width: 1280, height: 720 },
    scale: 2,
    expectedW: 2560,
    expectedH: 1440,
    isTv: false,
    isTablet: true,
    hasTouch: true,
  },
  {
    id: 'android-tv',
    nativeFF: 'tv',
    viewport: { width: 1920, height: 1080 },
    scale: 1,
    expectedW: 1920,
    expectedH: 1080,
    isTv: true,
    isTablet: false,
    hasTouch: false,
  },
];

const LOCALES = ['en-US', 'ar'];

const ALT_TEXTS = {
  'en-US': {
    '01-home-catalog.png': 'ClipSAT offline catalog with 49 tracks across SAT, ACT, EST II Sciences, GMAT Focus, Saudi Qiyas, AP, IGCSE, and IB.',
    '02-live-explorer.png': 'Interactive square-lattice calculus derivative explorer with live curve plot, tangent controls, and KaTeX formulas.',
    '03-timed-cbt-exam.png': 'Timed Digital SAT CBT simulator running offline with countdown timer, clean KaTeX stem, and option selection.',
    '04-sciences-and-gmat-tracks.png': 'EST II & ACT II Physics, Chemistry, Biology, and GMAT Focus tracks organized in a fast offline native grid.',
    '05-formulas-and-glossary.png': 'Bilingual English and Arabic mathematics glossary modal with domain filter tabs and crisp formulas.',
    '06-tools-and-progress.png': 'Offline mistake review queue with Quiz Me On Mistakes action, scientific calculator, and progress stats.',
    '06-tools-and-progress-tv.png': 'ClipSAT on Google TV showing mistake review queue with Quiz Me On Mistakes highlighted by D-pad focus ring.',
  },
  ar: {
    '01-home-catalog.png': 'فهرس ClipSAT العربي دون إنترنت يضم 49 مساراً: القدرات والتحصيلي وعلوم EST/ACT وGMAT وSAT.',
    '02-live-explorer.png': 'مستكشف تفاعلي برسوم هندسية عربية وإحداثيات شبكية وحسابات رياضية فورية دون اتصال بالإنترنت.',
    '03-timed-cbt-exam.png': 'محاكي اختبار محوسب للقدرات بمؤقت تنازلي وتنسيق عربي كامل من اليمين لليسار ومعادلات واضحة.',
    '04-sciences-and-gmat-tracks.png': 'مسارات الفيزياء والكيمياء والأحياء لاختبارات EST 2 وACT 2 ومسارات GMAT Focus منظمة في شبكة سريعة دون إنترنت.',
    '05-formulas-and-glossary.png': 'القاموس الرياضي ثنائي اللغة يعرض المصطلحات باللغتين العربية والإنجليزية مع فلاتر المجالات.',
    '06-tools-and-progress.png': 'سجل الأخطاء الذكي والآلة الحاسبة العلمية ولوحة التقدم الدراسية باللغة العربية دون إنترنت.',
    '06-tools-and-progress-tv.png': 'شاشة سجل الأخطاء على Google TV مع تحديد زر اختبرني في أخطائي بإطار التركيز المضيء.',
  },
};

function buildSeedStorage(isTv) {
  const today = new Date().toISOString().slice(0, 10);
  const mistakes = [
    {
      id: 'm1',
      viewId: 'calculus/ch-derivatives',
      domain: 'Derivatives',
      q: 'If f(x) = x³ − 3x² + 4, find the local minimum value on [0, 3].',
      wrong: '4',
      right: '0',
      choices: ['−2', '0', '2', '4'],
      sol: "Differentiating gives f'(x) = 3x² − 6x = 3x(x − 2) = 0, so the local minimum at x = 2 is f(2) = 0.",
      src: 'Calculus Bank',
      box: 1,
    },
    {
      id: 'm2',
      viewId: 'sat/sat-linear',
      domain: 'Algebra',
      q: 'If 3(2x − 5) + 4 = 2x + 7, what is the value of x?',
      wrong: '3',
      right: '9/2',
      choices: ['3', '9/2', '11/2', '6'],
      sol: 'Expanding gives 6x − 11 = 2x + 7, so 4x = 18 and x = 9/2.',
      src: 'SAT Algebra',
      box: 1,
    },
    {
      id: 'm3',
      viewId: 'qudrat/qud-geometry',
      domain: 'الهندسة',
      q: 'إذا كان محيط مربع يساوي 24 سم، فما مساحته بوحدة سم²؟',
      wrong: '24',
      right: '36',
      choices: ['16', '24', '36', '48'],
      sol: 'طول الضلع يساوي 24 ÷ 4 = 6 سم، فتكون المساحة 6² = 36 سم².',
      src: 'بنك القدرات',
      box: 2,
    },
  ];
  return {
    clipsat_xp: '2450',
    clipsat_streak: '14',
    clipsat_daily_goal: '10',
    clipsat_dg_today: JSON.stringify({ date: today, count: 7 }),
    clipsat_dg_streak: '14',
    clipsat_visited: JSON.stringify({ sat: 12, calculus: 9, qudrat: 15, tahsili: 11, igcse: 6, ibhl: 5 }),
    clipsat_mistakes_v2: JSON.stringify(mistakes),
    clipsat_dark: isTv ? '1' : '0',
    clipsat_theme: isTv ? 'dark' : 'light',
  };
}

async function settleVisuals(page) {
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))));
  });
  await page.waitForTimeout(350);
}

async function convertPngToRgb24AndValidate(pngBuf, _converterPage, expectedW, expectedH) {
  const { width: w, height: h, colorType, pixels } = decodePngToRgba(pngBuf);
  if (w !== expectedW || h !== expectedH) {
    throw new Error(`Dimension mismatch: got ${w}x${h}, expected ${expectedW}x${expectedH}`);
  }
  const bpp = colorType === 6 ? 4 : 3;
  const totalPixels = w * h;
  const rgb = Buffer.allocUnsafe(totalPixels * 3);
  const bgR = 11, bgG = 18, bgB = 32;
  let sum = 0;
  let sumSq = 0;
  let count = 0;
  const step = Math.max(1, Math.floor(totalPixels / 8000));

  for (let p = 0; p < totalPixels; p++) {
    const si = p * bpp;
    const di = p * 3;
    let r = pixels[si], g = pixels[si + 1], b = pixels[si + 2];
    if (bpp === 4 && pixels[si + 3] < 255) {
      const a = pixels[si + 3] / 255;
      r = Math.round(r * a + bgR * (1 - a));
      g = Math.round(g * a + bgG * (1 - a));
      b = Math.round(b * a + bgB * (1 - a));
    }
    rgb[di] = r;
    rgb[di + 1] = g;
    rgb[di + 2] = b;
    if (p % step === 0) {
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      sum += lum;
      sumSq += lum * lum;
      count++;
    }
  }

  const mean = sum / Math.max(1, count);
  const variance = sumSq / Math.max(1, count) - mean * mean;
  if (variance < 35) {
    throw new Error(`Screenshot appears nearly blank (luminance variance=${variance.toFixed(1)})`);
  }
  const outBuf = encodeRgb24Png(w, h, rgb);
  if (outBuf[25] !== 2 || outBuf[24] !== 8) {
    throw new Error(`Invalid PNG format: bitDepth=${outBuf[24]} colorType=${outBuf[25]}`);
  }
  if (outBuf.length >= 8 * 1024 * 1024) {
    throw new Error(`Screenshot exceeds 8 MB Play limit: ${outBuf.length} bytes`);
  }
  return outBuf;
}

async function assertCleanDomState(page, isTv) {
  const issues = await page.evaluate((tv) => {
    const out = [];
    const overflow = document.documentElement.scrollWidth - window.innerWidth;
    if (overflow > 4) {
      out.push(`Horizontal overflow detected: scrollWidth=${document.documentElement.scrollWidth} innerWidth=${window.innerWidth}`);
    }
    const visibleText = (document.body && document.body.innerText) || '';
    const bad = visibleText.match(/ClipSAT Plus|Support via PayPal|Buy Me a Coffee|AI Tutor|Sign in with Google|WhatsApp|Telegram/i);
    if (bad) out.push(`Banned visible text matched: ${bad[0]}`);
    if (tv) {
      const focused = document.querySelectorAll('.tv-focused').length;
      if (focused === 0) out.push('TV screenshot missing visible .tv-focused D-pad ring');
    }
    return out;
  }, isTv);
  if (issues.length) {
    throw new Error(issues.join(' | '));
  }
}

async function main() {
  if (!fs.existsSync(SITE_DIR)) {
    throw new Error('Missing _site_android/ directory; run npm run build:android-web first.');
  }
  const { server, baseUrl } = await startStaticServer();
  const browser = await chromium.launch({ headless: true });
  const converterPage = await browser.newPage();

  const summary = [];
  const altLines = [
    '# ClipSAT Google Play Store Screenshot Alt-Text Sheet',
    '',
    'All descriptions are verified concise accessibility labels (`<= 140` characters each).',
    '',
  ];

  try {
    for (const locale of LOCALES) {
      const isAr = locale === 'ar';
      altLines.push(`## Locale: \`${locale}\``);
      altLines.push('');

      for (const ff of FORM_FACTORS) {
        const outDir = path.join(OUT_ROOT, locale, ff.id);
        fs.mkdirSync(outDir, { recursive: true });
        altLines.push(`### ${ff.id} (${ff.expectedW}×${ff.expectedH}, 24-bit RGB)`);

        const context = await browser.newContext({
          viewport: ff.viewport,
          deviceScaleFactor: ff.scale,
        });
        const page = await context.newPage();

        await page.route('**/*', (route) => {
          const u = route.request().url();
          if (u.startsWith(baseUrl) || u.startsWith('data:') || u.startsWith('blob:') || u === 'about:blank') {
            return route.continue();
          }
          return route.abort('internetdisconnected');
        });

        const seedData = buildSeedStorage(ff.isTv);
        await page.addInitScript(
          ({ ffCfg, seed }) => {
            try {
              for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, v);
            } catch (_e) {}
            window.ClipSATNative = {
              getDeviceProfileJson: () => JSON.stringify({
                formFactor: ffCfg.nativeFF,
                lowRam: false,
                isTv: ffCfg.isTv,
                isTablet: ffCfg.isTablet,
                hasTouch: ffCfg.hasTouch,
                apiLevel: 36,
              }),
              hapticTick: () => {},
              printCurrentPage: () => {},
              printHtmlDocument: () => {},
              setCanInterceptBack: () => {},
            };
          },
          { ffCfg: ff, seed: seedData }
        );

        const homeUrl = `${baseUrl}${isAr ? '/ar/' : '/'}?formFactor=${ff.nativeFF}`;
        const explorerUrl = `${baseUrl}${isAr ? '/ar/qudrat/qud-geometry/' : '/calculus/ch-derivatives/'}?formFactor=${ff.nativeFF}`;

        // 1. 01-home-catalog.png
        await page.goto(homeUrl, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(450);
        await page.evaluate((tv) => {
          window.scrollTo(0, 0);
          if (tv && window.CSTvNav) {
            window.CSTvNav.focusElement('.cs-ah-cat-card, .track-card, .hero-cta, .card');
          }
        }, ff.isTv);
        await settleVisuals(page);
        await assertCleanDomState(page, ff.isTv);
        const s1Raw = await page.screenshot({ type: 'png', animations: 'disabled' });
        const s1Png = await convertPngToRgb24AndValidate(s1Raw, converterPage, ff.expectedW, ff.expectedH);
        fs.writeFileSync(path.join(outDir, '01-home-catalog.png'), s1Png);
        summary.push(`${locale}/${ff.id}/01-home-catalog.png`);

        // 4. 04-sciences-and-gmat-tracks.png (captured from home Stage 2 US/Regional 19-track grid)
        await page.locator('button.cs-ah-cat-card[data-cat="us"]').click();
        await page.waitForSelector('#cs-ah-sub:not([hidden]) .cs-ah-track-card', { timeout: 8000 });
        await page.evaluate((tv) => {
          const list = document.getElementById('cs-ah-sub-list');
          const sub = document.getElementById('cs-ah-sub');
          [list, sub, document.scrollingElement].forEach((el) => {
            if (el && el.scrollHeight > el.clientHeight) {
              el.scrollTop = el.scrollHeight;
            }
          });
          if (tv && window.CSTvNav) {
            window.CSTvNav.focusElement('.cs-ah-track-card[href*="/est2phys/"], .cs-ah-track-card');
          } else {
            document.querySelectorAll('.tv-focused').forEach((n) => n.classList.remove('tv-focused'));
            if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
          }
        }, ff.isTv);
        await settleVisuals(page);
        await assertCleanDomState(page, ff.isTv);
        const s4Raw = await page.screenshot({ type: 'png', animations: 'disabled' });
        const s4Png = await convertPngToRgb24AndValidate(s4Raw, converterPage, ff.expectedW, ff.expectedH);
        fs.writeFileSync(path.join(outDir, '04-sciences-and-gmat-tracks.png'), s4Png);
        summary.push(`${locale}/${ff.id}/04-sciences-and-gmat-tracks.png`);

        // 2. 02-live-explorer.png
        await page.goto(explorerUrl, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(650);
        await page.evaluate((tv) => {
          const exp = document.querySelector('.explorer, .explorer-card, .exp-box');
          if (exp) {
            exp.scrollIntoView({ behavior: 'instant', block: 'center' });
            const scroller = exp.closest('.main, main, #main-content');
            if (scroller && scroller.scrollTop > 0) {
              scroller.scrollTop = Math.max(0, scroller.scrollTop - 24);
            }
          }
          if (tv) {
            const slider = document.querySelector('input[type="range"]');
            if (slider && window.CSTvNav) {
              window.CSTvNav.focusElement(slider);
              window.__csHandleTvKey('Enter');
            }
          }
        }, ff.isTv);
        await settleVisuals(page);
        await assertCleanDomState(page, ff.isTv);
        const s2Raw = await page.screenshot({ type: 'png', animations: 'disabled' });
        const s2Png = await convertPngToRgb24AndValidate(s2Raw, converterPage, ff.expectedW, ff.expectedH);
        fs.writeFileSync(path.join(outDir, '02-live-explorer.png'), s2Png);
        summary.push(`${locale}/${ff.id}/02-live-explorer.png`);

        // 3. 03-timed-cbt-exam.png
        await page.evaluate((ar) => {
          if (window.CSTvNav && window.CSTvNav.exitAdjustMode) { try { window.CSTvNav.exitAdjustMode(); } catch (_e) {} }
          window.openMockExam(ar ? 'qudrat' : 'sat', 0);
        }, isAr);
        await page.waitForSelector('#mock-exam-overlay.show .mock-choice-row', { timeout: 12000 });
        await page.locator('#mock-exam-overlay .mock-choice-row').first().click();
        await page.evaluate((tv) => {
          const tmr = document.getElementById('mock-exam-timer');
          if (tmr && (!tmr.textContent || tmr.textContent.trim() === '--:--')) tmr.textContent = '58:42';
          if (tv && window.CSTvNav) {
            window.CSTvNav.focusElement('#mock-exam-overlay .mock-choice-row:nth-child(2), #mock-exam-overlay .cbt-nav-primary');
          }
        }, ff.isTv);
        await settleVisuals(page);
        await assertCleanDomState(page, ff.isTv);
        const s3Raw = await page.screenshot({ type: 'png', animations: 'disabled' });
        const s3Png = await convertPngToRgb24AndValidate(s3Raw, converterPage, ff.expectedW, ff.expectedH);
        fs.writeFileSync(path.join(outDir, '03-timed-cbt-exam.png'), s3Png);
        summary.push(`${locale}/${ff.id}/03-timed-cbt-exam.png`);

        // Clean exit from CBT modal for next shots
        await page.evaluate(() => {
          const ov = document.getElementById('mock-exam-overlay');
          if (ov) ov.classList.remove('show');
          const ex = document.getElementById('cs-cbt-exit-confirm');
          if (ex) ex.classList.remove('show');
        });

        // 5. 05-formulas-and-glossary.png
        await page.evaluate((tv) => {
          window.openGlossaryModal && window.openGlossaryModal();
          setTimeout(() => {
            if (tv && window.CSTvNav) window.CSTvNav.focusElement('.glossary-filter-pill.active, .glossary-filter-pill');
          }, 120);
        }, ff.isTv);
        await page.waitForSelector('#glossaryOverlay.open #glossaryBody, #glossaryOverlay.show #glossaryBody', { timeout: 8000 });
        await settleVisuals(page);
        await assertCleanDomState(page, ff.isTv);
        const s5Raw = await page.screenshot({ type: 'png', animations: 'disabled' });
        const s5Png = await convertPngToRgb24AndValidate(s5Raw, converterPage, ff.expectedW, ff.expectedH);
        fs.writeFileSync(path.join(outDir, '05-formulas-and-glossary.png'), s5Png);
        summary.push(`${locale}/${ff.id}/05-formulas-and-glossary.png`);

        await page.evaluate(() => window.closeGlossaryModal && window.closeGlossaryModal());

        // 6. 06-tools-and-progress.png
        await page.evaluate((tv) => {
          window.openMistakes && window.openMistakes();
          if (!tv && window.openFloatingCalc) {
            window.openFloatingCalc('scientific');
          }
        }, ff.isTv);
        await page.waitForSelector('#mistake-overlay.open, #mistake-overlay.show', { timeout: 8000 });
        await page.waitForTimeout(350);
        await page.evaluate(({ isTv, ffId }) => {
          const ov = document.getElementById('mistake-overlay');
          const box = document.getElementById('mistake-box');
          const fl = document.getElementById('cs-floating-calc');
          if (!isTv && fl) {
            if (ffId === 'phone') {
              if (ov) { ov.style.alignItems = 'flex-start'; ov.style.paddingTop = '10px'; }
              if (box) { box.style.maxHeight = '42vh'; box.style.margin = '0 auto'; }
              fl.style.left = '8px';
              fl.style.right = '8px';
              fl.style.width = 'auto';
              fl.style.top = 'auto';
              fl.style.bottom = '70px';
              fl.style.maxHeight = '47vh';
              fl.querySelectorAll('.cs-ocalc-key').forEach((k) => { k.style.padding = '5px 4px'; k.style.minHeight = '30px'; k.style.fontSize = '.78rem'; });
            } else {
              if (ov) { ov.style.justifyContent = 'flex-start'; ov.style.paddingInlineStart = '86px'; }
              if (box) { box.style.margin = '0'; box.style.width = ffId === 'tablet-7in' ? '490px' : '640px'; box.style.maxWidth = '55vw'; box.style.maxHeight = '86vh'; }
              fl.style.insetInlineStart = 'auto';
              fl.style.insetInlineEnd = '14px';
              fl.style.top = '18px';
              fl.style.bottom = '18px';
              fl.style.width = ffId === 'tablet-7in' ? '340px' : '400px';
              fl.style.height = 'auto';
            }
          } else if (isTv && window.CSTvNav) {
            window.CSTvNav.focusElement('#mistake-overlay button[onclick*="reviewMistakes"], #mistake-overlay .m-quiz-btn');
          }
        }, { isTv: ff.isTv, ffId: ff.id });
        await settleVisuals(page);
        await assertCleanDomState(page, ff.isTv);
        const s6Raw = await page.screenshot({ type: 'png', animations: 'disabled' });
        const s6Png = await convertPngToRgb24AndValidate(s6Raw, converterPage, ff.expectedW, ff.expectedH);
        fs.writeFileSync(path.join(outDir, '06-tools-and-progress.png'), s6Png);
        summary.push(`${locale}/${ff.id}/06-tools-and-progress.png`);

        for (const fn of [
          '01-home-catalog.png',
          '02-live-explorer.png',
          '03-timed-cbt-exam.png',
          '04-sciences-and-gmat-tracks.png',
          '05-formulas-and-glossary.png',
          '06-tools-and-progress.png',
        ]) {
          const altKey = fn === '06-tools-and-progress.png' && ff.isTv ? '06-tools-and-progress-tv.png' : fn;
          const altText = ALT_TEXTS[locale][altKey];
          if (altText.length > 140) {
            throw new Error(`Alt text exceeds 140 chars (${altText.length}): ${altText}`);
          }
          altLines.push(`- \`screenshots/${locale}/${ff.id}/${fn}\` (${altText.length} chars): ${altText}`);
        }
        altLines.push('');

        await context.close();
      }
    }

    fs.mkdirSync(path.dirname(ALT_TEXT_FILE), { recursive: true });
    fs.writeFileSync(ALT_TEXT_FILE, altLines.join('\n') + '\n', 'utf8');
    console.log(`✓ Captured and validated ${summary.length} 24-bit RGB screenshots (0 alpha, exact aspect ratios) + SCREENSHOT_ALT_TEXT.md`);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
