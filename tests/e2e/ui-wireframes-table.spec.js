// Browser checks of the sortable and filterable table screen (#wf-table) in docs/design/ui-wireframes.html.
import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';
import { TEXT_200, TEXT_SPACING, escapingText, midWordBreaks } from './gallery-helpers.js';

const pageUrl = pathToFileURL(fileURLToPath(new URL('../../docs/design/ui-wireframes.html', import.meta.url))).href;

// Times show in the reader's zone; a fixed zone keeps the expected local times stable.
test.use({ timezoneId: 'Europe/Brussels' });

// Each check sets its own viewport, so it runs once per theme instead of once per project.
test.beforeEach(async ({ browserName }, testInfo) => {
    test.skip(browserName !== 'chromium' || !testInfo.project.name.startsWith('desktop-'), 'Viewports are set per check.');
});

function themeOf(testInfo) {
    return testInfo.project.name.endsWith('-dark') ? 'dark' : 'light';
}

async function open(page, testInfo, { width = 1280, hash = '#wf-table', query = '' } = {}) {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
        if (message.type() === 'error') {
            errors.push(message.text());
        }
    });
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${pageUrl}?theme=${themeOf(testInfo)}${query}${hash}`);
    return errors;
}

const screen = page => page.locator('#wf-table');
const toolbar = page => screen(page).locator('.toolbar[role="search"]');
const table = page => screen(page).locator('table.table');
const header = (page, name) => table(page).locator('thead th').filter({ hasText: name });
const sortButton = (page, name) => header(page, name).getByRole('button');
const rowNames = page => table(page).locator('tbody tr:visible th[scope="row"]').allInnerTexts();
const columnTexts = (page, index) => table(page).locator(`tbody tr:visible > :nth-child(${index})`).allInnerTexts();
const hashQuery = async page => new URLSearchParams((await page.evaluate(() => location.hash)).split('?')[1] ?? '');
const sortStatus = page => screen(page).locator('#wf-table-sort-status');
const clearButton = page => toolbar(page).getByRole('button', { name: 'Clear filters' });

const defaultOrder = ['iris-comet', 'birch-lantern', 'ember-quartz', 'granite-owl', 'amber-falcon', 'cobalt-river',
    'kelp-meadow', 'dune-sparrow', 'fjord-maple', 'harbor-lynx', 'juniper-wolf', 'lumen-badger'];
const sizeDescending = ['juniper-wolf', 'lumen-badger', 'dune-sparrow', 'granite-owl', 'amber-falcon', 'cobalt-river',
    'iris-comet', 'fjord-maple', 'ember-quartz', 'harbor-lynx', 'birch-lantern', 'kelp-meadow'];
const sizeAscending = ['harbor-lynx', 'ember-quartz', 'fjord-maple', 'iris-comet', 'cobalt-river', 'amber-falcon',
    'granite-owl', 'dune-sparrow', 'lumen-badger', 'juniper-wolf', 'birch-lantern', 'kelp-meadow'];

test('composes the filters from the toolbar and shows Clear filters only while a filter is active', async ({ page }, testInfo) => {
    const errors = await open(page, testInfo);
    await expect(toolbar(page)).toBeVisible();
    const field = toolbar(page).locator('.field').filter({ has: page.locator('input[type="search"]') });
    await expect(field.locator('.field__label')).toHaveText('Filter sessions');
    const input = field.locator('input.field__control[type="search"]');
    await expect(input).not.toHaveAttribute('placeholder', /.+/);
    expect((await input.boundingBox()).height).toBeGreaterThanOrEqual(44);
    // R6-11: the filter's matching rule is discoverable on the screen via T0390's field help toggle.
    const helpToggle = field.locator('.field__help-toggle');
    const helpText = field.locator('.field__help');
    await expect(helpToggle).toBeVisible();
    await expect(helpToggle).toHaveAttribute('aria-expanded', 'false');
    await expect(helpText).toBeHidden();
    await expect(helpText).toHaveText(/session, status, or task/i);
    await expect(input).toHaveAttribute('aria-describedby', new RegExp(await helpText.getAttribute('id')));
    await helpToggle.hover();
    const previewId = await helpToggle.getAttribute('aria-describedby');
    expect(previewId).toBeTruthy();
    const preview = page.locator(`#${previewId}`);
    await expect(preview).toBeVisible();
    await expect(preview).toHaveText(/session, status, or task/i);
    await helpToggle.click();
    await expect(preview).toBeHidden();
    await expect(helpToggle).toHaveAttribute('aria-expanded', 'true');
    await expect(helpText).toBeVisible();
    await helpToggle.click();
    await expect(helpToggle).toHaveAttribute('aria-expanded', 'false');
    await expect(helpText).toBeHidden();
    const status = toolbar(page).getByRole('combobox', { name: 'Status' });
    await expect(status).toBeVisible();
    // Both toolbar controls stay aligned on the same vertical bounds.
    const inputBox = await input.boundingBox();
    const statusBox = await status.boundingBox();
    expect(Math.abs(inputBox.y - statusBox.y)).toBeLessThanOrEqual(1);
    expect(Math.abs((inputBox.y + inputBox.height) - (statusBox.y + statusBox.height))).toBeLessThanOrEqual(1);
    await expect(toolbar(page).getByRole('status')).toHaveText('12 sessions');
    await expect(clearButton(page)).toBeHidden();
    await input.fill('fail');
    await expect(clearButton(page)).toBeVisible();
    await clearButton(page).click();
    await expect(input).toHaveValue('');
    await expect(input).toBeFocused();
    await expect(clearButton(page)).toBeHidden();
    expect(errors).toEqual([]);
});

test('names the table by its caption and keeps the Actions column unsortable', async ({ page }, testInfo) => {
    await open(page, testInfo);
    await expect(table(page).locator('caption')).toHaveText('Example agent sessions');
    await expect(page.getByRole('table', { name: 'Example agent sessions' })).toHaveCount(1);
    for (const name of ['Session', 'Status', 'Started', 'Log size', 'Task']) {
        await expect(sortButton(page, name)).toHaveCount(1);
    }
    await expect(header(page, 'Actions').getByRole('button')).toHaveCount(0);
    await expect(header(page, 'Actions')).not.toHaveAttribute('aria-sort', /.*/);
    await expect(header(page, 'Started')).toHaveAttribute('aria-sort', 'descending');
    await expect(table(page).locator('thead th[aria-sort]')).toHaveCount(1);
    expect(await rowNames(page)).toEqual(defaultOrder);
});

