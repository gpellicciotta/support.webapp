// Browser checks of docs/design/ui-wireframes.html, opened as a file and over http from the repository root.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';
import { contentType, resolveRequest } from '../../scripts/serve.mjs';
import { TEXT_200, TEXT_SPACING, brokenWords, enlargeText, escapingText, expectAnchored, midWordBreaks, squeezedChipButtons } from './gallery-helpers.js';

const repoRoot = fileURLToPath(new URL('../..', import.meta.url));
const pagePath = fileURLToPath(new URL('../../docs/design/ui-wireframes.html', import.meta.url));
const screens = ['wf-table', 'wf-list-map', 'wf-actions-menu', 'wf-steady-refresh', 'wf-chip-combo', 'wf-markdown', 'wf-chat'];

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
    // A navigation aborts requests still in flight, such as a screen's late icon sprite; that is no page error.
    page.on('requestfailed', request => {
        if (request.failure()?.errorText !== 'net::ERR_ABORTED') {
            errors.push(`failed ${request.url()}`);
        }
    });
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
            await page.waitForLoadState('load');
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
        await page.waitForLoadState('load');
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
    test(`wraps every screen's text only between words at ${width} px with 200% text and text spacing`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
        const errors = trackErrors(page);
        await page.setViewportSize({ width, height: 900 });
        await page.goto(origins.http());
        await page.waitForLoadState('load');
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
        test(`keeps every screen's text inside its boxes at ${width} px with ${name}`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
            const errors = trackErrors(page);
            await page.setViewportSize({ width, height: 900 });
            await page.goto(origins.http());
            await page.waitForLoadState('load');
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

for (const [origin, url] of Object.entries(origins)) {
    for (const width of [390, 320]) {
        for (const [name, styles] of [['normal text', []], ['200% text', [TEXT_200]]]) {
            test(`keeps list and map form labels whole, beside or above their editors, at ${width} px with ${name} over ${origin}`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
                const errors = trackErrors(page);
                await page.setViewportSize({ width, height: 900 });
                await page.goto(url());
                await page.waitForLoadState('load');
                for (const content of styles) {
                    await page.addStyleTag({ content });
                }
                const form = page.locator('#wf-list-map-form');
                await expect.soft(form).toHaveAttribute('data-label-fit', '');
                expect.soft(await midWordBreaks(form)).toEqual([]);
                // Each label sits beside its editor, sharing its top edge, or above it.
                const misplaced = await form.evaluate(node => [...node.querySelectorAll(':scope > .field')].filter(field => {
                    const label = field.querySelector(':scope > .field__label').getBoundingClientRect();
                    const editor = field.querySelector(':scope > :is(.list-field, .map-field)').getBoundingClientRect();
                    const beside = label.right <= editor.left + 0.5 && Math.abs(label.top - editor.top) <= 2;
                    return !beside && label.bottom > editor.top + 0.5;
                }).map(field => field.querySelector(':scope > .field__label').textContent));
                expect(misplaced).toEqual([]);
                expect(errors).toEqual([]);
            });
        }
    }
}

const LONG_ROOT = '/srv/example-team/repositories/modernization-reference-software-options/checkouts';

for (const width of [390, 320]) {
    for (const [name, styles] of [['200% text', [TEXT_200]], ['200% text and text spacing', [TEXT_200, TEXT_SPACING]]]) {
        test(`keeps list errors inside their boxes and the page at ${width} px with ${name}`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
            const errors = trackErrors(page);
            await page.setViewportSize({ width, height: 900 });
            await page.goto(origins.http());
            await page.waitForLoadState('load');
            for (const content of styles) {
                await page.addStyleTag({ content });
            }
            await page.locator('#wf-list-map-form-server-embed-origins-add').fill('not-a-url');
            await page.locator('#wf-list-map-form-server-embed-origins-add').press('Enter');
            await page.locator('#wf-list-map-form-server-project-roots-add').fill(LONG_ROOT);
            await page.locator('#wf-list-map-form-server-project-roots-add').press('Enter');
            await expect(page.locator('#wf-list-map-form-server-embed-origins-add-error')).toBeVisible();
            await expect(page.locator('#wf-list-map-form-server-project-roots-add-error')).toBeVisible();
            expect.soft(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
            expect.soft(await escapingText(page.locator('#wf-list-map'))).toEqual([]);
            expect.soft(await midWordBreaks(page.locator('#wf-list-map-form'))).toEqual([]);
            expect(errors).toEqual([]);
        });
    }
}

for (const start of ['readonly', 'empty']) {
    for (const width of [390, 320]) {
        test(`keeps the ${start} list and map screen whole and inside its boxes at ${width} px with 200% text and text spacing`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
            const errors = trackErrors(page);
            await page.setViewportSize({ width, height: 900 });
            await page.goto(`${origins.http()}?start=${start}`);
            await page.waitForLoadState('load');
            for (const content of [TEXT_200, TEXT_SPACING]) {
                await page.addStyleTag({ content });
            }
            expect.soft(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
            expect.soft(await escapingText(page.locator('#wf-list-map'))).toEqual([]);
            expect.soft(await midWordBreaks(page.locator('#wf-list-map'))).toEqual([]);
            expect(errors).toEqual([]);
        });
    }
}

for (const width of [390, 320]) {
    for (const [name, styles] of [['200% text', [TEXT_200]], ['200% text and text spacing', [TEXT_200, TEXT_SPACING]]]) {
        test(`wraps every read-only map value without clipping at ${width} px with ${name}`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
            const errors = trackErrors(page);
            await page.setViewportSize({ width, height: 900 });
            await page.goto(`${origins.http()}?start=readonly`);
            await page.waitForLoadState('load');
            for (const content of styles) {
                await page.addStyleTag({ content });
            }
            const values = page.locator('#wf-list-map .map-field__value');
            expect(await values.count()).toBeGreaterThan(0);
            const clipped = await values.evaluateAll(nodes => nodes
                .filter(node => node.tagName === 'INPUT' || node.scrollWidth > node.clientWidth + 1)
                .map(node => `${node.tagName.toLowerCase()}#${node.closest('[id]')?.id}:${node.value ?? node.textContent.trim()} (${node.scrollWidth}/${node.clientWidth})`));
            expect(clipped).toEqual([]);
            expect.soft(await escapingText(page.locator('#wf-list-map'))).toEqual([]);
            expect.soft(await midWordBreaks(page.locator('#wf-list-map'))).toEqual([]);
            expect(errors).toEqual([]);
        });
    }
}

for (const [origin, url] of Object.entries(origins)) {
    test(`gives every markerless list on the list and map screen role="list" over ${origin}`, { tag: '@any-theme' }, async ({ page }) => {
        const errors = trackErrors(page);
        for (const start of ['filled', 'readonly']) {
            await page.goto(`${url()}?start=${start}`);
            await page.waitForLoadState('load');
            const result = await page.locator('#wf-list-map').evaluate(root => {
                const lists = [...root.querySelectorAll('ul, ol')].filter(node => getComputedStyle(node).listStyleType === 'none'
                    && node.getAttribute('role') !== 'listbox');
                const missing = lists.filter(node => node.getAttribute('role') !== 'list')
                    .map(node => `${node.tagName.toLowerCase()}.${[...node.classList].join('.')} (${node.getAttribute('aria-label') || 'unnamed'})`);
                return { count: lists.length, missing };
            });
            expect(result.count, `${start} list count`).toBeGreaterThanOrEqual(13);
            expect(result.missing, `${start} missing role="list"`).toEqual([]);
        }
        expect(errors).toEqual([]);
    });
}

test('gives every read-only map value its label in the accessibility tree', { tag: '@any-theme' }, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(`${origins.http()}?start=readonly`);
    await page.waitForLoadState('load');
    const values = page.locator('#wf-list-map .map-field__value-text');
    expect(await values.count()).toBe(13);
    const missing = await values.evaluateAll(nodes => nodes.flatMap(node => {
        const prefix = node.querySelector(':scope > .visually-hidden')?.textContent?.trim() ?? '';
        const expected = /^(Usage limit|Model|Java name):$/u.test(prefix);
        return expected ? [] : [`${node.closest('[id]')?.id}:${node.textContent.trim()}`];
    }));
    expect(missing).toEqual([]);
    await expect(page.locator('#wf-list-map-form').getByRole('group', { name: 'Agent default models' })).toMatchAriaSnapshot(`
      - group "Agent default models":
        - list "Agent default models":
          - listitem: "claude-code Model: claude-sonnet-4-5"
          - listitem:
            - text: "antigravity Model: gemini-2.5-pro"
            - paragraph: Stored as gemini, a name of antigravity.
          - listitem:
            - text: "codex Model: gpt-5"
            - paragraph: Stored as Codex.
    `);
    expect(errors).toEqual([]);
});

test('keeps version numbers and decimals whole across break chances at 320 px with 200% text and text spacing', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    const errors = trackErrors(page);
    await page.setViewportSize({ width: 320, height: 900 });
    for (const start of ['readonly', 'filled']) {
        await page.goto(`${origins.http()}?start=${start}`);
        await page.waitForLoadState('load');
        for (const content of [TEXT_200, TEXT_SPACING]) {
            await page.addStyleTag({ content });
        }
        const split = await page.locator('#wf-list-map').evaluate(root => {
            const broken = [];
            const items = root.querySelectorAll('.list-field__text, .map-field__key-text, .map-field__value-text');
            for (const item of items) {
                if (!item.checkVisibility()) {
                    continue;
                }
                const style = getComputedStyle(item);
                const lineWidth = item.getBoundingClientRect().width
                    - Number.parseFloat(style.borderLeftWidth) - Number.parseFloat(style.borderRightWidth)
                    - Number.parseFloat(style.paddingLeft) - Number.parseFloat(style.paddingRight);
                const segments = [];
                let full = '';
                const walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
                for (let node = walker.nextNode(); node; node = walker.nextNode()) {
                    if (node.parentElement?.closest('.visually-hidden')) {
                        continue;
                    }
                    const startAt = full.length;
                    full += node.data;
                    segments.push({ node, start: startAt, end: full.length });
                }
                const locate = offset => {
                    for (const segment of segments) {
                        if (offset <= segment.end) {
                            return [segment.node, offset - segment.start];
                        }
                    }
                    const last = segments[segments.length - 1];
                    return [last.node, last.end - last.start];
                };
                for (const match of full.matchAll(/\d+(?:[.,]\d+)+|[\p{L}\p{N}]+/gu)) {
                    const [startNode, startOffset] = locate(match.index);
                    const [endNode, endOffset] = locate(match.index + match[0].length);
                    const range = document.createRange();
                    range.setStart(startNode, startOffset);
                    range.setEnd(endNode, endOffset);
                    const rects = [...range.getClientRects()].filter(rect => rect.width > 0).sort((a, b) => a.top - b.top);
                    const lines = rects.filter((rect, at) => at === 0 || rect.top - rects[at - 1].top > rects[at - 1].height / 2).length;
                    const width = rects.reduce((sum, rect) => sum + rect.width, 0);
                    if (lines > 1 && width <= lineWidth - 1) {
                        broken.push({ token: match[0], text: full.trim(), lines, size: `${Math.round(width)} px on ${Math.round(lineWidth)} px` });
                    }
                }
            }
            return broken;
        });
        expect(split, `${start} split tokens`).toEqual([]);
    }
    expect(errors).toEqual([]);
});

