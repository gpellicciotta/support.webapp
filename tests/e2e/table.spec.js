import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { openGallery, selectGalleryLook, ring, expectRing, tokenColor, tokenLength, expectAnchored, smallTargets, styles, TEXT_200, TEXT_SPACING, escapingText } from './gallery-helpers.js';

test('dense buttons own both visible edges and focus their painted border', async ({ page }) => {
    const problems = await openGallery(page);
    const buttons = page.locator('#table .table--dense .table__row-button');
    expect(await buttons.count()).toBeGreaterThan(1);
    for (const button of await buttons.all()) {
        await button.scrollIntoViewIfNeeded();
        await page.keyboard.press('Tab');
        await button.focus();
        const result = await button.evaluate(node => {
            const box = node.getBoundingClientRect();
            const face = getComputedStyle(node, '::after');
            const inset = parseFloat(face.top);
            const owns = y => document.elementFromPoint(box.x + box.width / 2, y)?.closest('button') === node;
            return {
                top: owns(box.top + inset + 1),
                bottom: owns(box.bottom - inset - 1),
                focus: face.boxShadow !== 'none' && parseFloat(face.marginTop) === 0
            };
        });
        expect.soft(result).toEqual({ top: true, bottom: true, focus: true });
    }
    expect(problems).toEqual([]);
});

test('dense row focus paints one ring around the unchanged face', async ({ browser, baseURL }, testInfo) => {
    const { viewport, colorScheme } = testInfo.project.use;
    for (const hasTouch of [false, true]) {
        for (const deviceScaleFactor of [1, 2]) {
            const page = await browser.newPage({ baseURL, viewport, colorScheme, hasTouch, deviceScaleFactor });
            try {
                const problems = await openGallery(page);
                page.on('requestfailed', request => problems.push(request.url()));
                expect(await page.evaluate(() => matchMedia('(any-pointer: coarse)').matches)).toBe(hasTouch);
                const button = page.locator('#table .table--dense .table__row-button').first();
                await page.keyboard.press('Tab');
                await button.evaluate(node => node.scrollIntoView({ block: 'center', inline: 'center' }));
                await button.focus();
                const box = await button.boundingBox();
                const clip = { x: box.x - 8, y: box.y - 8, width: box.width + 16, height: box.height + 16 };
                const actual = await page.screenshot({ clip });
                // Compare the entire target and its surroundings with only the face ring painted.
                const expected = await page.screenshot({ clip, style: `
                    .button--row:focus-visible { box-shadow: none !important; outline: none !important; }
                    .button--row:focus-visible::after { margin: 0 !important; box-shadow: var(--focus-glow) !important; }
                ` });
                expect.soft(actual.equals(expected), `touch=${hasTouch}, DPR=${deviceScaleFactor}`).toBe(true);
                await page.emulateMedia({ forcedColors: 'active' });
                expect.soft(await button.evaluate(node => getComputedStyle(node, '::after').outlineStyle)).toBe('solid');
                expect(problems).toEqual([]);
            }
            finally {
                await page.close();
            }
        }
    }
});

test('session history shows the framed row and pager at every width', { tag: '@any-theme' }, async ({ page }) => {
    const problems = await openGallery(page);
    const history = page.locator('#table-history');
    await expect(history).toHaveCount(1, { timeout: 1000 });
    await expect(history.locator('.table__frame .icon-button.button--row')).toHaveAccessibleName('Actions for s-0042');
    await expect(history.locator('.pager__text')).toHaveText('1 of 8 sessions');
    for (const width of [1440, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        await expect(history.locator('tr').last()).toHaveCSS('display', width < 768 ? 'grid' : 'table-row');
        expect(await history.evaluate(el => el.querySelector('.table__frame').scrollWidth <= el.clientWidth)).toBe(true);
        await expect(history.locator('.pager button')).toHaveText('Load more');
    }
    expect(problems).toEqual([]);
});

test('session cards contain enlarged text and controls', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    const problems = await openGallery(page);
    await page.addStyleTag({ content: `${TEXT_200}\n${TEXT_SPACING}` });
    const frame = page.locator('#table-history .table__frame');
    for (const width of [390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        expect.soft(await frame.evaluate(node => node.scrollWidth - node.clientWidth)).toBe(0);
    }
    expect(problems).toEqual([]);
});

test('button widths follow sorting, loading, filtering and cards', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const problems = await openGallery(page);
    await page.evaluate(async () => {
        const { createTable } = await import(new URL('../js/table.js', location.href).href);
        const table = createTable(document, {
            idPrefix: 'widths', caption: 'Reports', noun: ['report', 'reports'], urlState: false,
            columns: [{ key: 'name', label: 'Name', type: 'text', filter: true },
                { key: 'report', label: 'Report', type: 'text', sortable: false }],
            rows: [{ name: 'Alpha', report: 'Open' }, { name: 'Beta', report: 'View report' }],
            defaultSort: 'name', filters: { q: { default: '', trim: true } }, filterLabel: 'Find reports',
            hasMore: true,
            onLoadMore: async () => ({ rows: [{ name: 'Gamma', report: 'View the full report' }], hasMore: false }),
            renderCell(row, column) {
                if (column.key === 'name') {
                    return row.name;
                }
                const button = document.createElement('button');
                button.className = 'button button--secondary';
                button.textContent = row.report;
                return button;
            }
        });
        table.element.id = 'widths';
        document.querySelector('#table').append(table.element);
    });
    const view = page.locator('#widths');
    const buttons = view.locator('tbody .table__row-button');
    const widths = () => buttons.evaluateAll(nodes => nodes.map(node => node.offsetWidth));
    await expect(buttons).toHaveCount(2);
    const [initial] = await widths();
    expect(await widths()).toEqual([initial, initial]);
    await view.locator('thead button').first().click();
    await expect(buttons.first()).toHaveText('View report');
    expect(await widths()).toEqual([initial, initial]);
    await view.locator('[data-table-load-more-button]').click();
    await expect(buttons).toHaveCount(3);
    const [loaded] = await widths();
    expect(loaded).toBeGreaterThan(initial);
    expect(await widths()).toEqual([loaded, loaded, loaded]);
    const filter = view.locator('input').first();
    await filter.fill('Alpha');
    await expect(buttons).toHaveCount(1);
    const [short] = await widths();
    expect(short).toBeLessThan(initial);
    await filter.fill('');
    await expect(buttons).toHaveCount(3);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(view).toHaveAttribute('data-table-cards', '');
    expect(await widths()).toEqual([loaded, initial, short]);
    expect(problems).toEqual([]);
});

