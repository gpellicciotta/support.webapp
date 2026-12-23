// Browser checks of docs/design/ui-wireframes.html, opened as a file and over http from the repository root.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';
import { contentType, resolveRequest } from '../../scripts/serve.mjs';
import { TEXT_200, TEXT_SPACING, brokenWords, enlargeText, escapingText, midWordBreaks, squeezedChipButtons } from './gallery-helpers.js';

const repoRoot = fileURLToPath(new URL('../..', import.meta.url));
const pagePath = fileURLToPath(new URL('../../docs/design/ui-wireframes.html', import.meta.url));
const screens = ['wf-table', 'wf-list-map', 'wf-actions-menu', 'wf-steady-refresh', 'wf-chip-combo'];

// Serves the whole repository, as a static host of the docs would, so the page's ../../src links resolve.
let server;
let httpBase;

test.beforeAll(async () => {
    server = createServer(async (request, response) => {
        const path = resolveRequest(repoRoot, request.url);
        try {
            const body = await readFile(path);
            response.writeHead(200, { 'Content-Type': contentType(path) }).end(body);
        }
        catch {
            response.writeHead(404).end();
        }
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    httpBase = `http://127.0.0.1:${server.address().port}`;
});

test.afterAll(async () => {
    await new Promise(resolve => server.close(resolve));
});

function trackErrors(page) {
    const errors = [];
    page.on('console', message => {
        if (message.type() === 'error') {
            errors.push(message.text());
        }
    });
    page.on('pageerror', error => errors.push(error.message));
    page.on('requestfailed', request => errors.push(`failed ${request.url()}`));
    page.on('response', response => {
        if (response.status() >= 400) {
            errors.push(`${response.status()} ${response.url()}`);
        }
    });
    return errors;
}

const origins = {
    file: () => pathToFileURL(pagePath).href,
    http: () => `${httpBase}/docs/design/ui-wireframes.html`
};

for (const [origin, url] of Object.entries(origins)) {
    for (const theme of ['light', 'dark']) {
        test(`shows every screen in the ${theme} theme over ${origin}`, async ({ page }, testInfo) => {
            const errors = trackErrors(page);
            await page.goto(`${url()}?theme=${theme}`);
            await page.waitForLoadState('networkidle');
            await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
            await expect(page.locator('#wireframe-theme')).toHaveValue(theme);
            await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
            for (const id of screens) {
                await expect(page.locator(`#${id}`)).toBeVisible();
                await expect(page.locator(`#${id}-title`)).toBeVisible();
                await expect(page.locator(`nav.wireframe-index a[href="#${id}"]`)).toBeVisible();
            }
            // The neutral look's tokens reached the page, so the stylesheet loaded.
            const surface = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--color-surface').trim());
            expect(surface).not.toBe('');
            expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
            await page.screenshot({ path: testInfo.outputPath(`ui-wireframes-${origin}-${theme}.png`), fullPage: true });
            expect(errors).toEqual([]);
        });
    }
}

for (const width of [1280, 390, 320]) {
    test(`keeps the chip combo screen in whole words and in the page at 200% text, at ${width} px`, async ({ page }, testInfo) => {
        const errors = trackErrors(page);
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`${origins.http()}#wf-chip-combo`);
        await page.waitForLoadState('networkidle');
        await enlargeText(page);
        const screen = page.locator('#wf-chip-combo');
        await expect(screen.locator('.chip-combo__message--refusal')).toHaveText('T0105 Draw the review queue is already chosen.');
        await expect(screen.locator('.chip-combo__option:has-text("T0106") .chip-combo__option-value')).toHaveCount(0);
        // The list shows the option whose value line it hides, without scrolling it out of view.
        const hidden = await screen.locator('.chip-combo__option:has-text("T0106")').evaluate((option) => {
            const list = option.closest('.chip-combo__listbox').getBoundingClientRect();
            const own = option.getBoundingClientRect();
            return own.top < list.top - 0.5 || own.bottom > list.bottom + 0.5;
        });
        expect(hidden, 'T0106 sits outside its list').toBe(false);
        expect(await brokenWords(screen.locator('.chip-combo__chip-label, .chip-combo__option-label, .chip-combo__option-value, .chip-combo__message'))).toEqual([]);
        expect(await squeezedChipButtons(screen.locator('.chip-combo__chip'))).toEqual([]);
        // Every remove and move button stays inside its chip and inside the viewport.
        await expect(screen.locator('.chip-combo__chip .chip__remove')).not.toHaveCount(0);
        await expect(screen.locator('.chip-combo__chip .chip-combo__move')).not.toHaveCount(0);
        const escapedButtons = await screen.locator('.chip-combo__chip .chip__remove, .chip-combo__chip .chip-combo__move').evaluateAll((buttons) => buttons.flatMap((button) => {
            const chip = button.closest('.chip-combo__chip').getBoundingClientRect();
            const box = button.getBoundingClientRect();
            const name = button.getAttribute('aria-label') ?? button.className;
            const visible = button.checkVisibility();
            const outsideChip = box.left < chip.left - 0.5 || box.right > chip.right + 0.5 || box.top < chip.top - 0.5 || box.bottom > chip.bottom + 0.5;
            const outsideViewport = box.left < -0.5 || box.right > window.innerWidth + 0.5;
            return !visible || outsideChip || outsideViewport
                ? [{ name, visible, outsideChip, outsideViewport }]
                : [];
        }));
        expect(escapedButtons).toEqual([]);
        // The reorderable Agents use stacks its chips one per row at full width, with Move up and Move down buttons.
        const agents = screen.locator('.chip-combo__chips--stacked');
        await expect(agents).toHaveCount(1);
        await expect(agents.getByRole('button', { name: 'Move claude-code up' })).toBeDisabled();
        await expect(agents.getByRole('button', { name: 'Move gemini down' })).toBeDisabled();
        await expect(agents.getByRole('button', { name: 'Move codex up' })).toBeEnabled();
        const rows = await agents.evaluate((list) => {
            const box = list.getBoundingClientRect();
            return [...list.children].map((chip) => chip.getBoundingClientRect())
                .map((own, at, all) => Math.abs(own.left - box.left) < 0.5 && Math.abs(own.right - box.right) < 0.5 && (at === 0 || own.top >= all[at - 1].bottom - 0.5));
        });
        expect(rows).toEqual([true, true, true]);
        await expect(screen.locator('.chip-combo__chips:not(.chip-combo__chips--stacked)')).not.toHaveCount(0);
        // Nothing in the screen reaches past the viewport, so the screen never scrolls the page sideways.
        const outside = await screen.evaluate((root) => [...root.querySelectorAll('*')]
            .filter((node) => node.checkVisibility() && node.getBoundingClientRect().right > window.innerWidth + 0.5)
            .map((node) => `${node.tagName.toLowerCase()}.${node.className.baseVal ?? node.className}`));
        expect(outside).toEqual([]);
        await screen.screenshot({ path: testInfo.outputPath(`wf-chip-combo-${width}-text-200.png`) });
        // Clicking a remove button logs the chip label without overflowing the status line or viewport.
        await screen.locator('.chip-combo__chip .chip__remove').first().click();
        await expect(screen.locator('.wireframe-log')).toContainText('support.webapp#T0367');
        expect(await escapingText(screen)).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        expect(errors).toEqual([]);
    });
}

for (const width of [390, 320]) {
    test(`wraps every screen's text only between words at ${width} px with 200% text and text spacing`, async ({ page }) => {
        const errors = trackErrors(page);
        await page.setViewportSize({ width, height: 900 });
        await page.goto(origins.http());
        await page.waitForLoadState('networkidle');
        for (const content of [TEXT_200, TEXT_SPACING]) {
            await page.addStyleTag({ content });
            const broken = [];
            for (const id of screens) {
                broken.push(...(await midWordBreaks(page.locator(`#${id}`))).map((entry) => ({ screen: id, ...entry })));
            }
            expect(broken).toEqual([]);
        }
        expect(errors).toEqual([]);
    });
}

for (const width of [390, 320]) {
    for (const [name, styles] of [['200% text', [TEXT_200]], ['200% text and text spacing', [TEXT_200, TEXT_SPACING]]]) {
        test(`keeps every screen's text inside its boxes at ${width} px with ${name}`, async ({ page }) => {
            const errors = trackErrors(page);
            await page.setViewportSize({ width, height: 900 });
            await page.goto(origins.http());
            await page.waitForLoadState('networkidle');
            for (const content of styles) {
                await page.addStyleTag({ content });
            }
            const escaped = [];
            for (const id of screens) {
                escaped.push(...(await escapingText(page.locator(`#${id}`))).map((entry) => ({ screen: id, ...entry })));
            }
            expect(escaped).toEqual([]);
            expect(errors).toEqual([]);
        });
    }
}

test('switches the theme in place and keeps it in the address', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(`${origins.http()}?theme=light#wf-list-map`);
    await page.evaluate(() => window.wireframe.onTheme(theme => {
        window.wireframeThemes = [...(window.wireframeThemes || []), theme];
    }));
    await page.locator('#wireframe-theme').selectOption('dark');
    expect(await page.evaluate(() => window.wireframeThemes)).toEqual(['dark']);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    const url = new URL(page.url());
    expect(url.searchParams.get('theme')).toBe('dark');
    expect(url.hash).toBe('#wf-list-map');
    expect(await page.evaluate(() => window.wireframe.theme)).toBe('dark');
    expect(errors).toEqual([]);
});