for (const [width, height, name, styles] of [
    [1280, 900, 'normal text', []],
    [1280, 900, '200% text', [TEXT_200]],
    [390, 844, 'normal text', []],
    [390, 844, '200% text', [TEXT_200]],
    [320, 640, '200% text and text spacing', [TEXT_200, TEXT_SPACING]]
]) {
    test(`opens table and card help inside the viewport, and right under the name line in cards, at ${width} px with ${name}`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
        const errors = trackErrors(page);
        await page.setViewportSize({ width, height });
        await page.goto(origins.http());
        await page.waitForLoadState('load');
        for (const content of styles) {
            await page.addStyleTag({ content });
        }
        const isCards = await page.locator('#wf-list-map .wf-list-map-table--cards').count() > 0;
        const toggles = page.locator('#wf-list-map .wf-list-map-table button[aria-expanded]');
        const count = await toggles.count();
        expect(count).toBe(4);
        for (let index = 0; index < count; index += 1) {
            const toggle = toggles.nth(index);
            await toggle.scrollIntoViewIfNeeded();
            await toggle.click();
            const helpId = await toggle.getAttribute('aria-controls');
            const controlled = page.locator(`#${helpId}`);
            const cell = (await controlled.evaluate(node => node.tagName)) === 'TR' ? controlled.locator('td') : controlled;
            await expect(cell).toBeVisible();
            const [toggleRect, cellRect, valueRect] = await toggle.evaluate((button, id) => {
                const target = document.getElementById(id);
                const helpCell = target.tagName === 'TR' ? target.querySelector('td') : target;
                const valueCell = button.closest('tr').querySelector('.wf-list-map-value-cell');
                return [button.getBoundingClientRect(), helpCell.getBoundingClientRect(), valueCell.getBoundingClientRect()].map(rect => ({
                    top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right, width: rect.width, height: rect.height
                }));
            }, helpId);
            expect.soft(cellRect.height, `setting ${index}: help height`).toBeGreaterThan(0);
            expect.soft(cellRect.top, `setting ${index}: help above viewport`).toBeGreaterThanOrEqual(-0.5);
            expect.soft(cellRect.top, `setting ${index}: help starts below viewport`).toBeLessThan(height - 0.5);
            // When the help text itself is taller than the viewport (320×640 at 200% text with spacing), its first line sits at the top.
            expect.soft(cellRect.bottom, `setting ${index}: help below viewport`).toBeLessThanOrEqual(Math.max(height, cellRect.height) + 0.5);
            if (isCards) {
                expect.soft(cellRect.top, `setting ${index}: card help above toggle`).toBeGreaterThanOrEqual(toggleRect.bottom - 0.5);
                expect.soft(cellRect.top - toggleRect.bottom, `setting ${index}: card help far from toggle`).toBeLessThanOrEqual(40);
                expect.soft(cellRect.bottom, `setting ${index}: card help below value`).toBeLessThanOrEqual(valueRect.top + 0.5);
            }
            await toggle.click();
        }
        expect(errors).toEqual([]);
    });
}

for (const [width, height, name, styles] of [
    [1280, 900, 'normal text', []],
    [1280, 900, '200% text', [TEXT_200]],
    [390, 844, 'normal text', []],
    [390, 844, '200% text', [TEXT_200]]
]) {
    test(`opens form help right under its label, inside a side label column, at ${width} px with ${name}`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
        const errors = trackErrors(page);
        await page.setViewportSize({ width, height });
        await page.goto(origins.http());
        await page.waitForLoadState('load');
        for (const content of styles) {
            await page.addStyleTag({ content });
        }
        const fields = page.locator('#wf-list-map-form > .field, #wf-list-map-modernize-form > .field');
        const count = await fields.count();
        expect(count).toBeGreaterThan(0);
        for (let index = 0; index < count; index += 1) {
            const field = fields.nth(index);
            const toggle = field.locator(':scope > .field__help-toggle');
            const label = field.locator(':scope > .field__label');
            const editor = field.locator(':scope > :is(.list-field, .map-field)');
            const hint = field.locator(':scope > .field__hint');
            await toggle.scrollIntoViewIfNeeded();
            const [editorBefore, hintBefore] = [await editor.boundingBox(), await hint.boundingBox()];
            await toggle.click();
            const help = field.locator(':scope > .field__help');
            await expect(help).toBeVisible();
            const [toggleBox, helpBox, editorBox, hintBox, labelBox] = await Promise.all([toggle.boundingBox(), help.boundingBox(), editor.boundingBox(), hint.boundingBox(), label.boundingBox()]);
            const labelText = await label.evaluate(node => {
                const range = document.createRange();
                range.selectNodeContents(node);
                const rects = [...range.getClientRects()].filter(rect => rect.width > 0);
                return { left: Math.min(...rects.map(rect => rect.left)), bottom: Math.max(...rects.map(rect => rect.bottom)) };
            });
            const sideColumn = labelBox.x + labelBox.width <= editorBox.x + 0.5;
            // Help starts on the line right under the label and its toggle.
            const lineBottom = Math.max(labelText.bottom, toggleBox.y + toggleBox.height);
            expect.soft(helpBox.y, `field ${index}: help above the label line`).toBeGreaterThanOrEqual(lineBottom - 0.5);
            expect.soft(helpBox.y - lineBottom, `field ${index}: help far below the label line`).toBeLessThanOrEqual(12);
            // T0397: in a label column help starts where the label text does; above the editor it starts with the hint, as field.css insets messages.
            const helpStart = sideColumn ? labelText.left : await textStart(hint);
            expect.soft(Math.abs(await textStart(help) - helpStart), `field ${index}: help start`).toBeLessThanOrEqual(1);
            if (sideColumn) {
                // In a side label column, help wraps inside that column, label and toggle tracks, and leaves the editor and hint where they were.
                expect.soft(helpBox.x + helpBox.width, `field ${index}: help past the label column`).toBeLessThanOrEqual(editorBox.x + 0.5);
                expect.soft(Math.abs(editorBox.y - editorBefore.y), `field ${index}: editor moved`).toBeLessThanOrEqual(0.5);
                expect.soft(Math.abs(hintBox.y - hintBefore.y), `field ${index}: hint moved`).toBeLessThanOrEqual(0.5);
            }
            else {
                // A label above its editor keeps help between them, never below a tall list or map.
                expect.soft(helpBox.y + helpBox.height, `field ${index}: help below editor`).toBeLessThanOrEqual(editorBox.y + 0.5);
            }
            await toggle.click();
        }
        expect(errors).toEqual([]);
    });
}

test('keeps a side label column on the 1280 px settings form, so its help opens inside that column', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    const errors = trackErrors(page);
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(origins.http());
    await page.waitForLoadState('load');
    const sided = await page.locator('#wf-list-map-form > .field').evaluateAll(fields => fields.filter(field => {
        const label = field.querySelector(':scope > .field__label').getBoundingClientRect();
        const editor = field.querySelector(':scope > :is(.list-field, .map-field)').getBoundingClientRect();
        return label.right <= editor.left + 0.5;
    }).length);
    expect(sided).toBeGreaterThan(0);
    expect(errors).toEqual([]);
});

for (const [width, height, name, styles] of [
    [1280, 900, '200% text', [TEXT_200]],
    [320, 640, '200% text and text spacing', [TEXT_200, TEXT_SPACING]]
]) {
    test(`scrolls opened form help into view from the bottom edge at ${width} px with ${name}`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
        const errors = trackErrors(page);
        await page.setViewportSize({ width, height });
        await page.goto(origins.http());
        await page.waitForLoadState('load');
        for (const content of styles) {
            await page.addStyleTag({ content });
        }
        const toggles = page.locator('#wf-list-map-form .field__help-toggle, #wf-list-map-modernize-form .field__help-toggle');
        const count = await toggles.count();
        expect(count).toBe(6);
        for (let index = 0; index < count; index += 1) {
            const toggle = toggles.nth(index);
            await toggle.evaluate(node => node.scrollIntoView({ block: 'end' }));
            await toggle.click();
            const helpId = await toggle.getAttribute('aria-controls');
            const help = page.locator(`#${helpId}`);
            await expect(help).toBeVisible();
            const rect = await help.evaluate(node => {
                const box = node.getBoundingClientRect();
                return { top: box.top, bottom: box.bottom, height: box.height };
            });
            expect.soft(rect.top, `form help ${index}: above viewport`).toBeGreaterThanOrEqual(-0.5);
            expect.soft(rect.bottom, `form help ${index}: below viewport`).toBeLessThanOrEqual(Math.max(height, rect.height) + 0.5);
            await toggle.click();
        }
        expect(errors).toEqual([]);
    });
}

for (const width of [390, 320]) {
    for (const [name, styles] of [['normal text', []], ['200% text', [TEXT_200]], ['200% text and text spacing', [TEXT_200, TEXT_SPACING]]]) {
        test(`keeps file:// drawn picker chips whole with grouped buttons at ${width} px with ${name}`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
            const errors = trackErrors(page);
            await page.setViewportSize({ width, height: 900 });
            await page.goto(origins.file());
            await page.waitForLoadState('load');
            for (const content of styles) {
                await page.addStyleTag({ content });
            }
            const pickers = page.locator('#wf-list-map-pickers');
            await expect(pickers.locator('.chip-combo__chip')).toHaveCount(4);
            expect.soft(await squeezedChipButtons(pickers.locator('.chip-combo__chip'))).toEqual([]);
            expect.soft(await brokenWords(pickers.locator('.chip-combo__chip-label, .chip-combo__option-label, .chip-combo__option-value'))).toEqual([]);
            expect.soft(await escapingText(pickers)).toEqual([]);
            expect(errors).toEqual([]);
        });
    }
}

for (const width of [390, 320]) {
    test(`keeps hint and help tokens whole without mid-word breaks at ${width} px with 200% text and text spacing`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
        const errors = trackErrors(page);
        await page.setViewportSize({ width, height: 900 });
        await page.goto(origins.http());
        await page.waitForLoadState('load');
        for (const content of [TEXT_200, TEXT_SPACING]) {
            await page.addStyleTag({ content });
        }
        for (const toggle of await page.locator('#wf-list-map-table button[aria-expanded]').all()) {
            await toggle.click();
        }
        const screen = page.locator('#wf-list-map');
        expect.soft(await brokenWords(screen.locator('.field__hint, .wf-list-map-table .field__help'))).toEqual([]);
        expect(errors).toEqual([]);
    });
}

for (const width of [1280, 390]) {
    test(`hides table help until its Help button opens it at ${width} px with 200% text`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
        const errors = trackErrors(page);
        await page.setViewportSize({ width, height: 900 });
        await page.goto(origins.http());
        await page.waitForLoadState('load');
        await page.addStyleTag({ content: TEXT_200 });
        await expect(page.locator('#wf-list-map .wf-list-map-table--cards')).toHaveCount(1);
        const heights = () => page.locator('#wf-list-map-table .field__help').evaluateAll(cells => cells.map(cell => cell.getBoundingClientRect().height));
        expect(await heights()).toEqual([0, 0, 0, 0]);
        const toggle = page.locator('#wf-list-map-table button[aria-expanded]').first();
        await toggle.click();
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        const opened = await heights();
        expect(opened[0]).toBeGreaterThan(0);
        expect(opened.slice(1)).toEqual([0, 0, 0]);
        await toggle.click();
        expect(await heights()).toEqual([0, 0, 0, 0]);
        expect(errors).toEqual([]);
    });
}