test('sorts a mid-table byte column descending first by keyboard and announces each sort', async ({ page }, testInfo) => {
    await open(page, testInfo);
    await sortButton(page, 'Log size').focus();
    await page.keyboard.press('Enter');
    await expect(header(page, 'Log size')).toHaveAttribute('aria-sort', 'descending');
    await expect(table(page).locator('thead th[aria-sort]')).toHaveCount(1);
    expect(await rowNames(page)).toEqual(sizeDescending);
    expect((await hashQuery(page)).get('sort')).toBe('-size');
    await expect(sortStatus(page)).toHaveAttribute('role', 'status');
    await expect(sortStatus(page)).toHaveText('Sorted by Log size, largest first.');

    await page.keyboard.press('Space');
    await expect(header(page, 'Log size')).toHaveAttribute('aria-sort', 'ascending');
    expect(await rowNames(page)).toEqual(sizeAscending);
    await expect(sortStatus(page)).toHaveText('Sorted by Log size, smallest first.');

    await page.keyboard.press('Enter');
    await expect(header(page, 'Log size')).not.toHaveAttribute('aria-sort', /.*/);
    await expect(header(page, 'Started')).toHaveAttribute('aria-sort', 'descending');
    expect(await rowNames(page)).toEqual(defaultOrder);
    expect((await hashQuery(page)).has('sort')).toBe(false);
    await expect(sortStatus(page)).toHaveText('Sorted by Started, newest first (default).');
    await expect(sortButton(page, 'Log size')).toBeFocused();
});

test('sorts text ascending first, and toggles the default date column in two states', async ({ page }, testInfo) => {
    await open(page, testInfo);
    await sortButton(page, 'Task').click();
    await expect(header(page, 'Task')).toHaveAttribute('aria-sort', 'ascending');
    expect(await columnTexts(page, 5)).toEqual(['T0003', 'T0007', 'T0012', 'T0012', 'T0020', 'T0031', 'T0045', 'T0098',
        'T0102', 'T0110', '—', '—']);

    // From another sort, a date column starts newest first, which equals the default.
    await sortButton(page, 'Started').click();
    await expect(header(page, 'Started')).toHaveAttribute('aria-sort', 'descending');
    expect(await rowNames(page)).toEqual(defaultOrder);
    expect((await hashQuery(page)).has('sort')).toBe(false);
    await sortButton(page, 'Started').click();
    await expect(header(page, 'Started')).toHaveAttribute('aria-sort', 'ascending');
    expect(await rowNames(page)).toEqual([...defaultOrder].reverse());
    await sortButton(page, 'Started').click();
    await expect(header(page, 'Started')).toHaveAttribute('aria-sort', 'descending');
    expect(await rowNames(page)).toEqual(defaultOrder);
});

test('aligns the numeric header with its end-aligned cells', async ({ page }, testInfo) => {
    await open(page, testInfo);
    const textEnd = locator => locator.evaluate(node => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return range.getBoundingClientRect().right;
    });
    const cell = table(page).locator('tbody tr:first-child > :nth-child(4)');
    expect(Math.abs(await textEnd(sortButton(page, 'Log size')) - await textEnd(cell))).toBeLessThanOrEqual(1);
});

test('filters on declared columns and a status field, with the filtered count', async ({ page }, testInfo) => {
    await open(page, testInfo);
    const input = screen(page).getByRole('searchbox', { name: 'Filter sessions' });
    const status = toolbar(page).getByRole('combobox', { name: 'Status' });
    const count = toolbar(page).getByRole('status');
    await input.fill('fail');
    expect(await rowNames(page)).toEqual(['granite-owl', 'cobalt-river']);
    await expect(count).toHaveText('2 of 12 sessions');
    expect((await hashQuery(page)).get('q')).toBe('fail');

    await input.fill('t0012');
    expect(await rowNames(page)).toEqual(['granite-owl', 'amber-falcon']);
    await status.selectOption('completed');
    expect(await rowNames(page)).toEqual(['amber-falcon']);
    await expect(count).toHaveText('1 of 12 sessions');
    expect((await hashQuery(page)).get('status')).toBe('completed');

    // "Open log" is a row action, which the filter ignores.
    await status.selectOption('');
    await input.fill('open log');
    await expect(table(page)).toBeHidden();
    const empty = screen(page).locator('.empty-state:visible');
    await expect(empty.locator('.empty-state__title')).toHaveText('No sessions match');
    await expect(clearButton(page)).toBeHidden();
    await expect(screen(page).getByRole('button', { name: 'Clear filters' })).toHaveCount(1);
    await empty.getByRole('button', { name: 'Clear filters' }).click();
    await expect(table(page)).toBeVisible();
    await expect(input).toHaveValue('');
    await expect(input).toBeFocused();
    await expect(count).toHaveText('12 sessions');
    expect((await hashQuery(page)).has('q')).toBe(false);
});

test('restores filters and sort from the hash and scrolls to the screen', async ({ page }, testInfo) => {
    await open(page, testInfo, { hash: '#wf-table?q=0&status=completed&sort=-size' });
    await expect(screen(page).getByRole('searchbox', { name: 'Filter sessions' })).toHaveValue('0');
    await expect(toolbar(page).getByRole('combobox', { name: 'Status' })).toHaveValue('completed');
    await expect(header(page, 'Log size')).toHaveAttribute('aria-sort', 'descending');
    expect(await rowNames(page)).toEqual(['juniper-wolf', 'lumen-badger', 'amber-falcon', 'fjord-maple']);
    const top = await screen(page).evaluate(section => section.getBoundingClientRect().top);
    expect(Math.abs(top)).toBeLessThan(80);
});

for (const width of [820, 1024, 1280]) {
    test(`keeps every table cell on one line at ${width} px`, async ({ page }, testInfo) => {
        await open(page, testInfo, { width });
        await expect(table(page).locator('thead')).toBeVisible();
        const wrapped = await table(page).locator('tbody :is(th, td)').evaluateAll(cells => cells
            .filter(cell => {
                // A text node that wraps returns one rectangle per line.
                const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
                const lines = [];
                for (let node = walker.nextNode(); node; node = walker.nextNode()) {
                    const range = document.createRange();
                    range.selectNodeContents(node);
                    lines.push(new Set([...range.getClientRects()].map(rect => Math.round(rect.top))).size);
                }
                return lines.some(count => count > 1);
            })
            .map(cell => cell.textContent));
        expect(wrapped).toEqual([]);
    });
}

