import { expect, test } from '@playwright/test';
import { GALLERY, expectAboveStickyBar, expectAnchored, expectOnTop, expectRing, forcedRing, openGallery, selectGalleryLook, tokenColor, tokenLength } from './gallery-helpers.js';
import { resolve } from 'node:path';

const evidence = process.env.MENU_EVIDENCE;

test('menu keyboard and anchoring', async ({ page }, testInfo) => {
    const problems = await openGallery(page);
    const trigger = page.locator('#menu-demo-trigger');
    const menu = page.locator('#menu-demo');
    const result = page.locator('#menu-demo-result');
    for (const look of ['neutral', 'warm', 'bright']) {
        await page.locator('#look-select').selectOption(look);
        await page.waitForFunction(name => [...document.styleSheets].some(sheet => sheet.href?.includes(`/looks/${name}/index.css`)), look);
        await page.locator('#menu').scrollIntoViewIfNeeded();
        await trigger.focus();
        await page.keyboard.press('Enter');
        await expect(menu).toBeVisible();
        await expect(trigger).toHaveAttribute('aria-expanded', 'true');
        await expect(menu.getByRole('menuitem', { name: 'Add to list' })).toBeFocused();
        expect(await menu.evaluate((element) => element.matches(':popover-open'))).toBe(true);
        await expectAnchored(page, trigger, menu);
        await expectOnTop(menu.getByRole('menuitem', { name: 'Delete' }));
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('ArrowDown');
        await expect(menu.getByRole('menuitem', { name: 'Move up' })).toBeFocused();
        await page.keyboard.press('ArrowDown');
        await expect(menu.getByRole('menuitem', { name: 'Move down' })).toBeFocused();
        await expect(menu.getByRole('menuitem', { name: 'Move down' })).toHaveAccessibleDescription('Already last in the list');
        await page.keyboard.press('Enter');
        await expect(menu).toBeVisible();
        await expect(result).toHaveText(/Last action: (none|Remove from this list)/);
        await page.keyboard.press('ArrowDown');
        await expect(menu.getByRole('menuitem', { name: 'Delete' })).toBeFocused();
        await page.keyboard.press('r');
        await expect(menu.getByRole('menuitem', { name: 'Remove from this list' })).toBeFocused();
        if (evidence) {
            await page.screenshot({ path: resolve(evidence, `after-menu-${look}-${testInfo.project.name}.png`) });
        }
        await page.keyboard.press('Enter');
        await expect(menu).toBeHidden();
        await expect(result).toHaveText('Last action: Remove from this list');
        await expect(trigger).toBeFocused();
        await page.keyboard.press('ArrowUp');
        await expect(menu.getByRole('menuitem', { name: 'Delete' })).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(menu).toBeHidden();
        await expect(trigger).toBeFocused();
    }
    await trigger.click();
    await expect(menu).toBeVisible();
    await page.locator('#menu-title').click();
    await expect(menu).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(problems).toEqual([]);
});

/**
 * Measure how far each visible item of a menu sits from the menu's inner side edges.
 * @param {import('@playwright/test').Locator} menu menu panel
 * @returns {Promise<{start: number, end: number}[]>} the inline gaps of every item
 */
function sideRoom(menu) {
    return menu.evaluate((panel) => {
        const box = panel.getBoundingClientRect();
        const style = getComputedStyle(panel);
        const inner = { left: box.left + parseFloat(style.borderLeftWidth), right: box.right - parseFloat(style.borderRightWidth) };
        return [...panel.querySelectorAll('.menu__item')].map((item) => {
            const rect = item.getBoundingClientRect();
            return { start: rect.left - inner.left, end: inner.right - rect.right };
        });
    });
}

