const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const WWW_DIR = path.join(ROOT, 'android', 'app', 'src', 'main', 'assets', 'www');
const FALLBACK_DIR = path.join(ROOT, '_site_android');
const SERVE_DIR = fs.existsSync(WWW_DIR) ? WWW_DIR : FALLBACK_DIR;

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

function resolveAsset(pathname) {
  let rel = decodeURIComponent(pathname).replace(/^\/+/, '');
  if (rel.includes('..')) return null;
  if (!rel) rel = 'index.html';
  else if (rel.endsWith('/')) rel += 'index.html';
  const candidates = path.extname(rel)
    ? [rel]
    : [path.join(rel, 'index.html'), `${rel}.html`, rel];
  for (const c of candidates) {
    const abs = path.join(SERVE_DIR, c);
    if (fs.existsSync(abs) && fs.statSync(abs).isFile()) return abs;
  }
  return null;
}

async function mountOfflineAssetRouter(page, externalRequests) {
  await page.route('**/*', async (route) => {
    const urlStr = route.request().url();
    if (urlStr.startsWith('data:') || urlStr.startsWith('blob:') || urlStr === 'about:blank') {
      return route.continue();
    }
    let parsed;
    try {
      parsed = new URL(urlStr);
    } catch (_e) {
      return route.abort('failed');
    }
    if (parsed.hostname !== 'appassets.androidplatform.net') {
      externalRequests.push(urlStr);
      return route.abort('internetdisconnected');
    }
    const filePath = resolveAsset(parsed.pathname);
    if (!filePath) {
      return route.fulfill({ status: 404, contentType: 'text/plain', body: 'Not Found' });
    }
    const ext = path.extname(filePath).toLowerCase();
    return route.fulfill({
      status: 200,
      contentType: MIME[ext] || 'application/octet-stream',
      body: fs.readFileSync(filePath),
    });
  });
}

async function injectMockNativeBridge(page, profile) {
  await page.addInitScript((prof) => {
    window.__csTestHaptics = [];
    window.__csTestPrinted = [];
    window.ClipSATNative = {
      getDeviceProfileJson: () => JSON.stringify(prof),
      hapticTick: (kind) => { window.__csTestHaptics.push(kind); },
      printCurrentPage: (job) => { window.__csTestPrinted.push({ type: 'page', job }); },
      printHtmlDocument: (job, html) => { window.__csTestPrinted.push({ type: 'html', job, len: (html || '').length }); },
      setCanInterceptBack: (enabled) => { window.__csBackInterceptEnabled = Boolean(enabled); },
    };
  }, profile);
}