test('keeps the header row sticky to the page', async ({ page }, testInfo) => {
    await open(page, testInfo, { width: 1280 });
    await table(page).locator('tbody tr').nth(8).scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, 200));
    const top = await header(page, 'Session').evaluate(th => th.getBoundingClientRect().top);
    const tableTop = await table(page).evaluate(node => node.getBoundingClientRect().top);
    expect(tableTop).toBeLessThan(0);
    expect(Math.abs(top)).toBeLessThanOrEqual(1);
    const frame = screen(page).locator('.table__frame');
    expect(await frame.evaluate(node => node.scrollHeight - node.clientHeight)).toBeLessThanOrEqual(0);
});

for (const width of [767, 390, 320]) {
    test(`shows cards with a Sort by select at ${width} px`, async ({ page }, testInfo) => {
        const errors = await open(page, testInfo, { width });
        await expect(table(page).locator('thead')).toBeHidden();
        const select = screen(page).getByRole('combobox', { name: 'Sort by' });
        await expect(select).toBeVisible();
        await expect(select).toHaveValue('');
        await select.selectOption({ label: 'Log size, largest first' });
        expect(await rowNames(page)).toEqual(sizeDescending);
        expect((await hashQuery(page)).get('sort')).toBe('-size');
        await expect(header(page, 'Log size')).toHaveAttribute('aria-sort', 'descending');
        await expect(sortStatus(page)).toHaveText('Sorted by Log size, largest first.');
        const card = table(page).locator('tbody tr').first();
        await expect(card.locator('td[data-label="Log size"]')).toBeVisible();
        // The row menu shares the title row of the card.
        const link = await card.locator('th[scope="row"] a').boundingBox();
        const menu = await card.getByRole('button', { name: 'Actions for juniper-wolf' }).boundingBox();
        expect(menu.y).toBeLessThan(link.y + link.height);
        // Fields take the full width of the card column.
        const fields = await toolbar(page).locator('.field:visible').evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().width));
        const toolbarWidth = await toolbar(page).evaluate(node => node.getBoundingClientRect().width);
        for (const fieldWidth of fields) {
            expect(Math.abs(fieldWidth - toolbarWidth)).toBeLessThanOrEqual(1);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        await page.screenshot({ path: testInfo.outputPath(`table-cards-${width}-${themeOf(testInfo)}.png`), fullPage: true });
        expect(errors).toEqual([]);
    });
}

test('lets a table override the card switch width', async ({ page }, testInfo) => {
    await open(page, testInfo, { width: 900 });
    await expect(table(page).locator('thead')).toBeVisible();
    await screen(page).locator('#wf-table-cards').selectOption('64rem');
    await expect(table(page).locator('thead')).toBeHidden();
    await expect(screen(page).locator('.table-view')).toHaveAttribute('data-cards-below', '64rem');
});

test('hides the Sort by select when headers are visible', async ({ page }, testInfo) => {
    await open(page, testInfo);
    await expect(screen(page).getByRole('combobox', { name: 'Sort by' })).toBeHidden();
    await expect(table(page).locator('thead')).toBeVisible();
});

test('gives row links a 44 px target', async ({ page }, testInfo) => {
    await open(page, testInfo);
    const box = await table(page).locator('tbody th[scope="row"] a').first().boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
});

