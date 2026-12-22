import { test, expect } from '@playwright/test';

test.describe('ClipSAT Live Web Audit (Worksheets, Wizard, Arabic Modals & Overflow)', () => {
  test('Worksheet libraries load reliably across tracks with zero duplicate books', async ({ page }) => {
    for (const tr of ['calculus', 'qudrat', 'tahsili', 'act', 'igcse']) {
      await page.goto(`/${tr}/`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('.worksheet-library .wl-row', { timeout: 12000 });

      const metrics = await page.evaluate(() => {
        const wl = document.querySelector('.worksheet-library');
        const rows = wl ? wl.querySelectorAll('.wl-row').length : 0;
        const retry = wl ? wl.querySelectorAll('.wl-retry-btn').length : 0;
        const countText = wl && wl.querySelector('.wl-count') ? wl.querySelector('.wl-count').textContent.trim() : '';
        const bookTitles = Array.from(document.querySelectorAll('.cs-book-pack-card h4, .cs-book-pack-card strong, .cs-sat-pack-card h4, .cs-sat-pack-card strong'))
          .map((el) => el.textContent.trim());
        return {
          rows,
          retry,
          countText,
          hasDupBooks: bookTitles.length !== new Set(bookTitles).size,
        };
      });

      expect(metrics.rows, `/${tr}/ must render worksheet rows`).toBeGreaterThan(0);
      expect(metrics.retry, `/${tr}/ must not show error/retry UI`).toBe(0);
      expect(metrics.hasDupBooks, `/${tr}/ must not duplicate training book cards`).toBe(false);
      if (tr === 'igcse') {
        expect(metrics.countText).toMatch(/worksheets.*full exams/i);
      }
    }
  });

  test('Home EN decluttering, Featured-6 expand toggle, 4-step Wizard & EN language purity', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });

    await expect(page.locator('#csPwStepCounter')).toContainText('Step 1 of 4');

    // Featured filter shows 6 cards by default, expand button expands all 59 canonical suites
    const featuredVisible = await page.locator('#catalog .cards .card').evaluateAll(
      (cards) => cards.filter((c) => getComputedStyle(c).display !== 'none').length
    );
    expect(featuredVisible).toBe(6);

    await page.locator('#catalogToggleAllBtn').click();
    const expandedVisible = await page.locator('#catalog .cards .card').evaluateAll(
      (cards) => cards.filter((c) => getComputedStyle(c).display !== 'none').length
    );
    expect(expandedVisible).toBe(59);

    // EN sections must stay pure English without inline Arabic duplication
    const enPurity = await page.evaluate(() => {
      const leaks = [];
      for (const id of ['whats-new', 'pathway-navigator', 'free-tier-band']) {
        const el = document.getElementById(id);
        const txt = el ? el.innerText : '';
        if (/[\u0600-\u06FF]/.test(txt)) leaks.push(id);
      }
      return leaks;
    });
    expect(enPurity).toEqual([]);
  });

  test('/ar/ Arabic RTL wizard & lazy-mounted modals render 100% Arabic chrome with zero English UI leaks', async ({ page }) => {
    await page.goto('/ar/', { waitUntil: 'load' });
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('#csPwStepCounter')).toContainText('الخطوة 1 من 4');

    // Trigger lazy shell modals via real openers
    await page.evaluate(() => {
      if (typeof window.openMistakes === 'function') window.openMistakes();
    });
    await expect(page.locator('#mistake-overlay')).toBeVisible();
    const misText = await page.locator('#mistake-overlay').innerText();
    expect(misText).not.toMatch(/Quiz Me On Mistakes|Clear All|0 mistakes recorded/i);
    expect(misText).toMatch(/سجل الأخطاء|أخطاء/);

    await page.evaluate(() => {
      if (typeof window.closeMistakes === 'function') window.closeMistakes();
      if (typeof window.openProgress === 'function') window.openProgress();
    });
    await expect(page.locator('#progress-overlay')).toBeVisible();
    const progText = await page.locator('#progress-overlay').innerText();
    expect(progText).not.toMatch(/Your Progress|Across your visited tracks/i);
    expect(progText).toMatch(/تقدمك الدراسي|المسارات/);

    await page.evaluate(() => {
      if (typeof window.closeProgress === 'function') window.closeProgress();
      if (typeof window.openCloudAuthModal === 'function') window.openCloudAuthModal();
    });
    await expect(page.locator('#cloud-auth-modal')).toBeVisible();
    const authText = await page.locator('#cloud-auth-modal').innerText();
    expect(authText).not.toMatch(/Sign in with Google|Sync Progress Now|Delete My Account/i);
    expect(authText).toMatch(/مزامنة التقدم|Google/);

    await page.evaluate(() => {
      if (typeof window.closeCloudAuthModal === 'function') window.closeCloudAuthModal();
    });
    await page.locator('#chatFab').click();
    await expect(page.locator('#chatPanel')).toBeVisible();
    const chatText = await page.locator('#chatPanel').innerText();
    expect(chatText).not.toMatch(/Sign in free|Guest Demo|Type a math question/i);
    expect(chatText).toMatch(/معلم ClipSAT الذكي|الذكاء الاصطناعي/);
  });

  test('Responsive viewports (375px Mobile, 820px Tablet, 1920px Desktop) have zero horizontal overflow', async ({ browser }) => {
    const viewports = [
      { name: 'Mobile', width: 375, height: 812 },
      { name: 'Tablet', width: 820, height: 1180 },
      { name: 'Desktop', width: 1920, height: 1080 },
    ];
    for (const vp of viewports) {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await context.newPage();
      for (const route of ['/', '/ar/', '/qudrat/', '/ar/calculus/ch-derivatives/']) {
        await page.goto(route, { waitUntil: 'load' });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, `${route} at ${vp.name} (${vp.width}px) overflowed by ${overflow}px`).toBeLessThanOrEqual(1);
      }
      await context.close();
    }
  });
});
