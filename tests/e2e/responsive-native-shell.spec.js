// tests/e2e/responsive-native-shell.spec.js — Multi-Viewport Responsive Native Shell E2E & WCAG 2.2 AA
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const ROUTES = ['/', '/sat/', '/ar/qudrat/', '/calculus/ch-derivatives/', '/ar/calculus/ch-foundations/', '/calculator/'];

test.describe('Responsive Native App Shell (Mobile · Tablet · Desktop · TV)', () => {
  test('mobile 360x800 has 0 overflow, 16px body, 44px bottom nav, tools sheet, stacked tables, capped visuals & 0 axe violations', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });

    for (const route of ROUTES) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(350);

      if (route === '/calculus/ch-derivatives/') {
        const dataBtn = page.locator('.ex-data-toggle, button[aria-controls*="data"]').first();
        if (await dataBtn.count()) {
          await dataBtn.click();
          await page.waitForTimeout(150);
        }
      }

      const m = await page.evaluate(() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const bodyFs = parseFloat(getComputedStyle(document.body).fontSize);
        const bEl = document.getElementById('cs-mobile-bottom-nav');
        const bBtns = bEl ? Array.from(bEl.querySelectorAll('.cs-bnav-btn')).map((b) => {
          const r = b.getBoundingClientRect();
          return { w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right) };
        }) : [];

        const tables = Array.from(document.querySelectorAll('table.cs-stack-table'))
          .map((t) => {
            const r = t.getBoundingClientRect();
            return { hidden: Boolean(t.closest('[hidden]')) || r.width === 0, w: Math.round(r.width), tdLbl: t.querySelectorAll('td[data-label]').length };
          })
          .filter((t) => !t.hidden);

        const vis = Array.from(document.querySelectorAll('.canvas-wrap, .lesson-figure-svg svg.mfig-svg, svg.cs-dist-svg'))
          .map((el) => {
            const r = el.getBoundingClientRect();
            return { w: Math.round(r.width), h: Math.round(r.height) };
          })
          .filter((v) => v.w > 0 && v.h > 0);

        return {
          sw,
          iw,
          bodyFs,
          bnavVisible: Boolean(bEl && getComputedStyle(bEl).display !== 'none'),
          bBtnCount: bBtns.length,
          bMinW: bBtns.length ? Math.min(...bBtns.map((b) => b.w)) : 0,
          bMinH: bBtns.length ? Math.min(...bBtns.map((b) => b.h)) : 0,
          bMaxR: bBtns.length ? Math.max(...bBtns.map((b) => b.right)) : 0,
          tables,
          maxVisW: vis.length ? Math.max(...vis.map((v) => v.w)) : 0,
          maxVisH: vis.length ? Math.max(...vis.map((v) => v.h)) : 0,
        };
      });

      expect(m.sw, `${route} scrollWidth`).toBeLessThanOrEqual(m.iw);
      expect(m.bodyFs, `${route} body fontSize`).toBeGreaterThanOrEqual(16);
      expect(m.bnavVisible, `${route} bottom nav visible`).toBe(true);
      expect(m.bBtnCount, `${route} bottom nav tabs`).toBe(5);
      expect(m.bMinW, `${route} tab minWidth`).toBeGreaterThanOrEqual(44);
      expect(m.bMinH, `${route} tab minHeight`).toBeGreaterThanOrEqual(44);
      expect(m.bMaxR, `${route} tab right edge`).toBeLessThanOrEqual(362);
      expect(m.maxVisW, `${route} visual maxWidth`).toBeLessThanOrEqual(360);
      expect(m.maxVisH, `${route} visual maxHeight <= 45dvh`).toBeLessThanOrEqual(360);
      for (const t of m.tables) {
        expect(t.w, `${route} stacked table width`).toBeLessThanOrEqual(356);
        expect(t.tdLbl, `${route} stacked table data-label count`).toBeGreaterThan(0);
      }

      if (route === '/sat/') {
        await page.locator('#cs-mobile-bottom-nav [data-tab="tools"]').click();
        const sheet = page.locator('#cs-mobile-tools-sheet');
        await expect(sheet).toBeVisible();
        await expect(sheet).toHaveAttribute('role', 'dialog');
        await sheet.locator('.cs-mtools-close').click();
        await expect(sheet).toBeHidden();
      }

      if (route === '/' || route === '/ar/qudrat/' || route === '/calculus/ch-derivatives/') {
        const axe = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
        expect(axe.violations, `${route} mobile axe violations`).toEqual([]);
      }
    }
  });

  test('tablet 820x1024 keeps 0 overflow and collapses/restores side rail cleanly', async ({ page }) => {
    await page.setViewportSize({ width: 820, height: 1024 });

    for (const route of ['/sat/', '/calculus/ch-derivatives/']) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(300);

      const state = await page.evaluate(() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const rtb = document.getElementById('rail-toggle-btn');
        const rail = document.querySelector('aside.rail');
        const beforeVis = Boolean(rail && rail.getBoundingClientRect().width > 0 && getComputedStyle(rail).display !== 'none');
        if (rtb) rtb.click();
        const collapsed = document.body.classList.contains('cs-tablet-rail-collapsed');
        const afterVis = Boolean(rail && rail.getBoundingClientRect().width > 0 && getComputedStyle(rail).display !== 'none');
        const expAfter = rtb ? rtb.getAttribute('aria-expanded') : null;
        if (rtb) rtb.click();
        return { sw, iw, hasRtb: Boolean(rtb && rail), beforeVis, collapsed, afterVis, expAfter };
      });

      expect(state.sw).toBeLessThanOrEqual(state.iw);
      if (state.hasRtb) {
        expect(state.beforeVis).toBe(true);
        expect(state.collapsed).toBe(true);
        expect(state.afterVis).toBe(false);
        expect(state.expAfter).toBe('false');
      }
    }
  });

  test('desktop 1280x900 and TV 1920x1080 scale typography cleanly with visible focus rings and 0 overflow', async ({ page }) => {
    for (const vp of [{ width: 1280, height: 900, minFs: 16 }, { width: 1920, height: 1080, minFs: 18 }]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of ['/sat/', '/ar/qudrat/']) {
        await page.goto(route, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(250);
        const m = await page.evaluate(() => ({
          sw: document.documentElement.scrollWidth,
          iw: window.innerWidth,
          bodyFs: parseFloat(getComputedStyle(document.body).fontSize),
        }));
        expect(m.sw).toBeLessThanOrEqual(m.iw);
        expect(m.bodyFs).toBeGreaterThanOrEqual(vp.minFs);
      }
    }

    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/sat/', { waitUntil: 'domcontentloaded' });
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    const focusVisible = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return false;
      const cs = getComputedStyle(el);
      return cs.outlineStyle !== 'none' || (cs.boxShadow && cs.boxShadow !== 'none');
    });
    expect(focusVisible).toBe(true);
  });
});