test('shows a server error without a row in the banner while another row is invalid', { tag: '@any-theme' }, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(origins.http());
    await page.waitForLoadState('load');
    const form = page.locator('#wf-list-map-form');
    // An earlier row turns invalid first, so setError must return the matched row's input, not the first invalid one.
    const antigravity = form.getByRole('textbox', { name: 'Usage limit for antigravity' });
    await antigravity.fill('');
    await antigravity.blur();
    await expect(antigravity).toHaveAttribute('aria-invalid', 'true');
    await page.locator('#wf-list-map-server-error').click();
    await expect(form.getByRole('textbox', { name: 'Usage limit for codex' })).toBeFocused();
    await expect(antigravity).toHaveAttribute('aria-invalid', 'true');
    await page.locator('#wf-list-map-server-banner').click();
    const banner = page.locator('#wf-list-map-form-banner');
    await expect(banner).toBeVisible();
    await expect(banner).toBeFocused();
    await expect(banner).toContainText("Invalid work_agent_max_usage entry for 'copilot'");
    expect(errors).toEqual([]);
});

// Left edge of an element's first rendered text line, measured with a text range rather than the element box.
function textStart(locator) {
    return locator.evaluate(node => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return [...range.getClientRects()].filter(rect => rect.width > 0)[0].left;
    });
}

// Left edge of the text inside a control: its box plus its start border and padding.
function controlTextStart(locator) {
    return locator.evaluate(node => {
        const style = getComputedStyle(node);
        return node.getBoundingClientRect().left + Number.parseFloat(style.borderLeftWidth) + Number.parseFloat(style.paddingLeft);
    });
}

for (const [width, name, styles] of [[390, 'normal text', []], [600, 'normal text', []], [1280, '200% text', [TEXT_200]]]) {
    test(`starts opened card help where its setting name starts at ${width} px with ${name}`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
        const errors = trackErrors(page);
        await page.setViewportSize({ width, height: 900 });
        await page.goto(origins.http());
        await page.waitForLoadState('load');
        for (const content of styles) {
            await page.addStyleTag({ content });
        }
        await expect(page.locator('#wf-list-map .wf-list-map-table--cards')).toHaveCount(1);
        const toggles = page.locator('#wf-list-map-table button[aria-expanded]');
        for (const toggle of await toggles.all()) {
            await toggle.click();
        }
        for (const setting of await page.locator('#wf-list-map-table > tbody').all()) {
            const cell = setting.locator('th[scope="row"] > .field__help');
            const name = setting.locator('th[scope="row"]');
            const value = setting.locator('.wf-list-map-value-cell');
            expect.soft(Math.abs(await textStart(cell) - await textStart(name))).toBeLessThanOrEqual(1);
            const [cellBox, valueBox] = [await cell.boundingBox(), await value.boundingBox()];
            expect.soft(Math.abs(cellBox.width - valueBox.width)).toBeLessThanOrEqual(1);
        }
        expect(errors).toEqual([]);
    });
}

for (const [name, styles] of [['200% text', [TEXT_200]], ['200% text and text spacing', [TEXT_200, TEXT_SPACING]]]) {
    test(`keeps map row error words whole in the form and the cards at 320 px with ${name}`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
        const errors = trackErrors(page);
        await page.setViewportSize({ width: 320, height: 900 });
        await page.goto(origins.http());
        await page.waitForLoadState('load');
        for (const content of styles) {
            await page.addStyleTag({ content });
        }
        for (const scope of ['#wf-list-map-form', '#wf-list-map-table']) {
            const input = page.locator(scope).getByRole('textbox', { name: 'Usage limit for antigravity' });
            await input.fill('');
            await input.blur();
            await expect(input).toHaveAttribute('aria-invalid', 'true');
        }
        const lines = page.locator('#wf-list-map .map-field__row > .field__error:not([hidden])');
        await expect(lines).toHaveCount(2);
        for (const line of await lines.all()) {
            expect.soft(await midWordBreaks(line)).toEqual([]);
        }
        expect.soft(await escapingText(page.locator('#wf-list-map'))).toEqual([]);
        expect.soft(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
        expect(errors).toEqual([]);
    });
}

test('keeps a map row error and the form data in step when Escape restores a value', { tag: '@any-theme' }, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(origins.http());
    await page.waitForLoadState('load');
    const form = page.locator('#wf-list-map-form');
    const stored = () => form.evaluate(node => JSON.parse(new FormData(node).get('work-agent-max-usage')));
    // A valid row: Escape brings back its value, the form data, and the harness panel.
    const codex = form.getByRole('textbox', { name: 'Usage limit for codex' });
    await codex.fill('50%');
    expect((await stored()).codex).toBe('50%');
    await codex.press('Escape');
    await expect(codex).toHaveValue('100%');
    expect((await stored()).codex).toBe('100%');
    await expect(page.locator('#wf-list-map-value')).toContainText('"codex":"100%"');
    await expect(codex).not.toHaveAttribute('aria-invalid', 'true');
    // An invalid row stays invalid, with its error shown, when Escape restores its invalid value.
    const antigravity = form.getByRole('textbox', { name: 'Usage limit for antigravity' });
    await antigravity.fill('');
    await antigravity.blur();
    await expect(antigravity).toHaveAttribute('aria-invalid', 'true');
    await antigravity.focus();
    await antigravity.pressSequentially('bad');
    await antigravity.press('Escape');
    await expect(antigravity).toHaveValue('');
    await expect(antigravity).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator(`#${await antigravity.getAttribute('aria-describedby').then(ids => ids.split(' ').pop())}`)).toBeVisible();
    expect((await stored()).antigravity).toBe('');
    expect(errors).toEqual([]);
});

test('keeps a list add error shown when Escape restores the invalid text it had on focus', { tag: '@any-theme' }, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(origins.http());
    await page.waitForLoadState('load');
    const add = page.locator('#wf-list-map-form-server-embed-origins-add');
    const line = page.locator('#wf-list-map-form-server-embed-origins-add-error');
    // A pending item reported on Save stays reported when Escape brings it back.
    await add.fill('https://new.example.com');
    await page.locator('#wf-list-map button[type="submit"][form="wf-list-map-form"]').click();
    await expect(add).toBeFocused();
    await expect(line).toBeVisible();
    await add.pressSequentially('/path');
    await expect(line).toBeHidden();
    await add.press('Escape');
    await expect(add).toHaveValue('https://new.example.com');
    await expect(add).toHaveAttribute('aria-invalid', 'true');
    await expect(line).toHaveText('Add or clear the new origin.');
    // A refused item keeps its reason when Escape brings it back after a later focus.
    await add.fill('not-a-url');
    await add.press('Enter');
    const reason = await line.textContent();
    await expect(line).toBeVisible();
    await add.blur();
    await add.focus();
    await add.pressSequentially('2');
    await add.press('Escape');
    await expect(add).toHaveValue('not-a-url');
    await expect(add).toHaveAttribute('aria-invalid', 'true');
    await expect(line).toHaveText(reason);
    // Escape back to an empty input clears the error.
    await add.fill('');
    await add.blur();
    await add.focus();
    await add.pressSequentially('x');
    await add.press('Escape');
    await expect(add).toHaveValue('');
    await expect(line).toBeHidden();
    await expect(add).not.toHaveAttribute('aria-invalid', 'true');
    expect(errors).toEqual([]);
});

test('clears a list duplicate error once the matching item is removed, and keeps Escape from restoring it', { tag: '@any-theme' }, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(origins.http());
    await page.waitForLoadState('load');
    const add = page.locator('#wf-list-map-form-server-embed-origins-add');
    const line = page.locator('#wf-list-map-form-server-embed-origins-add-error');
    const remove = page.locator('#wf-list-map-form').getByRole('button', { name: 'Remove https://intranet.example.com:8443' });
    await add.fill('https://intranet.example.com:8443');
    await add.press('Enter');
    await expect(line).toBeVisible();
    await expect(line).toHaveText('“https://intranet.example.com:8443” is already in the list.');
    await expect(add).toHaveAttribute('aria-invalid', 'true');
    await remove.click();
    await expect(line).toBeHidden();
    await expect(add).not.toHaveAttribute('aria-invalid', 'true');
    await add.focus();
    await add.pressSequentially('x');
    await add.press('Escape');
    await expect(add).toHaveValue('https://intranet.example.com:8443');
    await expect(line).toBeHidden();
    await expect(add).not.toHaveAttribute('aria-invalid', 'true');
    await add.press('Enter');
    await expect(add).toHaveValue('');
    await expect(remove).toBeVisible();
    // Removing an item does not clear a validation error that is not about duplicates.
    await add.fill('not-a-url');
    await add.press('Enter');
    await expect(line).toBeVisible();
    await remove.click();
    await expect(line).toBeVisible();
    await expect(add).toHaveAttribute('aria-invalid', 'true');
    expect(errors).toEqual([]);
});

for (const [width, name, styles] of [[390, 'normal text', []], [320, 'normal text', []], [390, '200% text', [TEXT_200]], [320, '200% text', [TEXT_200]]]) {
    test(`keeps every hidden list and map part out of the layout at ${width} px with ${name}`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
        const errors = trackErrors(page);
        await page.setViewportSize({ width, height: 900 });
        await page.goto(origins.http());
        await page.waitForLoadState('load');
        for (const content of styles) {
            await page.addStyleTag({ content });
        }
        const shown = await page.locator('#wf-list-map').evaluate(root => [...root.querySelectorAll('[hidden]')]
            .filter(node => getComputedStyle(node).display !== 'none')
            .map(node => `${node.tagName.toLowerCase()}#${node.id}.${node.className}`));
        expect(shown).toEqual([]);
        expect(errors).toEqual([]);
    });
}

test('ends map row notes where their row ends, as errors do, below 16rem at 320 px with 200% text and text spacing', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    const errors = trackErrors(page);
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto(origins.http());
    await page.waitForLoadState('load');
    for (const content of [TEXT_200, TEXT_SPACING]) {
        await page.addStyleTag({ content });
    }
    // Below 16rem a map row error has no end inset, so its text ends where the row ends; a row note must match it.
    const note = page.locator('#wf-list-map-table .map-field__row > .field__hint', { hasText: 'a name of antigravity.' });
    await expect(note).toBeVisible();
    const [noteEnd, rowEnd] = await note.evaluate(node => {
        const style = getComputedStyle(node);
        const end = node.getBoundingClientRect().right - Number.parseFloat(style.paddingRight) - Number.parseFloat(style.borderRightWidth);
        return [end, node.parentElement.getBoundingClientRect().right];
    });
    expect(Math.abs(noteEnd - rowEnd)).toBeLessThanOrEqual(1);
    expect(await midWordBreaks(note)).toEqual([]);
    expect(errors).toEqual([]);
});

