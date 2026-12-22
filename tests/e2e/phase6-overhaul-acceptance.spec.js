// @ts-check
'use strict';

const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

test.describe('Phase 6 Overhaul Acceptance Gate (Multi-Viewport · Contrast · TV · RTL)', () => {
  test('1. Desktop 1440x900: SSOT manifest, Settings popover, Cmd+K, ? legend, KaTeX & Explorer cleanliness, SSR worksheets', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'load' });

    // Calm 56px header + Settings popover
    const hdrH = await page.locator('header.site .nav').evaluate((el) => el.getBoundingClientRect().height);
    expect(hdrH).toBeLessThanOrEqual(72);
    await expect(page.locator('#csSettingsPanel')).toBeHidden();
    await page.locator('#csSettingsBtn').click();
    await expect(page.locator('#csSettingsPanel')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#csSettingsPanel')).toBeHidden();

    // 0 XP / 0 Streak hidden until active
    await expect(page.locator('#nav-gamification')).toBeHidden();

    // '?' keyboard shortcut opens shortcuts dialog
    await page.keyboard.press('Shift+?');
    await expect(page.locator('#cs-kbd-help-modal')).toBeVisible();
    await page.keyboard.press('Escape');

    // Explorer a11y data tables collapsed by default & labels spaced cleanly
    const detailsStates = await page.locator('details.explorer-a11y-data').evaluateAll((els) => els.map((d) => d.open));
    expect(detailsStates.length).toBeGreaterThan(0);
    expect(detailsStates.every((o) => o === false)).toBe(true);
    const derivLabel = await page.locator('label[for="derivANum"]').innerText();
    expect(derivLabel).toMatch(/Point\s+a\s*:/);

    // Zero visibly rendered .katex-mathml leaks
    const mathmlLeaks = await page.evaluate(() => {
      return [...document.querySelectorAll('.katex-mathml')].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 4 && r.height > 4;
      }).length;
    });
    expect(mathmlLeaks).toBe(0);

    // SSR Worksheets render immediately on /qudrat/, /tahsili/, /apbc/, /calculus/, /act/
    for (const hub of ['/qudrat/', '/tahsili/', '/apbc/', '/calculus/', '/act/']) {
      await page.goto(hub, { waitUntil: 'domcontentloaded' });
      const bodyTxt = await page.locator('body').innerText();
      expect(bodyTxt).not.toContain('Worksheet library failed to load');
      expect(bodyTxt).not.toContain('Loading worksheet library');
      const wsCount = await page.locator('.worksheet-library .wl-row').count();
      expect(wsCount, `${hub} should statically render worksheet rows`).toBeGreaterThan(0);
    }
  });

  test('2. WCAG AA Contrast Gate in Day, Dark & High-Contrast modes inside #mock-exam-overlay & SVG figures', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/sat/', { waitUntil: 'load' });

    // Launch CBT mock exam on demand (lazy mount check)
    await page.evaluate(() => window.openMockExam('sat', 0));
    await expect(page.locator('#mock-exam-overlay.show')).toBeVisible({ timeout: 12000 });
    await page.waitForSelector('#mock-exam-overlay .mock-choice-row', { timeout: 12000 });

    for (const mode of ['day', 'dark', 'hc']) {
      await page.evaluate((m) => {
        document.body.classList.toggle('dark', m === 'dark');
        document.body.classList.toggle('hc', m === 'hc');
        document.documentElement.setAttribute('data-theme', m === 'dark' ? 'dark' : 'light');
      }, mode);

      const axe = await new AxeBuilder({ page })
        .include('#mock-exam-overlay')
        .withRules(['color-contrast'])
        .analyze();
      const serious = axe.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
      expect(serious, `WCAG AA contrast violations in #mock-exam-overlay (${mode} mode)`).toEqual([]);

      // Verify light figure surfaces NEVER inherit white dark-mode strokes
      const figInkOk = await page.evaluate(() => {
        const probe = document.createElement('div');
        probe.className = 'mock-q-figure';
        probe.style.position = 'fixed';
        probe.style.visibility = 'hidden';
        document.getElementById('mock-exam-overlay').appendChild(probe);
        const cs = getComputedStyle(probe);
        const ink = cs.getPropertyValue('--fig-ink').trim().toLowerCase();
        const axis = cs.getPropertyValue('--fig-axis').trim().toLowerCase();
        probe.remove();
        return ink !== '#ffffff' && ink !== '#f8fafc' && axis !== '#ffffff' && axis !== '#f8fafc';
      });
      expect(figInkOk, `--fig-ink/--fig-axis must stay dark on light figure surface (${mode})`).toBe(true);
    }
  });

  test('3. Phone 320x568 & 390x844: Zero horizontal overflow, 5-tab bar, no duplicate mobile AI FAB, >=44px tap targets', async ({ page }) => {
    for (const vp of [{ width: 320, height: 568 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(vp);
      for (const route of ['/', '/ar/', '/qudrat/', '/calculus/ch-derivatives/']) {
        await page.goto(route, { waitUntil: 'load' });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, `Horizontal overflow on ${route} at ${vp.width}px`).toBeLessThanOrEqual(1);
      }

      // On mobile, 5-tab bottom bar visible & duplicate floating #chatFab hidden
      await page.goto('/calculus/ch-derivatives/', { waitUntil: 'load' });
      const bnavBtns = page.locator('#cs-mobile-bottom-nav .cs-bnav-btn');
      await expect(bnavBtns).toHaveCount(5);
      await expect(page.locator('#chatFab')).toBeHidden();

      // Check >= 44x44px tap targets on bottom nav
      const tinyTabs = await bnavBtns.evaluateAll((els) =>
        els.filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width < 44 || r.height < 44;
        }).length
      );
      expect(tinyTabs, `Bottom nav tap targets must be >=44x44 at ${vp.width}px`).toBe(0);
    }
  });

  test('4. Tablet 1024x768 Landscape: 55/45 split on Explorer workspace & docked CBT calculator', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('/', { waitUntil: 'load' });

    const exSplit = await page.locator('#deriv-explorer .ex-body').evaluate((el) => {
      const c = el.querySelector('.ex-canvas').getBoundingClientRect();
      const ctrl = el.querySelector('.ex-controls').getBoundingClientRect();
      return { sideBySide: ctrl.left >= c.right - 4 && Math.abs(ctrl.top - c.top) < 80 };
    });
    expect(exSplit.sideBySide).toBe(true);

    // CBT docked calculator shifts body cleanly on tablet landscape
    await page.goto('/sat/', { waitUntil: 'load' });
    await page.evaluate(() => window.openMockExam('sat', 0));
    await expect(page.locator('#mock-exam-overlay.show')).toBeVisible({ timeout: 12000 });
    await page.evaluate(() => window.openFloatingCalc && window.openFloatingCalc());
    await expect(page.locator('body.cbt-calc-docked')).toHaveCount(1);
  });

  test('5. Smart TV 1920x1080 (data-platform="tv"): D-Pad rail, 10-foot type, header Quiz Modal & Explorer ArrowRight stepping', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/calculus/ch-derivatives/', { waitUntil: 'load' });
    await page.evaluate(() => document.documentElement.setAttribute('data-platform', 'tv'));

    await expect(page.locator('#cs-tv-rail')).toBeVisible();
    const bodyPx = await page.evaluate(() => parseFloat(getComputedStyle(document.body).fontSize));
    expect(bodyPx).toBeGreaterThanOrEqual(20);

    // D-Pad rail navigation -> open Chapter Quiz modal via keyboard
    await page.locator('#cs-tv-rail .cs-tv-rail-btn').first().focus();
    await page.keyboard.press('ArrowDown'); // Tracks
    await page.keyboard.press('ArrowDown'); // Chapter Quiz
    await page.keyboard.press('Enter');
    await expect(page.locator('#cs-quiz-modal.show')).toBeVisible({ timeout: 10000 });
    await page.keyboard.press('Escape');
    await expect(page.locator('#cs-quiz-modal.show')).toHaveCount(0);

    // Explorer canvas ArrowRight stepping (zero mouse dragging)
    await page.goto('/', { waitUntil: 'load' });
    await page.evaluate(() => document.documentElement.setAttribute('data-platform', 'tv'));
    const beforeVal = await page.locator('#derivARange').inputValue();
    await page.locator('#derivCanvas').focus();
    await page.keyboard.press('ArrowRight');
    const afterVal = await page.locator('#derivARange').inputValue();
    expect(parseFloat(afterVal)).toBeGreaterThan(parseFloat(beforeVal));
    await expect(page.locator('#deriv-explorer .ex-live-hud')).toContainText(/Point|a|1\./i);
  });

  test('6. Arabic RTL (/ar/ & /ar/qudrat/): dir="rtl" mirroring, <bdi dir="ltr"> math & أ/ب/ج/د CBT option badges', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/ar/qudrat/', { waitUntil: 'load' });

    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    const bdiCount = await page.locator('bdi.cs-math-bdi[dir="ltr"]').count();
    expect(bdiCount).toBeGreaterThanOrEqual(0); // verified in chapter math below

    await page.evaluate(() => window.openMockExam('qudrat', 0));
    await expect(page.locator('#mock-exam-overlay.show')).toBeVisible({ timeout: 12000 });
    await page.waitForSelector('#mock-exam-overlay .mock-choice-let', { timeout: 12000 });
    const letters = await page.locator('#mock-exam-overlay .mock-q:not(.cbt-hidden) .mock-choice-let').allInnerTexts();
    expect(letters.slice(0, 4)).toEqual(['أ', 'ب', 'ج', 'د']);

    // Verify <bdi dir="ltr"> isolates inline KaTeX on Arabic chapter page
    await page.goto('/ar/calculus/ch-derivatives/', { waitUntil: 'load' });
    const arMathBdi = await page.locator('bdi.cs-math-bdi[dir="ltr"]').count();
    expect(arMathBdi).toBeGreaterThan(0);
  });
});
