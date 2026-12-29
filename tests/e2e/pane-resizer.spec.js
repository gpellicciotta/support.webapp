// Browser checks of the shell's resize handles (pane-resizer.js) on the list-editor demo: drag, reload, keyboard, reset.
import { expect, test } from '@playwright/test';

const DEMO = '/demo/shell-list-editor.html';
// The one layout breakpoint, 64rem at the 16 px root size.
const BREAKPOINT = 1024;
// Default, minimum, and maximum widths at the 16 px root size: 16, 12, and 24rem; 25, 20, and 40rem.
const SIDEBAR = { initial: 256, min: 192, max: 384 };
const SIDE_PANEL = { initial: 400, min: 320, max: 640 };

/**
 * Open the demo and fail on console, page, and HTTP errors.
 * @param {import('@playwright/test').Page} page page to drive
 * @returns {Promise<string[]>} live problem list
 */
async function openDemo(page) {
    const problems = [];
    page.on('console', (message) => message.type() === 'error' && problems.push(`console: ${message.text()}`));
    page.on('pageerror', (error) => problems.push(`page: ${error.message}`));
    page.on('response', (response) => response.status() >= 400 && problems.push(`HTTP ${response.status()}: ${response.url()}`));
    const response = await page.goto(DEMO, { waitUntil: 'load' });
    expect(response.status()).toBe(200);
    return problems;
}

/**
 * Read the rendered width of a shell area.
 * @param {import('@playwright/test').Page} page page to probe
 * @param {string} area area name without the `app__` prefix
 * @returns {Promise<number>} the width in px
 */
function areaWidth(page, area) {
    return page.locator(`body > .app__${area}`).evaluate((element) => element.getBoundingClientRect().width);
}

/**
 * Drag a handle by a horizontal distance with the mouse.
 * @param {import('@playwright/test').Page} page page to drive
 * @param {import('@playwright/test').Locator} handle the resize handle
 * @param {number} distance horizontal distance in px
 */
async function drag(page, handle, distance) {
    const box = await handle.boundingBox();
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + distance / 2, y);
    await page.mouse.move(x + distance, y);
    await page.mouse.up();
}