test('menu focus glows inside each item, clear of neighbors and side borders', async ({ page }) => {
    const problems = await openGallery(page);
    const trigger = page.locator('#menu-demo-trigger');
    const menu = page.locator('#menu-demo');
    for (const look of ['neutral', 'warm', 'bright']) {
        await selectGalleryLook(page, look);
        const [focus, danger, room] = await Promise.all([tokenColor(page, '--color-focus'), tokenColor(page, '--color-danger'), tokenLength(page, '--space-2')]);
        const specimens = page.locator('#menu .menu:not(#menu-demo)');
        expectRing(await forcedRing(specimens.locator('.menu__item.is-focus:not(.menu__item--danger)')), focus, `${look} item specimen`, { inset: true });
        expectRing(await forcedRing(specimens.locator('.menu__item--danger.is-focus')), danger, `${look} danger specimen`, { inset: true });
        for (const gap of (await sideRoom(specimens.first())).concat(await sideRoom(specimens.last()))) {
            expect(gap.start, `${look} start room`).toBeGreaterThanOrEqual(parseFloat(room) - 0.5);
            expect(gap.end, `${look} end room`).toBeGreaterThanOrEqual(parseFloat(room) - 0.5);
        }
        await page.locator('#menu').scrollIntoViewIfNeeded();
        await trigger.focus();
        await page.keyboard.press('Enter');
        const live = menu.getByRole('menuitem', { name: 'Add to list' });
        await expect(live).toBeFocused();
        const focusVisible = await live.evaluate((item) => item.matches(':focus-visible'));
        expectRing({ focusVisible, ...await forcedRing(live) }, focus, `${look} live item`, { inset: true });
        await page.keyboard.press('Escape');
        await expect(menu).toBeHidden();
    }
    expect(problems).toEqual([]);
});

test('menu light dismiss and top layer', async ({ page }) => {
    const problems = await openGallery(page);
    const trigger = page.locator('#menu-demo-trigger');
    const menu = page.locator('#menu-demo');
    await expect(menu).toHaveJSProperty('popover', 'auto');
    await page.locator('#menu').scrollIntoViewIfNeeded();
    await trigger.click();
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('menuitem', { name: 'Add to list' })).toBeFocused();
    await expectAboveStickyBar(trigger, menu.getByRole('menuitem', { name: 'Delete' }));
    await trigger.click();
    await expect(menu).toBeHidden();
    await trigger.click();
    await expect(menu).toBeVisible();
    await page.locator('#menu-demo-result').click();
    await expect(menu).toBeHidden();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).toBeFocused();
    await expect(page.locator('#menu-demo-result')).toHaveText('Last action: none');
    expect(problems).toEqual([]);
});

test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('menu opens through popovertarget', { tag: '@any-theme' }, async ({ page }) => {
        await page.goto(GALLERY, { waitUntil: 'load' });
        const trigger = page.locator('#menu-demo-trigger');
        const menu = page.locator('#menu-demo');
        await expect(menu).toBeHidden();
        await trigger.click();
        await expect(menu).toBeVisible();
        expect(await menu.evaluate((element) => element.matches(':popover-open'))).toBe(true);
        await expectOnTop(menu.getByText('Add to list'));
        await page.locator('#menu-demo-title').click();
        await expect(menu).toBeHidden();
    });
});

/**
 * Measure a menu and its trigger, and the menu again at the first animation frame after a click opens it.
 * @param {import('@playwright/test').Page} page page to drive
 * @param {string} triggerSelector CSS selector of the trigger
 * @param {string} menuSelector CSS selector of the menu
 * @returns {Promise<{trigger: DOMRect, first: DOMRect, settled: DOMRect, width: number, height: number}>} the boxes
 */
async function openAndMeasure(page, triggerSelector, menuSelector) {
    return page.evaluate(async ([triggerSelector, menuSelector]) => {
        const trigger = document.querySelector(triggerSelector);
        const menu = document.querySelector(menuSelector);
        const box = (element) => element.getBoundingClientRect().toJSON();
        const first = new Promise((resolve) => requestAnimationFrame(() => resolve(box(menu))));
        trigger.click();
        const firstBox = await first;
        await new Promise((resolve) => setTimeout(resolve, 300));
        return { trigger: box(trigger), first: firstBox, settled: box(menu), width: innerWidth, height: innerHeight };
    }, [triggerSelector, menuSelector]);
}

