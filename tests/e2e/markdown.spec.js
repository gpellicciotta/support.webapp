// Browser tests of the gallery's Markdown section: copying a code block, sideways scroll at 320 px, and unsafe input.
import { expect, test } from '@playwright/test';
import { openGallery } from './gallery-helpers.js';

const command = 'npx playwright test --last-failed --workers=4 --reporter=line tests/e2e/example.spec.js';

test('copies a code block with its Copy button and announces the copy', { tag: '@any-theme' }, async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const problems = await openGallery(page);
    const answer = page.locator('[data-markdown-demo="answer"]');
    const block = answer.locator('.markdown__code').first();
    await block.scrollIntoViewIfNeeded();
    await expect(block.locator('.markdown__code-lang')).toHaveText('sh');
    const copy = block.getByRole('button', { name: 'Copy' });
    await copy.click();
    await expect(block.locator('.markdown__copy')).toHaveText('Copied');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(command);
    await expect(page.locator('[data-live-region="polite"]')).toHaveText('Copied the code.');
    await expect(block.locator('.markdown__copy')).toHaveText('Copy', { timeout: 4000 });
    expect(problems).toEqual([]);
});

test('scrolls wide tables and code inside their own box at 320 px, never the page', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    const problems = await openGallery(page);
    const answer = page.locator('[data-markdown-demo="answer"]');
    await answer.scrollIntoViewIfNeeded();
    const page320 = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth
    }));
    expect(page320.scroll).toBeLessThanOrEqual(page320.client);
    for (const box of [answer.locator('.markdown__table'), answer.locator('.markdown__code > pre').first()]) {
        const size = await box.evaluate(element => ({ scroll: element.scrollWidth, client: element.clientWidth, tabIndex: element.tabIndex }));
        expect(size.scroll).toBeGreaterThan(size.client);
        expect(size.tabIndex).toBe(0);
    }
    expect(problems).toEqual([]);
});

test('shows unsafe input as written, as inline code, and builds no element from it', { tag: '@any-theme' }, async ({ page }) => {
    const problems = await openGallery(page);
    const unsafe = page.locator('[data-markdown-demo="unsafe"]');
    await expect(unsafe.locator('code')).toHaveText([
        '<b onclick="alert(1)">here</b>',
        '[this link](javascript:alert(1))',
        '<script>alert(\'hi\')</script>',
        '[the intranet page](https://intranet.example/x)'
    ]);
    await expect(unsafe.locator('script, b, a, [onclick]')).toHaveCount(0);
    expect(problems).toEqual([]);
});

test('keeps disc bullets and open circles for nested bullets, even inside a host list', { tag: '@any-theme' }, async ({ page }) => {
    const problems = await openGallery(page);
    const styles = await page.evaluate(async () => {
        const { renderMarkdown } = await import('/js/markdown.js');
        const host = document.createElement('ul');
        const item = document.createElement('li');
        const root = document.createElement('div');
        root.className = 'markdown';
        root.replaceChildren(...renderMarkdown('- one\n  - two\n\n1. three\n   - four', { document }));
        item.append(root);
        host.append(item);
        document.body.append(host);
        const types = [...root.querySelectorAll('ul')].map(list => getComputedStyle(list).listStyleType);
        host.remove();
        return types;
    });
    expect(styles).toEqual(['disc', 'circle', 'circle']);
    expect(problems).toEqual([]);
});
