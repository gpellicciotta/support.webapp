import { expect, test } from '@playwright/test';
import { TEXT_200, TEXT_SPACING } from './gallery-helpers.js';

test('keeps a red discard border without relative colors', async ({ page }) => {
    await page.route('**/base.css', async route => {
        const response = await route.fetch();
        const body = (await response.text()).replaceAll('hsl(from', 'unsupported(from');
        await route.fulfill({ response, body });
    });
    await page.goto('/demo/issue-report.html');
    await page.locator('select').selectOption({ label: 'Filled' });
    await page.keyboard.press('Escape');
    const border = page.locator('[data-confirm]:visible');
    const expected = await border.evaluate(node => {
        node.style.color = 'color-mix(in srgb, red 75%, var(--color-danger))';
        return getComputedStyle(node).color;
    });
    await expect(border).toHaveCSS('border-top-color', expected, { timeout: 1000 });
});

test('refreshes demo context and shares the existing receipt region', { tag: '@any-theme' }, async ({ page }) => {
    await page.goto('/demo/issue-report.html');
    const region = page.locator('.toast-region');
    expect(await region.count()).toBe(1);
    const original = await region.elementHandle();
    for (const state of ['Empty', 'Filled']) {
        await page.locator('select').selectOption({ label: state });
        const dialog = page.getByRole('dialog');
        await dialog.getByText('Show context details').click();
        await expect(dialog.getByText(state, { exact: true })).toBeVisible();
        await dialog.getByText(state === 'Empty' ? 'Cancel' : 'Send', { exact: true }).click();
    }
    await expect(region.locator('.toast')).toHaveText(/#124/);
    await expect(region).toHaveCount(1);
    expect(await original.evaluate(node => node.isConnected)).toBe(true);
});

test('draws the shared header glyph in every look', { tag: '@any-theme' }, async ({ page }) => {
    for (const look of ['neutral', 'bright', 'warm']) {
        await page.goto(`/demo/issue-report.html?look=${look}`);
        const glyph = page.locator('.icon-button use');
        await expect(glyph).toHaveAttribute('href', new RegExp(`/${look}/icons.svg#icon-issue-report$`));
        const paths = await glyph.evaluate(async node => {
            const response = await fetch(node.getAttribute('href'));
            const sprite = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
            return [...sprite.querySelectorAll('#icon-issue-report path')].map(path => path.getAttribute('d'));
        });
        expect(paths).toEqual(['M5 3h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-6 4V5a2 2 0 0 1 2-2Z', 'M12 7v4m0 3h.01']);
        await expect.poll(() => glyph.evaluate(node => node.getBBox().width)).toBeGreaterThan(0);
    }
});

test('reports by keyboard and displays each gallery state', async ({ page }, info) => {
    const problems = [];
    page.on('console', message => message.type() === 'error' && problems.push(message.text()));
    page.on('pageerror', error => problems.push(error.message));
    page.on('requestfailed', request => problems.push(request.url()));
    page.on('response', response => response.status() >= 400 && problems.push(response.url()));
    const theme = info.project.use.colorScheme;
    const proof = process.env.ISSUE_PROOF;
    for (const width of info.project.name.startsWith('mobile') ? [320, 390] : [1440]) {
        await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 });
        const capture = async state => {
            if (proof) {
                const folder = state === 'before' ? 'captures' : `screenshots/round-${process.env.ISSUE_ROUND ?? '1'}/after`;
                await page.screenshot({ path: `${proof}/${folder}/${width}-${theme}-${state}.png` });
            }
        };
        if (proof) {
            expect((await page.goto('/demo/visual-style-gallery.html#help-page')).status()).toBe(200);
            await capture('before');
        }
        expect((await page.goto('/demo/issue-report.html')).status()).toBe(200);
        await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; }' });
        const icon = page.getByRole('button', { name: 'Report an issue', exact: true });
        const dialog = page.getByRole('dialog');
        const text = dialog.locator('textarea');
        const press = key => page.keyboard.press(key);
        await capture('entries');
        await press('Tab');
        await expect(icon).toBeFocused();
        await press('Enter');
        await expect(text).toBeFocused();
        await expect(dialog.getByText('Send', { exact: true })).toBeDisabled();
        const box = await dialog.boundingBox();
        expect(Math.abs(box.x + box.width - width)).toBeLessThanOrEqual(1);
        expect(box.height).toBe(page.viewportSize().height);
        const titleBox = await dialog.locator('input[name=title]').boundingBox();
        const textBox = await text.boundingBox();
        expect(Math.abs(titleBox.x - textBox.x)).toBeLessThanOrEqual(1);
        expect(Math.abs(titleBox.width - textBox.width)).toBeLessThanOrEqual(1);
        await capture('empty');
        await page.keyboard.type('Help timed out');
        await press('Enter');
        await page.keyboard.type('Twice');
        await capture('filled');
        await press('Escape');
        await expect(dialog.getByText('Keep editing')).toBeFocused();
        await capture('discard');
        await press('Escape');
        await expect(dialog.getByText('Cancel')).toBeFocused();
        await press('Tab');
        await press('Enter');
        await expect(dialog.getByRole('status')).toHaveText('Sending report…');
        await press('Escape');
        await expect(dialog).toBeVisible();
        await capture('sending');
        await expect(page.locator('.toast')).toContainText('The issue (with ID #124) has been reported.');
        await expect(icon).toBeFocused();
        await capture('sent');
        await page.locator('.toast button').click();
        for (const state of ['Failed', 'Read-only', 'Filled', 'Sending', 'Sent', 'Empty']) {
            await page.locator('select').selectOption({ label: state });
            if (state === 'Sent') {
                await expect(page.locator('.toast')).toBeVisible();
                await page.locator('.toast button').click();
                continue;
            }
            await expect(dialog).toBeVisible();
            if (state === 'Failed') {
                await expect(dialog.getByRole('alert')).toContainText('Could not connect.');
                await capture('failed');
            }
            if (state === 'Read-only') {
                await expect(text).toHaveAttribute('readonly', '');
                await capture('readonly');
            }
            if (state === 'Sending') {
                await expect(dialog).toBeHidden();
                await page.locator('.toast button').click();
                continue;
            }
            if (state === 'Empty') {
                await dialog.getByText('Show context details').click();
                await capture('context');
                expect(await dialog.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
            }
            await press('Escape');
            if (['Failed', 'Filled'].includes(state)) {
                await dialog.getByText('Discard', { exact: true }).click();
            }
            await expect(dialog).toBeHidden();
        }
        const menu = page.locator('summary');
        await menu.click();
        await page.locator('details button').click();
        await expect(text).toBeFocused();
        await press('Escape');
        await expect(menu).toBeFocused();
        await page.locator('.card button').click();
        await dialog.getByText('Cancel').click();
        await expect(page.locator('.card button')).toBeFocused();
        expect(problems).toEqual([]);
    }
});