test('dense cards with buttons hold their fields on touch screens', { tag: ['@any-theme', '@any-width'] }, async ({ browser, baseURL }) => {
    const page = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true });
    try {
        const problems = await openGallery(page);
        expect(await page.evaluate(() => matchMedia('(any-pointer: coarse)').matches)).toBe(true);
        await page.evaluate(async () => {
            const { createTable } = await import(new URL('../js/table.js', location.href).href);
            for (const kind of ['button', 'plain']) {
                const table = createTable(document, {
                    idPrefix: `touch-${kind}`, caption: 'Files', noun: ['type', 'types'], urlState: false,
                    columns: ['name', 'files', 'lines', 'status'].map(key => ({ key, label: key, type: 'text' })),
                    rows: [{ name: 'Alpha', files: '2', lines: '4', status: 'Open' }, { name: 'Beta', files: '1', lines: '9', status: 'Done' }],
                    defaultSort: 'name',
                    renderCell(row, column) {
                        if (column.key !== 'status') {
                            return row[column.key];
                        }
                        const button = document.createElement('button');
                        button.className = kind === 'button' ? 'button button--secondary' : '';
                        button.textContent = row.status;
                        return button;
                    }
                });
                table.element.id = `touch-${kind}`;
                table.element.querySelector('table').classList.add('table--dense');
                document.querySelector('#table').append(table.element);
            }
            // A static summary card has its own layout rules.
            document.querySelector('#table-history table').classList.add('table--dense');
        });
        for (const id of ['touch-button', 'touch-plain', 'table-history']) {
            const rows = page.locator(`#${id} tbody tr`);
            await expect(rows.first()).toHaveCSS('display', 'grid');
            const spill = await rows.evaluateAll(nodes => nodes.map(row => {
                const bottom = Math.max(...[...row.children].map(cell => cell.getBoundingClientRect().bottom));
                return Math.max(0, Math.round(bottom - row.getBoundingClientRect().bottom));
            }));
            expect.soft(spill, id).toEqual(spill.map(() => 0));
        }
        expect(problems).toEqual([]);
    }
    finally {
        await page.close();
    }
});

test('table rows share a first baseline and fit their action column', async ({ page }) => {
    const problems = await openGallery(page);
    const section = page.locator('#table');
    if (process.env.TABLE_CAPTURE) {
        const path = process.env.TABLE_CAPTURE + '-' + page.viewportSize().width + '-' +
            await page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        await section.screenshot({ path: path + '.png' });
        for (const [index, table] of (await section.locator('table').all()).entries()) {
            await table.screenshot({ path: path + '-' + index + '.png' });
        }
    }
    const tables = section.locator('table:has(tbody td > .button)');
    expect(await tables.count()).toBeGreaterThanOrEqual(2);
    for (const table of await tables.all()) {
        for (const dense of [false, true]) {
            if (await table.evaluate(el => getComputedStyle(el.rows[1]).display === 'grid')) {
                continue;
            }
            const metrics = await table.evaluate((element, compact) => {
                element.classList.toggle('table--dense', compact);
                return [...element.querySelectorAll('tbody tr:has(td > .button)')].map(row => {
                    // An empty inline block rests on the text baseline, even at smaller font sizes.
                    const lines = [...row.cells].filter(cell => !cell.querySelector('.icon-button')).map(cell => {
                        const label = cell.querySelector('.button, .chip, .badge, a') ?? cell;
                        const span = document.createElement('span');
                        const marker = document.createElement('i');
                        marker.style.display = 'inline-block';
                        span.append(marker, ...label.childNodes);
                        label.append(span);
                        const y = marker.getBoundingClientRect().top;
                        marker.remove();
                        span.replaceWith(...span.childNodes);
                        return y;
                    });
                    const box = row.getBoundingClientRect();
                    const button = row.querySelector('.button');
                    const action = button.getBoundingClientRect();
                    const inset = parseFloat(getComputedStyle(button, '::after').top);
                    return {
                        target: Math.min(...[...row.querySelectorAll('button, a')].map(control =>
                            Math.min(control.offsetHeight, control.offsetWidth))),
                        spread: Math.max(...lines) - Math.min(...lines),
                        gap: Math.min(action.top - box.top, box.bottom - action.bottom) + inset,
                        width: action.width
                    };
                });
            }, dense);
            for (const { spread, gap, width, target } of metrics) {
                expect.soft(target).toBeGreaterThanOrEqual(44);
                expect.soft(spread).toBeLessThanOrEqual(1);
                expect.soft(gap).toBeGreaterThanOrEqual(2);
                expect.soft(width).toBe(metrics[0].width);
            }
        }
    }
    expect(problems).toEqual([]);
});

