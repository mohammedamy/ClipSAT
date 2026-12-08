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

  test('Mobile Lesson Layout (Portrait 393x852 & Landscape 852x393, EN & AR): zero blank gap between Chapters box and lesson content, and drawer opens/closes cleanly', async ({ browser }) => {
    for (const vp of [{ width: 393, height: 852 }, { width: 852, height: 393 }]) {
      for (const route of ['/sat/sat-linear/', '/ar/qudrat/qud-algebra/']) {
        const context = await browser.newContext({ viewport: vp });
        const page = await context.newPage();
        const externalRequests = [];
        await injectMockNativeBridge(page, { formFactor: 'mobile', lowRam: false, isTv: false, isTablet: false, hasTouch: true });
        await mountOfflineAssetRouter(page, externalRequests);

        await page.goto('https://appassets.androidplatform.net' + route, { waitUntil: 'networkidle' });
        await page.waitForSelector('#rail-toggle-btn');

        const closedLayout = await page.evaluate(() => {
          const btn = document.getElementById('rail-toggle-btn');
          const rail = document.querySelector('aside.rail');
          const content = document.querySelector('.calc-body > .content');
          const br = btn.getBoundingClientRect();
          const cr = content.getBoundingClientRect();
          const rcs = getComputedStyle(rail);
          const bcs = getComputedStyle(btn);
          return {
            btnVisible: bcs.display !== 'none' && br.height > 20,
            railDisplay: rcs.display,
            gap: Math.round(cr.top - br.bottom),
            contentTopBeforeOpen: Math.round(cr.top),
          };
        });

        expect(closedLayout.btnVisible, `${route} ${vp.width}x${vp.height}`).toBe(true);
        expect(closedLayout.railDisplay, `${route} closed rail must be display:none`).toBe('none');
        expect(closedLayout.gap, `${route} gap too small`).toBeGreaterThanOrEqual(0);
        expect(closedLayout.gap, `${route} blank gap must be <= 24px`).toBeLessThanOrEqual(24);

        await page.locator('#rail-toggle-btn').click();
        const openLayout = await page.evaluate(() => {
          const rail = document.querySelector('aside.rail');
          const content = document.querySelector('.calc-body > .content');
          const rcs = getComputedStyle(rail);
          return {
            hasOpen: rail.classList.contains('rail-open'),
            railDisplay: rcs.display,
            railPos: rcs.position,
            contentTopAfterOpen: Math.round(content.getBoundingClientRect().top),
          };
        });

        expect(openLayout.hasOpen).toBe(true);
        expect(openLayout.railDisplay).toBe('flex');
        expect(openLayout.railPos).toBe('fixed');
        expect(openLayout.contentTopAfterOpen).toBe(closedLayout.contentTopBeforeOpen);

        const targetLink = page.locator('aside.rail a[data-target]').nth(1);
        const expectedHref = await targetLink.getAttribute('href');
        await targetLink.click();
        await page.waitForURL('**' + expectedHref);
        expect(externalRequests).toEqual([]);

        await context.close();
      }
    }
  });

  test('CBT Simulator: Practice Check Answer, Show Answer, SPR & Large-Bank Virtualization (EN & AR, zero 404/console errors)', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 393, height: 852 } });
    const page = await context.newPage();
    const externalRequests = [];
    const failedAssets = [];
    const pageErrors = [];
    const consoleErrors = [];

    await injectMockNativeBridge(page, { formFactor: 'mobile', lowRam: false, isTv: false, isTablet: false, hasTouch: true });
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
        failedAssets.push(parsed.pathname);
        return route.fulfill({ status: 404, contentType: 'text/plain', body: 'Not Found' });
      }
      const ext = path.extname(filePath).toLowerCase();
      return route.fulfill({
        status: 200,
        contentType: MIME[ext] || 'application/octet-stream',
        body: fs.readFileSync(filePath),
      });
    });

    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    // 1. Standard SAT CBT -> virtualized single card -> Practice Mode -> Check Answer -> Blank Show Answer -> Submit
    await page.goto('https://appassets.androidplatform.net/sat/', { waitUntil: 'networkidle' });
    await page.evaluate(() => window.openMockExam('sat', 0));
    await page.waitForSelector('#mock-exam-overlay.show .mock-q', { timeout: 12000 });

    const stdStats = await page.evaluate(() => {
      const b = document.getElementById('mock-exam-body');
      return {
        qCards: b ? b.querySelectorAll('.mock-q').length : 0,
        allNodes: b ? b.querySelectorAll('*').length : 0,
        hasDataPoolAttr: b ? b.hasAttribute('data-pool') : true,
      };
    });
    expect(stdStats.qCards).toBe(1);
    expect(stdStats.allNodes).toBeLessThan(600);
    expect(stdStats.hasDataPoolAttr).toBe(false);

    // Switch from Timed Testing Mode -> Practice Mode
    await page.locator('#cbt-mode-switch-btn').click();
    await expect(page.locator('#mock-exam-body .cbt-check-ans-btn')).toBeVisible();

    // Select a choice (or enter SPR if Q1 happens to be SPR) and click Check Answer
    const q1HasChoice = (await page.locator('#mock-exam-body .mock-choice-row').count()) > 0;
    if (q1HasChoice) {
      await page.locator('#mock-exam-body .mock-choice-row').first().click();
    } else {
      await page.locator('#mock-exam-body .mock-spr-input').fill('5');
    }
    await page.locator('#mock-exam-body .cbt-check-ans-btn').click();
    await expect(page.locator('#mock-exam-body .mock-res-feedback')).toBeVisible();
    expect(await page.evaluate(() => (window.__csTestHaptics || []).length)).toBeGreaterThan(0);

    // Advance to Q2, click Check Answer while blank -> Show Answer
    await page.locator('#mock-exam-footer .cbt-nav-primary').click();
    await page.waitForSelector('#mock-q-1');
    await page.locator('#mock-exam-body .cbt-check-ans-btn').click();
    await expect(page.locator('#mock-exam-body .cbt-reveal-ans-btn')).toBeVisible();
    await page.locator('#mock-exam-body .cbt-reveal-ans-btn').click();
    await expect(page.locator('#mock-exam-body .mock-res-feedback')).toBeVisible();

    // Submit Stage 1 -> transitions to Module 2 (still virtualized to 1 card), then submit Stage 2 -> 44 merged Qs + report
    await page.evaluate(() => window.submitMockExam && window.submitMockExam());
    await expect(page.locator('#mock-exam-title')).toContainText(/Module 2/i);
    expect(await page.locator('#mock-exam-body .mock-q').count()).toBe(1);
    await page.evaluate(() => window.submitMockExam && window.submitMockExam());
    await expect(page.locator('#cbt-results-hero')).toBeVisible();
    expect(await page.locator('#mock-exam-body .mock-q').count()).toBe(44);
    await page.evaluate(() => window.exitMockExam && window.exitMockExam());

    // 2. Large SAT Bank CBT (770 items) -> opens directly in untimed Practice Mode & strictly virtualized
    await page.evaluate(() => window.openSatBankCBT('easy'));
    await page.waitForSelector('#mock-exam-overlay.show .mock-q', { timeout: 12000 });
    const satBankStats = await page.evaluate(() => {
      const b = document.getElementById('mock-exam-body');
      const timer = document.getElementById('mock-exam-timer');
      const pill = document.querySelector('#mock-exam-footer .cbt-q-pill');
      return {
        qCards: b ? b.querySelectorAll('.mock-q').length : 0,
        allNodes: b ? b.querySelectorAll('*').length : 0,
        hasDataPoolAttr: b ? b.hasAttribute('data-pool') : true,
        timerText: timer ? timer.textContent : '',
        pillText: pill ? pill.textContent : '',
      };
    });
    expect(satBankStats.qCards).toBe(1);
    expect(satBankStats.allNodes).toBeLessThan(600);
    expect(satBankStats.hasDataPoolAttr).toBe(false);
    expect(satBankStats.timerText).toMatch(/Practice/i);
    expect(satBankStats.pillText).toMatch(/770/);

    const satHasChoice = (await page.locator('#mock-exam-body .mock-choice-row').count()) > 0;
    if (satHasChoice) {
      await page.locator('#mock-exam-body .mock-choice-row').first().click();
    } else {
      await page.locator('#mock-exam-body .mock-spr-input').fill('12');
    }
    await page.locator('#mock-exam-body .cbt-check-ans-btn').click();
    await expect(page.locator('#mock-exam-body .mock-res-feedback')).toBeVisible();

    // Navigate next & prev and confirm feedback persists on Q1
    await page.locator('#mock-exam-footer .cbt-nav-primary').click();
    await page.waitForSelector('#mock-q-1');
    await page.locator('#mock-exam-footer .cbt-nav-btn', { hasText: /Previous/i }).click();
    await page.waitForSelector('#mock-q-0 .mock-res-feedback');

    // Submit attempted SAT bank item cleanly (1 card instead of 770)
    await page.evaluate(() => window.submitMockExam && window.submitMockExam());
    await expect(page.locator('#cbt-results-hero')).toBeVisible();
    expect(await page.locator('#mock-exam-body .mock-q').count()).toBe(1);
    await page.evaluate(() => window.exitMockExam && window.exitMockExam());

    // 3. Arabic Qudrat Large Bank Pack (q6 -> 1,900 Qs) -> RTL, Practice Mode, < 600 DOM nodes, Check Answer & Submit
    await page.goto('https://appassets.androidplatform.net/ar/qudrat/', { waitUntil: 'networkidle' });
    await page.evaluate(() => window.openQudratBankCBT('q6'));
    await page.waitForSelector('#mock-exam-overlay.show .mock-q', { timeout: 12000 });
    const qudStats = await page.evaluate(() => {
      const b = document.getElementById('mock-exam-body');
      const pill = document.querySelector('#mock-exam-footer .cbt-q-pill');
      return {
        qCards: b ? b.querySelectorAll('.mock-q').length : 0,
        allNodes: b ? b.querySelectorAll('*').length : 0,
        hasDataPoolAttr: b ? b.hasAttribute('data-pool') : true,
        pillText: pill ? pill.textContent : '',
      };
    });
    expect(qudStats.qCards).toBe(1);
    expect(qudStats.allNodes).toBeLessThan(600);
    expect(qudStats.hasDataPoolAttr).toBe(false);
    expect(qudStats.pillText).toMatch(/1900/);

    await page.locator('#mock-exam-body .mock-choice-row').first().click();
    await page.locator('#mock-exam-body .cbt-check-ans-btn').click();
    await expect(page.locator('#mock-exam-body .mock-res-feedback')).toBeVisible();
    await page.evaluate(() => window.submitMockExam && window.submitMockExam());
    await expect(page.locator('#cbt-results-hero')).toBeVisible();

    expect(failedAssets).toEqual([]);
    expect(externalRequests).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
    await context.close();
  });
});