test('context disclosure and card align at all report widths', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    for (const width of [320, 390, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto('/demo/issue-report.html');
        await page.locator('[aria-label="Report an issue"]').first().click();
        const toggle = page.getByRole('button', { name: 'Show context details' });
        const mark = await toggle.locator('[aria-hidden=true]').boundingBox();
        expect.soft(mark.width).toBeCloseTo(12, 0);
        expect.soft(mark.height).toBeCloseTo(12, 0);
        await toggle.click();
        const card = page.getByRole('dialog').locator('.card');
        await expect(card).toBeVisible();
        await card.locator('dd').last().evaluate(value => {
            value.textContent = 'x'.repeat(250);
        });
        const cells = await card.locator('dt, dd').evaluateAll(nodes => nodes.map(node => {
            const range = document.createRange();
            range.selectNodeContents(node);
            const { x, y } = range.getClientRects()[0];
            return { x, y };
        }));
        expect(cells[1].x).toBeGreaterThan(cells[0].x);
        for (const [index, cell] of cells.entries()) {
            expect(Math.abs(cell.x - cells[index % 2].x)).toBeLessThanOrEqual(1);
            expect(Math.abs(cell.y - cells[index - index % 2].y)).toBeLessThanOrEqual(2);
        }
        expect(await card.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
        await page.addStyleTag({ content: TEXT_200 + TEXT_SPACING });
        const label = await card.locator('dt').first().boundingBox();
        const value = await card.locator('dd').first().boundingBox();
        if (width < 1440) {
            expect.soft(value.x, `stack at ${width}px`).toBe(label.x);
            expect.soft(value.y).toBeGreaterThanOrEqual(label.y + label.height);
        }
        else {
            expect(value.x).toBeGreaterThan(label.x);
        }
        expect(await card.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
    }
});