for (const [width, name, styles] of [[1280, 'normal text', []], [320, '200% text', [TEXT_200]]]) {
    test(`starts list and map error lines where their control text starts at ${width} px with ${name}`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
        const errors = trackErrors(page);
        await page.setViewportSize({ width, height: 900 });
        await page.goto(origins.http());
        await page.waitForLoadState('load');
        for (const content of styles) {
            await page.addStyleTag({ content });
        }
        const add = page.locator('#wf-list-map-form-server-embed-origins-add');
        await add.fill('not-a-url');
        await add.press('Enter');
        const listIcon = page.locator('#wf-list-map-form-server-embed-origins-add-error > .icon');
        await expect(listIcon).toBeVisible();
        expect(Math.abs((await listIcon.boundingBox()).x - await controlTextStart(add))).toBeLessThanOrEqual(1);
        const limit = page.locator('#wf-list-map-form').getByRole('textbox', { name: 'Usage limit for antigravity' });
        await limit.fill('');
        await limit.blur();
        // A map row error spans its row, so it starts where the row's first control, the key select, starts its text.
        const invalidRow = page.locator('#wf-list-map-form .map-field__row:has(> .field__error:not([hidden]))');
        const mapIcon = invalidRow.locator('> .field__error > .icon');
        await expect(mapIcon).toBeVisible();
        expect(Math.abs((await mapIcon.boundingBox()).x - await controlTextStart(invalidRow.locator('> .map-field__key')))).toBeLessThanOrEqual(1);
        expect(errors).toEqual([]);
    });
}

for (const width of [1280, 390]) {
    test(`draws no row border above the table frame's own edge with help closed at ${width} px`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
        const errors = trackErrors(page);
        await page.setViewportSize({ width, height: 900 });
        await page.goto(origins.http());
        await page.waitForLoadState('load');
        const last = page.locator('#wf-list-map-table > tbody').last();
        const borders = await last.evaluate(tbody => {
            const settingRow = tbody.querySelector('tr');
            return [tbody, settingRow, ...settingRow.children].map(node => getComputedStyle(node).borderBottomWidth);
        });
        expect(borders.every(border => border === '0px')).toBe(true);
        expect(errors).toEqual([]);
    });
}

// Round 12 decisions of 2026-12-23: add row first, full option lists, plain help, phone headings, stacked chips, help by names, reorderable lists.
async function openListMap(page, origin, { width = 1280, height = 900, styles = [], start } = {}) {
    await page.setViewportSize({ width, height });
    const url = origins[origin]();
    await page.goto(start ? `${url}?start=${start}` : url);
    await page.waitForLoadState('load');
    for (const content of styles) {
        await page.addStyleTag({ content });
    }
}

function emitted(page, name) {
    return page.locator('#wf-list-map-value').evaluate((node, key) => node.textContent.split('\n').find(line => line.startsWith(key + ': ')), name);
}

for (const origin of Object.keys(origins)) {
    for (const width of [1280, 390]) {
        test(`puts every list field's add row above its items at ${width} px over ${origin}`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
            const errors = trackErrors(page);
            await openListMap(page, origin, { width });
            const lists = page.locator('#wf-list-map .list-field');
            expect(await lists.count()).toBe(5);
            for (const [index, list] of (await lists.all()).entries()) {
                const add = await list.locator(':scope > .list-field__add').boundingBox();
                const items = await list.locator(':scope > .list-field__items').boundingBox();
                expect.soft(add.y + add.height, `list ${index}: add row below items`).toBeLessThanOrEqual(items.y + 0.5);
            }
            expect(errors).toEqual([]);
        });
    }
}

test('keeps each list add input on its label line in the label-column form at 1280 px', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    const errors = trackErrors(page);
    await openListMap(page, 'http');
    const fields = page.locator('#wf-list-map-form > .field:has(> .list-field)');
    expect(await fields.count()).toBe(2);
    for (const field of await fields.all()) {
        const labelTop = await field.locator(':scope > .field__label').evaluate(node => {
            const range = document.createRange();
            range.selectNodeContents(node);
            return range.getClientRects()[0].top;
        });
        const inputTop = await field.locator('.list-field__add > .field__control').evaluate(node => {
            const style = getComputedStyle(node);
            const lineGap = (node.clientHeight - Number.parseFloat(style.paddingTop) - Number.parseFloat(style.paddingBottom) - Number.parseFloat(style.lineHeight)) / 2;
            return node.getBoundingClientRect().top + Number.parseFloat(style.borderTopWidth) + Number.parseFloat(style.paddingTop) + lineGap;
        });
        expect.soft(Math.abs(labelTop - inputTop)).toBeLessThanOrEqual(3);
    }
    expect(errors).toEqual([]);
});

test('opens every live picker with all its options before any typing', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    const errors = trackErrors(page);
    await openListMap(page, 'http');
    // Needs offers every task but the edited one and the chosen one; Agents its unchosen agents; Agent models the pairs Agents allows.
    for (const [id, count] of [['wf-list-map-pickers-needs', 7], ['wf-list-map-pickers-agents', 3], ['wf-list-map-pickers-models', 2]]) {
        const input = page.locator(`#${id}`);
        await expect(input).toHaveValue('');
        await input.click();
        const listbox = page.locator(`#${await input.getAttribute('aria-controls')}`);
        await expect.soft(listbox.getByRole('option'), id).toHaveCount(count);
        await expect.soft(input.locator('xpath=..').locator('.chip-combo__message'), id).not.toContainText('Type more');
        await input.press('Escape');
    }
    expect(errors).toEqual([]);
});

test('draws the file:// Needs picker open with every option and no typed text', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    const errors = trackErrors(page);
    await openListMap(page, 'file');
    const input = page.locator('#wf-list-map-pickers-needs');
    await expect(input).toHaveValue('');
    await expect(page.locator('#wf-list-map-pickers-needs-listbox').getByRole('option')).toHaveCount(7);
    await expect(page.locator('#wf-list-map-pickers')).not.toContainText('Type more');
    expect(errors).toEqual([]);
});

for (const origin of Object.keys(origins)) {
    test(`shows opened list and map help without a background, in the hint color, over ${origin}`, { tag: '@any-width' }, async ({ page }) => {
        const errors = trackErrors(page);
        await openListMap(page, origin);
        for (const toggle of await page.locator('#wf-list-map button[aria-label^="Help for"]').all()) {
            await toggle.click();
        }
        const helps = page.locator('#wf-list-map .field__help:not([hidden])');
        await expect(helps).toHaveCount(10);
        const hint = await page.locator('#wf-list-map .field__hint').first().evaluate(node => getComputedStyle(node).color);
        for (const [index, help] of (await helps.all()).entries()) {
            const style = await help.evaluate(node => ({ background: getComputedStyle(node).backgroundColor, color: getComputedStyle(node).color }));
            expect.soft(style.background, `help ${index}: background`).toBe('rgba(0, 0, 0, 0)');
            expect.soft(style.color, `help ${index}: color`).toBe(hint);
        }
        expect(errors).toEqual([]);
    });
}

for (const [width, stacked] of [[1280, false], [390, true], [320, true]]) {
    test(`shows label-column form labels ${stacked ? 'as headings above' : 'beside'} their editors at ${width} px`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
        const errors = trackErrors(page);
        await openListMap(page, 'http', { width });
        const fields = page.locator('#wf-list-map-form > .field');
        expect(await fields.count()).toBe(4);
        for (const [index, field] of (await fields.all()).entries()) {
            const label = field.locator(':scope > .field__label');
            const labelBox = await label.boundingBox();
            const editorBox = await field.locator(':scope > :is(.list-field, .map-field)').boundingBox();
            if (stacked) {
                expect.soft(labelBox.y + labelBox.height, `field ${index}: label beside editor`).toBeLessThanOrEqual(editorBox.y + 0.5);
                expect.soft(Math.abs(labelBox.x - editorBox.x), `field ${index}: label start`).toBeLessThanOrEqual(1);
                expect.soft(Number(await label.evaluate(node => getComputedStyle(node).fontWeight)), `field ${index}: heading weight`).toBeGreaterThanOrEqual(600);
            }
            else {
                expect.soft(labelBox.x + labelBox.width, `field ${index}: label above editor`).toBeLessThanOrEqual(editorBox.x + 0.5);
            }
        }
        expect(errors).toEqual([]);
    });
}

for (const origin of Object.keys(origins)) {
    test(`stacks Agents chips one per row with Move up and Move down buttons over ${origin}`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
        const errors = trackErrors(page);
        await openListMap(page, origin, { width: 390 });
        const combo = page.locator('#wf-list-map-pickers .chip-combo').filter({ has: page.locator('#wf-list-map-pickers-agents') });
        const chips = combo.locator('.chip-combo__chip');
        await expect(chips).toHaveCount(2);
        const [first, second] = [await chips.nth(0).boundingBox(), await chips.nth(1).boundingBox()];
        expect.soft(second.y, 'second chip beside the first').toBeGreaterThanOrEqual(first.y + first.height - 0.5);
        expect.soft(Math.abs(first.x - second.x), 'chip starts').toBeLessThanOrEqual(0.5);
        expect.soft(Math.abs(first.width - second.width), 'chip widths').toBeLessThanOrEqual(0.5);
        await expect.soft(combo.getByRole('button', { name: 'Move claude-code up' })).toBeDisabled();
        await expect.soft(combo.getByRole('button', { name: 'Move claude-code down' })).toBeEnabled();
        await expect.soft(combo.getByRole('button', { name: 'Move codex up' })).toBeEnabled();
        await expect.soft(combo.getByRole('button', { name: 'Move codex down' })).toBeDisabled();
        // As T0398's chip-combo.js draws them, Move up shows a chevron-up glyph and Move down a chevron-down glyph, unrotated.
        const glyph = selector => combo.locator(selector).first().evaluate(node => ({
            href: node.querySelector('use')?.getAttribute('href') ?? '',
            rotate: getComputedStyle(node).rotate
        }));
        const [up, down] = [await glyph('[data-chip-combo-move="up"] > .icon'), await glyph('[data-chip-combo-move="down"] > .icon')];
        expect.soft(up.href, 'up glyph').toMatch(/chevron-up$/);
        expect.soft(down.href, 'down glyph').toMatch(/chevron-down$/);
        expect.soft(['none', '0deg']).toContain(up.rotate);
        expect.soft(['none', '0deg']).toContain(down.rotate);
        if (origin === 'http') {
            await combo.getByRole('button', { name: 'Move codex up' }).click();
            await expect(chips.first()).toHaveAttribute('data-value', 'codex');
            await expect.poll(() => emitted(page, 'pickers agents')).toBe('pickers agents: {"value":["codex","claude-code"]}');
        }
        expect(errors).toEqual([]);
    });
}

