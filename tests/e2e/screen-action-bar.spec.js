// Browser checks of the screen action bar renderer on the portal shell demo.
import { expect, test } from '@playwright/test';

/**
 * Open the portal demo, failing on console, page, and HTTP errors.
 * @param {import('@playwright/test').Page} page page to drive
 * @returns {Promise<string[]>} live problem list
 */
async function openPortal(page) {
    const problems = [];
    page.on('console', (message) => message.type() === 'error' && !message.text().includes('Failed to load resource') && problems.push(`console: ${message.text()}`));
    page.on('pageerror', (error) => problems.push(`page: ${error.message}`));
    page.on('response', (response) => response.status() >= 400 && problems.push(`HTTP ${response.status()}: ${response.url()}`));
    const response = await page.goto('/demo/shell-portal.html', { waitUntil: 'load' });
    expect(response.status()).toBe(200);
    return problems;
}

test.describe('screen action bar', () => {
    test('lists every routed view action in the Actions menu and keeps the footer and Publish in the bar', { tag: '@any-theme' }, async ({ page }) => {
        const warnings = [];
        page.on('console', (message) => message.type() === 'warning' && warnings.push(message.text()));
        const problems = await openPortal(page);
        const bar = page.locator('body > .app__action-bar[data-screen-action-bar]');
        const button = page.locator('[popovertarget="screen-actions"]');
        const menu = page.locator('#screen-actions');
        await expect(bar).toHaveCount(1);
        await expect(bar.locator('.shell-demo-footer')).toHaveText('Placeholder footer of a sample portal.');
        await expect(bar.locator('[data-screen-action-bar-item]')).toHaveText(['Publish']);
        const publishButton = bar.locator('button[data-action="sample-view.publish"]');
        await expect(publishButton).toBeDisabled();
        await expect(publishButton).toHaveAttribute('title', 'Load sample data before publishing');
        expect(warnings.filter((text) => text.includes('sample-view.calendar'))).toHaveLength(1);

        // The ⋯ opens every action: plain ones, then the download after a separator.
        await expect(button).toBeVisible();
        await button.click();
        await expect(menu).toBeVisible();
        await expect(menu.locator('[role="menuitem"] .menu__label')).toHaveText(['Publish', 'Calendar', 'Archive', 'Download summary']);
        await expect(menu.locator('[role="separator"]')).toHaveCount(1);
        const calendar = menu.locator('[data-action="sample-view.calendar"]');
        await expect(calendar).toHaveAttribute('aria-disabled', 'true');
        await expect(calendar).toHaveAccessibleDescription('Load sample data to open calendar');
        await calendar.click({ force: true });
        expect(new URL(page.url()).hash).toBe('');

        // The download runs from the keyboard and saves a named file.
        await page.keyboard.press('End');
        await expect(menu.locator('[data-action="sample-view.export"]')).toBeFocused();
        const download = page.waitForEvent('download');
        await page.keyboard.press('Enter');
        expect((await download).suggestedFilename()).toBe('sample-summary.txt');
        await expect(menu).toBeHidden();
        await expect(button).toBeFocused();
        await expect(page.locator('.toast-region .toast__text').last()).toHaveText('Downloaded sample-summary.txt.');

        // Loading the view enables Publish and Calendar; publishing enables Archive.
        await page.locator('#sample-view [data-view-retry]').click();
        await expect(page.locator('#sample-view')).toHaveAttribute('data-view-state', 'ready');
        await expect(publishButton).toBeEnabled();
        await publishButton.click();
        await expect(page.locator('.toast-region .toast__text').last()).toHaveText('Sample data published.');
        await button.click();
        await expect(menu.locator('[data-action="sample-view.archive"]')).not.toHaveAttribute('aria-disabled', 'true');
        await menu.locator('[data-action="sample-view.calendar"]').click();
        expect(new URL(page.url()).hash).toBe('#sample-calendar-title');

        // Detaching the routed view empties the menu and hides the ⋯; the bar keeps its footer.
        const toggle = page.locator('[data-demo-view-toggle]');
        await toggle.click();
        await expect(button).toBeHidden();
        await expect(bar.locator('[data-screen-action-bar-item]')).toHaveCount(0);
        await expect(bar.locator('.shell-demo-footer')).toBeVisible();
        await toggle.click();
        await expect(button).toBeVisible();
        await expect(bar.locator('[data-screen-action-bar-item]')).toHaveText(['Publish']);
        expect(problems).toEqual([]);
    });

    test('keeps the footer at the start and Publish at the end edge of the bar', { tag: '@any-theme' }, async ({ page }) => {
        const problems = await openPortal(page);
        const bar = page.locator('body > .app__action-bar');
        const [barBox, footer, group] = await Promise.all([
            bar.evaluate((element) => {
                const box = element.getBoundingClientRect();
                const style = getComputedStyle(element);
                return { left: box.left + parseFloat(style.paddingLeft), right: box.right - parseFloat(style.paddingRight) };
            }),
            bar.locator('.shell-demo-footer').boundingBox(),
            bar.locator('.app__action-group').boundingBox()
        ]);
        expect(Math.abs(footer.x - barBox.left)).toBeLessThan(1);
        expect(Math.abs(group.x + group.width - barBox.right)).toBeLessThan(1);
        expect(problems).toEqual([]);
    });
});