test('follows the system theme without a theme parameter', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(origins.http());
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto(origins.http());
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('reloads into the chosen start state and keeps the screen anchor', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(`${origins.http()}#wf-actions-menu`);
    await expect(page.locator('html')).toHaveAttribute('data-wireframe-start', 'filled');
    await Promise.all([page.waitForEvent('load'), page.locator('#wireframe-start').selectOption('error')]);
    await expect(page.locator('html')).toHaveAttribute('data-wireframe-start', 'error');
    await expect(page.locator('#wireframe-start')).toHaveValue('error');
    const url = new URL(page.url());
    expect(url.searchParams.get('start')).toBe('error');
    expect(url.hash).toBe('#wf-actions-menu');
    expect(await page.evaluate(() => window.wireframe.start)).toBe('error');
    await page.goto(`${origins.http()}?start=unknown`);
    expect(await page.evaluate(() => window.wireframe.start)).toBe('filled');
    expect(errors).toEqual([]);
});

test('scopes the shared screen helpers to one section', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(origins.http());
    const result = await page.evaluate(() => {
        const table = window.wireframe.screen('wf-table');
        const menu = window.wireframe.screen('wf-actions-menu');
        const item = window.wireframe.element('p', { className: 'wf-table-note', dataset: { kind: 'example' } }, 'Example ', window.wireframe.element('strong', {}, 'row'));
        table.root.append(item);
        table.say('Sorted by day.');
        let missing = '';
        try {
            window.wireframe.screen('wf-missing');
        }
        catch (error) {
            missing = error.message;
        }
        return {
            root: table.root.id,
            own: table.$('.wf-table-note')?.textContent,
            ownAll: table.$$('.wf-table-note').length,
            other: menu.$('.wf-table-note'),
            kind: item.dataset.kind,
            log: table.root.querySelector('.wireframe-log').textContent,
            otherLog: menu.root.querySelector('.wireframe-log').textContent,
            frozen: Object.isFrozen(window.wireframe),
            missing
        };
    });
    expect(result).toEqual({
        root: 'wf-table',
        own: 'Example row',
        ownAll: 1,
        other: null,
        kind: 'example',
        log: 'Sorted by day.',
        otherLog: '',
        frozen: true,
        missing: 'No wireframe screen #wf-missing.'
    });
    expect(errors).toEqual([]);
});