test('Load more ends at the table edge', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    const problems = await openGallery(page);
    const view = page.locator('#table [data-gallery-totals-table]');
    for (const width of [320, 390, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await expect.poll(() => view.evaluate(element => {
            const edge = selector => element.querySelector(selector).getBoundingClientRect().right;
            return Math.abs(edge('table') - edge('[data-table-load-more-button]'));
        })).toBeLessThanOrEqual(1);
    }
    expect(problems).toEqual([]);
});

test('card toolbar centers selected text and paints the full focus ring', async ({ page }) => {
    const failures = [];
    page.on('requestfailed', request => failures.push(request.url()));
    const width = page.viewportSize().width === 390 ? 390 : 820;
    await page.setViewportSize({ width, height: 900 });
    const problems = await openGallery(page);
    const focus = await tokenColor(page, '--color-focus');
    const view = page.locator('#table [data-gallery-sortable-table]');
    const sort = view.locator('[data-table-state-sort]');
    await view.evaluate(root => {
        root.dataset.tableCardsBelow = '64rem';
        const toolbar = root.querySelector('.table__toolbar');
        toolbar.replaceChildren(toolbar.querySelector('[data-table-state-sort]').closest('.field'));
        toolbar.style.margin = '0';
        toolbar.style.paddingBlockEnd = '0';
        root.querySelector('.table__frame').style.position = 'relative';
        toolbar.after(root.querySelector('.table__frame'));
        window.dispatchEvent(new Event('resize'));
    });
    await expect(sort).toBeVisible();
    await page.keyboard.press('Tab');
    await sort.focus();
    for (const dense of [false, true]) {
        // Match the consuming app's compact fields above its 40rem breakpoint.
        await sort.evaluate((select, compact) => {
            document.documentElement.style.fontSize = compact ? '0.8125rem' : '1rem';
            if (innerWidth >= 640) {
                select.style.minBlockSize = '2.125rem';
                select.style.paddingBlock = '0';
            }
        }, dense);
        for (const wrapped of [false, true]) {
            await sort.evaluate((select, multiline) => {
                select.selectedOptions[0].textContent = multiline ? 'Status '.repeat(22) : 'Status';
                select.scrollIntoView({ block: 'center' });
            }, wrapped);
            const box = await sort.boundingBox();
            const clip = { x: Math.round(box.x) - 6, y: Math.round(box.y) - 6, width: Math.round(box.width) + 12, height: Math.round(box.height) + 12 };
            const path = process.env.TABLE_PROOF && `${process.env.TABLE_PROOF}-${width}-${await page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')}-${dense}-${wrapped}.png`;
            const png = await page.screenshot({ clip, path, animations: 'disabled' });
            const { offset, edges, height } = await page.evaluate(async bytes => {
                const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)], { type: 'image/png' }));
                const { width: w, height: h } = bitmap;
                const canvas = document.createElement('canvas');
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(bitmap, 0, 0);
                const pixel = (x, y) => [...ctx.getImageData(Math.floor(x), Math.floor(y), 1, 1).data];
                const edges = [[w / 2, 5], [w / 2, h - 6], [5, h / 2], [w - 6, h / 2]].map(([x, y]) => pixel(x, y));
                const ground = pixel(12, 10);
                const rows = [];
                for (let y = 10; y < h - 10; y++) {
                    for (let x = 14; x < w - 45; x++) {
                        if (pixel(x, y).some((value, i) => Math.abs(value - ground[i]) > 80)) {
                            rows.push(y);
                            break;
                        }
                    }
                }
                return { offset: (rows[0] + rows.at(-1) + 1 - h) / 2, edges, height: rows.at(-1) - rows[0] };
            }, [...png]);
            expect.soft(Math.abs(offset)).toBeLessThanOrEqual(1);
            expect.soft(height > 20).toBe(wrapped);
            for (const edge of edges) {
                expect.soft(`rgb(${edge.slice(0, 3).join(', ')})`).toBe(focus);
            }
        }
    }
    expect([...problems, ...failures]).toEqual([]);
});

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