test('opens a row Actions menu under its button, with the destructive action last', async ({ page }, testInfo) => {
    await open(page, testInfo);
    await expect(table(page).getByRole('button', { name: /^View / })).toHaveCount(0);
    const trigger = table(page).getByRole('button', { name: 'Actions for iris-comet' });
    await trigger.evaluate(node => node.scrollIntoView({ block: 'center' }));
    await trigger.focus();
    await page.keyboard.press('Enter');
    const menu = page.getByRole('menu', { name: 'Actions for iris-comet' });
    await expect(menu).toBeVisible();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const items = menu.getByRole('menuitem');
    await expect(items).toHaveText(['Open log', 'Stop session']);
    await expect(items.last()).toHaveClass(/menu__item--danger/);
    await expect(items.first()).toBeFocused();
    const triggerBox = await trigger.boundingBox();
    const menuBox = await menu.boundingBox();
    expect(menuBox.y).toBeGreaterThanOrEqual(triggerBox.y + triggerBox.height - 1);
    expect(menuBox.y).toBeLessThanOrEqual(triggerBox.y + triggerBox.height + 8);
    expect(Math.abs(menuBox.x + menuBox.width - (triggerBox.x + triggerBox.width))).toBeLessThanOrEqual(1);
    await page.keyboard.press('ArrowDown');
    await expect(items.last()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
});

test('places Download CSV in the top-bar Actions menu without Refresh, lists Clear filters when active, and reports progress in toasts', async ({ page }, testInfo) => {
    await open(page, testInfo, { hash: '#wf-table?q=fail&sort=-size' });
    await expect(screen(page).locator('.wf-table-app')).toHaveText('Example app');
    await expect(screen(page).locator('.wf-table-toasts')).toHaveAttribute('aria-label', 'Notifications');
    await expect(screen(page).getByRole('button', { name: /Download CSV/ })).toHaveCount(0);
    // The screen Actions button sits in the app top bar, before the account menu, not beside the view heading.
    await expect(screen(page).locator('.view-header .icon-button')).toHaveCount(0);
    const bar = screen(page).locator('.wf-table-bar');
    const trigger = bar.getByRole('button', { name: 'Actions', exact: true });
    const account = bar.locator('.account-menu__button');
    const triggerBox = await trigger.boundingBox();
    const accountBox = await account.boundingBox();
    expect(triggerBox.x + triggerBox.width).toBeLessThanOrEqual(accountBox.x + 1);
    await trigger.click();
    const menu = page.getByRole('menu', { name: 'Actions', exact: true });
    // R6-03: while a filter is active, Clear filters appears above the download separator; ADR-0003 omits Refresh.
    await expect(menu.getByRole('menuitem')).toHaveText(['Clear filters', 'Download CSV']);
    await expect(menu.locator('[role="separator"]')).toHaveCount(1);
    const download = page.waitForEvent('download');
    await menu.getByRole('menuitem', { name: 'Download CSV' }).click();
    const file = await download;
    expect(file.suggestedFilename()).toBe('sessions.csv');
    const text = await readFile(await file.path(), 'utf8');
    expect(text.trim().split(/\r?\n/)).toEqual([
        'Session,Status,Started,Log size (bytes),Task',
        'granite-owl,Failed,2026-12-21T19:45Z,2097152,T0012',
        'cobalt-river,Failed,2026-12-20T17:05Z,1003520,T0007'
    ]);
    await expect(menu).toBeHidden();
    const toasts = screen(page).locator('.toast-region .toast');
    await expect(toasts.last()).toHaveText('Downloaded sessions.csv.');

    // Choosing Clear filters from the Actions menu clears filters, focuses the filter field, and drops Clear filters from the menu.
    await trigger.click();
    await menu.getByRole('menuitem', { name: 'Clear filters' }).click();
    const filterInput = screen(page).getByRole('searchbox', { name: 'Filter sessions' });
    await expect(filterInput).toHaveValue('');
    await expect(filterInput).toBeFocused();
    await trigger.click();
    await expect(menu.getByRole('menuitem')).toHaveText(['Download CSV']);
    await expect(menu.locator('[role="separator"]')).toHaveCount(0);
    await page.keyboard.press('Escape');

    // In server paging, Download CSV reports per-page progress in a toast and disables its item while running.
    await screen(page).locator('#wf-table-paging').selectOption('server');
    const serverTrigger = screen(page).locator('.wf-table-bar').getByRole('button', { name: 'Actions', exact: true });
    await serverTrigger.click();
    const serverDownload = page.waitForEvent('download');
    await page.getByRole('menu', { name: 'Actions', exact: true }).getByRole('menuitem', { name: 'Download CSV' }).click();
    const serverToast = screen(page).locator('.toast-region .toast').last();
    await expect(serverToast).toContainText(/Preparing sessions\.csv, page \d+ of 3…/);
    await serverTrigger.click();
    const busyItem = page.getByRole('menu', { name: 'Actions', exact: true }).getByRole('menuitem', { name: /Download CSV/ });
    await expect(busyItem).toHaveAttribute('aria-disabled', 'true');
    await expect(busyItem.locator('.menu__hint')).toHaveText('Preparing the file…');
    await page.keyboard.press('Escape');
    const serverFile = await serverDownload;
    expect(serverFile.suggestedFilename()).toBe('sessions.csv');
    await expect(serverToast).toHaveText('Downloaded sessions.csv.');
});

test('toggles menus on click, supports type-ahead including disabled items, and scrolls when short of room', async ({ page }, testInfo) => {
    await open(page, testInfo);
    const barTrigger = screen(page).locator('.wf-table-bar').getByRole('button', { name: 'Actions', exact: true });
    const barMenu = page.getByRole('menu', { name: 'Actions', exact: true });
    await barTrigger.click();
    await expect(barMenu).toBeVisible();
    // Clicking the open trigger closes the menu instead of closing and reopening it.
    await barTrigger.click();
    await expect(barMenu).toBeHidden();

    // When no rows match, Download CSV stays focusable with aria-disabled and a reason hint, reachable by type-ahead.
    await screen(page).getByRole('searchbox', { name: 'Filter sessions' }).fill('no-such-session');
    await barTrigger.click();
    await expect(barMenu).toBeVisible();
    await page.keyboard.press('d');
    const downloadItem = barMenu.getByRole('menuitem', { name: /Download CSV/ });
    await expect(downloadItem).toBeFocused();
    await expect(downloadItem).toHaveAttribute('aria-disabled', 'true');
    await expect(downloadItem.locator('.menu__hint')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(barMenu).toBeHidden();

    // In a very short viewport where neither side fits, the menu scrolls on the roomier side.
    await screen(page).getByRole('button', { name: 'Clear filters' }).click();
    await page.setViewportSize({ width: 1280, height: 140 });
    const rowTrigger = table(page).getByRole('button', { name: 'Actions for iris-comet' });
    await rowTrigger.scrollIntoViewIfNeeded();
    await rowTrigger.click();
    const rowMenu = page.getByRole('menu', { name: 'Actions for iris-comet' });
    await expect(rowMenu).toBeVisible();
    await expect(rowMenu).toHaveAttribute('data-scroll', '');
    const box = await rowMenu.boundingBox();
    expect(box.y).toBeGreaterThanOrEqual(3);
    expect(box.y + box.height).toBeLessThanOrEqual(141);
});

test('pages on the client with a live pager carrying the count', async ({ page }, testInfo) => {
    await open(page, testInfo);
    await screen(page).locator('#wf-table-paging').selectOption('client');
    const pager = screen(page).locator('nav.pager');
    const text = pager.locator('.pager__text');
    await expect(text).toHaveText('Page 1 of 3 · 1–5 of 12 sessions');
    await expect(text).toHaveAttribute('role', 'status');
    await expect(toolbar(page).getByRole('status')).toBeHidden();
    expect(await rowNames(page)).toEqual(defaultOrder.slice(0, 5));
    await pager.getByRole('button', { name: 'Next' }).click();
    await expect(text).toHaveText('Page 2 of 3 · 6–10 of 12 sessions');
    expect((await hashQuery(page)).get('page')).toBe('2');
    await screen(page).getByRole('searchbox', { name: 'Filter sessions' }).fill('completed');
    await expect(text).toHaveText('Page 1 of 2 · 1–5 of 6 sessions (filtered from 12)');
    expect((await hashQuery(page)).has('page')).toBe(false);
});

test('delegates sort and filter to the server in server paging', async ({ page }, testInfo) => {
    await open(page, testInfo);
    await screen(page).locator('#wf-table-paging').selectOption('server');
    const pager = screen(page).locator('nav.pager');
    await expect(pager.locator('.pager__text')).toHaveText('Page 1 · 5 sessions shown');
    await expect(screen(page).locator('.wireframe-log')).toContainText('page=first&page-size=5');
    await sortButton(page, 'Log size').click();
    await expect(screen(page).locator('.wireframe-log')).toContainText('sort=-size');
    expect(await rowNames(page)).toEqual(sizeDescending.slice(0, 5));
    await pager.getByRole('button', { name: 'Next' }).click();
    await expect(screen(page).locator('.wireframe-log')).toContainText('page=next&page-size=5&page-bookmark=amber-falcon');
    expect(await rowNames(page)).toEqual(sizeDescending.slice(5, 10));
});

test('shows an empty state without a toolbar when there are no sessions', async ({ page }, testInfo) => {
    await open(page, testInfo, { query: '&start=empty' });
    await expect(screen(page).locator('.empty-state:visible .empty-state__title')).toHaveText('No sessions yet');
    await expect(screen(page).locator('.empty-state:visible')).toHaveCount(1);
    await expect(toolbar(page)).toBeHidden();
    await expect(table(page)).toBeHidden();
});

test('shows a first-load placeholder in the loading state', async ({ page }, testInfo) => {
    await open(page, testInfo, { query: '&start=loading' });
    const loading = screen(page).locator('.loading');
    await expect(loading.getByRole('status')).toHaveText('Loading sessions…');
    await expect(loading.locator('[aria-busy="true"]')).toHaveCount(1);
    await expect(table(page)).toBeHidden();
    await expect(toolbar(page)).toBeHidden();
});

test('shows a load error with Retry that announces loading while visible and keeps keyboard focus off body', async ({ page }, testInfo) => {
    await open(page, testInfo, { width: 390, query: '&start=error' });
    const error = screen(page).locator('.empty-state:visible');
    await expect(error.locator('.empty-state__title')).toHaveText('Sessions did not load');
    await expect(table(page)).toBeHidden();
    const loading = screen(page).locator('#wf-table-loading');
    const loadingStatus = loading.locator('.loading__status');
    // R7-02: the live status stays empty while hidden, populates only after un-hiding, and clears on completion.
    await expect(loading).toBeHidden();
    await expect(loadingStatus).toHaveText('');
    await page.evaluate(() => {
        window.__wfLoadingLog = [];
        const section = document.querySelector('#wf-table-loading');
        const status = section.querySelector('.loading__status');
        const record = kind => window.__wfLoadingLog.push({ kind, hidden: section.hidden, text: status.textContent });
        const observer = new MutationObserver(mutations => {
            for (const mutation of mutations) {
                record(mutation.type === 'attributes' ? 'attr' : 'text');
            }
        });
        observer.observe(section, { attributes: true, attributeFilter: ['hidden'] });
        observer.observe(status, { childList: true, characterData: true, subtree: true });
    });
    const retry = error.getByRole('button', { name: 'Retry' });
    await retry.focus();
    await page.keyboard.press('Enter');
    // R6-01: Retry moves through the loading state without dropping focus to body, then focuses Filter sessions.
    await expect(loading).toBeVisible();
    await expect(loadingStatus).toHaveText('Loading sessions…');
    expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe('BODY');
    await expect(table(page)).toBeVisible();
    await expect(toolbar(page)).toBeVisible();
    await expect(loading).toBeHidden();
    await expect(loadingStatus).toHaveText('');
    expect(await rowNames(page)).toEqual(defaultOrder);
    await expect(screen(page).getByRole('searchbox', { name: 'Filter sessions' })).toBeFocused();
    const log = await page.evaluate(() => window.__wfLoadingLog);
    const unhideIndex = log.findIndex(entry => entry.kind === 'attr' && entry.hidden === false && entry.text === '');
    const announceIndex = log.findIndex((entry, index) => index > unhideIndex && entry.kind === 'text' && entry.hidden === false && entry.text === 'Loading sessions…');
    const clearIndex = log.findIndex((entry, index) => index > announceIndex && entry.kind === 'text' && entry.text === '');
    expect(unhideIndex, `loading log: ${JSON.stringify(log)}`).toBeGreaterThanOrEqual(0);
    expect(announceIndex, `loading log: ${JSON.stringify(log)}`).toBeGreaterThan(unhideIndex);
    expect(clearIndex, `loading log: ${JSON.stringify(log)}`).toBeGreaterThan(announceIndex);
});

test('shows Open log as one row button instead of a menu in the read-only state', async ({ page }, testInfo) => {
    await open(page, testInfo, { query: '&start=readonly' });
    // T0395 (1da3ec4e): a row with one action shows it as one button, not a one-item Actions menu.
    await expect(table(page).getByRole('button', { name: /^Actions for / })).toHaveCount(0);
    await expect(page.getByText('Stop session')).toHaveCount(0);
    const openLog = table(page).getByRole('button', { name: 'Open log for iris-comet' });
    await expect(openLog).toBeVisible();
    await expect(openLog).toHaveText('Open log');
    const metrics = await table(page).locator('tbody tr').first().evaluate(tr => {
        const textBottom = node => {
            const range = document.createRange();
            range.selectNodeContents(node);
            return range.getBoundingClientRect().bottom;
        };
        const link = tr.querySelector('th[scope="row"] a');
        const button = tr.querySelector('td button');
        return {
            linkBottom: textBottom(link),
            buttonBottom: textBottom(button),
            buttonHeight: button.getBoundingClientRect().height
        };
    });
    expect(metrics.buttonHeight).toBeGreaterThanOrEqual(44);
    expect(Math.abs(metrics.buttonBottom - metrics.linkBottom)).toBeLessThanOrEqual(2);
    await openLog.click();
    await expect(screen(page).locator('.wireframe-log')).toHaveText('Opens the log of iris-comet.');
});

test('shows Started in local time, with the UTC time in a tooltip on hover and focus', async ({ page }, testInfo) => {
    await open(page, testInfo);
    const time = table(page).locator('tbody tr').first().locator('time');
    await expect(time).toHaveText('2026-12-22 10:05');
    await expect(time).toHaveAttribute('datetime', '2026-12-22T09:05Z');
    const tooltipId = await time.getAttribute('aria-describedby');
    const tooltip = page.locator(`#${tooltipId}`);
    await expect(tooltip).toHaveAttribute('role', 'tooltip');
    await expect(tooltip).toBeHidden();
    await time.evaluate(node => node.scrollIntoView({ block: 'center' }));
    await time.hover();
    await expect(tooltip).toBeVisible();
    await expect(tooltip).toHaveText('2026-12-22 09:05 UTC');
    // The tooltip does not inherit nowrap from td.table__nowrap in table mode.
    expect(await tooltip.evaluate(node => getComputedStyle(node).whiteSpace)).toBe('normal');
    const timeBox = await time.boundingBox();
    const tipBox = await tooltip.boundingBox();
    expect(tipBox.y).toBeGreaterThanOrEqual(timeBox.y + timeBox.height - 1);
    await page.mouse.move(0, 0);
    await expect(tooltip).toBeHidden();
    await time.focus();
    await expect(tooltip).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(tooltip).toBeHidden();
});

for (const [width, height] of [[1280, 900], [390, 844], [320, 640]]) {
    test(`keeps a row menu near the viewport bottom inside the viewport at ${width} by ${height}`, async ({ page }, testInfo) => {
        await open(page, testInfo, { width });
        await page.setViewportSize({ width, height });
        const trigger = table(page).getByRole('button', { name: 'Actions for lumen-badger' });
        await trigger.evaluate(node => node.scrollIntoView({ block: 'end' }));
        await trigger.click();
        const menu = page.getByRole('menu', { name: 'Actions for lumen-badger' });
        await expect(menu).toBeVisible();
        const box = await menu.boundingBox();
        const anchor = await trigger.boundingBox();
        expect(box.y).toBeGreaterThanOrEqual(0);
        expect(box.y + box.height).toBeLessThanOrEqual(height);
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
        // Short of room below, the menu opens above its button.
        expect(box.y + box.height).toBeLessThanOrEqual(anchor.y + 1);
        await menu.getByRole('menuitem').last().click();
        await expect(screen(page).locator('.wireframe-log')).toContainText('lumen-badger');
    });
}

test('shows one UTC tooltip at a time and gives Started a 44 px tap target on phones', async ({ page }, testInfo) => {
    await open(page, testInfo);
    const first = table(page).locator('tbody tr').nth(0).locator('time');
    const second = table(page).locator('tbody tr').nth(1).locator('time');
    const firstTip = page.locator(`#${await first.getAttribute('aria-describedby')}`);
    const secondTip = page.locator(`#${await second.getAttribute('aria-describedby')}`);
    await first.focus();
    await expect(firstTip).toBeVisible();
    await second.hover();
    await expect(secondTip).toBeVisible();
    await expect(firstTip).toBeHidden();

    for (const width of [390, 320]) {
        await open(page, testInfo, { width });
        const phoneTime = table(page).locator('tbody tr').first().locator('time');
        const box = await phoneTime.boundingBox();
        expect(box.height, `time height at ${width} px`).toBeGreaterThanOrEqual(44);
        expect(box.width, `time width at ${width} px`).toBeGreaterThanOrEqual(44);
    }
});

test('keeps menus, tooltips, cards, and Sort by inside the viewport at 320 px with 200% text', async ({ page }, testInfo) => {
    await open(page, testInfo, { width: 320 });
    await page.addStyleTag({ content: TEXT_200 });
    expect(await midWordBreaks(screen(page))).toEqual([]);
    expect(await escapingText(screen(page))).toEqual([]);

    // No card link overlaps its ⋯ button in either axis.
    const overlaps = await table(page).locator('tbody tr').evaluateAll(rows => rows
        .map(row => {
            const link = row.querySelector('th[scope="row"] a').getBoundingClientRect();
            const button = row.querySelector('td:last-child button').getBoundingClientRect();
            const hits = link.right > button.left + 0.5 && link.left < button.right - 0.5
                && link.bottom > button.top + 0.5 && link.top < button.bottom - 0.5;
            return { name: row.querySelector('th[scope="row"] a').textContent, hits };
        })
        .filter(item => item.hits));
    expect(overlaps).toEqual([]);

    // Open row menu stays inside the 320 px viewport without escaping text.
    const rowTrigger = table(page).getByRole('button', { name: 'Actions for iris-comet' });
    await rowTrigger.scrollIntoViewIfNeeded();
    await rowTrigger.click();
    const rowMenu = page.getByRole('menu', { name: 'Actions for iris-comet' });
    await expect(rowMenu).toBeVisible();
    const rowBox = await rowMenu.boundingBox();
    expect(rowBox.x).toBeGreaterThanOrEqual(0);
    expect(rowBox.x + rowBox.width).toBeLessThanOrEqual(320.5);
    expect(await escapingText(rowMenu)).toEqual([]);
    expect(await midWordBreaks(rowMenu)).toEqual([]);
    await page.keyboard.press('Escape');

    // Open screen Actions menu stays inside the 320 px viewport without escaping text.
    const screenTrigger = screen(page).locator('.wf-table-bar').getByRole('button', { name: 'Actions', exact: true });
    await screenTrigger.scrollIntoViewIfNeeded();
    await screenTrigger.click();
    const screenMenu = page.getByRole('menu', { name: 'Actions', exact: true });
    await expect(screenMenu).toBeVisible();
    const screenBox = await screenMenu.boundingBox();
    expect(screenBox.x).toBeGreaterThanOrEqual(0);
    expect(screenBox.x + screenBox.width).toBeLessThanOrEqual(320.5);
    expect(await escapingText(screenMenu)).toEqual([]);
    await page.keyboard.press('Escape');

    // Open UTC tooltip wraps and stays inside the 320 px viewport without clipping.
    const time = table(page).locator('tbody tr').first().locator('time');
    await time.scrollIntoViewIfNeeded();
    await time.focus();
    const tooltip = page.locator(`#${await time.getAttribute('aria-describedby')}`);
    await expect(tooltip).toBeVisible();
    const tipBox = await tooltip.boundingBox();
    expect(tipBox.x).toBeGreaterThanOrEqual(0);
    expect(tipBox.x + tipBox.width).toBeLessThanOrEqual(320.5);
    expect(await escapingText(tooltip)).toEqual([]);
    await page.keyboard.press('Escape');

    // Adding WCAG 1.4.12 text spacing keeps every box and word intact at 320 px.
    await page.addStyleTag({ content: TEXT_SPACING });
    expect(await midWordBreaks(screen(page))).toEqual([]);
    expect(await escapingText(screen(page))).toEqual([]);
});

test('keeps an open menu anchored to its button on scroll and resize', async ({ page }, testInfo) => {
    await open(page, testInfo);
    const trigger = screen(page).locator('.wf-table-bar').getByRole('button', { name: 'Actions', exact: true });
    await trigger.evaluate(node => node.scrollIntoView({ block: 'center' }));
    await trigger.click();
    const menu = page.getByRole('menu', { name: 'Actions', exact: true });
    const gap = async () => {
        const anchor = await trigger.boundingBox();
        const box = await menu.boundingBox();
        return { top: box.y - (anchor.y + anchor.height), end: box.x + box.width - (anchor.x + anchor.width) };
    };
    expect((await gap()).top).toBeCloseTo(4, 0);
    await page.mouse.wheel(0, 200);
    await expect.poll(async () => Math.round((await gap()).top)).toBe(4);
    await page.setViewportSize({ width: 900, height: 900 });
    await expect.poll(async () => Math.round((await gap()).end)).toBe(0);
});

test('keeps the view title and the intro code names whole', async ({ page }, testInfo) => {
    const singleLine = locator => locator.evaluateAll(nodes => nodes.filter(node => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return new Set([...range.getClientRects()].map(rect => Math.round(rect.top))).size > 1;
    }).map(node => node.textContent));
    for (const width of [340, 420, 540, 660, 780, 900, 940]) {
        await open(page, testInfo, { width });
        expect(await singleLine(screen(page).locator('.wf-table-intro code')), `width ${width}`).toEqual([]);
    }
    await open(page, testInfo, { width: 320 });
    await page.addStyleTag({ content: TEXT_200 });
    await page.addStyleTag({ content: TEXT_SPACING });
    expect(await singleLine(screen(page).locator('.view-header__title'))).toEqual([]);
    // Only this screen is checked; other screens on the page own their own overflow.
    const overflowing = await screen(page).locator('*').evaluateAll(nodes => nodes
        .filter(node => node.getBoundingClientRect().right > 320.5)
        .map(node => `${node.tagName}.${node.className}`));
    expect(overflowing).toEqual([]);
    // Card values wrap inside their card.
    const frameEnd = await screen(page).locator('.table__frame').evaluate(node => node.getBoundingClientRect().right);
    const escaping = await table(page).locator('tbody *').evaluateAll((nodes, end) => nodes
        .filter(node => node.getBoundingClientRect().right > end + 0.5)
        .map(node => node.textContent), frameEnd);
    expect(escaping).toEqual([]);
});

test('keeps the card title row clear of the next line', async ({ page }, testInfo) => {
    await open(page, testInfo, { width: 390 });
    const card = table(page).locator('tbody tr').first();
    const link = await card.locator('th[scope="row"] a').boundingBox();
    const menu = await card.getByRole('button', { name: /^Actions for / }).boundingBox();
    const status = await card.locator('td[data-label="Status"]').boundingBox();
    expect(link.height).toBeGreaterThanOrEqual(44);
    expect(menu.height).toBeGreaterThanOrEqual(44);
    expect(link.y + link.height).toBeLessThanOrEqual(status.y);
    expect(menu.y + menu.height).toBeLessThanOrEqual(status.y);
});

test('wraps the pager buttons in pairs on a narrow screen', async ({ page }, testInfo) => {
    await open(page, testInfo, { width: 320 });
    await screen(page).locator('#wf-table-paging').selectOption('client');
    const pager = screen(page).locator('nav.pager');
    const top = async name => Math.round((await pager.getByRole('button', { name }).boundingBox()).y);
    expect(await top('First')).toBe(await top('Previous'));
    expect(await top('Next')).toBe(await top('Last'));
});

test('keeps paged tables, scaffolding controls, and server logs inside the viewport at 320 and 390 px with 200% text', async ({ page }, testInfo) => {
    for (const width of [390, 320]) {
        for (const mode of ['client', 'server']) {
            await open(page, testInfo, { width });
            await screen(page).locator('#wf-table-paging').selectOption(mode);
            await page.addStyleTag({ content: TEXT_200 });
            await page.addStyleTag({ content: TEXT_SPACING });
            expect(await escapingText(screen(page)), `${mode} ${width}`).toEqual([]);
            expect(await midWordBreaks(screen(page)), `${mode} ${width}`).toEqual([]);
            expect(await page.evaluate(() => document.documentElement.scrollWidth), `${mode} ${width}`).toBeLessThanOrEqual(width);
            if (mode === 'client') {
                // R6-10: the range "1–5" stays on one line instead of breaking after its en dash.
                const rangeLines = await screen(page).locator('#wf-table-pager-text .wf-table-range').evaluate(node => {
                    const range = document.createRange();
                    range.selectNodeContents(node);
                    return new Set([...range.getClientRects()].map(rect => Math.round(rect.top))).size;
                });
                expect(rangeLines, `pager range lines at ${width}`).toBe(1);
            }
        }
    }
    for (const start of ['filled', 'empty', 'loading', 'error', 'readonly']) {
        await open(page, testInfo, { width: 320, query: `&start=${start}` });
        await page.addStyleTag({ content: TEXT_200 });
        await page.addStyleTag({ content: TEXT_SPACING });
        const cardsBox = await screen(page).locator('#wf-table-cards').boundingBox();
        expect(cardsBox.x + cardsBox.width, `cards select in ${start}`).toBeLessThanOrEqual(320.5);
        expect(await page.evaluate(() => document.documentElement.scrollWidth), `scrollWidth in ${start}`).toBeLessThanOrEqual(320);
        // R6-02: chosen text plus native dropdown arrow fits inside every scaffolding select without clipping.
        const clipped = await screen(page).locator('.wireframe-controls select').evaluateAll(selects => selects.flatMap(select => {
            const style = getComputedStyle(select);
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
            const letter = Number.parseFloat(style.letterSpacing) || 0;
            const word = Number.parseFloat(style.wordSpacing) || 0;
            const inner = select.clientWidth - Number.parseFloat(style.paddingLeft) - Number.parseFloat(style.paddingRight);
            const arrow = 20;
            return [...select.options].flatMap(option => {
                const text = option.textContent.trim();
                const spaces = (text.match(/ /g) || []).length;
                const width = ctx.measureText(text).width + Math.max(0, text.length - 1) * letter + spaces * word;
                return width + arrow > inner + 0.5 ? [{ id: select.id, text, needed: Math.round(width + arrow), inner: Math.round(inner) }] : [];
            });
        }));
        expect(clipped, `clipped scaffolding select in ${start}`).toEqual([]);
    }
});

test('switches to cards whenever the table would overflow its frame, including Cards below 40rem and 1440 px at 200% text', async ({ page }, testInfo) => {
    for (const width of [641, 700, 730, 767]) {
        await open(page, testInfo, { width });
        await screen(page).locator('#wf-table-cards').selectOption('40rem');
        await expect(screen(page).locator('.table-view')).toHaveClass(/table-view--cards/);
        await expect(table(page).locator('thead')).toBeHidden();
        expect(await escapingText(screen(page)), `40rem at ${width}`).toEqual([]);
        const frameBox = await screen(page).locator('.wf-table-frame').boundingBox();
        const buttonBox = await table(page).locator('tbody tr').first().getByRole('button', { name: /^Actions for / }).boundingBox();
        expect(buttonBox.x + buttonBox.width, `row menu inside frame at ${width}`).toBeLessThanOrEqual(frameBox.x + frameBox.width + 0.5);
    }
    // R6-06: even at 1440 px with 200% text (no extra spacing), 40rem switches to cards before Session names wrap.
    await open(page, testInfo, { width: 1440 });
    await screen(page).locator('#wf-table-cards').selectOption('40rem');
    await page.addStyleTag({ content: TEXT_200 });
    await expect(screen(page).locator('.table-view')).toHaveClass(/table-view--cards/);
    await page.addStyleTag({ content: TEXT_SPACING });
    await expect(screen(page).locator('.table-view')).toHaveClass(/table-view--cards/);
    expect(await escapingText(screen(page))).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440);
});

