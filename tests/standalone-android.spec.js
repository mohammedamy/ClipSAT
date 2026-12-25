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
    await expect(page.locator('#cs-mobile-bottom-nav .cs-bnav-btn')).toHaveCount(4);
    await expect(page.locator('#cs-mobile-bottom-nav [data-tab="flashcards"]')).toHaveCount(0);
    for (const sel of ['#chatFab', '#chatPanel', '#cookieConsentBanner', '#cloudSignInBtn', '#cloudSignInBtnMobile', '#teacherModeBtn', 'a[href*="paypal"]', 'a[href*="wa.me"]', 'a[href*="t.me"]', '.cs-voice-btn', '.cs-flag-btn', '.btn-twin-prob', '.ch-note-btn', '#fc-toggle-btn', '#flashcards-sidebar', '#moreWhiteboardBtn', '#cbt-scratchpad-btn', '#cs-tablet-split-companion', '.hero-figure', '#whats-new', '#about-educator']) {
      expect(await page.locator(sel).count(), `Removed element ${sel} must be absent on app home`).toBe(0);
    }
    await expect(page.locator('#menuBtn')).toBeHidden();
    await expect(page.locator('#fsToggle')).toBeHidden();
    await expect(page.locator('#hcToggle')).toBeHidden();

    // AP U.S. History (APUSH) MUST ship offline inside Android standalone apps (all 63 tracks)
    const apushStatus = await page.evaluate(async () => {
      const r = await fetch('/apush/');
      return r.status;
    });
    expect(apushStatus, 'APUSH /apush/ route must return 200 in Android standalone assets').toBe(200);
    await page.locator('.cs-ah-cat-card[data-cat="ap"]').click();
    await expect(page.locator('#cs-ah-sub-list a[href="/apush/"]')).toBeVisible();
    await page.locator('#cs-ah-back').click();

    // GCE AQA & OxfordAQA Math (aqao, aqaas, aqaa2) MUST ship offline inside Android standalone apps
    const aqaStatuses = await page.evaluate(async () => {
      const rs = await Promise.all(['/aqao/', '/aqaas/', '/aqaa2/'].map((u) => fetch(u).then((r) => [u, r.status])));
      return Object.fromEntries(rs);
    });
    expect(aqaStatuses, 'AQA O/AS/A2 routes must return 200 in Android standalone assets').toEqual({ '/aqao/': 200, '/aqaas/': 200, '/aqaa2/': 200 });
    await page.locator('.cs-ah-cat-card[data-cat="uk"]').click();
    await expect(page.locator('#cs-ah-sub-list a[href="/aqao/"]')).toBeVisible();
    await expect(page.locator('#cs-ah-sub-list a[href="/aqaas/"]')).toBeVisible();
    await expect(page.locator('#cs-ah-sub-list a[href="/aqaa2/"]')).toBeVisible();
    await page.locator('#cs-ah-back').click();

    // Tools sheet must omit Whiteboard and Calculator while surfacing Text Size & High Contrast
    await page.locator('#cs-mobile-bottom-nav [data-tab="tools"]').click();
    await expect(page.locator('#cs-mobile-tools-sheet')).toBeVisible();
    await expect(page.locator('#cs-mobile-tools-sheet [data-tool="whiteboard"]')).toHaveCount(0);
    await expect(page.locator('#cs-mobile-tools-sheet [data-tool="calc"]')).toHaveCount(0);
    await expect(page.locator('#cs-mobile-tools-sheet [data-tool="textsize"]')).toBeVisible();
    await expect(page.locator('#cs-mobile-tools-sheet [data-tool="contrast"]')).toBeVisible();
    await page.locator('#cs-mobile-tools-sheet .cs-mtools-close').click();
    await expect(page.locator('#cs-mobile-tools-sheet')).not.toHaveClass(/\bshow\b/);

    // Footer Tracks button must open All-Tracks picker sheet cleanly, dismiss via Back, and support filtering/opening tracks
    await page.locator('#cs-mobile-bottom-nav [data-tab="tracks"]').click();
    await expect(page.locator('#cs-mobile-tracks-sheet')).toBeVisible();
    await expect(page.locator('#cs-mobile-tracks-sheet .cs-mtracks-leaf.is-rw')).toHaveCount(5);
    const closedTracksViaBack = await page.evaluate(() => window.__csHandleAndroidBack && window.__csHandleAndroidBack());
    expect(closedTracksViaBack).toBe(true);
    await expect(page.locator('#cs-mobile-tracks-sheet')).not.toHaveClass(/\bshow\b/);

    await page.locator('#cs-mobile-bottom-nav [data-tab="tracks"]').click();
    await expect(page.locator('#cs-mobile-tracks-sheet')).toBeVisible();
    await page.locator('#cs-mtracks-filter').fill('satrw');
    await expect(page.locator('#cs-mobile-tracks-sheet [data-track="satrw"]')).toBeVisible();
    await page.locator('#cs-mobile-tracks-sheet [data-track="satrw"]').click();
    await page.waitForURL('**/satrw/');
    await expect(page.locator('#cs-mobile-bottom-nav [data-tab="tracks"]')).toBeVisible();
    await page.locator('#cs-mobile-bottom-nav [data-tab="tracks"]').click();
    await expect(page.locator('#cs-mobile-tracks-sheet')).toBeVisible();
    await page.locator('#cs-mobile-tracks-sheet .cs-mtools-close').click();
    await expect(page.locator('#cs-mobile-tracks-sheet')).not.toHaveClass(/\bshow\b/);
    await page.goto('https://appassets.androidplatform.net/', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('html.device-mobile');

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
    expect(await page.locator('#mock-exam-overlay #cbt-scratchpad-btn, #mock-exam-overlay .cs-flag-btn, #mock-exam-overlay .cs-voice-btn').count()).toBe(0);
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
    await expect(page.locator('#cs-tv-top-tools .cs-tv-tool-pill').first()).toBeVisible();

    // Verify TV Lesson Screen-by-Screen Scrolling, Small Horizontal Progress Bar & Touch-Free Controls
    await page.goto('https://appassets.androidplatform.net/calculus/ch-derivatives/', { waitUntil: 'networkidle' });
    await page.waitForSelector('html.device-tv');
    await page.waitForTimeout(350);

    const progBefore = await page.evaluate(() => {
      const wrap = document.getElementById('csReadingProgress');
      const bar = document.getElementById('csReadingProgressBar');
      const r = wrap ? wrap.getBoundingClientRect() : null;
      return {
        visible: wrap ? wrap.classList.contains('cs-tv-prog-visible') && getComputedStyle(wrap).display !== 'none' : false,
        height: r ? Math.round(r.height) : 0,
        pctBefore: bar ? parseFloat(bar.style.width) || 0 : 0,
        scrollBefore: window.scrollY
      };
    });
    expect(progBefore.visible).toBe(true);
    expect(progBefore.height).toBeLessThanOrEqual(6);
    expect(progBefore.pctBefore).toBeGreaterThan(0);

    const pagedDown = await page.evaluate(() => window.__csHandleTvKey && window.__csHandleTvKey('PageDown'));
    expect(pagedDown).toBe(true);
    const progAfter = await page.evaluate(() => {
      const bar = document.getElementById('csReadingProgressBar');
      return {
        scrollAfter: window.scrollY,
        pctAfter: bar ? parseFloat(bar.style.width) || 0 : 0,
        focusedCount: document.querySelectorAll('.tv-focused').length
      };
    });
    expect(progAfter.scrollAfter).toBeGreaterThan(progBefore.scrollBefore + 500);
    expect(progAfter.pctAfter).toBeGreaterThan(progBefore.pctBefore);
    expect(progAfter.focusedCount).toBeGreaterThan(0);

    // Touch-free <select> option picker via D-pad Enter + Back
    const openedSelect = await page.evaluate(() => {
      const sel = document.getElementById('tanFn') || Array.from(document.querySelectorAll('main select')).find((s) => s.offsetParent !== null);
      if (!sel || !window.CSTvNav) return false;
      sel.scrollIntoView({ block: 'center' });
      window.CSTvNav.focusElement(sel);
      return window.__csHandleTvKey('Enter');
    });
    expect(openedSelect).toBe(true);
    await expect(page.locator('#cs-tv-select-modal.show')).toBeVisible();
    await page.evaluate(() => window.__csHandleTvKey('Escape'));
    await expect(page.locator('#cs-tv-select-modal')).not.toHaveClass(/\bshow\b/);

    // Colorful 2x2 Arena CBT on TV: remote Enter / keyboard letter selects option cleanly
    await page.evaluate(() => {
      window.openCustomCBT({
        title: 'TV Arena CBT Check',
        trackId: 'sat',
        practice: false,
        questions: [{
          id: 'tv-q1',
          text: 'If \\(3x + 5 = 20\\), what is the value of \\(x\\)?',
          choices: ['3', '5', '7', '15'],
          answer: 1
        }]
      });
    });
    await page.waitForSelector('#mock-exam-overlay.show .mock-choice-row[data-choice-idx="1"]', { timeout: 8000 });
    await expect(page.locator('#cbt-arena-progress')).toBeVisible();
    await page.keyboard.press('B');
    await expect(page.locator('#mock-exam-overlay .mock-choice-row[data-choice-idx="1"]')).toHaveClass(/\bis-selected\b/);
    await page.evaluate(() => window.exitMockExam && window.exitMockExam());

    // Verify Offline Calculator route has zero Desmos iframes
    await page.goto('https://appassets.androidplatform.net/calculator/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(400);
    expect(await page.locator('iframe[src*="desmos"]').count()).toBe(0);
    await expect(page.locator('#calc-container .cs-sc-wrap, #calc-container .cs-ocalc-wrap, #calc-container .cs-gs-root').first()).toBeVisible();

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

    // Switch from Timed Testing Mode -> Practice Mode (via Android ⋯ tools popover)
    if (await page.locator('#cbt-more-btn').isVisible()) {
      await page.locator('#cbt-more-btn').click();
    }
    await page.locator('#cbt-mode-switch-btn').click();
    const checkSelector = '#mock-exam-footer .cbt-footer-check-btn, #mock-exam-body .cbt-check-ans-btn';
    await expect(page.locator(checkSelector).first()).toBeVisible();

    // Verify clutter icons are absent/hidden inside Android mobile CBT
    expect(await page.locator('#mock-exam-overlay .cbt-strike-btn:visible, #mock-exam-overlay .cbt-and-nocalc:visible, #mock-exam-overlay .cbt-mobile-zoom-btn:visible').count()).toBe(0);

    // Select a choice (or enter SPR if Q1 happens to be SPR) and click Check Answer
    const q1HasChoice = (await page.locator('#mock-exam-body .mock-choice-row').count()) > 0;
    if (q1HasChoice) {
      await page.locator('#mock-exam-body .mock-choice-row').first().click();
    } else {
      await page.locator('#mock-exam-body .mock-spr-input').fill('5');
    }
    await page.locator(checkSelector).first().click();
    await expect(page.locator('#mock-exam-body .mock-res-feedback')).toBeVisible();
    expect(await page.evaluate(() => (window.__csTestHaptics || []).length)).toBeGreaterThan(0);

    // Advance to Q2, click Check Answer while blank -> Show Answer
    await page.locator('#mock-exam-footer .cbt-nav-primary').click();
    await page.waitForSelector('#mock-q-1');
    await page.locator(checkSelector).first().click();
    await expect(page.locator('#mock-exam-body .cbt-reveal-ans-btn')).toBeVisible();
    await page.locator('#mock-exam-body .cbt-reveal-ans-btn').click();
    await expect(page.locator('#mock-exam-body .mock-res-feedback')).toBeVisible();

    // Submit Stage 1 -> transitions to Module 2 (still virtualized to 1 card), then submit Stage 2 -> 44 merged Qs + report
    await page.evaluate(() => window.submitMockExam && window.submitMockExam());
    expect(await page.locator('#mock-exam-body .mock-q').count()).toBe(1);
    await page.evaluate(() => window.submitMockExam && window.submitMockExam());
    await expect(page.locator('#cbt-results-hero')).toBeVisible();
    expect(await page.locator('#mock-exam-body .mock-q').count()).toBe(44);
    await page.evaluate(() => window.exitMockExam && window.exitMockExam());

    // 2. Generated Quiz with 3-col and 7-col Tables in CBT -> true compact 2D table (never stacked cards) & ZERO horizontal scroll
    await page.evaluate(() => {
      window.openCustomCBT({
        title: 'Generated Table Quiz',
        trackId: 'sat',
        practice: true,
        questions: [
          {
            id: 'tbl-3col',
            text: 'Based on the table of values above, what is the value of \\(f(3) + g(3)\\)?',
            figure: {
              type: 'table',
              headers: ['\\(x\\)', '\\(f(x)\\)', '\\(g(x)\\)'],
              rows: [['1', '4', '-1'], ['2', '9', '3'], ['3', '16', '7'], ['4', '25', '11']]
            },
            choices: ['19', '23', '25', '36'],
            answer: 1
          },
          {
            id: 'tbl-7col',
            text: 'The frequency distribution across 6 intervals is shown. Find the median class.',
            figureHtml: '<div class="exam-table-wrap"><table class="exam-table cs-stack-table"><thead><tr><th>Metric</th><th>0–10</th><th>11–20</th><th>21–30</th><th>31–40</th><th>41–50</th><th>Total</th></tr></thead><tbody><tr><td data-label="Metric">Freq</td><td>4</td><td>9</td><td>15</td><td>11</td><td>6</td><td>45</td></tr><tr><td data-label="Metric">Cumul.</td><td>4</td><td>13</td><td>28</td><td>39</td><td>45</td><td>45</td></tr></tbody></table></div>',
            choices: ['11–20', '21–30', '31–40', '41–50'],
            answer: 1
          }
        ]
      });
    });
    await page.waitForSelector('#mock-exam-overlay.show table', { timeout: 8000 });
    for (const qIdx of [0, 1]) {
      if (qIdx === 1) {
        await page.locator('#mock-exam-footer .cbt-nav-primary').click();
        await page.waitForSelector('#mock-q-1 table');
      }
      await page.waitForTimeout(100);
      const tblStats = await page.evaluate(() => {
        const tbl = document.querySelector('#mock-exam-body table');
        const tr = tbl && tbl.querySelector('tbody tr');
        const td = tbl && tbl.querySelector('tbody td');
        const thead = tbl && tbl.querySelector('thead');
        const rect = tbl.getBoundingClientRect();
        const body = document.getElementById('mock-exam-body');
        return {
          hasStackClass: tbl.classList.contains('cs-stack-table'),
          tblDisplay: getComputedStyle(tbl).display,
          trDisplay: tr ? getComputedStyle(tr).display : '',
          tdDisplay: td ? getComputedStyle(td).display : '',
          theadDisplay: thead ? getComputedStyle(thead).display : '',
          tblRight: Math.round(rect.right),
          tblLeft: Math.round(rect.left),
          tblHeight: Math.round(rect.height),
          vw: window.innerWidth,
          bodyOverflowX: body.scrollWidth - body.clientWidth
        };
      });
      expect(tblStats.hasStackClass).toBe(false);
      expect(tblStats.tblDisplay).toBe('table');
      expect(tblStats.trDisplay).toBe('table-row');
      expect(tblStats.tdDisplay).toBe('table-cell');
      expect(tblStats.theadDisplay).toBe('table-header-group');
      expect(tblStats.tblLeft).toBeGreaterThanOrEqual(0);
      expect(tblStats.tblRight).toBeLessThanOrEqual(tblStats.vw + 1);
      expect(tblStats.tblHeight).toBeLessThan(220);
      expect(tblStats.bodyOverflowX).toBeLessThanOrEqual(1);
    }
    await page.evaluate(() => window.exitMockExam && window.exitMockExam());

    // 3. Large SAT Bank CBT (770 items) -> opens directly in untimed Practice Mode & strictly virtualized
    await page.evaluate(() => window.openSatBankCBT('easy'));
    await page.waitForSelector('#mock-exam-overlay.show .mock-q', { timeout: 12000 });
    const satBankStats = await page.evaluate(() => {
      const b = document.getElementById('mock-exam-body');
      const timer = document.getElementById('mock-exam-timer');
      const pill = document.querySelector('#mock-exam-title .cbt-and-qpill, #mock-exam-footer .cbt-q-pill');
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
    expect(satBankStats.timerText).toMatch(/Practice|تدريب/i);
    expect(satBankStats.pillText).toMatch(/770/);
    expect(await page.locator('#mock-exam-overlay .cbt-strike-btn:visible').count()).toBe(0);

    const satHasChoice = (await page.locator('#mock-exam-body .mock-choice-row').count()) > 0;
    if (satHasChoice) {
      await page.locator('#mock-exam-body .mock-choice-row').first().click();
    } else {
      await page.locator('#mock-exam-body .mock-spr-input').fill('12');
    }
    await page.locator(checkSelector).first().click();
    await expect(page.locator('#mock-exam-body .mock-res-feedback')).toBeVisible();

    // Navigate next & prev and confirm feedback persists on Q1
    await page.locator('#mock-exam-footer .cbt-nav-primary').click();
    await page.waitForSelector('#mock-q-1');
    await page.locator('#mock-exam-footer .cbt-and-prev, #mock-exam-footer .cbt-nav-btn').first().click();
    await page.waitForSelector('#mock-q-0 .mock-res-feedback');

    // Submit attempted SAT bank item cleanly (1 card instead of 770)
    await page.evaluate(() => window.submitMockExam && window.submitMockExam());
    await expect(page.locator('#cbt-results-hero')).toBeVisible();
    expect(await page.locator('#mock-exam-body .mock-q').count()).toBe(1);
    await page.evaluate(() => window.exitMockExam && window.exitMockExam());

    // 4. Arabic Qudrat Large Bank Pack (q6 -> 1,900 Qs) -> RTL, Practice Mode, < 600 DOM nodes, Check Answer & Submit
    await page.goto('https://appassets.androidplatform.net/ar/qudrat/', { waitUntil: 'networkidle' });
    await page.evaluate(() => window.openQudratBankCBT('q6'));
    await page.waitForSelector('#mock-exam-overlay.show .mock-q', { timeout: 12000 });
    const qudStats = await page.evaluate(() => {
      const b = document.getElementById('mock-exam-body');
      const pill = document.querySelector('#mock-exam-title .cbt-and-qpill, #mock-exam-footer .cbt-q-pill');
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
    expect(qudStats.pillText).toMatch(/1900|2040/);
    expect(await page.locator('#mock-exam-overlay .cbt-strike-btn:visible').count()).toBe(0);

    await page.locator('#mock-exam-body .mock-choice-row').first().click();
    await page.locator(checkSelector).first().click();
    await expect(page.locator('#mock-exam-body .mock-res-feedback')).toBeVisible();
    await page.evaluate(() => window.submitMockExam && window.submitMockExam());
    await expect(page.locator('#cbt-results-hero')).toBeVisible();

    expect(failedAssets).toEqual([]);
    expect(externalRequests).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
    await context.close();
  });

  test('Zero Horizontal Scroll & Interactive Canvas Audit (320px · 360px · 412px, EN & AR + all 41 tracks)', async ({ browser }) => {
    test.setTimeout(300000);
    const primaryRoutes = [
      '/', '/ar/', '/sat/', '/ar/sat/', '/sat/sat-quad/', '/ar/sat/sat-quad/',
      '/qudrat/', '/ar/qudrat/', '/calculus/', '/calculus/ch-derivatives/',
      '/geo/', '/olympiad/ol-algebraic-techniques/', '/sat/practice/', '/calculator/'
    ];
    const contentDir = path.join(ROOT, 'content');
    const trackSampleRoutes = fs.readdirSync(contentDir)
      .filter((d) => fs.existsSync(path.join(contentDir, d, '_meta.json')))
      .sort()
      .map((slug) => {
        const meta = JSON.parse(fs.readFileSync(path.join(contentDir, slug, '_meta.json'), 'utf8'));
        const ch = Array.isArray(meta.chapterOrder) && meta.chapterOrder.length ? meta.chapterOrder[0] : null;
        return ch ? `/${slug}/${ch}/` : `/${slug}/`;
      });

    async function auditPage(page, route, vp) {
      await page.goto('https://appassets.androidplatform.net' + route, { waitUntil: 'load' });
      await page.waitForTimeout(route.includes('sat-quad') ? 800 : 350);

      if (route === '/sat/sat-quad/' || route === '/ar/sat/sat-quad/') {
        for (const sel of ['.cs-voice-btn', '.cs-flag-btn', '.btn-twin-prob', '.ch-note-btn', '#fc-toggle-btn', '#flashcards-sidebar', '#moreWhiteboardBtn', '#cs-tablet-split-companion']) {
          expect(await page.locator(sel).count(), `${route} (${vp.width}px) must omit ${sel}`).toBe(0);
        }
        await page.evaluate(() => {
          document.querySelectorAll('details').forEach((d) => { d.open = true; });
        });
        await page.waitForTimeout(250);
        const canvasCount = await page.locator('.explorer canvas').count();
        expect(canvasCount, `${route} explorer canvas count`).toBeGreaterThanOrEqual(3);
        for (let ci = 0; ci < canvasCount; ci++) {
          const cv = page.locator('.explorer canvas').nth(ci);
          await cv.scrollIntoViewIfNeeded();
          await page.waitForTimeout(200);
          const pxStats = await cv.evaluate((c) => {
            const r = c.getBoundingClientRect();
            let nonZero = 0;
            try {
              const ctx = c.getContext('2d');
              const d = ctx.getImageData(0, 0, Math.min(80, c.width), Math.min(80, c.height)).data;
              for (let k = 3; k < d.length; k += 16) {
                if (d[k] > 0) { nonZero = 1; break; }
              }
            } catch (_e) {}
            return { w: c.width, h: c.height, cw: Math.round(r.width), ch: Math.round(r.height), nonZero };
          });
          expect(pxStats.cw, `${route} canvas #${ci} CSS width`).toBeGreaterThan(100);
          expect(pxStats.ch, `${route} canvas #${ci} CSS height`).toBeGreaterThan(100);
          expect(pxStats.nonZero, `${route} canvas #${ci} rendered non-blank pixels`).toBe(1);
        }
      }

      const m = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const docSW = document.documentElement.scrollWidth;
        const bodySW = document.body.scrollWidth;
        const innerOverflow = [];
        document.querySelectorAll('.katex-display, #glossaryBody, .wl-links, .tg-controls, table.cs-stack-table').forEach((el) => {
          const cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden' || el.closest('[hidden]')) return;
          const r = el.getBoundingClientRect();
          if (r.width === 0) return;
          if (el.scrollWidth > el.clientWidth + 2) {
            innerOverflow.push((el.id || el.className) + ' sw=' + el.scrollWidth + ' cw=' + el.clientWidth);
          }
        });
        const unclipped = [];
        for (const el of document.querySelectorAll('body *')) {
          const cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed') continue;
          if (el.closest('[hidden], svg, .katex-mathml, .sr-only')) continue;
          const b = el.getBoundingClientRect();
          if (b.width <= 0 || b.height <= 0) continue;
          let clipped = false;
          for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
            const po = getComputedStyle(p).overflowX;
            if (po !== 'visible') { clipped = true; break; }
          }
          if (!clipped && (b.right > vw + 1 || b.left < -1)) {
            unclipped.push(el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + ' [' + Math.round(b.left) + '..' + Math.round(b.right) + ']');
          }
        }
        return { vw, docSW, bodySW, innerOverflow: innerOverflow.slice(0, 8), unclipped: unclipped.slice(0, 8) };
      });

      expect(m.docSW, `${route} (${vp.width}px) doc scrollWidth <= ${m.vw}`).toBeLessThanOrEqual(m.vw);
      expect(m.bodySW, `${route} (${vp.width}px) body scrollWidth <= ${m.vw}`).toBeLessThanOrEqual(m.vw);
      expect(m.innerOverflow, `${route} (${vp.width}px) zero inner horizontal overflow`).toEqual([]);
      expect(m.unclipped, `${route} (${vp.width}px) zero unclipped elements past viewport`).toEqual([]);
    }

    for (const vp of [{ width: 320, height: 740 }, { width: 360, height: 780 }, { width: 412, height: 892 }]) {
      const context = await browser.newContext({ viewport: vp, isMobile: true, hasTouch: true });
      const page = await context.newPage();
      await injectMockNativeBridge(page, { formFactor: 'mobile', lowRam: false, isTv: false, isTablet: false, hasTouch: true });
      await mountOfflineAssetRouter(page, []);
      for (const route of primaryRoutes) {
        await auditPage(page, route, vp);
      }
      await context.close();
    }

    const sampleCtx = await browser.newContext({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true });
    const samplePage = await sampleCtx.newPage();
    await injectMockNativeBridge(samplePage, { formFactor: 'mobile', lowRam: false, isTv: false, isTablet: false, hasTouch: true });
    await mountOfflineAssetRouter(samplePage, []);
    for (const route of trackSampleRoutes) {
      await auditPage(samplePage, route, { width: 360, height: 780 });
    }
    await sampleCtx.close();
  });

  test('Dictionary, Formula Sheets & Calculator Fit 100% Inside Screen & Respond Cleanly (360x780 Android)', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    await injectMockNativeBridge(page, { formFactor: 'mobile', lowRam: false, isTv: false, isTablet: false, hasTouch: true });
    await mountOfflineAssetRouter(page, []);

    await page.goto('https://appassets.androidplatform.net/sat/sat-quad/', { waitUntil: 'load' });
    await page.waitForTimeout(350);

    // 1. Glossary / Dictionary modal must remove inert, fit within 360x780, and scroll cleanly
    await page.evaluate(() => window.openGlossaryModal && window.openGlossaryModal());
    await page.waitForTimeout(250);
    const glMetrics = await page.evaluate(() => {
      const ov = document.getElementById('glossaryOverlay');
      const modal = ov && ov.querySelector('.glossary-modal');
      const card = ov && ov.querySelector('.glossary-card');
      const r = modal ? modal.getBoundingClientRect() : null;
      const cr = card ? card.getBoundingClientRect() : null;
      return {
        inert: ov ? ov.inert : true,
        open: ov ? ov.classList.contains('open') : false,
        modalBounds: r ? { left: r.left, right: r.right, top: r.top, bottom: r.bottom } : null,
        cardCount: ov ? ov.querySelectorAll('.glossary-card').length : 0,
        cardRight: cr ? cr.right : 9999
      };
    });
    expect(glMetrics.open).toBe(true);
    expect(glMetrics.inert).toBe(false);
    expect(glMetrics.cardCount).toBeGreaterThan(5);
    expect(glMetrics.modalBounds.left).toBeGreaterThanOrEqual(-1);
    expect(glMetrics.modalBounds.right).toBeLessThanOrEqual(361);
    expect(glMetrics.modalBounds.top).toBeGreaterThanOrEqual(-1);
    expect(glMetrics.modalBounds.bottom).toBeLessThanOrEqual(781);
    expect(glMetrics.cardRight).toBeLessThanOrEqual(361);
    await page.evaluate(() => window.closeGlossaryModal && window.closeGlossaryModal());

    // 2. Formula Sheets modal (including Periodic Table tab) must fit 100% within 360x780 with ZERO horizontal overflow
    await page.evaluate(() => window.openFormulaModal && window.openFormulaModal('sat'));
    await page.waitForTimeout(300);
    const fmMetrics = await page.evaluate(() => {
      const ov = document.getElementById('formulaOverlay');
      const modal = ov && ov.querySelector('.formula-modal');
      const tabs = ov && ov.querySelector('.formula-tabs');
      const cards = ov ? Array.from(ov.querySelectorAll('.formula-card')) : [];
      const mr = modal ? modal.getBoundingClientRect() : null;
      const maxCardRight = cards.length ? Math.max(...cards.map((c) => c.getBoundingClientRect().right)) : 0;
      const minCardLeft = cards.length ? Math.min(...cards.map((c) => c.getBoundingClientRect().left)) : 999;
      return {
        open: ov ? ov.classList.contains('open') : false,
        cardCount: cards.length,
        modalRight: mr ? mr.right : 999,
        modalBottom: mr ? mr.bottom : 999,
        maxCardRight,
        minCardLeft,
        tabsOverflowX: tabs ? (tabs.scrollWidth - tabs.clientWidth) : 0
      };
    });
    expect(fmMetrics.open).toBe(true);
    expect(fmMetrics.cardCount).toBeGreaterThanOrEqual(4);
    expect(fmMetrics.modalRight).toBeLessThanOrEqual(361);
    expect(fmMetrics.modalBottom).toBeLessThanOrEqual(781);
    expect(fmMetrics.minCardLeft).toBeGreaterThanOrEqual(0);
    expect(fmMetrics.maxCardRight).toBeLessThanOrEqual(361);
    expect(fmMetrics.tabsOverflowX).toBeLessThanOrEqual(1);

    await page.evaluate(() => window.openFormulaModal && window.openFormulaModal('periodic'));
    await page.waitForTimeout(250);
    const ptMetrics = await page.evaluate(() => {
      const ptScroll = document.querySelector('#formulaOverlay .cs-pt-scroll');
      const ptGrid = document.querySelector('#formulaOverlay .cs-pt-grid');
      const gr = ptGrid ? ptGrid.getBoundingClientRect() : null;
      return {
        hasGrid: Boolean(ptGrid),
        scrollOverflowX: ptScroll ? (ptScroll.scrollWidth - ptScroll.clientWidth) : 999,
        gridRight: gr ? gr.right : 999
      };
    });
    expect(ptMetrics.hasGrid).toBe(true);
    expect(ptMetrics.scrollOverflowX).toBeLessThanOrEqual(1);
    expect(ptMetrics.gridRight).toBeLessThanOrEqual(361);
    await page.evaluate(() => window.closeFormulaModal && window.closeFormulaModal());

    // 3. Ergonomic Calculator must fit above bottom nav, support DEG/RAD, a/b frac, Backspace & Ans
    await page.evaluate(() => window.openFloatingCalc && window.openFloatingCalc('scientific'));
    await page.waitForTimeout(300);
    const calcBox = await page.evaluate(() => {
      const fc = document.getElementById('cs-floating-calc');
      const r = fc ? fc.getBoundingClientRect() : null;
      return {
        visible: fc ? getComputedStyle(fc).display !== 'none' : false,
        left: r ? r.left : -1,
        right: r ? r.right : 999,
        bottom: r ? r.bottom : 999,
        hasBksp: Boolean(fc && fc.querySelector('[data-k="BKSP"]')),
        hasDeg: Boolean(fc && fc.querySelector('[data-act="deg"]')),
        hasFrac: Boolean(fc && fc.querySelector('[data-act="frac"]'))
      };
    });
    expect(calcBox.visible).toBe(true);
    expect(calcBox.left).toBeGreaterThanOrEqual(0);
    expect(calcBox.right).toBeLessThanOrEqual(361);
    expect(calcBox.bottom).toBeLessThanOrEqual(781);
    expect(calcBox.hasBksp).toBe(true);
    expect(calcBox.hasDeg).toBe(true);
    expect(calcBox.hasFrac).toBe(true);
    await page.locator('#cs-floating-calc [data-k="AC"]').click();
    await page.locator('#cs-floating-calc [data-k="3"]').click();
    await page.locator('#cs-floating-calc [data-k="÷"]').click();
    await page.locator('#cs-floating-calc [data-k="4"]').click();
    await page.locator('#cs-floating-calc [data-k="="]').click();
    await expect(page.locator('#cs-floating-calc .cs-sc-res')).toContainText('0.75');
    await page.locator('#cs-floating-calc [data-act="frac"]').click();
    await expect(page.locator('#cs-floating-calc .cs-sc-res')).toContainText('3/4');
    await context.close();
  });

  test('Offline Worksheet Libraries load cleanly with zero duplicates and zero overflow across Phone, Tablet & TV', async ({ browser }) => {
    const viewports = [
      { profile: { formFactor: 'mobile', lowRam: false, isTv: false, isTablet: false, hasTouch: true }, width: 360, height: 780 },
      { profile: { formFactor: 'tablet', lowRam: false, isTv: false, isTablet: true, hasTouch: true }, width: 820, height: 1180 },
      { profile: { formFactor: 'tv', lowRam: false, isTv: true, isTablet: false, hasTouch: false }, width: 1280, height: 720 },
    ];
    for (const vp of viewports) {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await context.newPage();
      const externalRequests = [];
      await injectMockNativeBridge(page, vp.profile);
      await mountOfflineAssetRouter(page, externalRequests);

      for (const tr of ['calculus', 'qudrat', 'tahsili', 'act', 'igcse']) {
        await page.goto(`https://appassets.androidplatform.net/${tr}/`, { waitUntil: 'domcontentloaded' });
        const dlBtn = page.locator('.cs-android-ch-dl');
        if (await dlBtn.count()) await dlBtn.first().click();
        await page.waitForSelector('.worksheet-library .wl-row', { timeout: 10000 });
        await page.waitForTimeout(150);

        const metrics = await page.evaluate(() => {
          const wl = document.querySelector('.worksheet-library');
          const rows = wl ? wl.querySelectorAll('.wl-row').length : 0;
          const retry = wl ? wl.querySelectorAll('.wl-retry-btn').length : 0;
          const gform = wl ? wl.querySelectorAll('.wl-link.gform').length : 0;
          const bookTitles = Array.from(document.querySelectorAll('.cs-book-pack-card h4, .cs-book-pack-card strong, .cs-sat-pack-card h4, .cs-sat-pack-card strong')).map((el) => el.textContent.trim());
          return {
            rows,
            retry,
            gform,
            hasDupBooks: bookTitles.length !== new Set(bookTitles).size,
            scrollW: document.documentElement.scrollWidth,
            innerW: window.innerWidth,
          };
        });
        expect(metrics.rows, `${tr} on ${vp.profile.formFactor} must render worksheet rows`).toBeGreaterThan(0);
        expect(metrics.retry).toBe(0);
        expect(metrics.gform).toBe(0);
        expect(metrics.hasDupBooks).toBe(false);
        expect(metrics.scrollW, `${tr} overflow on ${vp.profile.formFactor}`).toBeLessThanOrEqual(metrics.innerW + 1);
      }
      expect(externalRequests).toEqual([]);
      await context.close();
    }
  });
});