test('dense tables reduce cell padding while preserving native headers', { tag: '@any-theme' }, async ({ page }) => {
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
    await page.reload({ waitUntil: 'load' });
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

test('gallery totals table pins its total row, opens header help, and pages with Load more', async ({ page }) => {
    const problems = await openGallery(page);
    const isPhone = page.viewportSize().width < 768;
    const view = page.locator('#table [data-gallery-totals-table]');
    await expect(view).toBeVisible();
    const totalRow = view.locator('tbody[data-table-total] tr.table__total');
    const dataRows = view.locator('tbody[data-table-body] tr');
    const turnsColumn = 2;
    const sumTurns = async () => (await dataRows.evaluateAll((rows, index) =>
        rows.map((row) => Number(row.children[index].textContent.replace(/\D/g, ''))), turnsColumn)).reduce((a, b) => a + b, 0);
    const totalTurns = async () => Number((await totalRow.locator(':scope > *').nth(turnsColumn).textContent()).replace(/\D/g, ''));

    await expect(totalRow).toHaveCount(1);
    await expect(totalRow.locator('th[scope="row"]')).toHaveText('Total');
    await expect(dataRows).toHaveCount(6);
    expect(await totalTurns()).toBe(await sumTurns());

    const loadMore = view.getByRole('button', { name: 'Load more' });
    const status = view.locator('[data-table-load-more-text]');
    const hint = view.locator('[data-table-load-more-hint]');
    await expect(status).toHaveText('6 tasks loaded');
    await expect(hint).toBeHidden();
    const frameBox = await view.locator('[data-table-frame]').boundingBox();
    const moreBox = await loadMore.boundingBox();
    expect(moreBox.y).toBeGreaterThan(frameBox.y + frameBox.height);
    expect(Math.abs((moreBox.x + moreBox.width) - (frameBox.x + frameBox.width))).toBeLessThan(2);

    await loadMore.click();
    await expect(status).toHaveText('Loading more tasks…');
    await expect(loadMore).toHaveAttribute('aria-busy', 'true');
    await expect(status).toHaveText('12 tasks loaded');
    await expect(dataRows).toHaveCount(12);
    await loadMore.click();
    await expect(status).toHaveText('All 15 tasks loaded');
    await expect(dataRows).toHaveCount(15);
    await expect(loadMore).toHaveAttribute('aria-disabled', 'true');
    await expect(hint).toBeVisible();
    await expect(hint).toHaveText('This is the last page.');
    await expect(loadMore).toHaveAttribute('aria-describedby', await hint.getAttribute('id'));
    await loadMore.focus();
    await expect(loadMore).toBeFocused();
    expect(await totalTurns()).toBe(await sumTurns());

    await view.getByRole('searchbox', { name: 'Filter tasks' }).fill('active');
    await expect(view.locator('[data-table-count]')).toHaveText(/^\d+ of 15 tasks$/);
    expect(await totalTurns()).toBe(await sumTurns());
    await view.getByRole('searchbox', { name: 'Filter tasks' }).fill('');
    expect(await page.evaluate(() => location.hash)).not.toContain('q=');

    if (isPhone) {
        await expect(view).toHaveAttribute('data-table-cards', '');
        await expect(totalRow.locator('th')).toHaveCSS('position', 'static');
        await expect(totalRow.locator('td').first()).toBeHidden();
        const firstCard = await view.locator('tbody tr').first().evaluate((row) => row.classList.contains('table__total'));
        expect(firstCard).toBe(true);
        // The total card is a summary, so hovering it changes nothing.
        const before = await styles(totalRow, ['background-color']);
        await totalRow.locator('th').hover();
        expect(await styles(totalRow, ['background-color'])).toEqual(before);
    }
    else {
        await expect(view).not.toHaveAttribute('data-table-cards', '');
        await expect(totalRow.locator('th')).toHaveCSS('position', 'sticky');
        await expect(totalRow.locator('th')).toHaveCSS('box-shadow', /inset/);

        // Scroll the table under the sticky header: the total row stays directly below it.
        const head = view.locator('thead th').first();
        await page.evaluate((y) => window.scrollBy(0, y), (await view.locator('table').boundingBox()).y + 200);
        await expect.poll(async () => {
            const headBox = await head.boundingBox();
            const totalBox = await totalRow.locator('th').boundingBox();
            return Math.abs(totalBox.y - (headBox.y + headBox.height));
        }).toBeLessThan(1.5);
        const headBox = await head.boundingBox();
        const tableBox = await view.locator('table').boundingBox();
        expect(headBox.y).toBeGreaterThan(tableBox.y + 100);
        await page.evaluate(() => window.scrollTo(0, 0));

        await expect(view.getByRole('link', { name: 'Help for Tokens' })).toHaveAttribute('href', '#table-tokens-help');
        await expect(view.locator('thead').getByRole('link', { name: 'Status' })).toHaveAttribute('href', '#table-status-help');
        const statusSort = view.getByRole('button', { name: 'Sort by Status' });
        await statusSort.click();
        await expect(view.locator('th[data-table-state-sort-col="status"]')).toHaveAttribute('aria-sort', 'ascending');
        const small = await smallTargets(page, '#table [data-gallery-totals-table] thead :is(.table__help, .table__sort--beside, a.table__head-label)');
        expect(small.count).toBe(6);
        expect(small.small).toEqual([]);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(problems).toEqual([]);
});

/**
 * Measure the inline start and end of an element's text with a text range, not the element box.
 * @param {import('@playwright/test').Locator} locator element holding the text
 * @returns {Promise<{left: number, right: number, top: number, bottom: number}>} the text box
 */
function textBox(locator) {
    return locator.evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        const box = range.getBoundingClientRect();
        return { left: box.left, right: box.right, top: box.top, bottom: box.bottom };
    });
}

test('gallery totals table puts header help on the end edge, after the label, and opens it under the label', async ({ page }) => {
    test.skip(page.viewportSize().width < 768, 'Card mode hides the column headers.');
    const problems = await openGallery(page);
    const view = page.locator('#table [data-gallery-totals-table]');
    await expect(view).toBeVisible();
    const header = (key) => view.locator(`th[data-table-state-sort-col="${key}"]`);
    const cellEnd = (index) => view.locator('tbody[data-table-body] tr').first().locator(':scope > *').nth(index);
    const glyphInset = parseFloat(await tokenLength(page, '--target-glyph-inset'));
    const space4 = parseFloat(await tokenLength(page, '--space-4'));

    // Every help control follows its column name in Tab order.
    for (const [key, name, label] of [['turns', 'Help for Turns', 'Turns'], ['tokens', 'Help for Tokens', 'Tokens']]) {
        await header(key).getByRole('button', { name: label, exact: true }).focus();
        await page.keyboard.press('Tab');
        await expect(header(key).getByRole(key === 'turns' ? 'button' : 'link', { name })).toBeFocused();
    }

    // Help glyphs end where the cell text ends, on the header cell's end edge.
    for (const key of ['turns', 'tokens']) {
        const help = header(key).locator('.table__help');
        const [cell, glyph] = await Promise.all([header(key).boundingBox(), help.locator('svg').boundingBox()]);
        expect(Math.abs(glyph.x + glyph.width - (cell.x + cell.width - space4)), `${key} help glyph end`).toBeLessThanOrEqual(1);
        const box = await help.boundingBox();
        expect(Math.abs(box.x + box.width - (cell.x + cell.width - space4 + glyphInset)), `${key} help target end`).toBeLessThanOrEqual(1);
    }

    // A numeric label link ends where the cell numbers end, its sort button before it.
    const minutesLink = header('minutes').getByRole('link', { name: 'Minutes' });
    const minutesSort = header('minutes').getByRole('button', { name: 'Sort by Minutes' });
    expect((await minutesSort.boundingBox()).x).toBeLessThan((await minutesLink.boundingBox()).x);
    expect(Math.abs((await textBox(minutesLink)).right - (await textBox(cellEnd(3))).right)).toBeLessThanOrEqual(1);
    // A text label link starts where the cell text starts and keeps a 44 px target with an inset focus glow.
    const statusLink = header('status').getByRole('link', { name: 'Status' });
    expect(Math.abs((await textBox(statusLink)).left - ((await header('status').boundingBox()).x + space4))).toBeLessThanOrEqual(1);
    expectRing(await ring(statusLink), await tokenColor(page, '--color-focus'), 'header label link', { inset: true });
    expectRing(await ring(header('tokens').getByRole('link', { name: 'Help for Tokens' })), await tokenColor(page, '--color-focus'), 'header help link', { inset: true });

    // Icon-only header controls name themselves in label tooltips on hover.
    for (const [control, name] of [[header('tokens').getByRole('link', { name: 'Help for Tokens' }), 'Help for Tokens'], [header('status').getByRole('button', { name: 'Sort by Status' }), 'Sort by Status']]) {
        await control.hover();
        const labelTip = page.locator('.tooltip--label:visible').filter({ hasText: name });
        await expect(labelTip).toHaveCount(1);
        await expectAnchored(page, control, labelTip);
    }
    await page.mouse.move(0, 0);

    // Hover previews the help in a tooltip; a click opens it inline under the label instead.
    const turns = header('turns');
    const help = turns.getByRole('button', { name: 'Help for Turns' });
    const inline = turns.locator('.table__head-help');
    await help.hover();
    const tooltip = page.locator(`#${(await help.getAttribute('aria-describedby')).split(' ').find((id) => id.startsWith('tooltip-'))}`);
    await expect(tooltip).toBeVisible();
    await expect(tooltip).toHaveText('Agent turns the task took, across every session.');
    await expectAnchored(page, help, tooltip);
    const headBefore = await turns.boundingBox();
    const columnWidth = headBefore.width;
    await help.click();
    await expect(tooltip).toBeHidden();
    await expect(help).toHaveAttribute('aria-expanded', 'true');
    await expect(inline).toBeVisible();
    await expect(inline).toHaveText('Agent turns the task took, across every session.');
    await expect(help).toHaveAttribute('aria-controls', await inline.getAttribute('id'));
    const [labelBox, inlineBox, inlineText] = await Promise.all([
        turns.getByRole('button', { name: 'Turns', exact: true }).boundingBox(), inline.boundingBox(), textBox(inline)
    ]);
    expect(Math.abs(inlineBox.y - (labelBox.y + labelBox.height))).toBeLessThanOrEqual(1);
    // Numeric labels end-align, so their inline help ends on the same edge as the column numbers.
    expect(Math.abs(inlineText.right - (headBefore.x + headBefore.width - space4))).toBeLessThanOrEqual(1);
    await expect(inline).toHaveCSS('text-align', 'end');
    expect(inlineBox.x + inlineBox.width).toBeLessThanOrEqual(headBefore.x + headBefore.width + 0.5);
    expect(Math.abs((await turns.boundingBox()).width - columnWidth)).toBeLessThanOrEqual(1);
    await page.mouse.move(0, 0);
    await help.blur();
    await expect(inline).toBeVisible();

    // The sticky total row follows the taller header, and both keep a divider below them.
    const totalCell = view.locator('tbody[data-table-total] th');
    await page.evaluate((y) => window.scrollBy(0, y), (await view.locator('table').boundingBox()).y + 150);
    await expect.poll(async () => {
        const [head, total] = await Promise.all([turns.boundingBox(), totalCell.boundingBox()]);
        return Math.abs(total.y - (head.y + head.height));
    }).toBeLessThan(1.5);
    expect((await turns.boundingBox()).height).toBeGreaterThan(headBefore.height + 10);
    expect((await styles(turns, ['box-shadow']))['box-shadow']).toMatch(/inset/);
    const [headLayer, totalLayer] = await Promise.all([
        styles(turns, ['z-index']), styles(totalCell, ['z-index'])
    ]);
    expect(Number(headLayer['z-index'])).toBeGreaterThan(Number(totalLayer['z-index']));
    await page.evaluate(() => window.scrollTo(0, 0));

    await help.click();
    await expect(inline).toBeHidden();
    await expect(help).toHaveAttribute('aria-expanded', 'false');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(problems).toEqual([]);
});

test('gallery totals cards show column help beside its label in the first card only, opening under the label', { tag: '@any-theme' }, async ({ page }) => {
    test.skip(page.viewportSize().width >= 768, 'Table mode shows column help in the headers.');
    const problems = await openGallery(page);
    const view = page.locator('#table [data-gallery-totals-table]');
    await view.scrollIntoViewIfNeeded();
    await expect(view).toHaveAttribute('data-table-cards', '');
    const totalCard = view.locator('tbody[data-table-total] tr');
    const laterCards = view.locator('tbody[data-table-body] tr');
    const turnsCell = totalCard.locator(':scope > *').nth(2);
    const label = turnsCell.locator('[data-table-card-label]');
    const help = turnsCell.getByRole('button', { name: 'Help for Turns' });
    const inline = turnsCell.locator('.table__card-help');

    await expect(label).toBeVisible();
    await expect(help).toBeVisible();
    const helpBox = await help.boundingBox();
    expect(helpBox.width).toBeGreaterThanOrEqual(44);
    expect(helpBox.height).toBeGreaterThanOrEqual(44);
    // The help button sits right after the label text, and the value stays on the label's line.
    const labelText = await textBox(label.locator('[data-table-card-label-text]'));
    expect(helpBox.x - labelText.right).toBeLessThanOrEqual(12);
    const valueText = await turnsCell.evaluate((cell) => {
        const node = [...cell.childNodes].find((child) => child.nodeType === Node.TEXT_NODE && child.textContent.trim());
        const range = document.createRange();
        range.selectNodeContents(node);
        const box = range.getBoundingClientRect();
        return { top: box.top, bottom: box.bottom, right: box.right };
    });
    expect(Math.abs((valueText.top + valueText.bottom) / 2 - (labelText.top + labelText.bottom) / 2)).toBeLessThanOrEqual(2);
    expect(Math.abs(valueText.right - ((await turnsCell.boundingBox()).x + (await turnsCell.boundingBox()).width))).toBeLessThanOrEqual(1);

    // Hover previews the help in a tooltip first; a tap opens it inline under the Turns label.
    await help.hover();
    const tooltip = page.locator(`#${(await help.getAttribute('aria-describedby')).split(' ').find((id) => id.startsWith('tooltip-'))}`);
    await expect(tooltip).toBeVisible();
    await expectAnchored(page, help, tooltip);
    await help.click();
    await expect(tooltip).toBeHidden();
    await expect(help).toHaveAttribute('aria-expanded', 'true');
    await expect(inline).toBeVisible();
    await expect(inline).toHaveText('Agent turns the task took, across every session.');
    const [labelBox, inlineBox, inlineText, cellBox] = await Promise.all([
        label.boundingBox(), inline.boundingBox(), textBox(inline), turnsCell.boundingBox()
    ]);
    expect(inlineBox.y).toBeGreaterThanOrEqual(labelBox.y + labelBox.height - 1);
    expect(inlineBox.y - (labelBox.y + labelBox.height)).toBeLessThanOrEqual(8);
    expect(Math.abs(inlineText.left - cellBox.x)).toBeLessThanOrEqual(1);
    expect(inlineBox.x + inlineBox.width).toBeLessThanOrEqual(cellBox.x + cellBox.width + 0.5);

    // Help links become the field label's link: Tokens in the total card, Status in the first data card.
    await expect(totalCard.getByRole('link', { name: 'Tokens', exact: true })).toHaveAttribute('href', '#table-tokens-help');
    await expect(laterCards.first().getByRole('link', { name: 'Status', exact: true })).toHaveAttribute('href', '#table-status-help');
    await expect(totalCard.getByRole('link', { name: 'Minutes', exact: true })).toHaveAttribute('href', '#table-minutes-help');
    // Later cards stay plain.
    await expect(laterCards.locator('.table__help')).toHaveCount(0);
    await expect(laterCards.nth(1).locator('[data-table-card-label]')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

    await help.click();
    await expect(inline).toBeHidden();
    expect(problems).toEqual([]);
});

test('card labels give short links full targets, label the first card title, and wrap under 200% text with spacing', { tag: '@any-theme' }, async ({ page }) => {
    test.skip(page.viewportSize().width >= 768, 'Table mode shows column help in the headers.');
    const problems = await openGallery(page);
    await page.evaluate(async () => {
        const { createTable } = await import(new URL('../js/table.js', location.href).href);
        const table = createTable(document, {
            idPrefix: 'card-edges',
            caption: 'Card label edges',
            noun: ['run', 'runs'],
            filterLabel: 'Filter runs',
            urlState: false,
            columns: [
                { key: 'name', label: 'Task', type: 'text', help: 'Task identifier help.' },
                { key: 'id', label: 'ID', type: 'number', numeric: true, href: '#id-help' },
                { key: 'pct', label: '%', type: 'number', numeric: true, href: '#pct-help' },
                { key: 'duration', label: 'Response duration', type: 'number', numeric: true, help: 'Seconds to first reply.' },
                { key: 'billable', label: 'Billable minutes', type: 'number', numeric: true, href: '#billable-help' },
                { key: 'env', label: 'Execution environment', type: 'text', help: 'Where the run executed.' }
            ],
            rows: [
                { name: 'Alpha', id: 49, pct: 12, duration: 3, billable: 14, env: 'Linux' },
                { name: 'Beta', id: 7, pct: 100, duration: 12, billable: 2, env: 'macOS' }
            ],
            defaultSort: 'name'
        });
        table.element.setAttribute('data-card-edges-table', '');
        document.querySelector('#table').append(table.element);
    });
    const view = page.locator('[data-card-edges-table]');
    await view.scrollIntoViewIfNeeded();
    await expect(view).toHaveAttribute('data-table-cards', '');
    const cards = view.locator('tbody[data-table-body] tr');

    // Short label links reach the 44 px target in both directions.
    for (const name of ['ID', '%']) {
        const box = await cards.first().getByRole('link', { name, exact: true }).boundingBox();
        expect(box.width, `${name} card link width`).toBeGreaterThanOrEqual(44);
        expect(box.height, `${name} card link height`).toBeGreaterThanOrEqual(44);
    }

    // Column 0 help labels the first data card's title, and later titles stay plain.
    const taskHelp = cards.first().locator('th[scope="row"]').getByRole('button', { name: 'Help for Task' });
    await expect(taskHelp).toBeVisible();
    await expect(cards.nth(1).locator('th[scope="row"] [data-table-card-label]')).toHaveCount(0);
    await taskHelp.click();
    await expect(cards.first().locator('th[scope="row"] .table__card-help')).toHaveText('Task identifier help.');
    // The help opens right under the Task label, before the title in both layout and DOM order.
    const order = await cards.first().locator('th[scope="row"]').evaluate((cell) => {
        const label = cell.querySelector('[data-table-card-label]').getBoundingClientRect();
        const help = cell.querySelector('.table__card-help').getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents([...cell.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim()));
        const title = range.getBoundingClientRect();
        return {
            gap: help.top - label.bottom,
            titleBelow: title.top - help.bottom,
            sequence: [...cell.childNodes].map((node) => node.nodeType === Node.TEXT_NODE ? node.textContent.trim() : node.className)
        };
    });
    expect(order.gap, 'help gap under the label').toBeGreaterThanOrEqual(0);
    expect(order.gap, 'help gap under the label').toBeLessThanOrEqual(8);
    expect(order.titleBelow, 'title below the help').toBeGreaterThanOrEqual(0);
    expect(order.sequence).toEqual(['table__card-label', 'table__card-help', 'Alpha']);

    // At 320 px with 200% text and WCAG text spacing, multi-word labels wrap and keep their help inside the card.
    await page.setViewportSize({ width: 320, height: 800 });
    await page.addStyleTag({ content: `${TEXT_200}\n${TEXT_SPACING}` });
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await expect(view).toHaveAttribute('data-table-cards', '');
    const escapes = await view.locator('[data-table-card-label]').evaluateAll((labels) => labels.flatMap((label) => {
        const cell = label.closest('th, td').getBoundingClientRect();
        return [label, ...label.querySelectorAll('*')].flatMap((node) => {
            const box = node.getBoundingClientRect();
            const name = node.getAttribute('aria-label') ?? node.textContent.trim();
            return box.right > cell.right + 0.5 || box.left < cell.left - 0.5 || box.right > innerWidth
                ? [`${name}: ${box.left}-${box.right} outside ${cell.left}-${cell.right}`]
                : [];
        });
    }));
    expect(escapes).toEqual([]);
    expect(await escapingText(view)).toEqual([]);
    expect(problems).toEqual([]);
});

test('non-sortable data columns keep card labels and help without overlapping the row actions', { tag: '@any-theme' }, async ({ page }) => {
    test.skip(page.viewportSize().width >= 768, 'Table mode shows column help in the headers.');
    const problems = await openGallery(page);
    await page.evaluate(async () => {
        const { createTable } = await import(new URL('../js/table.js', location.href).href);
        const table = createTable(document, {
            idPrefix: 'non-sortable',
            caption: 'Non-sortable data columns',
            noun: ['row', 'rows'],
            filterLabel: 'Filter rows',
            urlState: false,
            columns: [
                { key: 'name', label: 'Name', type: 'text', help: 'Row name help.' },
                { key: 'id', label: 'ID', type: 'number', numeric: true, href: '#id-help' },
                { key: 'count', label: '#', type: 'number', numeric: true, sortable: false, href: '#count-help' },
                { key: 'note', label: 'Note', type: 'text', sortable: false, help: 'Notes column help.' },
                { key: 'actions', label: 'Actions', sortable: false }
            ],
            rows: [
                { name: 'First', id: 49, count: 3, note: 'First note' },
                { name: 'Second', id: 7, count: 11, note: 'Second note' }
            ],
            renderCell: (row, column, { document: doc }) => {
                if (column.key !== 'actions') {
                    return row[column.key];
                }
                const button = doc.createElement('button');
                button.className = 'button button--secondary';
                button.type = 'button';
                button.textContent = 'Inspect';
                return button;
            },
            defaultSort: 'name'
        });
        table.element.setAttribute('data-non-sortable-table', '');
        document.querySelector('#table').append(table.element);
    });
    const view = page.locator('[data-non-sortable-table]');
    await view.scrollIntoViewIfNeeded();
    await expect(view).toHaveAttribute('data-table-cards', '');
    const cards = view.locator('tbody[data-table-body] tr');

    // The first card labels both non-sortable data fields with their help.
    await expect(cards.first().getByRole('link', { name: '#', exact: true })).toHaveAttribute('href', '#count-help');
    const noteHelp = cards.first().getByRole('button', { name: 'Help for Note' });
    await expect(noteHelp).toBeVisible();
    await noteHelp.click();
    await expect(cards.first().locator('.table__card-help', { hasText: 'Notes column help.' })).toBeVisible();
    await expect(cards.nth(1).locator('[data-table-card-label]')).toHaveCount(0);
    await expect(cards.nth(1).locator('td[data-label="#"]')).toBeVisible();
    await expect(cards.nth(1).locator('td[data-label="Note"]')).toBeVisible();

    // No two cells of a card paint over each other.
    const overlaps = await cards.evaluateAll((rows) => rows.flatMap((row) => {
        const boxes = [...row.children].filter((cell) => cell.getClientRects().length > 0)
            .map((cell) => ({ name: cell.getAttribute('data-label') ?? cell.tagName, box: cell.getBoundingClientRect() }));
        return boxes.flatMap((a, i) => boxes.slice(i + 1).flatMap((b) => {
            const width = Math.min(a.box.right, b.box.right) - Math.max(a.box.left, b.box.left);
            const height = Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top);
            return width > 0.5 && height > 0.5 ? [`${a.name} overlaps ${b.name}`] : [];
        }));
    }));
    expect(overlaps).toEqual([]);
    expect(await escapingText(view)).toEqual([]);
    expect(problems).toEqual([]);
});

test('short numeric header label links end where their column numbers end, and numeric inline help ends there too', { tag: '@any-theme' }, async ({ page }) => {
    test.skip(page.viewportSize().width < 768, 'Card mode hides the column headers.');
    const problems = await openGallery(page);
    await page.evaluate(async () => {
        const { createTable } = await import(new URL('../js/table.js', location.href).href);
        const table = createTable(document, {
            idPrefix: 'short-numeric',
            caption: 'Short numeric links',
            noun: ['row', 'rows'],
            filterLabel: 'Filter rows',
            urlState: false,
            columns: [
                { key: 'name', label: 'Name', type: 'text' },
                { key: 'id', label: 'ID', type: 'number', numeric: true, href: '#id-help' },
                { key: 'count', label: '#', type: 'number', numeric: true, sortable: false, href: '#count-help' },
                { key: 'pct', label: '%', type: 'number', numeric: true, href: '#pct-help' },
                { key: 'turns', label: 'Turns', type: 'number', numeric: true, help: 'Total turns taken.' }
            ],
            rows: [
                { name: 'Alpha', id: 49, count: 3, pct: 12, turns: 7 },
                { name: 'Beta', id: 7, count: 11, pct: 100, turns: 42 }
            ],
            defaultSort: 'name'
        });
        table.element.setAttribute('data-short-numeric-table', '');
        document.querySelector('#table').append(table.element);
    });
    const view = page.locator('[data-short-numeric-table]');
    await view.scrollIntoViewIfNeeded();
    const header = (index) => view.locator('thead th').nth(index);
    const cells = (index) => view.locator('tbody[data-table-body] tr').locator(`:scope > :nth-child(${index + 1})`);

    for (const [index, name] of [[1, 'ID'], [2, '#'], [3, '%']]) {
        const link = header(index).getByRole('link', { name, exact: true });
        const box = await link.boundingBox();
        expect(box.width, `${name} target width`).toBeGreaterThanOrEqual(44);
        const linkEnd = (await textBox(link)).right;
        for (const cell of await cells(index).all()) {
            expect(Math.abs(linkEnd - (await textBox(cell)).right), `${name} label end`).toBeLessThanOrEqual(1);
        }
    }

    const space4 = parseFloat(await tokenLength(page, '--space-4'));
    const turns = header(4);
    const cell = await turns.boundingBox();
    await turns.getByRole('button', { name: 'Help for Turns' }).click();
    const inline = turns.locator('.table__head-help');
    await expect(inline).toBeVisible();
    expect(Math.abs((await textBox(inline)).right - (cell.x + cell.width - space4))).toBeLessThanOrEqual(1);
    expect(problems).toEqual([]);
});

test('downloads the gallery sortable table CSV matching visible column labels with Actions excluded, row-header column 0 kept, and array rows unshifted', { tag: '@any-theme' }, async ({ page }) => {
    const problems = await openGallery(page);
    const view = page.locator('#table [data-gallery-sortable-table]');
    await expect(view).toBeVisible();

    const headerDescriptors = await view.locator('thead th').evaluateAll((headers) => headers.map((th) => ({
        key: th.getAttribute('data-table-state-sort-col') ?? th.textContent.trim().toLowerCase(),
        label: th.textContent.trim(),
        sortable: th.hasAttribute('data-table-state-sort-col')
    })));
    const visibleDataLabels = headerDescriptors
        .filter((col) => col.label !== 'Actions')
        .map((col) => col.label);

    const galleryDownload = page.waitForEvent('download');
    await page.evaluate(async (cols) => {
        const [{ formatTableCsv }, { downloadBlob }] = await Promise.all([
            import(new URL('../js/table.js', location.href).href),
            import(new URL('../js/file-download.js', location.href).href)
        ]);
        const viewEl = document.querySelector('#table [data-gallery-sortable-table]');
        const rows = [...viewEl.querySelectorAll('tbody tr')].map((tr) => [...tr.children].map((cell) => {
            const time = cell.querySelector('time[datetime]');
            return time ? time.getAttribute('datetime') : cell.textContent.trim();
        }));
        const csv = formatTableCsv(cols, rows);
        downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'gallery-sessions.csv');
    }, headerDescriptors);
    const galleryFile = await galleryDownload;
    expect(galleryFile.suggestedFilename()).toBe('gallery-sessions.csv');
    const galleryLines = (await readFile(await galleryFile.path(), 'utf8')).trim().split(/\r?\n/);
    expect(galleryLines[0]).toBe(visibleDataLabels.join(','));
    expect(galleryLines).toHaveLength(13);
    expect(galleryLines[1]).not.toContain('Open log');

    // A non-sortable row-header column 0 stays in CSV and omitting a middle Actions column does not shift array rows.
    const regressionDownload = page.waitForEvent('download');
    await page.evaluate(async () => {
        const [{ createTable, formatTableCsv }, { downloadBlob }] = await Promise.all([
            import(new URL('../js/table.js', location.href).href),
            import(new URL('../js/file-download.js', location.href).href)
        ]);
        const cols = [
            { key: 'col0', label: 'Col0', sortable: false },
            { key: 'act', label: 'Actions', sortable: false },
            { key: 'b', label: 'B', type: 'text' }
        ];
        const table = createTable(document, {
            idPrefix: 'csv-regression',
            caption: 'CSV regression table',
            urlState: false,
            columns: cols,
            rows: [{ col0: 'valA', act: 'Stop', b: 'valB' }]
        });
        table.element.setAttribute('data-csv-regression-table', '');
        document.querySelector('#table').append(table.element);
        const csv = `${table.toCsv()}---\r\n${formatTableCsv(cols, [['valA', 'Stop', 'valB']])}`;
        downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'regression.csv');
    });
    const regressionFile = await regressionDownload;
    await expect(page.locator('[data-csv-regression-table] tbody tr th[scope="row"]')).toHaveText('valA');
    const [objectCsv, arrayCsv] = (await readFile(await regressionFile.path(), 'utf8')).split('---\r\n');
    expect(objectCsv).toBe('Col0,B\r\nvalA,valB\r\n');
    expect(arrayCsv).toBe('Col0,B\r\nvalA,valB\r\n');
    expect(problems).toEqual([]);
});
