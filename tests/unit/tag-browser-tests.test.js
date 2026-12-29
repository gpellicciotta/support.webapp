// Unit tests of the browser test tagger: which tests run on one theme or one width only.
import { describe, expect, it } from 'vitest';
import { ANY_THEME, ANY_WIDTH, staleFiles, tagSource } from '../../scripts/tag-browser-tests.mjs';

const tagsOf = (source, helpers = {}) => tagSource(source, helpers).tests.map(test => test.tags);

describe('tag-browser-tests', () => {
    it('tags a test that reads no theme or color as running on one theme', () => {
        const source = `test('opens the menu', async ({ page }) => {
    await page.goto('/demo/menu.html');
    await expect(page.locator('#menu')).toBeVisible();
});`;
        expect(tagsOf(source)).toEqual([[ANY_THEME]]);
        expect(tagSource(source, {}).output).toContain(`test('opens the menu', { tag: '${ANY_THEME}' }, async ({ page }) => {`);
    });

    it('keeps both themes for a test that reads a color, a theme, a contrast, a shadow, or takes a picture', () => {
        for (const line of [
            `await expect(row).toHaveCSS('border-top-color', 'rgb(1, 2, 3)');`,
            `await page.emulateMedia({ colorScheme: 'dark' });`,
            `expect(await contrastOf(page)).toBeGreaterThan(4.5);`,
            `expect(await row.evaluate(node => getComputedStyle(node).boxShadow)).toBe('none');`,
            `await page.screenshot({ path: 'proof.png' });`
        ]) {
            expect(tagsOf(`test('checks it', async ({ page }) => {\n    ${line}\n});`), line).toEqual([[]]);
        }
    });

    it('keeps both themes when a helper that the test calls reads a color', () => {
        const source = `const paint = element => element.evaluate(node => getComputedStyle(node).color);
async function open(page) {
    await page.goto('/demo/menu.html');
    return paint(page.locator('#menu'));
}
test('opens the menu', async ({ page }) => {
    await open(page);
});
test('closes the menu', async ({ page }) => {
    await page.goto('/demo/menu.html');
});`;
        expect(tagsOf(source)).toEqual([[], [ANY_THEME]]);
    });

    it('keeps both themes when an imported helper reads a color', () => {
        const source = `import { openGallery, tokenColor } from './gallery-helpers.js';
test('opens the gallery', async ({ page }) => {
    await openGallery(page);
});
test('reads the token', async ({ page }) => {
    await tokenColor(page, '--x');
});`;
        const helpers = { openGallery: 'async function openGallery(page) { await page.goto(GALLERY); }', tokenColor: 'function tokenColor(page, token) { return page.evaluate(() => getComputedStyle(document.body).color); }' };
        expect(tagsOf(source, helpers)).toEqual([[ANY_THEME], []]);
    });

    it('tags a test that sets its own viewport before its first expectation as running on one width', () => {
        const source = `for (const width of [390, 320]) {
    test(\`fits at \${width} px\`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto('/demo/menu.html');
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
}`;
        expect(tagsOf(source)).toEqual([[ANY_THEME, ANY_WIDTH]]);
        expect(tagSource(source, {}).output).toContain(`px\`, { tag: ['${ANY_THEME}', '${ANY_WIDTH}'] }, async ({ page }) => {`);
    });

    it('keeps both widths when the test expects something before it sets the viewport, or never sets it', () => {
        const late = `test('shrinks', async ({ page }) => {
    await page.goto('/demo/menu.html');
    await expect(page.locator('#menu')).toBeVisible();
    await page.setViewportSize({ width: 320, height: 900 });
});`;
        expect(tagsOf(late)).toEqual([[ANY_THEME]]);
    });

    it('counts a viewport that a helper or a beforeEach hook sets', () => {
        const source = `async function openAt(page, width) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/demo/menu.html');
}
test('fits', async ({ page }) => {
    await openAt(page, 320);
    await expect(page.locator('#menu')).toBeVisible();
});
test.describe('at 1280 px', () => {
    test.beforeEach(async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 900 });
    });
    test('shows the menu', async ({ page }) => {
        await expect(page.locator('#menu')).toBeVisible();
    });
});
test('shows the menu at the project width', async ({ page }) => {
    await expect(page.locator('#menu')).toBeVisible();
});`;
        expect(tagsOf(source)).toEqual([[ANY_THEME, ANY_WIDTH], [ANY_THEME, ANY_WIDTH], [ANY_THEME]]);
    });

    it('keeps both widths when the test reads the project or its viewport', () => {
        for (const line of ['const size = page.viewportSize();', 'const name = testInfo.project.name;', `test.skip(test.info().project.name.startsWith('mobile'), 'Hover only.');`]) {
            const source = `test('fits', async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 320, height: 900 });
    ${line}
});`;
            expect(tagsOf(source), line).toEqual([[ANY_THEME]]);
        }
    });

    it('replaces and removes tags that no longer hold, and leaves an up-to-date source unchanged', () => {
        const stale = `test('reads a color', { tag: '${ANY_THEME}' }, async ({ page }) => {
    await expect(page.locator('#x')).toHaveCSS('color', 'rgb(0, 0, 0)');
});`;
        const fixed = tagSource(stale, {}).output;
        expect(fixed).toContain(`test('reads a color', async ({ page }) => {`);
        expect(tagSource(fixed, {}).output).toBe(fixed);
    });

    it('finds every browser spec file tagged as its rules say', () => {
        // Run `node scripts/tag-browser-tests.mjs --write` after adding or changing a browser test.
        expect(staleFiles()).toEqual([]);
    });
});