// Round 13 decision of 2026-12-23: table help buttons align on the Name column's end edge; card help buttons follow the name.
for (const [width, name, styles, layout] of [[1280, 'normal text', [], 'table'], [1280, '200% text', [TEXT_200], 'cards'], [390, 'normal text', [], 'cards']]) {
    test(`puts each settings table help button in its name cell, with no Help column, at ${width} px with ${name}`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
        const errors = trackErrors(page);
        await openListMap(page, 'http', { width, styles });
        await expect(page.locator('#wf-list-map-table thead th')).toHaveText(['Name', 'Value', 'Context']);
        const cards = await page.locator('.wf-list-map-table').evaluate(node => node.classList.contains('wf-list-map-table--cards'));
        const settings = page.locator('#wf-list-map-table > tbody');
        expect(await settings.count()).toBe(4);
        const ends = [];
        for (const [index, setting] of (await settings.all()).entries()) {
            const cell = setting.locator('th[scope="row"]');
            const code = cell.locator('code');
            const button = cell.locator('button[aria-expanded]');
            await expect.soft(button, `setting ${index}: help button in the name cell`).toHaveCount(1);
            const [nameBox, buttonBox] = [await code.boundingBox(), await button.boundingBox()];
            const gap = buttonBox.x - (nameBox.x + nameBox.width);
            expect.soft(gap, `setting ${index}: help before name`).toBeGreaterThanOrEqual(-0.5);
            expect.soft(Math.abs(nameBox.y + nameBox.height / 2 - (buttonBox.y + buttonBox.height / 2)), `setting ${index}: centers`).toBeLessThanOrEqual(2);
            if (cards) {
                expect.soft(gap, `setting ${index}: card help far from name`).toBeLessThanOrEqual(16);
            }
            else {
                // The button ends at the end edge of the Name column's content box.
                const contentEnd = await cell.evaluate(node => node.getBoundingClientRect().right - Number.parseFloat(getComputedStyle(node).paddingRight) - Number.parseFloat(getComputedStyle(node).borderRightWidth));
                expect.soft(Math.abs(buttonBox.x + buttonBox.width - contentEnd), `setting ${index}: help off the Name column end edge`).toBeLessThanOrEqual(1);
                ends.push(buttonBox.x + buttonBox.width);
            }
        }
        expect(cards ? 'cards' : 'table', 'cards below 40rem of frame width').toBe(layout);
        if (!cards) {
            expect.soft(Math.max(...ends) - Math.min(...ends), 'help buttons on one edge').toBeLessThanOrEqual(1);
        }
        expect(errors).toEqual([]);
    });
}

for (const [width, name, styles] of [[1280, 'normal text', []], [390, 'normal text', []], [320, '200% text', [TEXT_200]]]) {
    test(`opens settings table help inline right under the setting name, keeping the name column width, at ${width} px with ${name}`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
        const errors = trackErrors(page);
        await openListMap(page, 'http', { width, styles });
        for (const [index, setting] of (await page.locator('#wf-list-map-table > tbody').all()).entries()) {
            const cell = setting.locator('th[scope="row"]');
            const code = cell.locator('code');
            const button = cell.locator('button[aria-expanded]');
            const before = (await cell.boundingBox()).width;
            await button.click();
            const help = page.locator(`#${await button.getAttribute('aria-controls')}`);
            await expect(help).toBeVisible();
            expect.soft(await help.evaluate(node => node.closest('th[scope="row"]') !== null), `setting ${index}: help outside the name cell`).toBe(true);
            const [helpBox, nameBox, buttonBox] = [await help.boundingBox(), await code.boundingBox(), await button.boundingBox()];
            const lineBottom = Math.max(nameBox.y + nameBox.height, buttonBox.y + buttonBox.height);
            expect.soft(helpBox.y, `setting ${index}: help above the name line`).toBeGreaterThanOrEqual(lineBottom - 0.5);
            expect.soft(helpBox.y - lineBottom, `setting ${index}: help far below the name line`).toBeLessThanOrEqual(8);
            expect.soft(Math.abs(await textStart(help) - await textStart(code)), `setting ${index}: help start`).toBeLessThanOrEqual(1);
            expect.soft(Math.abs((await cell.boundingBox()).width - before), `setting ${index}: name column width`).toBeLessThanOrEqual(1);
            await button.click();
        }
        expect(errors).toEqual([]);
    });
}

for (const [origin, width, styles] of [['file', 1280, []], ['http', 1280, []], ['http', 390, []], ['http', 320, [TEXT_200]]]) {
    test(`previews help in a tooltip on hover and focus before opening it inline at ${width} px${styles.length ? ' with 200% text' : ''} over ${origin}`, { tag: '@any-theme' }, async ({ page }) => {
        const errors = trackErrors(page);
        await openListMap(page, origin, { width, styles });
        const toggles = page.locator('#wf-list-map-form .field__help-toggle, #wf-list-map-table th[scope="row"] button[aria-expanded]');
        expect(await toggles.count()).toBe(8);
        for (const [index, toggle] of (await toggles.all()).entries()) {
            await toggle.evaluate(node => node.scrollIntoView({ block: 'center' }));
            const help = page.locator(`#${await toggle.getAttribute('aria-controls')}`);
            const text = (await help.textContent()).trim();
            await toggle.hover();
            const tooltip = page.getByRole('tooltip').filter({ visible: true });
            await expect.soft(tooltip, `toggle ${index}: hover tooltip`).toHaveCount(1);
            await expect.soft(tooltip, `toggle ${index}: tooltip text`).toHaveText(text);
            await expectAnchored(page, toggle, tooltip);
            expect.soft(await tooltip.evaluate(node => node.scrollWidth <= node.clientWidth && node.scrollHeight <= node.clientHeight), `toggle ${index}: tooltip clips its text`).toBe(true);
            expect.soft(await midWordBreaks(tooltip), `toggle ${index}: tooltip breaks a word`).toEqual([]);
            await page.mouse.move(0, 0);
            await expect.soft(tooltip, `toggle ${index}: tooltip after leaving`).toHaveCount(0);
            await toggle.focus();
            await expect.soft(tooltip, `toggle ${index}: focus tooltip`).toHaveCount(1);
            await toggle.click();
            await expect.soft(help, `toggle ${index}: inline help`).toBeVisible();
            await expect.soft(tooltip, `toggle ${index}: tooltip with help open`).toHaveCount(0);
            await toggle.click();
            await page.mouse.move(0, 0);
        }
        expect(errors).toEqual([]);
    });
}

for (const origin of Object.keys(origins)) {
    test(`moves Project roots and Copybook libraries items up and down, and keeps Embed origins unordered, over ${origin}`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
        const errors = trackErrors(page);
        await openListMap(page, origin);
        const roots = page.locator('#wf-list-map-form .list-field').first();
        const [first, last] = ['/srv/example-team/repositories/modernization-reference-software-options/checkouts', '/srv/example-team/tools'];
        await expect(roots.getByRole('button', { name: `Move ${first} up` })).toBeDisabled();
        await expect(roots.getByRole('button', { name: `Move ${first} down` })).toBeEnabled();
        await expect(roots.getByRole('button', { name: `Move ${last} down` })).toBeDisabled();
        await roots.getByRole('button', { name: `Move ${last} up` }).click();
        await expect.poll(() => emitted(page, 'form server-project-roots')).toBe(`form server-project-roots: ${JSON.stringify({ value: [last, first], edited: true })}`);
        // The pressed button is disabled at the top, so focus moves to the row's other move button.
        await expect(roots.getByRole('button', { name: `Move ${last} down` })).toBeFocused();
        await expect(page.locator('#wf-list-map-table .list-field').first().getByRole('button', { name: /^Move .* up$/u })).toHaveCount(2);
        await expect.soft(page.locator('#wf-list-map-form .list-field').nth(1).getByRole('button', { name: /^Move /u })).toHaveCount(0);
        // Round 12 decision AJ7: Copybook libraries are searched in order, so that list is reorderable too.
        const libraries = page.locator('#wf-list-map-modernize-form .list-field');
        await expect.soft(libraries.getByRole('button', { name: 'Move copybooks up' })).toBeDisabled();
        await expect.soft(libraries.getByRole('button', { name: 'Move old/removed-folder down' })).toBeDisabled();
        await libraries.getByRole('button', { name: 'Move old/removed-folder up' }).click();
        await expect.poll(() => emitted(page, 'modernize source-copybook-libraries'))
            .toBe(`modernize source-copybook-libraries: ${JSON.stringify({ value: ['old/removed-folder', 'copybooks'], edited: true })}`);
        expect(errors).toEqual([]);
    });
}

test('shows no move buttons on read-only lists', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    const errors = trackErrors(page);
    await openListMap(page, 'http', { start: 'readonly' });
    await expect(page.locator('#wf-list-map .list-field').getByRole('button')).toHaveCount(0);
    expect(errors).toEqual([]);
});

