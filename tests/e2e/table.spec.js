import { expect, test } from '@playwright/test';
import { openGallery, selectGalleryLook, ring, expectRing, tokenColor, tokenLength } from './gallery-helpers.js';

for (const look of ['neutral', 'warm', 'bright']) {
    test(`${look} tables preserve headers and captions with keyboard scroll containment`, async ({ page }, testInfo) => {
        const failures = [];
        page.on('requestfailed', request => failures.push(request.url()));
        const problems = await openGallery(page);
        await selectGalleryLook(page, look);
        const section = page.locator('#table');
        await expect(section).toBeVisible({ timeout: 1000 });
        const table = section.getByRole('table', { name: 'Readings this week' });
        await expect(table.locator('caption')).toHaveText('Readings this week');
        await expect(table.getByRole('columnheader')).toHaveCount(4);
        await expect(table.locator('thead th[scope="col"]')).toHaveCount(4);
        await expect(table.getByRole('rowheader')).toHaveCount(3);
        await expect(table.locator('tbody th[scope="row"]')).toHaveCount(3);
        await expect(table).toHaveCSS('display', 'table');
        await expect(table.locator('tbody tr').first()).toHaveCSS('display', 'table-row');
        await expect(table.locator('td.table__numeric').first()).toHaveCSS('text-align', 'end');
        await expect(table.locator('td.table__numeric').first()).toHaveCSS('font-variant-numeric', 'tabular-nums');
        const scroll = section.getByRole('region', { name: 'Readings this week' });
        expectRing(await ring(scroll), await tokenColor(page, '--color-focus'), 'table scroll region');
        if (page.viewportSize().width === 390) {
            expect(await scroll.evaluate(element => element.scrollWidth > element.clientWidth)).toBe(true);
            await page.keyboard.press('ArrowRight');
            await expect.poll(() => scroll.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
        }
        await page.keyboard.press('Tab');
        await expect(table.getByRole('button', { name: 'View Monday' })).toBeFocused();
        expect(await table.locator('th, td').evaluateAll(cells => cells.every(cell => cell.tabIndex === -1))).toBe(true);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        await scroll.evaluate(element => {
            element.scrollLeft = 0;
        });
        if (process.env.LIST_TABLE_PROOF) {
            await section.screenshot({ path: `${process.env.LIST_TABLE_PROOF}/after-table-${look}-${testInfo.project.name}.png` });
        }
        expect([...problems, ...failures]).toEqual([]);
    });

    test(`${look} framed table shows hover feedback and a selected row edge and ground`, async ({ page }) => {
        const problems = await openGallery(page);
        await selectGalleryLook(page, look);
        const section = page.locator('#table');
        const frame = section.getByRole('region', { name: 'Sample accounts' });
        await expect(frame).toBeVisible({ timeout: 1000 });
        await expect(frame).toHaveCSS('border-top-color', await tokenColor(page, '--color-border'));
        await expect(frame).toHaveCSS('border-top-left-radius', await tokenLength(page, '--radius-card'));

        const table = frame.getByRole('table', { name: 'Sample accounts' });
        const rows = table.locator('tbody tr');
        await expect(rows).toHaveCount(4);
        await expect(rows.last().locator('td').first()).toHaveCSS('border-bottom-width', '0px');

        const hoverColor = await tokenColor(page, '--color-surface-hover');
        await expect(rows.nth(1)).toHaveCSS('background-color', hoverColor);
        await rows.first().hover();
        await expect(rows.first()).toHaveCSS('background-color', hoverColor);

        const selected = table.locator('tbody tr[aria-selected="true"]');
        await expect(selected).toHaveCount(1);
        await expect(selected).toHaveCSS('background-color', await tokenColor(page, '--color-surface-selected'));
        const primary = await tokenColor(page, '--color-primary');
        const strong = await tokenLength(page, '--border-width-strong');
        const ringWidth = await tokenLength(page, '--focus-ring-width');
        expect(await selected.evaluate(row => getComputedStyle(row).boxShadow)).toBe(`${primary} ${strong} 0px 0px 0px inset`);

        await frame.evaluate(el => el.setAttribute('dir', 'rtl'));
        expect(await selected.evaluate(row => getComputedStyle(row).boxShadow)).toBe(`${primary} -${strong} 0px 0px 0px inset`);
        await frame.evaluate(el => el.removeAttribute('dir'));

        await page.emulateMedia({ forcedColors: 'active' });
        const expectedForcedWidth = `${Math.max(parseFloat(strong), parseFloat(ringWidth))}px`;
        await expect(selected.locator(':scope > :first-child')).toHaveCSS('border-inline-start-width', expectedForcedWidth);
        await page.emulateMedia({ forcedColors: 'none' });

        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        expect(problems).toEqual([]);
    });
}

test('dense tables reduce cell padding while preserving native headers', async ({ page }) => {
    const problems = await openGallery(page);
    const dense = page.locator('#table').getByRole('table', { name: 'Summary totals' });
    await expect(dense).toBeVisible({ timeout: 1000 });
    await expect(dense.getByRole('columnheader')).toHaveCount(2);
    await expect(dense.getByRole('rowheader')).toHaveCount(2);
    const padding = await dense.locator('td').first().evaluate(element => parseFloat(getComputedStyle(element).paddingTop));
    const normal = await page.locator('#table .table:not(.table--dense) td').first().evaluate(element => parseFloat(getComputedStyle(element).paddingTop));
    expect(padding).toBeLessThan(normal);
    expect(problems).toEqual([]);
});

test('sortable and filterable gallery table supports keyboard sorting, filtering, URL reload, cards, menus, and UTC tooltips', async ({ page }, testInfo) => {
    const problems = await openGallery(page);
    const isPhone = page.viewportSize().width < 768;
    const view = page.locator('#table [data-gallery-sortable-table]');
    await expect(view).toBeVisible();

    const filterInput = view.locator('[data-table-state-filter="q"]');
    const sortSelect = view.locator('[data-table-state-sort]');
    const clearBtn = view.locator('[data-table-clear]');
    const countEl = view.locator('[data-table-count]');
    const rows = view.locator('tbody tr');
    const rowNames = () => view.locator('tbody th[scope="row"]').allTextContents();

    // Initial state: Started is default descending; Actions is not sortable; Clear filters is hidden.
    await expect(view.locator('thead th[data-table-state-sort-col="started"]')).toHaveAttribute('aria-sort', 'descending');
    await expect(view.locator('thead th').last().locator('button')).toHaveCount(0);
    await expect(clearBtn).toBeHidden();
    await expect(countEl).toHaveText('12 sessions');

    if (isPhone) {
        // At 390 px the table switches to cards with a visible Sort by select and hidden thead.
        await expect(view).toHaveAttribute('data-table-cards', '');
        await expect(view.locator('thead')).toBeHidden();
        await expect(sortSelect).toBeVisible();
        await sortSelect.selectOption('-size');
        expect((await rowNames()).slice(0, 3)).toEqual(['juniper-wolf', 'lumen-badger', 'dune-sparrow']);
        expect((await rowNames()).slice(-2)).toEqual(['birch-lantern', 'kelp-meadow']);
        expect(await page.evaluate(() => location.hash)).toContain('sort=-size');
    }
    else {
        await expect(view).not.toHaveAttribute('data-table-cards', '');
        await expect(sortSelect).toBeHidden();

        // Keyboard sort on Log size: descending first, ascending second, default third; missing values stay last.
        const sizeBtn = view.locator('[data-table-state-sort-trigger="size"]');
        await sizeBtn.focus();
        await page.keyboard.press('Enter');
        await expect(view.locator('thead th[data-table-state-sort-col="size"]')).toHaveAttribute('aria-sort', 'descending');
        expect((await rowNames()).slice(0, 3)).toEqual(['juniper-wolf', 'lumen-badger', 'dune-sparrow']);
        expect((await rowNames()).slice(-2)).toEqual(['birch-lantern', 'kelp-meadow']);

        await page.keyboard.press(' ');
        await expect(view.locator('thead th[data-table-state-sort-col="size"]')).toHaveAttribute('aria-sort', 'ascending');
        expect((await rowNames()).slice(0, 2)).toEqual(['harbor-lynx', 'ember-quartz']);
        expect((await rowNames()).slice(-2)).toEqual(['birch-lantern', 'kelp-meadow']);

        await page.keyboard.press('Enter');
        await expect(view.locator('thead th[data-table-state-sort-col="started"]')).toHaveAttribute('aria-sort', 'descending');
        await expect(view.locator('thead th[data-table-state-sort-col="size"]')).not.toHaveAttribute('aria-sort');

        // Keyboard sort on Session (text starts ascending) and default column Started (two states only).
        const sessionBtn = view.locator('[data-table-state-sort-trigger="session"]');
        await sessionBtn.focus();
        await page.keyboard.press('Enter');
        await expect(view.locator('thead th[data-table-state-sort-col="session"]')).toHaveAttribute('aria-sort', 'ascending');
        expect((await rowNames())[0]).toBe('amber-falcon');
    }

    // Filter by text and status, check Clear filters and URL hash persistence across reload.
    const historyBefore = await page.evaluate(() => history.length);
    await filterInput.fill('running t0031');
    await expect(rows).toHaveCount(1);
    await expect(view.locator('tbody th[scope="row"]').first()).toHaveText('birch-lantern');
    await expect(countEl).toHaveText('1 of 12 sessions');
    await expect(clearBtn).toBeVisible();
    expect(await page.evaluate(() => history.length)).toBe(historyBefore);
    expect(await page.evaluate(() => location.hash)).toContain('q=running+t0031');

    // Reload restores filter and sort from hash.
    await page.reload({ waitUntil: 'networkidle' });
    const reloaded = page.locator('#table [data-gallery-sortable-table]');
    await expect(reloaded.locator('[data-table-state-filter="q"]')).toHaveValue('running t0031');
    await expect(reloaded.locator('tbody tr')).toHaveCount(1);
    await expect(reloaded.locator('tbody th[scope="row"]').first()).toHaveText('birch-lantern');

    // No-match empty state hides table frame and toolbar Clear filters; its own Clear button restores focus.
    await reloaded.locator('[data-table-state-filter="q"]').fill('nothing-matches-this');
    await expect(reloaded.locator('[data-table-frame]')).toBeHidden();
    await expect(reloaded.locator('[data-table-no-match]')).toBeVisible();
    await expect(reloaded.locator('[data-table-clear]')).toBeHidden();
    await reloaded.locator('[data-table-no-match-clear]').click();
    await expect(reloaded.locator('[data-table-frame]')).toBeVisible();
    await expect(reloaded.locator('[data-table-state-filter="q"]')).toBeFocused();

    // Status select filter works and composes with Clear filters.
    await reloaded.locator('[data-table-state-filter="status"]').selectOption('failed');
    await expect(reloaded.locator('tbody tr')).toHaveCount(2);
    await reloaded.locator('[data-table-clear]').click();
    await expect(reloaded.locator('tbody tr')).toHaveCount(12);

    // Open filter help toggle and verify inline help shows.
    const helpToggle = reloaded.locator('.field__help-toggle').first();
    await helpToggle.click();
    await expect(helpToggle).toHaveAttribute('aria-expanded', 'true');
    await helpToggle.click();
    await expect(helpToggle).toHaveAttribute('aria-expanded', 'false');

    // Open row Actions menu and verify placement inside viewport.
    const rowMenuBtn = reloaded.locator('tbody tr').first().locator('[aria-haspopup="menu"]');
    await rowMenuBtn.click();
    const rowMenuId = await rowMenuBtn.getAttribute('popovertarget');
    const rowMenu = page.locator(`#${rowMenuId}`);
    await expect(rowMenu).toBeVisible();
    const menuBox = await rowMenu.boundingBox();
    expect(menuBox.x).toBeGreaterThanOrEqual(0);
    expect(menuBox.x + menuBox.width).toBeLessThanOrEqual(page.viewportSize().width + 0.5);
    await page.keyboard.press('Escape');
    await expect(rowMenu).toBeHidden();

    // Focus Started time element to open its UTC tooltip inside viewport; Escape closes without moving focus.
    const firstTime = reloaded.locator('tbody time[tabindex="0"]').first();
    await firstTime.focus();
    const tipId = await firstTime.getAttribute('aria-describedby');
    const tip = page.locator(`#${tipId}`);
    await expect(tip).toBeVisible();
    await expect(tip).toContainText('UTC');
    const tipBox = await tip.boundingBox();
    expect(tipBox.x).toBeGreaterThanOrEqual(0);
    expect(tipBox.x + tipBox.width).toBeLessThanOrEqual(page.viewportSize().width + 0.5);
    await page.keyboard.press('Escape');
    await expect(tip).toBeHidden();
    await expect(firstTime).toBeFocused();

    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (process.env.T0367_PROOF) {
        await page.locator('#table').screenshot({ path: `${process.env.T0367_PROOF}/gallery-table-after-${testInfo.project.name}.png` });
    }
    expect(problems).toEqual([]);
});