test('keeps Started aligned with the row text in table mode below 48rem', async ({ page }, testInfo) => {
    // R6-05 / R7-03: the compact 4-column variant shows real 40rem vs 48rem switching below 48rem and keeps Started aligned.
    await open(page, testInfo, { width: 767 });
    await screen(page).locator('#wf-table-columns').selectOption('compact');
    await expect(screen(page).locator('.table-view')).toHaveClass(/table-view--cards/);
    await expect(table(page).locator('thead')).toBeHidden();
    await screen(page).locator('#wf-table-cards').selectOption('40rem');
    await expect(screen(page).locator('.table-view')).not.toHaveClass(/table-view--cards/);
    await expect(table(page).locator('thead')).toBeVisible();
    await expect(table(page).locator('thead th:visible')).toHaveCount(4);
    const row = table(page).locator('tbody tr').first();
    const metrics = await row.evaluate(tr => {
        const textBottom = node => {
            const range = document.createRange();
            range.selectNodeContents(node);
            return range.getBoundingClientRect().bottom;
        };
        const link = tr.querySelector('th[scope="row"] a');
        const time = tr.querySelector('td time');
        return {
            linkBottom: textBottom(link),
            timeBottom: textBottom(time),
            timeHeight: time.getBoundingClientRect().height
        };
    });
    expect(metrics.timeHeight).toBeGreaterThanOrEqual(44);
    expect(Math.abs(metrics.timeBottom - metrics.linkBottom)).toBeLessThanOrEqual(2);
    // Returning to all 6 columns at 767 px overflows the frame and switches back to cards.
    await screen(page).locator('#wf-table-columns').selectOption('all');
    await expect(screen(page).locator('.table-view')).toHaveClass(/table-view--cards/);
});