test('never lets the list and map screen text break anywhere inside a word', { tag: '@any-theme' }, async () => {
    const page = await readFile(pagePath, 'utf8');
    const styles = page.match(/<style data-screen="wf-list-map">[\s\S]*?<\/style>/u)[0].replace(/\/\*[\s\S]*?\*\//gu, '');
    expect(styles).not.toMatch(/overflow-wrap\s*:\s*anywhere|word-break\s*:\s*break-all/u);
});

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

test('reloads into the chosen start state and keeps the screen anchor', { tag: '@any-theme' }, async ({ page }) => {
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

test('scopes the shared screen helpers to one section', { tag: '@any-theme' }, async ({ page }) => {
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

test('draws the Actions menu more icon as vertical dots matching icon-more', { tag: '@any-theme' }, async ({ page }) => {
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

test('offers no Refresh item in any Actions menu on the page', { tag: '@any-theme' }, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(origins.http());
    await page.waitForLoadState('load');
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

test('keeps Load earlier and Load more out of every Actions menu and below the lists they page', { tag: '@any-theme' }, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(`${origins.http()}#wf-actions-menu`);
    await page.waitForLoadState('load');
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

test('grows the chat message box with its text, sends on Enter, and keeps Shift+Enter as a new line', { tag: '@any-theme' }, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(`${origins.http()}#wf-chat`);
    const screen = page.locator('#wf-chat');
    const input = screen.locator('#wf-chat-input');
    const oneLine = (await input.boundingBox()).height;
    await input.fill('First line');
    for (const line of ['Second line', 'Third line', 'Fourth line']) {
        await input.press('Shift+Enter');
        await input.pressSequentially(line);
    }
    await expect(input).toHaveValue('First line\nSecond line\nThird line\nFourth line');
    expect((await input.boundingBox()).height).toBeGreaterThan(oneLine * 2);
    const before = await screen.locator('.chat__message--user').count();
    await input.press('Enter');
    await expect(screen.locator('.chat__message--user')).toHaveCount(before + 1);
    await expect(input).toHaveValue('');
    await expect.poll(async () => (await input.boundingBox()).height).toBeLessThanOrEqual(oneLine + 1);
    // While the answer runs, Send becomes Stop; Stop marks the answer stopped.
    await expect(screen.locator('#wf-chat-send')).toHaveText('Stop');
    await expect(screen.locator('.chat__progress')).toBeVisible();
    await screen.locator('#wf-chat-send').click();
    await expect(screen.locator('.chat__message--assistant').last().locator('.badge')).toHaveText('Stopped');
    await expect(screen.locator('#wf-chat-send')).toHaveText('Send');
    expect(errors).toEqual([]);
});

test('streams a chat answer with the view following, and offers Jump to latest after scrolling up', { tag: '@any-theme' }, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(`${origins.http()}#wf-chat`);
    const screen = page.locator('#wf-chat');
    const log = screen.locator('#wf-chat-log');
    await screen.locator('#wf-chat-input').fill('Why did it fail?');
    await screen.locator('#wf-chat-input').press('Enter');
    await expect(screen.locator('.chat__progress-text')).toHaveText('Read the conversion report of iteration 6');
    await log.evaluate((node) => {
        node.scrollTop = 120;
    });
    await expect(screen.locator('#wf-chat-jump')).toBeVisible();
    expect(await log.evaluate(node => node.scrollTop)).toBe(120);
    await screen.locator('#wf-chat-jump').click();
    await expect(screen.locator('#wf-chat-jump')).toBeHidden();
    await expect(screen.locator('.chat__message--assistant').last().locator('.markdown__code')).toBeVisible({ timeout: 15000 });
    await expect(screen.locator('.chat__progress')).toHaveCount(0);
    expect(await log.evaluate(node => node.scrollHeight - node.scrollTop - node.clientHeight)).toBeLessThan(8);
    expect(errors).toEqual([]);
});

test('keeps the chat screen inside 320 px with 200% text', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    const errors = trackErrors(page);
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto(`${origins.http()}#wf-chat`);
    await page.addStyleTag({ content: TEXT_200 });
    const frame = page.locator('#wf-chat-frame');
    await expect(frame).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    expect(await frame.evaluate(node => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(0);
    expect(await midWordBreaks(page.locator('#wf-chat'))).toEqual([]);
    expect(await escapingText(page.locator('#wf-chat'))).toEqual([]);
    expect(errors).toEqual([]);
});

test('opens the open questions in place of the chat from a numbered header button, and returns to the chat as we left it', { tag: '@any-theme' }, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(`${origins.http()}#wf-chat`);
    const screen = page.locator('#wf-chat');
    const button = screen.locator('#wf-chat-questions-button');
    const log = screen.locator('#wf-chat-log');
    await expect(button).toHaveAccessibleName('5 open questions');
    await expect(button).toHaveAttribute('title', '5 open questions');
    await expect(screen.locator('#wf-chat-questions-count')).toHaveText('5');
    await expect(screen.locator('.chat__slot')).toHaveCount(0);
    await screen.locator('#wf-chat-input').fill('Half a message');
    await log.evaluate((node) => {
        node.scrollTop = 120;
    });
    await button.click();
    await expect(screen.locator('#wf-chat-heading')).toHaveText('Open questions');
    await expect(screen.locator('#wf-chat-back')).toBeVisible();
    await expect(log).toBeHidden();
    await expect(screen.locator('#wf-chat-composer')).toBeHidden();
    await expect(button).toBeHidden();
    const items = screen.locator('.chat__question');
    await expect(items).toHaveCount(5);
    await expect(items.first()).toContainText('Load older messages');
    await expect(items.first().locator('.chat__meta')).toContainText('AI engineer on T0405 · 09:12');
    // Only one answer box is open at a time, and the first one's text stays as its draft.
    await items.nth(0).getByRole('button', { name: 'Answer' }).click();
    await expect(items.nth(0).locator('textarea')).toBeFocused();
    await items.nth(0).locator('textarea').fill('All at once');
    await items.nth(1).getByRole('button', { name: 'Answer' }).click();
    await expect(screen.locator('.chat__answer')).toHaveCount(1);
    await expect(items.nth(0).locator('.badge')).toHaveText('Draft');
    await items.nth(1).locator('textarea').fill('Delete it');
    await items.nth(1).locator('textarea').press('Enter');
    await expect(items).toHaveCount(4);
    // The button is hidden while the list shows, so its name is read from its label.
    await expect(button).toHaveAttribute('aria-label', '4 open questions');
    await expect(screen.locator('#wf-chat-questions-count')).toHaveText('4');
    await expect(items.nth(1).getByRole('button', { name: 'Answer' })).toBeFocused();
    await items.nth(0).getByRole('button', { name: 'Answer' }).click();
    await expect(items.nth(0).locator('textarea')).toHaveValue('All at once');
    // Escape in an answer box cancels it; Escape in the list goes back to the chat.
    await page.keyboard.press('Escape');
    await expect(screen.locator('.chat__answer')).toHaveCount(0);
    await expect(items.nth(0).getByRole('button', { name: 'Answer' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(screen.locator('#wf-chat-heading')).toHaveText('Assistant');
    await expect(log).toBeVisible();
    await expect(screen.locator('#wf-chat-input')).toHaveValue('Half a message');
    // The answer just sent stands at the end of the conversation, in view.
    await expect(screen.locator('.chat__message--answer')).toHaveCount(1);
    await expect(screen.locator('.chat__message--answer')).toBeInViewport({ ratio: 0.9 });
    await expect(button).toBeFocused();
    // Without a new answer, Back returns to the place we left.
    await log.evaluate((node) => {
        node.scrollTop = 120;
    });
    await expect(screen.locator('#wf-chat-jump')).toBeHidden();
    await button.click();
    await screen.locator('#wf-chat-back').click();
    expect(await log.evaluate(node => node.scrollTop)).toBe(120);
    expect(errors).toEqual([]);
});

test('turns Send answer into Retry after a failed answer, and shows No open questions without a button after the last one', { tag: '@any-theme' }, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(`${origins.http()}#wf-chat`);
    const screen = page.locator('#wf-chat');
    const items = screen.locator('.chat__question');
    await screen.locator('#wf-chat-fail').check();
    await screen.locator('#wf-chat-questions-button').click();
    await items.first().getByRole('button', { name: 'Answer' }).click();
    await items.first().locator('textarea').fill('All at once');
    await items.first().getByRole('button', { name: 'Send answer' }).click();
    await expect(items.first().locator('.chat__answer-error')).toBeVisible();
    await expect(items.first().locator('textarea')).toHaveValue('All at once');
    await expect(items).toHaveCount(5);
    await expect(items.first().locator('.chat__answer-error button')).toHaveCount(0);
    await expect(items.first().locator('.chat__answer-actions button')).toHaveText(['Cancel', 'Retry']);
    await items.first().locator('textarea').fill('All of them at once');
    await expect(items.first().locator('.chat__answer-actions button')).toHaveText(['Cancel', 'Send answer']);
    await expect(items.first().locator('.chat__answer-error')).toBeHidden();
    await screen.locator('#wf-chat-fail').check();
    await items.first().getByRole('button', { name: 'Send answer' }).click();
    await items.first().getByRole('button', { name: 'Retry' }).click();
    await expect(items).toHaveCount(4);
    for (let left = 4; left > 0; left -= 1) {
        await items.first().getByRole('button', { name: 'Answer' }).click();
        await items.first().locator('textarea').fill('Yes');
        await items.first().getByRole('button', { name: 'Send answer' }).click();
        await expect(items).toHaveCount(left - 1);
    }
    await expect(screen.getByRole('heading', { name: 'No open questions' })).toBeVisible();
    await expect(screen.locator('#wf-chat-questions-empty button')).toHaveCount(0);
    await expect(screen.locator('#wf-chat-back')).toBeFocused();
    await expect(screen.locator('#wf-chat-questions-count')).toBeHidden();
    await screen.locator('#wf-chat-back').click();
    await expect(screen.locator('#wf-chat-questions-button')).toHaveAccessibleName('Open questions');
    await expect(screen.locator('#wf-chat-log')).toBeVisible();
    expect(errors).toEqual([]);
});

test('links a new question from its chat line, and keeps an open answer box when another question is answered elsewhere', { tag: '@any-theme' }, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(`${origins.http()}#wf-chat`);
    const screen = page.locator('#wf-chat');
    const items = screen.locator('.chat__question');
    await screen.locator('#wf-chat-ask').click();
    await expect(screen.locator('#wf-chat-questions-button')).toHaveAccessibleName('6 open questions');
    const line = screen.locator('.chat__message--question');
    await expect(line).toContainText('New question.');
    await expect(line.locator('.chat__meta')).toHaveText(/^AI engineer on T0415 · \d\d:\d\d$/);
    await line.getByRole('button', { name: 'Show the question' }).click();
    await expect(items).toHaveCount(6);
    await expect(items.last().getByRole('button', { name: 'Answer' })).toBeFocused();
    await items.last().getByRole('button', { name: 'Answer' }).click();
    await items.last().locator('textarea').fill('Two files');
    await screen.locator('#wf-chat-elsewhere').click();
    await expect(items).toHaveCount(5);
    await expect(items.first()).not.toContainText('Load older messages');
    await expect(items.last().locator('textarea')).toHaveValue('Two files');
    await items.last().locator('textarea').press('Enter');
    await expect(items).toHaveCount(4);
    await screen.locator('#wf-chat-back').click();
    // Both answers show in the chat, and the line of an answered question no longer links to the list.
    await expect(screen.locator('.chat__message--answer')).toHaveCount(2);
    await expect(line).toContainText('Answered');
    await expect(line.getByRole('button')).toHaveCount(0);
    expect(errors).toEqual([]);
});

test('reads the open questions with Answer disabled when read-only, and shows no number without open questions', { tag: '@any-theme' }, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(`${origins.http()}?start=readonly#wf-chat`);
    const screen = page.locator('#wf-chat');
    await screen.locator('#wf-chat-questions-button').click();
    await expect(screen.locator('#wf-chat-questions-note')).toHaveText('The assistant is not running, so answers cannot be sent.');
    const answer = screen.locator('.chat__question').first().getByRole('button', { name: 'Answer' });
    await expect(answer).toBeDisabled();
    await expect(answer).toHaveAccessibleDescription('The assistant is not running, so answers cannot be sent.');
    await page.goto(`${origins.http()}?start=empty#wf-chat`);
    await expect(screen.locator('#wf-chat-questions-button')).toHaveAccessibleName('Open questions');
    await expect(screen.locator('#wf-chat-questions-count')).toBeHidden();
    expect(errors).toEqual([]);
});

test('names every chat header icon button in a tooltip, asks Cancel or New conversation, and hints Ask a question', { tag: '@any-theme' }, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(`${origins.http()}#wf-chat`);
    const screen = page.locator('#wf-chat');
    const label = page.locator('#wf-chat-label');
    await expect(screen.locator('#wf-chat-input')).toHaveAttribute('placeholder', 'Ask a question');
    for (const [id, name] of [['#wf-chat-questions-button', '5 open questions'], ['#wf-chat-new', 'New conversation'], ['#wf-chat-close', 'Close panel']]) {
        await expect(screen.locator(id)).toHaveAttribute('title', name);
        await screen.locator(id).hover();
        await expect(label).toBeVisible();
        await expect(label).toHaveText(name);
    }
    await page.mouse.move(0, 0);
    await expect(label).toBeHidden();
    await expect(screen.locator('#wf-chat-close')).toHaveAttribute('title', 'Close panel');
    await screen.locator('#wf-chat-new').click();
    await expect(screen.locator('#wf-chat-confirm')).toContainText('Start a new conversation? This clears the current messages.');
    // Cancel comes first, both buttons sit at the end edge, and each sentence starts on its own line.
    const asked = await screen.locator('#wf-chat-confirm').evaluate((box) => {
        const lines = [...box.querySelectorAll('.chat__confirm-line')].map(line => line.getBoundingClientRect());
        const buttons = [...box.querySelectorAll('button')];
        const style = getComputedStyle(box);
        const inner = box.getBoundingClientRect().right - parseFloat(style.paddingRight) - parseFloat(style.borderRightWidth);
        return {
            names: buttons.map(button => button.textContent),
            lines: lines.length,
            below: lines[1].top - lines[0].bottom,
            starts: Math.abs(lines[1].left - lines[0].left),
            end: Math.abs(inner - buttons.at(-1).getBoundingClientRect().right),
            row: Math.abs(buttons[0].getBoundingClientRect().top - buttons[1].getBoundingClientRect().top)
        };
    });
    expect(asked.names).toEqual(['Cancel', 'New conversation']);
    expect(asked.lines).toBe(2);
    expect(asked.below).toBeGreaterThanOrEqual(-1);
    expect(asked.starts).toBeLessThanOrEqual(1);
    expect(asked.end).toBeLessThanOrEqual(1);
    expect(asked.row).toBeLessThanOrEqual(1);
    await screen.locator('#wf-chat-confirm').getByRole('button', { name: 'Cancel' }).click();
    await expect(screen.locator('#wf-chat-new')).toBeFocused();
    await page.mouse.move(0, 0);
    await page.keyboard.press('Shift+Tab');
    await expect(label).toBeVisible();
    await expect(label).toHaveText('5 open questions');
    await screen.locator('#wf-chat-questions-button').click();
    await screen.locator('#wf-chat-back').hover();
    await expect(label).toHaveText('Back to the chat');
    expect(errors).toEqual([]);
});

test('fills the whole phone screen with the chat, and Close returns to the side panel', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    const errors = trackErrors(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${origins.http()}#wf-chat`);
    const frame = page.locator('#wf-chat-frame');
    await page.locator('#wf-chat-width').selectOption('screen');
    await expect(page.locator('#wf-chat-input')).toBeFocused();
    expect(await frame.boundingBox()).toEqual({ x: 0, y: 0, width: 390, height: 844 });
    await page.locator('#wf-chat-close').click();
    await expect(page.locator('#wf-chat-width')).toHaveValue('20rem');
    expect((await frame.boundingBox()).width).toBeLessThanOrEqual(320);
    expect(errors).toEqual([]);
});

test('keeps the open questions and the whole-screen chat inside 320 px with 200% text', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    const errors = trackErrors(page);
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto(`${origins.http()}#wf-chat`);
    await page.addStyleTag({ content: TEXT_200 });
    const screen = page.locator('#wf-chat');
    await screen.locator('#wf-chat-questions-button').click();
    await screen.locator('.chat__question').nth(2).getByRole('button', { name: 'Answer' }).click();
    for (const target of [screen, page.locator('#wf-chat-frame')]) {
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
        expect(await target.evaluate(node => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(0);
        expect(await midWordBreaks(target)).toEqual([]);
        expect(await escapingText(target)).toEqual([]);
        await page.locator('#wf-chat-width').selectOption('screen');
    }
    expect(errors).toEqual([]);
});

// The text baseline of a one-line message box and of a button label, from their fonts and boxes.
// Top of one message relative to the scrolling messages area, in px.
const placeOf = (log, id) => log.evaluate((node, messageId) => {
    const item = node.querySelector(`.chat__message[data-id="${messageId}"]`);
    return item.getBoundingClientRect().top - node.getBoundingClientRect().top;
}, id);

test('loads older chat messages near the top while the message in view keeps its place, down to Start of conversation', { tag: '@any-theme' }, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(`${origins.http()}#wf-chat`);
    const screen = page.locator('#wf-chat');
    const log = screen.locator('#wf-chat-log');
    const row = screen.locator('#wf-chat-older');
    await expect(row).toBeHidden();
    await expect(screen.locator('.chat__message')).toHaveCount(5);
    // Scroll near the top in steps, as a wheel does; the first message must not move when the page lands above it.
    await log.evaluate((node) => {
        node.scrollTop = 40;
    });
    await expect(row).toHaveText('Loading older messages');
    const before = await placeOf(log, '1');
    await expect(screen.locator('.chat__message')).toHaveCount(25);
    expect(Math.abs(await placeOf(log, '1') - before)).toBeLessThanOrEqual(1);
    await expect(row).toBeHidden();
    // Only one page loads at a time.
    await log.evaluate((node) => {
        node.scrollTop = 40;
        node.scrollTop = 30;
        node.scrollTop = 20;
    });
    await expect(screen.locator('.chat__message')).toHaveCount(45);
    // A failed page shows Retry and loads nothing further by itself.
    await screen.locator('#wf-chat-page-fail').check();
    await log.evaluate((node) => {
        node.scrollTop = 40;
    });
    await expect(row).toContainText('Older messages did not load.');
    await log.evaluate((node) => {
        node.scrollTop = 10;
        node.scrollTop = 40;
    });
    await page.waitForTimeout(1000);
    await expect(screen.locator('.chat__message')).toHaveCount(45);
    await row.getByRole('button', { name: 'Retry' }).click();
    await expect(row).toHaveText('Loading older messages');
    const kept = await placeOf(log, 'h21');
    await expect(screen.locator('.chat__message')).toHaveCount(65);
    expect(Math.abs(await placeOf(log, 'h21') - kept)).toBeLessThanOrEqual(1);
    await expect(row).toHaveText('Start of conversation');
    await log.evaluate((node) => {
        node.scrollTop = 0;
    });
    await page.waitForTimeout(1000);
    await expect(screen.locator('.chat__message')).toHaveCount(65);
    await expect(row).toBeInViewport();
    expect(errors).toEqual([]);
});

test('searches the chat, jumps to a match far back, loads newer messages below it, and returns with Jump to latest', { tag: '@any-theme' }, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(`${origins.http()}#wf-chat`);
    const screen = page.locator('#wf-chat');
    const log = screen.locator('#wf-chat-log');
    const input = screen.locator('#wf-chat-search-input');
    const status = screen.locator('#wf-chat-search-status');
    await screen.locator('#wf-chat-input').fill('Half a message');
    await screen.locator('#wf-chat-search-button').click();
    await expect(screen.locator('#wf-chat-heading')).toHaveText('Search messages');
    await expect(input).toBeFocused();
    await expect(log).toBeHidden();
    await expect(screen.locator('#wf-chat-composer')).toBeHidden();
    await expect(status).toHaveText('Type at least 2 letters to search this conversation.');
    // The status starts where the text typed in the field starts.
    expect(Math.abs(await textStart(status) - await controlTextStart(input))).toBeLessThanOrEqual(1);
    // A newer search replaces an older one that answers late.
    await input.fill('currency');
    await input.fill('balance');
    await expect(status).toHaveText('13 messages found');
    await expect(screen.locator('#wf-chat-status')).toHaveText('13 messages found');
    const rows = screen.locator('.chat__result');
    await expect(rows).toHaveCount(10);
    await expect(rows.first().locator('mark')).toHaveText('balance');
    expect(await rows.evaluateAll(nodes => nodes.every(node => /balance/i.test(node.textContent)))).toBe(true);
    await expect(rows.first().locator('.chat__meta')).toContainText('AI engineer');
    // More matches load near the end of the list; the oldest match is the last one.
    const box = screen.locator('#wf-chat-results-box');
    await box.evaluate((node) => {
        node.scrollTop = node.scrollHeight;
    });
    await expect(screen.locator('#wf-chat-results-edge')).toHaveText('Loading more matches');
    await expect(rows).toHaveCount(13);
    await expect(rows.last().locator('.chat__meta')).toContainText('Dec 25');
    await rows.last().click();
    await expect(screen.locator('#wf-chat-heading')).toHaveText('Assistant');
    const found = screen.locator('.chat__message--found');
    await expect(found).toBeVisible();
    await expect(found).toBeInViewport({ ratio: 1 });
    await expect(found).toContainText('balance');
    await expect(found).toBeFocused();
    await expect(screen.locator('.chat__message[data-id="5"]')).toHaveCount(0);
    await expect(screen.locator('#wf-chat-jump')).toBeVisible();
    await expect(screen.locator('#wf-chat-input')).toHaveValue('Half a message');
    await expect(found).toHaveCount(0, { timeout: 4000 });
    // Scrolling down loads the newer page below.
    const shown = await screen.locator('.chat__message').count();
    await log.evaluate((node) => {
        node.scrollTop = node.scrollHeight;
    });
    await expect(screen.locator('#wf-chat-newer')).toBeVisible();
    await expect.poll(() => screen.locator('.chat__message').count()).toBeGreaterThan(shown);
    await screen.locator('#wf-chat-jump').click();
    await expect(screen.locator('#wf-chat-jump')).toBeHidden();
    await expect(screen.locator('.chat__message').last()).toHaveAttribute('data-id', '5');
    await expect(screen.locator('.chat__message')).toHaveCount(5);
    expect(await log.evaluate(node => node.scrollHeight - node.scrollTop - node.clientHeight)).toBeLessThan(8);
    expect(errors).toEqual([]);
});

test('uses the chat search by keyboard only, shows No messages found and a failed search, and closes with Escape', { tag: '@any-theme' }, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(`${origins.http()}#wf-chat`);
    const screen = page.locator('#wf-chat');
    const button = screen.locator('#wf-chat-search-button');
    const input = screen.locator('#wf-chat-search-input');
    const status = screen.locator('#wf-chat-search-status');
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(input).toBeFocused();
    await page.keyboard.type('zebra');
    await expect(status).toHaveText('No messages found');
    await expect(screen.locator('.chat__result')).toHaveCount(0);
    await screen.locator('#wf-chat-page-fail').check();
    await input.focus();
    await page.keyboard.press('ControlOrMeta+A');
    await page.keyboard.type('review');
    const edge = screen.locator('#wf-chat-results-edge');
    await expect(edge).toContainText('The search failed');
    await page.keyboard.press('Tab');
    await expect(edge.getByRole('button', { name: 'Retry' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(status).toHaveText('1 message found');
    await page.keyboard.press('ArrowDown');
    await expect(screen.locator('.chat__result').first()).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(input).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    const found = screen.locator('.chat__message--found');
    await expect(found).toContainText('T0412 is waiting for review.');
    await expect(found).toBeFocused();
    // Search opens again with the last query, and Escape returns to the conversation.
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(input).toHaveValue('review');
    await page.keyboard.press('Escape');
    await expect(screen.locator('#wf-chat-heading')).toHaveText('Assistant');
    await expect(button).toBeFocused();
    await expect(screen.locator('#wf-chat-log')).toBeVisible();
    expect(errors).toEqual([]);
});

test('keeps the chat search and the older messages row inside 320 px with 200% text', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    const errors = trackErrors(page);
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto(`${origins.http()}#wf-chat`);
    await page.addStyleTag({ content: TEXT_200 });
    const screen = page.locator('#wf-chat');
    const frame = page.locator('#wf-chat-frame');
    await screen.locator('#wf-chat-page-fail').check();
    await screen.locator('#wf-chat-log').evaluate((node) => {
        node.scrollTop = 40;
    });
    await expect(screen.locator('#wf-chat-older')).toContainText('Older messages did not load.');
    for (const step of ['older', 'search']) {
        if (step === 'search') {
            await screen.locator('#wf-chat-search-button').click();
            await screen.locator('#wf-chat-search-input').fill('balance');
            await expect(screen.locator('.chat__result').first()).toBeVisible();
            expect(Math.abs(await textStart(screen.locator('#wf-chat-search-status')) - await controlTextStart(screen.locator('#wf-chat-search-input')))).toBeLessThanOrEqual(1);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth), step).toBeLessThanOrEqual(320);
        expect(await frame.evaluate(node => node.scrollWidth - node.clientWidth), step).toBeLessThanOrEqual(0);
        expect(await midWordBreaks(screen), step).toEqual([]);
        expect(await escapingText(screen), step).toEqual([]);
    }
    expect(errors).toEqual([]);
});

const baselines = screen => screen.evaluate((root) => {
    const metrics = (node) => {
        const context = document.createElement('canvas').getContext('2d');
        const style = getComputedStyle(node);
        context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        const { fontBoundingBoxAscent: ascent, fontBoundingBoxDescent: descent } = context.measureText('Send');
        return { ascent, descent, style };
    };
    const input = root.querySelector('#wf-chat-input');
    const text = metrics(input);
    const line = parseFloat(text.style.lineHeight);
    const top = input.getBoundingClientRect().top + parseFloat(text.style.paddingTop);
    const send = root.querySelector('#wf-chat-send');
    const range = document.createRange();
    range.selectNodeContents(send);
    const label = metrics(send);
    const box = range.getBoundingClientRect();
    return { text: top + (line - text.ascent - text.descent) / 2 + text.ascent, label: box.top + (box.height - label.ascent - label.descent) / 2 + label.ascent };
});

for (const large of [false, true]) {
    test(`aligns the chat hint with the typed text, and the text with the Send label${large ? ' at 200% text' : ''}`, { tag: '@any-theme' }, async ({ page }) => {
        await page.goto(`${origins.http()}#wf-chat`);
        if (large) {
            await page.addStyleTag({ content: TEXT_200 });
        }
        const screen = page.locator('#wf-chat');
        const input = screen.locator('#wf-chat-input');
        await input.fill('Typed');
        const edge = node => node.getBoundingClientRect().left + parseFloat(getComputedStyle(node).paddingLeft);
        expect(Math.abs(await input.evaluate(edge) - await screen.locator('#wf-chat-hint').evaluate(edge))).toBeLessThan(0.5);
        const { text, label } = await baselines(screen);
        expect(Math.abs(text - label)).toBeLessThan(1);
    });
}

test('turns Send into Retry after a failed send, without a button in the alert, and keeps the newest message in view', { tag: '@any-theme' }, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(`${origins.http()}#wf-chat`);
    const screen = page.locator('#wf-chat');
    const log = screen.locator('#wf-chat-log');
    const input = screen.locator('#wf-chat-input');
    const send = screen.locator('#wf-chat-send');
    const gap = () => log.evaluate(node => node.scrollHeight - node.scrollTop - node.clientHeight);
    await screen.locator('#wf-chat-fail').check();
    await input.fill('First line');
    await input.press('Shift+Enter');
    await input.pressSequentially('Second line');
    await expect.poll(gap).toBeLessThan(2);
    await input.press('Enter');
    await expect(screen.locator('#wf-chat-error')).toBeVisible();
    await expect(screen.locator('#wf-chat-error button')).toHaveCount(0);
    await expect(send).toHaveText('Retry');
    await expect(send).toHaveAccessibleName('Retry');
    await expect.poll(gap).toBeLessThan(2);
    await input.pressSequentially('.');
    await expect(send).toHaveText('Send');
    await expect(screen.locator('#wf-chat-error')).toBeHidden();
    await screen.locator('#wf-chat-fail').check();
    await send.click();
    const before = await screen.locator('.chat__message--user').count();
    await send.click();
    await expect(screen.locator('.chat__message--user')).toHaveCount(before + 1);
    await expect(send).toHaveText('Stop');
    expect(errors).toEqual([]);
});

test('scrolls the chat so an expanded steps part is in view', { tag: '@any-theme' }, async ({ page }) => {
    await page.goto(`${origins.http()}#wf-chat`);
    const screen = page.locator('#wf-chat');
    const log = screen.locator('#wf-chat-log');
    const steps = screen.locator('.chat__activities').first();
    // A lower messages area leaves only the closed line in view at its bottom edge, so its list opens below the edge.
    await log.evaluate((node) => {
        node.scrollTop = 0;
        const summary = node.querySelector('.chat__activities > summary').getBoundingClientRect();
        node.style.maxBlockSize = `${summary.bottom - node.getBoundingClientRect().top + 2}px`;
    });
    await expect(screen.locator('#wf-chat-jump')).toBeHidden();
    await steps.locator('summary').evaluate(node => node.click());
    await expect(steps).toHaveAttribute('open', '');
    await expect.poll(() => steps.evaluate((node) => {
        const view = node.closest('.chat__log').getBoundingClientRect();
        const box = node.getBoundingClientRect();
        return box.top >= view.top - 1 && box.bottom <= view.bottom + 1;
    })).toBe(true);
    // An open steps part of the newest answer keeps the chat at its bottom.
    await log.evaluate(node => node.style.removeProperty('max-block-size'));
    await screen.locator('#wf-chat-stream').uncheck();
    await screen.locator('#wf-chat-input').fill('Again?');
    await screen.locator('#wf-chat-input').press('Enter');
    await expect(screen.locator('#wf-chat-send')).toHaveText('Send', { timeout: 15000 });
    await screen.locator('.chat__activities').last().locator('summary').click();
    await expect.poll(() => log.evaluate(node => node.scrollHeight - node.scrollTop - node.clientHeight)).toBeLessThan(2);
});

test('shows a moving bar over the whole chat width while an answer runs, and a fading one with reduced motion', async ({ page }) => {
    await page.goto(`${origins.http()}#wf-chat`);
    const screen = page.locator('#wf-chat');
    const bar = screen.locator('#wf-chat-bar');
    const look = () => bar.evaluate((node) => {
        const style = getComputedStyle(node, '::before');
        return { transform: style.transform, opacity: Number(style.opacity) };
    });
    await expect(bar).toBeHidden();
    await screen.locator('#wf-chat-input').fill('Why did it fail?');
    await screen.locator('#wf-chat-input').press('Enter');
    await expect(bar).toBeVisible();
    await expect(screen.locator('.spinner')).toHaveCount(0);
    const [width, whole] = await Promise.all(['#wf-chat-bar', '.chat'].map(selector => screen.locator(selector).evaluate(node => node.getBoundingClientRect().width)));
    expect(Math.abs(width - whole)).toBeLessThan(1);
    const first = await look();
    await expect.poll(async () => (await look()).transform).not.toBe(first.transform);
    // Reduced motion: the bar stays in place, and its strength changes instead.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const still = await look();
    expect(still.transform).toBe('none');
    await expect.poll(async () => Math.abs((await look()).opacity - still.opacity)).toBeGreaterThan(0.1);
    expect((await look()).transform).toBe('none');
    await screen.locator('#wf-chat-send').click();
    await expect(bar).toBeHidden();
});

test('lets a ray of light pass over Thinking, brightens it in place with reduced motion, and keeps the steps plain', async ({ page }) => {
    await page.goto(`${origins.http()}#wf-chat`);
    const screen = page.locator('#wf-chat');
    const text = screen.locator('.chat__progress-text');
    const look = () => text.evaluate((node) => {
        const style = getComputedStyle(node);
        return { position: style.backgroundPositionX, image: style.backgroundImage, color: style.color, animation: style.animationName };
    });
    await screen.locator('#wf-chat-input').fill('Why did it fail?');
    await screen.locator('#wf-chat-input').press('Enter');
    await expect(text).toHaveText('Thinking');
    const first = await look();
    expect(first.image).toContain('linear-gradient');
    await expect.poll(async () => (await look()).position).not.toBe(first.position);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const still = await look();
    expect(still.image).toBe('none');
    await expect.poll(async () => (await look()).color).not.toBe(still.color);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(text).toHaveText('Read the conversion report of iteration 6');
    expect(await look()).toMatchObject({ image: 'none', animation: 'none' });
    // Forced colors keep the word readable, without the light.
    await screen.locator('#wf-chat-send').click();
    await page.emulateMedia({ forcedColors: 'active' });
    await screen.locator('#wf-chat-input').fill('And now?');
    await screen.locator('#wf-chat-input').press('Enter');
    await expect(text).toHaveText('Thinking');
    expect(await look()).toMatchObject({ image: 'none', animation: 'none' });
    expect((await look()).color).not.toBe('rgba(0, 0, 0, 0)');
});

test('heads server notes and new questions with who and when, small and gray at the start edge', { tag: '@any-theme' }, async ({ page }) => {
    await page.goto(`${origins.http()}#wf-chat`);
    const screen = page.locator('#wf-chat');
    const note = screen.locator('.chat__message--system').first();
    await expect(note.locator('.chat__meta')).toHaveText(/^Work manager · \d\d:\d\d$/);
    await expect(note.locator('.chat__text')).toHaveText('T0412 is waiting for review.');
    const left = locator => locator.evaluate(node => node.getBoundingClientRect().left);
    const answer = screen.locator('.chat__message--assistant .chat__meta').first();
    await screen.locator('#wf-chat-note').click();
    await expect(screen.locator('.chat__message').last().locator('.chat__meta')).toHaveText(/^Work manager · \d\d:\d\d$/);
    await screen.locator('#wf-chat-ask').click();
    const line = screen.locator('.chat__message--question').last();
    await expect(line.locator('.chat__meta')).toHaveText(/ · \d\d:\d\d$/);
    for (const item of [note, line]) {
        expect(Math.abs(await left(item.locator('.chat__meta')) - await left(answer))).toBeLessThan(1);
        expect(Math.abs(await left(item.locator('.chat__text')) - await left(answer))).toBeLessThan(1);
        const [size, normal] = await Promise.all([item.locator('.chat__text'), screen.locator('.chat__message--user .chat__text').first()].map(text => text.evaluate(node => parseFloat(getComputedStyle(node).fontSize))));
        expect(size).toBeLessThan(normal);
    }
});

test('puts who asks above each question, buttons at the right, and the sent answer in the chat', { tag: '@any-theme' }, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(`${origins.http()}#wf-chat`);
    const screen = page.locator('#wf-chat');
    const item = screen.locator('.chat__question').first();
    const box = locator => locator.evaluate(node => node.getBoundingClientRect().toJSON());
    await screen.locator('#wf-chat-questions-button').click();
    const [meta, text, answer, row] = await Promise.all([item.locator('.chat__meta'), item.locator('.chat__question-text'), item.getByRole('button', { name: 'Answer' }), item].map(box));
    expect(meta.bottom).toBeLessThanOrEqual(text.top);
    expect(text.bottom).toBeLessThanOrEqual(answer.top);
    expect(Math.abs(answer.right - row.right)).toBeLessThan(1);
    await item.getByRole('button', { name: 'Answer' }).click();
    const [cancel, send] = await Promise.all(['Cancel', 'Send answer'].map(name => box(item.getByRole('button', { name }))));
    expect(cancel.right).toBeLessThanOrEqual(send.left);
    expect(Math.abs(send.right - row.right)).toBeLessThan(1);
    await item.locator('textarea').fill('50 at a time');
    await item.getByRole('button', { name: 'Send answer' }).click();
    await expect(screen.locator('.chat__question')).toHaveCount(4);
    await screen.locator('#wf-chat-back').click();
    const sent = screen.locator('.chat__message--answer');
    await expect(sent).toContainText('You');
    await expect(sent.locator('.chat__quote')).toContainText('AI engineer on T0405');
    await expect(sent.locator('.chat__quote')).toContainText('Load older messages 50 at a time, or all of them at once?');
    await expect(sent.locator('.chat__text').last()).toHaveText('50 at a time');
    // An answer sent while another one runs stays, and the running one still ends in place.
    await screen.locator('#wf-chat-input').fill('Go on');
    await screen.locator('#wf-chat-input').press('Enter');
    await screen.locator('#wf-chat-ask').click();
    await expect(screen.locator('#wf-chat-send')).toHaveText('Send', { timeout: 20000 });
    await expect(screen.locator('.chat__message').last()).toContainText('New question.');
    expect(errors).toEqual([]);
});