test('draws the Actions menu more icon as vertical dots matching icon-more', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(`${origins.http()}#wf-actions-menu`);
    const dots = await page.locator('#wf-actions-menu-icon-more circle').evaluateAll(circles => circles.map(circle => ({
        cx: Number(circle.getAttribute('cx')),
        cy: Number(circle.getAttribute('cy')),
        r: Number(circle.getAttribute('r'))
    })));
    expect(dots).toHaveLength(3);
    expect(new Set(dots.map(dot => dot.cx)).size).toBe(1);
    expect(new Set(dots.map(dot => dot.cy)).size).toBe(3);
    const sprite = await readFile(new URL('../../src/looks/neutral/icons.svg', import.meta.url), 'utf8');
    const spriteDots = await page.evaluate(markup => {
        const doc = new DOMParser().parseFromString(markup, 'image/svg+xml');
        return [...doc.querySelectorAll('#icon-more circle')].map(circle => ({
            cx: Number(circle.getAttribute('cx')),
            cy: Number(circle.getAttribute('cy')),
            r: Number(circle.getAttribute('r'))
        }));
    }, sprite);
    expect(dots).toEqual(spriteDots);
    expect(errors).toEqual([]);
});

test('offers no Refresh item in any Actions menu on the page', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(origins.http());
    await page.waitForLoadState('networkidle');
    const checkMenus = async (context) => {
        let checked = 0;
        for (const trigger of await page.locator('button[aria-haspopup="menu"]').all()) {
            const label = await trigger.getAttribute('aria-label') ?? '';
            if (!/\bactions\b/i.test(label) || !(await trigger.isVisible())) {
                continue;
            }
            const menu = page.locator(`#${await trigger.getAttribute('popovertarget')}`);
            await trigger.click();
            await expect(menu, `${context}: ${label}`).toBeVisible();
            const items = await menu.locator('[role^="menuitem"]').allTextContents();
            expect(items.length, `${context}: ${label}`).toBeGreaterThan(0);
            expect(items.filter(text => /\brefresh\b/i.test(text)), `${context}: ${label}`).toEqual([]);
            expect(await menu.evaluate(node => [node.firstElementChild, node.lastElementChild].some(el => el?.getAttribute('role') === 'separator'))).toBe(false);
            await page.keyboard.press('Escape');
            checked++;
        }
        return checked;
    };
    expect(await checkMenus('sessions')).toBeGreaterThan(1);
    for (const place of ['log', 'task', 'portal']) {
        await page.locator(`#wf-actions-menu input[name="wf-actions-menu-place"][value="${place}"]`).check();
        const views = place === 'portal' ? ['sample', 'notes'] : [null];
        for (const view of views) {
            if (view) {
                await page.locator(`#wf-actions-menu .wf-actions-menu-views button[data-view="${view}"]`).click();
            }
            expect(await checkMenus(view ? `portal:${view}` : place)).toBeGreaterThan(0);
        }
    }
    expect(errors).toEqual([]);
});