/**
 * Check that a menu sits 4 px from its trigger, below or above, with the given edge aligned unless clamped, inside the viewport.
 * @param {{trigger: DOMRect, first: DOMRect, settled: DOMRect, width: number, height: number}} boxes measured boxes
 * @param {'start'|'end'} align the aligned edge
 * @param {'below'|'above'} side the expected side
 * @param {string} label assertion label
 */
function expectPlaced({ trigger, first, settled, width, height }, align, side, label) {
    expect(settled.left, `${label}: inside the start edge`).toBeGreaterThanOrEqual(4 - 0.5);
    expect(settled.right, `${label}: inside the end edge`).toBeLessThanOrEqual(width - 4 + 0.5);
    expect(settled.top, `${label}: inside the top edge`).toBeGreaterThanOrEqual(4 - 0.5);
    expect(settled.bottom, `${label}: inside the bottom edge`).toBeLessThanOrEqual(height - 4 + 0.5);
    if (side === 'below') {
        expect(Math.abs(settled.top - (trigger.bottom + 4)), `${label}: 4 px below`).toBeLessThan(1);
    }
    else {
        expect(Math.abs(settled.bottom - (trigger.top - 4)), `${label}: 4 px above`).toBeLessThan(1);
    }
    const wanted = align === 'end' ? trigger.right - settled.width : trigger.left;
    const clamped = Math.max(4, Math.min(wanted, width - settled.width - 4));
    expect(Math.abs(settled.left - clamped), `${label}: ${align} edges line up`).toBeLessThan(1);
    expect(first, `${label}: the first frame already shows the settled position`).toEqual(settled);
}

/**
 * Find words of menu items that break across lines.
 * @param {import('@playwright/test').Page} page page to drive
 * @param {string} menuSelector CSS selector of the menu
 * @returns {Promise<string[]>} the broken words
 */
function brokenWords(page, menuSelector) {
    return page.evaluate((menuSelector) => {
        const broken = [];
        const walker = document.createTreeWalker(document.querySelector(menuSelector), NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            for (const match of node.data.matchAll(/\S+/g)) {
                const range = document.createRange();
                range.setStart(node, match.index);
                range.setEnd(node, match.index + match[0].length);
                const tops = new Set([...range.getClientRects()].map((rect) => Math.round(rect.top)));
                if (tops.size > 1) {
                    broken.push(match[0]);
                }
            }
        }
        return broken;
    }, menuSelector);
}

for (const width of [1280, 390, 320]) {
    test.describe(`menu placement at ${width} px`, () => {
        test.use({ viewport: { width, height: 720 } });

        test('the portal Actions menu opens end-aligned under its ⋯ button at the top and bottom of the page', { tag: '@any-theme' }, async ({ page }) => {
            const problems = [];
            page.on('pageerror', (error) => problems.push(`page: ${error.message}`));
            await page.goto('/demo/shell-portal.html', { waitUntil: 'load' });
            const button = page.locator('[popovertarget="screen-actions"]');
            await expect(button).toBeVisible();
            for (const where of ['top', 'bottom']) {
                await page.evaluate((where) => scrollTo(0, where === 'top' ? 0 : document.documentElement.scrollHeight), where);
                const boxes = await openAndMeasure(page, '[popovertarget="screen-actions"]', '#screen-actions');
                expectPlaced(boxes, 'end', 'below', `${width} px, ${where}`);
                await page.keyboard.press('Escape');
                await expect(page.locator('#screen-actions')).toBeHidden();
            }
            expect(problems).toEqual([]);
        });

        test('a start-aligned menu opens below its trigger near the top and flips above near the bottom', { tag: '@any-theme' }, async ({ page }) => {
            const problems = await openGallery(page);
            for (const side of ['below', 'above']) {
                await page.evaluate((side) => {
                    const trigger = document.querySelector('#menu-demo-trigger');
                    const top = trigger.getBoundingClientRect().top + scrollY;
                    scrollTo(0, side === 'below' ? top - 80 : top - innerHeight + 80);
                }, side);
                const boxes = await openAndMeasure(page, '#menu-demo-trigger', '#menu-demo');
                expectPlaced(boxes, 'start', side, `${width} px, ${side}`);
                await page.keyboard.press('Escape');
                await expect(page.locator('#menu-demo')).toBeHidden();
            }
            expect(problems).toEqual([]);
        });
    });
}