test('keeps desktop toolbar selects native and enables wrapping selects in card mode', async ({ page }, testInfo) => {
    await open(page, testInfo, { width: 1280 });
    const status = toolbar(page).getByRole('combobox', { name: 'Status' });
    expect(await status.evaluate(node => getComputedStyle(node).appearance)).not.toBe('base-select');
    await open(page, testInfo, { width: 320 });
    await page.addStyleTag({ content: TEXT_200 });
    const sortBy = screen(page).getByRole('combobox', { name: 'Sort by' });
    expect(await sortBy.evaluate(node => getComputedStyle(node).whiteSpace)).toBe('normal');
    expect(await escapingText(screen(page))).toEqual([]);
});

test('shows icon-button names in centered label tooltips with role=tooltip and steps account title aside while open', async ({ page }, testInfo) => {
    await open(page, testInfo, { width: 1280 });
    const barTrigger = screen(page).locator('#wf-table-screen-actions');
    const account = screen(page).locator('.account-menu__button');
    const rowTrigger = table(page).getByRole('button', { name: 'Actions for iris-comet' });
    await expect(barTrigger).not.toHaveAttribute('title', /.*/);
    // R7-05: the Account menu rule keeps title="Alex North" on the button; attachLabelTooltips steps it aside while open.
    await expect(account).toHaveAttribute('title', 'Alex North');
    await expect(rowTrigger).not.toHaveAttribute('title', /.*/);

    const labelTip = screen(page).locator('.tooltip--label');
    await expect(labelTip).toHaveAttribute('role', 'tooltip');
    await expect(labelTip).toHaveAttribute('aria-hidden', 'true');
    await barTrigger.hover();
    await expect(labelTip).toBeVisible();
    await expect(labelTip).toHaveText('Actions');
    // R6-04: label tooltips center under their control like library placeLabel.
    const barBox = await barTrigger.boundingBox();
    const barTipBox = await labelTip.boundingBox();
    expect(Math.abs((barTipBox.x + barTipBox.width / 2) - (barBox.x + barBox.width / 2))).toBeLessThanOrEqual(1);
    // Opening the menu hides the label tooltip so overlays never collide.
    await barTrigger.click();
    await expect(labelTip).toBeHidden();
    await page.keyboard.press('Escape');

    await account.hover();
    await expect(labelTip).toBeVisible();
    await expect(labelTip).toHaveText('Alex North');
    await expect(account).not.toHaveAttribute('title', /.*/);
    const accountBox = await account.boundingBox();
    const accountTipBox = await labelTip.boundingBox();
    expect(Math.abs((accountTipBox.x + accountTipBox.width / 2) - (accountBox.x + accountBox.width / 2))).toBeLessThanOrEqual(1);
    await page.mouse.move(0, 0);
    await expect(labelTip).toBeHidden();
    await expect(account).toHaveAttribute('title', 'Alex North');

    await rowTrigger.hover();
    await expect(labelTip).toBeVisible();
    await expect(labelTip).toHaveText('Actions for iris-comet');
    const rowBox = await rowTrigger.boundingBox();
    const rowTipBox = await labelTip.boundingBox();
    expect(Math.abs((rowTipBox.x + rowTipBox.width / 2) - (rowBox.x + rowBox.width / 2))).toBeLessThanOrEqual(1);
});