test.describe('resizable sidebar and side panel', () => {
    test('drags the sidebar, keeps the width after a reload, and resets on double-click', { tag: '@any-theme' }, async ({ page }) => {
        test.skip(page.viewportSize().width < BREAKPOINT, 'the handles exist in the wide layout only');
        const problems = await openDemo(page);
        const handle = page.locator('body > .app__resizer--sidebar');
        await expect(handle).toBeVisible();
        await expect(handle).toHaveAttribute('role', 'separator');
        await expect(handle).toHaveAccessibleName('Resize navigation');
        expect(await areaWidth(page, 'sidebar')).toBeCloseTo(SIDEBAR.initial, 0);
        await drag(page, handle, 80);
        expect(await areaWidth(page, 'sidebar')).toBeCloseTo(SIDEBAR.initial + 80, 0);
        const main = await page.locator('body > .app__main').boundingBox();
        expect(main.x).toBeCloseTo(SIDEBAR.initial + 80, 0);
        await page.reload({ waitUntil: 'load' });
        expect(await areaWidth(page, 'sidebar')).toBeCloseTo(SIDEBAR.initial + 80, 0);
        await expect(handle).toHaveAttribute('aria-valuenow', String(SIDEBAR.initial + 80));
        await drag(page, handle, 1000);
        expect(await areaWidth(page, 'sidebar')).toBeCloseTo(SIDEBAR.max, 0);
        await drag(page, handle, -1000);
        expect(await areaWidth(page, 'sidebar')).toBeCloseTo(SIDEBAR.min, 0);
        await handle.dblclick();
        expect(await areaWidth(page, 'sidebar')).toBeCloseTo(SIDEBAR.initial, 0);
        expect(await page.evaluate(() => localStorage.getItem('support-webapp-demo.sidebar-width'))).toBeNull();
        expect(problems).toEqual([]);
    });

    test('resizes the sidebar by keyboard and keeps the width after a reload', { tag: '@any-theme' }, async ({ page }) => {
        test.skip(page.viewportSize().width < BREAKPOINT, 'the handles exist in the wide layout only');
        const problems = await openDemo(page);
        await page.locator('body > .app__sidebar .app__nav-item').last().focus();
        await page.keyboard.press('Tab');
        const handle = page.locator('body > .app__resizer--sidebar');
        await expect(handle).toBeFocused();
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('ArrowRight');
        expect(await areaWidth(page, 'sidebar')).toBeCloseTo(SIDEBAR.initial + 32, 0);
        await page.reload({ waitUntil: 'load' });
        expect(await areaWidth(page, 'sidebar')).toBeCloseTo(SIDEBAR.initial + 32, 0);
        await handle.focus();
        await page.keyboard.press('Home');
        expect(await areaWidth(page, 'sidebar')).toBeCloseTo(SIDEBAR.min, 0);
        await page.keyboard.press('End');
        expect(await areaWidth(page, 'sidebar')).toBeCloseTo(SIDEBAR.max, 0);
        expect(problems).toEqual([]);
    });

    test('drags the side panel wider toward the main column and keeps the width after a reload', { tag: '@any-theme' }, async ({ page }) => {
        test.skip(page.viewportSize().width < BREAKPOINT, 'the handles exist in the wide layout only');
        const problems = await openDemo(page);
        const handle = page.locator('body > .app__resizer--side-panel');
        await expect(handle).toBeHidden();
        await page.locator('[data-demo-panel-open]').first().click();
        await expect(handle).toBeVisible();
        await expect(handle).toHaveAccessibleName('Resize side panel');
        expect(await areaWidth(page, 'side-panel')).toBeCloseTo(SIDE_PANEL.initial, 0);
        await drag(page, handle, -100);
        expect(await areaWidth(page, 'side-panel')).toBeCloseTo(SIDE_PANEL.initial + 100, 0);
        await handle.focus();
        await page.keyboard.press('ArrowRight');
        expect(await areaWidth(page, 'side-panel')).toBeCloseTo(SIDE_PANEL.initial + 84, 0);
        await page.reload({ waitUntil: 'load' });
        await page.locator('[data-demo-panel-open]').first().click();
        expect(await areaWidth(page, 'side-panel')).toBeCloseTo(SIDE_PANEL.initial + 84, 0);
        await page.locator('[data-demo-panel-close]').click();
        await expect(handle).toBeHidden();
        expect(problems).toEqual([]);
    });

    test('hides the sidebar handle in the icon rail and while the sidebar is hidden', { tag: '@any-theme' }, async ({ page }) => {
        test.skip(page.viewportSize().width < BREAKPOINT, 'the handles exist in the wide layout only');
        const problems = await openDemo(page);
        const handle = page.locator('body > .app__resizer--sidebar');
        await handle.focus();
        await page.keyboard.press('ArrowRight');
        const toggle = page.locator('.app__nav-toggle');
        await toggle.click();
        await expect(handle).toBeHidden();
        await toggle.click();
        await expect(handle).toBeHidden();
        await toggle.click();
        await expect(handle).toBeVisible();
        expect(await areaWidth(page, 'sidebar')).toBeCloseTo(SIDEBAR.initial + 16, 0);
        expect(problems).toEqual([]);
    });

    test('keeps the phone layout without handles, even with stored widths', { tag: '@any-theme' }, async ({ page }) => {
        test.skip(page.viewportSize().width >= BREAKPOINT, 'the phone layout applies below 64rem');
        await page.addInitScript(() => {
            localStorage.setItem('support-webapp-demo.sidebar-width', '384');
            localStorage.setItem('support-webapp-demo.side-panel-width', '640');
        });
        const problems = await openDemo(page);
        await expect(page.locator('body > .app__resizer')).toHaveCount(2);
        await expect(page.locator('body > .app__resizer--sidebar')).toBeHidden();
        await expect(page.locator('body > .app__bottom-nav')).toBeVisible();
        await page.locator('[data-demo-panel-open]').first().click();
        await expect(page.locator('body > .app__resizer--side-panel')).toBeHidden();
        const panel = await page.locator('body > .app__side-panel').boundingBox();
        expect(panel.x).toBe(0);
        expect(panel.width).toBe(page.viewportSize().width);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
        expect(problems).toEqual([]);
    });
});