test.describe('menu placement at 320 px with 200% text', () => {
    test.use({ viewport: { width: 320, height: 720 } });

    test('menus stay inside the viewport and break no words', { tag: '@any-theme' }, async ({ page }) => {
        const problems = await openGallery(page);
        await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
        await page.locator('#menu').scrollIntoViewIfNeeded();
        await page.evaluate(() => {
            const trigger = document.querySelector('#menu-demo-trigger');
            scrollTo(0, trigger.getBoundingClientRect().top + scrollY - 80);
        });
        const boxes = await openAndMeasure(page, '#menu-demo-trigger', '#menu-demo');
        expect(boxes.settled.left).toBeGreaterThanOrEqual(4 - 0.5);
        expect(boxes.settled.right).toBeLessThanOrEqual(boxes.width - 4 + 0.5);
        expect(boxes.settled.top).toBeGreaterThanOrEqual(4 - 0.5);
        expect(boxes.settled.bottom).toBeLessThanOrEqual(boxes.height - 4 + 0.5);
        expect(await brokenWords(page, '#menu-demo')).toEqual([]);
        await page.keyboard.press('Escape');

        await page.goto('/demo/shell-portal.html', { waitUntil: 'load' });
        await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
        // At 200% text the sticky bars cover Try again, which this check only needs to load the data.
        await page.locator('#sample-view [data-view-retry]').evaluate((button) => button.click());
        await expect(page.locator('#sample-view')).toHaveAttribute('data-view-state', 'ready');
        const portal = await openAndMeasure(page, '[popovertarget="screen-actions"]', '#screen-actions');
        expect(portal.settled.left).toBeGreaterThanOrEqual(4 - 0.5);
        expect(portal.settled.right).toBeLessThanOrEqual(portal.width - 4 + 0.5);
        expect(portal.settled.top).toBeGreaterThanOrEqual(4 - 0.5);
        expect(portal.settled.bottom).toBeLessThanOrEqual(portal.height - 4 + 0.5);
        expect(await brokenWords(page, '#screen-actions')).toEqual([]);
        expect(problems).toEqual([]);
    });
});

test('hides the label tooltip while an icon-button Actions menu is open', { tag: '@any-theme' }, async ({ page }) => {
    const problems = [];
    page.on('pageerror', (error) => problems.push(`page: ${error.message}`));
    await page.goto('/demo/shell-portal.html', { waitUntil: 'load' });
    const button = page.locator('[popovertarget="screen-actions"]');
    const menu = page.locator('#screen-actions');
    const tip = page.locator('.tooltip--label');
    await expect(button).toBeVisible();
    await button.hover();
    await expect(tip).toBeVisible();
    await button.click();
    await expect(menu).toBeVisible();
    await expect(tip).toBeHidden();
    await page.mouse.move(0, 0);
    await button.hover();
    await expect(tip).toBeHidden();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();

    // Each label tooltip root owns one tooltip element, and the gallery has several roots, so match the shown one.
    const galleryTip = page.locator('body > .tooltip--label:not([hidden])');
    await openGallery(page);
    const downloadButton = page.locator('[popovertarget="file-download-actions"]');
    await downloadButton.scrollIntoViewIfNeeded();
    await downloadButton.hover();
    await expect(galleryTip).toBeVisible();
    await downloadButton.click();
    await expect(page.locator('#file-download-actions')).toBeVisible();
    await expect(galleryTip).toBeHidden();
    await page.keyboard.press('Escape');
    expect(problems).toEqual([]);
});