test('keeps Load earlier and Load more out of every Actions menu and below the lists they page', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(`${origins.http()}#wf-actions-menu`);
    await page.waitForLoadState('networkidle');
    const screen = page.locator('#wf-actions-menu');
    const checkMenus = async (context) => {
        let checked = 0;
        for (const trigger of await screen.locator('button[aria-haspopup="menu"]').all()) {
            const label = await trigger.getAttribute('aria-label') ?? '';
            if (!/\bactions\b/i.test(label) || !(await trigger.isVisible())) {
                continue;
            }
            const menu = screen.locator(`#${await trigger.getAttribute('popovertarget')}`);
            await trigger.click();
            await expect(menu, `${context}: ${label}`).toBeVisible();
            const items = await menu.locator('[role^="menuitem"]').allTextContents();
            expect(items.length, `${context}: ${label}`).toBeGreaterThan(0);
            expect(items.filter(text => /\bload (earlier|more)/i.test(text)), `${context}: ${label}`).toEqual([]);
            expect(await menu.evaluate(node => [node.firstElementChild, node.lastElementChild].some(el => el?.getAttribute('role') === 'separator'))).toBe(false);
            await page.keyboard.press('Escape');
            checked++;
        }
        return checked;
    };
    for (const realm of ['operator', 'reader']) {
        await screen.locator(`input[name="wf-actions-menu-realm"][value="${realm}"]`).check();
        for (const place of ['sessions', 'log', 'task', 'portal']) {
            await screen.locator(`input[name="wf-actions-menu-place"][value="${place}"]`).check();
            const views = place === 'portal' ? ['sample', 'notes'] : [null];
            for (const view of views) {
                if (view) {
                    await screen.locator(`.wf-actions-menu-views button[data-view="${view}"]`).click();
                }
                const label = view ? `${realm}:portal:${view}` : `${realm}:${place}`;
                expect(await checkMenus(label), label).toBeGreaterThan(0);
            }
        }
    }

    // Log page: Load earlier and Load more sit below the log, beside "Page 7 of 7", with visible aria-describedby hints.
    await screen.locator('input[name="wf-actions-menu-realm"][value="operator"]').check();
    await screen.locator('input[name="wf-actions-menu-place"][value="log"]').check();
    const logPlace = screen.locator('.wf-actions-menu-place[data-place="log"]');
    const logList = logPlace.locator('.wf-actions-menu-log');
    const pageLine = logPlace.locator('.wf-actions-menu-page');
    const loadEarlier = logPlace.getByRole('button', { name: 'Load earlier' });
    const loadMore = logPlace.getByRole('button', { name: 'Load more' });
    await expect(pageLine).toContainText('Page 7 of 7');
    await expect(loadEarlier).toBeVisible();
    await expect(loadMore).toBeVisible();
    await expect(loadEarlier).toHaveClass(/\bbutton\b/);
    await expect(loadMore).toHaveClass(/\bbutton\b/);
    const geometry = await Promise.all([logList.boundingBox(), pageLine.boundingBox(), loadEarlier.boundingBox(), loadMore.boundingBox()]);
    const [logBox, pageBox, earlierBox, moreBox] = geometry;
    expect(earlierBox.y).toBeGreaterThanOrEqual(logBox.y + logBox.height - 1);
    expect(moreBox.y).toBeGreaterThanOrEqual(logBox.y + logBox.height - 1);
    expect(moreBox.x + moreBox.width).toBeCloseTo(logBox.x + logBox.width, 0);
    if (page.viewportSize().width >= 768) {
        expect(earlierBox.x).toBeGreaterThan(pageBox.x + pageBox.width);
        expect(Math.abs((pageBox.y + pageBox.height / 2) - (earlierBox.y + earlierBox.height / 2))).toBeLessThanOrEqual(4);
    }
    else {
        expect(earlierBox.y).toBeGreaterThanOrEqual(pageBox.y + pageBox.height - 1);
    }
    await expect(loadEarlier).not.toHaveAttribute('aria-disabled', 'true');
    await expect(loadMore).toHaveAttribute('aria-disabled', 'true');
    await expect(loadMore).not.toHaveAttribute('disabled');
    await loadMore.focus();
    await expect(loadMore).toBeFocused();
    const moreHintId = await loadMore.getAttribute('aria-describedby');
    expect(moreHintId).toBeTruthy();
    const moreHint = screen.locator(`#${moreHintId}`);
    await expect(moreHint).toBeVisible();
    await expect(moreHint).toContainText('This is the last page');
    await loadEarlier.click();
    await expect(screen.locator('.wireframe-log')).toHaveText('Loaded page 6 of 7.');

    // Turning Live on disables both paging buttons with aria-disabled and explains why via aria-describedby.
    await logPlace.locator('.wf-actions-menu-live').check();
    await expect(loadEarlier).toHaveAttribute('aria-disabled', 'true');
    await expect(loadMore).toHaveAttribute('aria-disabled', 'true');
    await expect(loadEarlier).not.toHaveAttribute('disabled');
    await expect(loadMore).not.toHaveAttribute('disabled');
    for (const button of [loadEarlier, loadMore]) {
        await button.focus();
        await expect(button).toBeFocused();
        const hintId = await button.getAttribute('aria-describedby');
        expect(hintId).toBeTruthy();
        const hint = screen.locator(`#${hintId}`);
        await expect(hint).toBeVisible();
        await expect(hint).toContainText('Turn off Live to page');
    }
    await logPlace.locator('.wf-actions-menu-live').uncheck();
    await expect(loadEarlier).not.toHaveAttribute('aria-disabled', 'true');
    await expect(loadMore).toHaveAttribute('aria-disabled', 'true');
    await expect(moreHint).toContainText('This is the last page');

    // Task log tab: Load earlier sits as a button below the execution log entries.
    await screen.locator('input[name="wf-actions-menu-place"][value="task"]').check();
    const taskPlace = screen.locator('.wf-actions-menu-place[data-place="task"]');
    const entries = taskPlace.locator('.wf-actions-menu-entries');
    const taskEarlier = taskPlace.getByRole('button', { name: 'Load earlier' });
    await expect(taskEarlier).toBeVisible();
    await expect(taskEarlier).toHaveClass(/\bbutton\b/);
    const [entriesBox, taskEarlierBox] = await Promise.all([entries.boundingBox(), taskEarlier.boundingBox()]);
    expect(taskEarlierBox.y).toBeGreaterThanOrEqual(entriesBox.y + entriesBox.height - 1);
    await taskEarlier.click();
    await expect(screen.locator('.wireframe-log')).toHaveText('Loaded earlier entries.');

    // Paging controls stay free of mid-word breaks and escaping text at 320 px with 200% text and text spacing.
    await page.setViewportSize({ width: 320, height: 900 });
    await page.addStyleTag({ content: TEXT_200 });
    await page.addStyleTag({ content: TEXT_SPACING });
    await screen.locator('input[name="wf-actions-menu-place"][value="log"]').check();
    for (const target of [logPlace.locator('.wf-actions-menu-log-pager'), logPlace.locator('.wf-actions-menu-paging-hint')]) {
        expect(await midWordBreaks(target), 'log').toEqual([]);
        expect(await escapingText(target), 'log').toEqual([]);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth), 'log').toBeLessThanOrEqual(320);
    await screen.locator('input[name="wf-actions-menu-place"][value="task"]').check();
    const taskPaging = taskPlace.locator('.wf-actions-menu-entries-paging');
    expect(await midWordBreaks(taskPaging), 'task').toEqual([]);
    expect(await escapingText(taskPaging), 'task').toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), 'task').toBeLessThanOrEqual(320);
    expect(errors).toEqual([]);
});