test.describe('ClipSAT Standalone Android Offline Verification', () => {
  test('Mobile EN: policy-clean UI, zero external calls, bottom nav, and About & Privacy modal', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 432, height: 768 } });
    const page = await context.newPage();
    const externalRequests = [];
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await injectMockNativeBridge(page, { formFactor: 'mobile', lowRam: false, isTv: false, isTablet: false, hasTouch: true });
    await mountOfflineAssetRouter(page, externalRequests);

    await page.goto('https://appassets.androidplatform.net/', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('html.device-mobile');
    await page.waitForTimeout(400);

    expect(externalRequests).toEqual([]);
    expect(errors).toEqual([]);

    await expect(page.locator('#cs-mobile-bottom-nav')).toBeVisible();
    for (const sel of ['#chatFab', '#chatPanel', '#cookieConsentBanner', '#cloudSignInBtn', '#cloudSignInBtnMobile', '#teacherModeBtn', 'a[href*="paypal"]', 'a[href*="wa.me"]', 'a[href*="t.me"]']) {
      expect(await page.locator(sel).count()).toBe(0);
    }

    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toMatch(/ClipSAT Plus|Support via PayPal|Buy Me a Coffee|AI Tutor|Sign in with Google/i);

    await page.evaluate(() => window.openAboutPrivacyModal && window.openAboutPrivacyModal());
    await expect(page.locator('#about-privacy-modal')).toBeVisible();
    await expect(page.locator('#about-privacy-modal')).toContainText(/100% locally/i);

    const closed = await page.evaluate(() => window.__csHandleAndroidBack && window.__csHandleAndroidBack());
    expect(closed).toBe(true);
    await expect(page.locator('#about-privacy-modal')).not.toHaveClass(/\bshow\b/);

    await context.close();
  });

  test('Mobile AR: RTL layout, KaTeX math LTR isolation, and Glossary modal', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 432, height: 768 } });
    const page = await context.newPage();
    const externalRequests = [];

    await injectMockNativeBridge(page, { formFactor: 'mobile', lowRam: false, isTv: false, isTablet: false, hasTouch: true });
    await mountOfflineAssetRouter(page, externalRequests);

    await page.goto('https://appassets.androidplatform.net/ar/calculus/ch-derivatives/', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('html.device-mobile');
    await page.waitForTimeout(500);

    expect(externalRequests).toEqual([]);
    expect(await page.getAttribute('html', 'dir')).toBe('rtl');
    expect(await page.getAttribute('html', 'lang')).toBe('ar');
    expect(await page.locator('.katex').count()).toBeGreaterThan(0);

    await page.evaluate(() => window.openGlossaryModal && window.openGlossaryModal());
    await expect(page.locator('#glossaryOverlay')).toHaveClass(/\b(open|show)\b/);
    await expect(page.locator('#glossaryBody')).toContainText(/المشتقة|الزاوية|الجبر/i);

    await context.close();
  });

  test('Tablet Split View + Explorer Canvas + CBT Predictive Back Autosave', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await context.newPage();
    const externalRequests = [];
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await injectMockNativeBridge(page, { formFactor: 'tablet', lowRam: false, isTv: false, isTablet: true, hasTouch: true });
    await mountOfflineAssetRouter(page, externalRequests);

    await page.goto('https://appassets.androidplatform.net/calculus/ch-derivatives/', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('html.device-tablet');
    await page.waitForTimeout(600);

    await expect(page.locator('#cs-tablet-nav-rail')).toBeVisible();
    const explorerCanvas = page.locator('.explorer canvas').first();
    await explorerCanvas.scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    const canvasBox = await explorerCanvas.boundingBox();
    expect(canvasBox && canvasBox.width > 50 && canvasBox.height > 50).toBe(true);

    // Launch CBT Simulator offline via /bank-shards/
    await page.evaluate(() => window.openMockExam && window.openMockExam('sat', 0));
    await page.waitForSelector('#mock-exam-overlay.show .mock-choice-row', { timeout: 10000 });
    await page.locator('#mock-exam-overlay .mock-choice-row').first().click();

    // Press Android Back during active CBT -> must show confirmation & autosave
    const handled = await page.evaluate(() => window.__csHandleAndroidBack && window.__csHandleAndroidBack());
    expect(handled).toBe(true);
    await expect(page.locator('#cs-cbt-exit-confirm')).toHaveClass(/\bshow\b/);
    const autosaved = await page.evaluate(() => localStorage.getItem('clipsat_cbt_autosave'));
    expect(autosaved).toBeTruthy();

    expect(externalRequests).toEqual([]);
    expect(errors).toEqual([]);
    await context.close();
  });

  test('Google TV 10-foot Leanback mode: dark slate UI, hidden touch tools, and D-pad focus nav', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    const page = await context.newPage();
    const externalRequests = [];

    await injectMockNativeBridge(page, { formFactor: 'tv', lowRam: false, isTv: true, isTablet: false, hasTouch: false });
    await mountOfflineAssetRouter(page, externalRequests);

    await page.goto('https://appassets.androidplatform.net/', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('html.device-tv');
    await page.waitForTimeout(450);

    expect(externalRequests).toEqual([]);
    await expect(page.locator('#cs-mobile-bottom-nav')).toBeHidden();
    await expect(page.locator('.wb-fab')).toHaveCount(0);

    const initialFocused = await page.evaluate(() => document.querySelectorAll('.tv-focused').length);
    expect(initialFocused).toBeGreaterThan(0);

    const moved = await page.evaluate(() => window.__csHandleTvKey && window.__csHandleTvKey('ArrowDown'));
    expect(moved).toBe(true);
    expect(await page.evaluate(() => document.querySelectorAll('.tv-focused').length)).toBeGreaterThan(0);

    // Verify Offline Calculator route has zero Desmos iframes
    await page.goto('https://appassets.androidplatform.net/calculator/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(400);
    expect(await page.locator('iframe[src*="desmos"]').count()).toBe(0);
    await expect(page.locator('#calc-container .cs-ocalc-wrap')).toBeVisible();

    await context.close();
  });
});
