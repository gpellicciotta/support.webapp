// Browser integration checks for data-loader.js and auto-refresh.js in the admin console shell demo.
import { expect, test } from '@playwright/test';
import { settleGalleryStyles, smallTargets } from './gallery-helpers.js';

test('admin console status view keeps content during refresh failure, recovers via Retry, and handles 401', { tag: '@any-theme' }, async ({ page }) => {
    test.skip(page.viewportSize().width < 1024, 'admin console demo targets desktop widths');
    const problems = [];
    page.on('console', (message) => message.type() === 'error' && problems.push(`console: ${message.text()}`));
    page.on('pageerror', (error) => problems.push(`page: ${error.message}`));
    page.on('requestfailed', (request) => problems.push(`request failed: ${request.url()}`));
    page.on('response', (response) => response.status() >= 400 && problems.push(`HTTP ${response.status()}: ${response.url()}`));

    const response = await page.goto('/demo/shell-admin-console.html', { waitUntil: 'load' });
    expect(response.status()).toBe(200);
    await settleGalleryStyles(page);

    const section = page.locator('[data-admin-loader-demo]');
    const host = section.locator('[data-admin-status-host]');
    await expect(section).toBeVisible();
    await expect(host.locator('.list--facts')).toBeVisible();

    // Refresh failure keeps the shown facts in place under an inline warning banner with <time> and Retry.
    await section.locator('[data-admin-load="fail-once"]').click();
    const warningBanner = host.locator('[data-data-loader-warning]');
    await expect(warningBanner).toBeVisible();
    await expect(warningBanner).toHaveClass(/banner--warning/);
    await expect(warningBanner.locator('.banner__text')).toContainText('Server status could not be refreshed:');
    await expect(warningBanner.locator('.banner__text')).toContainText('Showing data from');
    await expect(host.locator('.list--facts')).toBeVisible();
    await expect(host.locator('[data-fact="checks"]')).toHaveText('1');

    // Focusing the warning's <time> opens its UTC tooltip inside the viewport and shows the dotted underline.
    const timeEl = warningBanner.locator('time');
    await expect(timeEl).toHaveAttribute('datetime', /.+/);
    const timeStyle = await timeEl.evaluate((el) => getComputedStyle(el).textDecorationLine + ' ' + getComputedStyle(el).textDecorationStyle);
    expect(timeStyle).toBe('underline dotted');
    const tipId = await timeEl.getAttribute('aria-describedby');
    expect(tipId).toBeTruthy();
    await timeEl.focus();
    const tooltip = page.locator(`#${tipId}`);
    await expect(tooltip).toBeVisible();
    await expect(tooltip).toContainText('UTC');

    const retryBtn = warningBanner.locator('[data-data-loader-action="retry"]');
    await expect(retryBtn).toHaveAccessibleName('Retry');
    await expect(retryBtn.locator('use')).toHaveAttribute('href', /#icon-refresh$/);

    await retryBtn.click();
    await expect(host.locator('.list--facts')).toBeVisible();
    await expect(host.locator('[data-fact="server-status"] .chip--status')).toHaveText('Healthy');
    await expect(host.locator('[data-fact="checks"]')).toHaveText('2');
    await expect(host.locator('[data-data-loader-warning]')).toHaveCount(0);

    // Quiet refresh keeps the shown facts visible and patches changed values in place.
    await section.locator('[data-admin-load="quiet"]').click();
    await expect(host.locator('[data-fact="checks"]')).toHaveText('3');

    // 401 offers Sign in through the app callback when onUnauthorized is not configured.
    await section.locator('[data-admin-load="unauthorized"]').click();
    const authBanner = host.locator('[data-data-loader-error="unauthorized"]');
    await expect(authBanner).toBeVisible();
    await expect(authBanner.locator('.banner__text')).toContainText('Sign in again.');
    const signInBtn = authBanner.locator('[data-data-loader-action="sign-in"]');
    await expect(signInBtn).toHaveAccessibleName('Sign in');
    await signInBtn.click();
    await expect(page.locator('.toast-region .toast')).toContainText('Sign-in');

    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect((await smallTargets(page, 'button:not(:disabled), input, select')).small).toEqual([]);
    expect(problems).toEqual([]);
});

test('sampling a refreshing view every 100 ms never sees the loading state after first load and keeps focus and checks', { tag: '@any-theme' }, async ({ page }) => {
    const problems = [];
    page.on('console', (message) => message.type() === 'error' && problems.push(`console: ${message.text()}`));
    page.on('pageerror', (error) => problems.push(`page: ${error.message}`));
    page.on('requestfailed', (request) => problems.push(`request failed: ${request.url()}`));
    page.on('response', (response) => response.status() >= 400 && problems.push(`HTTP ${response.status()}: ${response.url()}`));

    const response = await page.goto('/demo/shell-admin-console.html', { waitUntil: 'load' });
    expect(response.status()).toBe(200);
    await settleGalleryStyles(page);

    const result = await page.evaluate(async () => {
        const [{ attachDataLoader }, { attachAutoRefresh }, { createDomBuilders }] = await Promise.all([
            import('/js/data-loader.js'),
            import('/js/auto-refresh.js'),
            import('/js/dom-builders.js')
        ]);

        const dom = createDomBuilders(document);
        const container = document.createElement('section');
        container.className = 'card';
        document.querySelector('.app__main').prepend(container);

        let turn = 1;
        let mode = 'same';
        let unauthorizedCalls = 0;
        let autoRefresh = null;

        const loader = attachDataLoader(container, {
            document,
            dom,
            what: 'Status',
            onUnauthorized: () => {
                unauthorizedCalls += 1;
                autoRefresh?.pause();
            },
            fetcher: () => new Promise((resolve, reject) => {
                setTimeout(() => {
                    if (mode === 'unauthorized') {
                        reject(Object.assign(new Error('Not signed in'), { status: 401 }));
                        return;
                    }
                    if (mode === 'changed') {
                        turn += 1;
                    }
                    resolve({ turn });
                }, 420);
            }),
            render: (data) => [
                dom.h('h3', { 'data-key': 'title', tabindex: '-1' }, `Turn ${data.turn}`),
                dom.h('input', { class: 'field__control', type: 'text', value: 'server', 'data-key': 'draft' }),
                dom.checkbox('Keep checked', { checked: false })
            ]
        });

        await loader.load();
        const heading = container.querySelector('h3');
        const input = container.querySelector('input[type="text"]');
        const check = container.querySelector('input[type="checkbox"]');
        input.focus();
        input.value = 'in-progress draft';
        check.checked = true;

        // Sample every 100 ms through slow unchanged and changed refreshes.
        const loadingObserved = [];
        const sampler = setInterval(() => {
            const status = container.querySelector('[data-data-loader-status]');
            const text = status?.textContent?.trim() ?? '';
            if (text) {
                loadingObserved.push(text);
            }
        }, 100);

        let polls = 0;
        autoRefresh = attachAutoRefresh({
            document,
            interval: 150,
            onPoll: () => {
                polls += 1;
                if (polls === 2) {
                    mode = 'changed';
                }
                else if (polls === 3) {
                    mode = 'unauthorized';
                }
                return loader.reload();
            }
        });

        // Wait through 3 slow polls (~1.8 s) plus extra idle time to verify pause stops polling.
        await new Promise((resolve) => setTimeout(resolve, 2300));
        clearInterval(sampler);
        const pollsAtPause = polls;
        await new Promise((resolve) => setTimeout(resolve, 400));

        const snapshot = {
            loadingObserved,
            sameHeadingNode: container.querySelector('h3') === heading,
            headingText: heading.textContent,
            sameInputNode: container.querySelector('input[type="text"]') === input,
            inputFocused: document.activeElement === input,
            inputValue: input.value,
            checkKept: check.checked,
            unauthorizedCalls,
            paused: autoRefresh.isPaused(),
            pollsAtPause,
            pollsAfterPause: polls
        };

        autoRefresh.destroy();
        loader.destroy();
        container.remove();
        return snapshot;
    });

    expect(result.loadingObserved).toEqual([]);
    expect(result.sameHeadingNode).toBe(true);
    expect(result.headingText).toBe('Turn 2');
    expect(result.sameInputNode).toBe(true);
    expect(result.inputFocused).toBe(true);
    expect(result.inputValue).toBe('in-progress draft');
    expect(result.checkKept).toBe(true);
    expect(result.unauthorizedCalls).toBe(1);
    expect(result.paused).toBe(true);
    expect(result.pollsAfterPause).toBe(result.pollsAtPause);
    expect(problems).toEqual([]);
});

test('refresh warning <time> shows dotted underline and reaches a 44 px tap target on phones', { tag: '@any-theme' }, async ({ page }) => {
    const problems = [];
    page.on('console', (message) => message.type() === 'error' && problems.push(`console: ${message.text()}`));
    page.on('pageerror', (error) => problems.push(`page: ${error.message}`));
    page.on('requestfailed', (request) => problems.push(`request failed: ${request.url()}`));
    page.on('response', (response) => response.status() >= 400 && problems.push(`HTTP ${response.status()}: ${response.url()}`));

    const response = await page.goto('/demo/shell-admin-console.html#/overview', { waitUntil: 'load' });
    expect(response.status()).toBe(200);
    await settleGalleryStyles(page);

    await page.locator('[data-demo-overview="fail-once"]').click();
    const timeEl = page.locator('[data-admin-overview] [data-data-loader-warning] time');
    await expect(timeEl).toBeVisible();
    const style = await timeEl.evaluate((el) => `${getComputedStyle(el).textDecorationLine} ${getComputedStyle(el).textDecorationStyle}`);
    expect(style).toBe('underline dotted');

    if (page.viewportSize().width <= 768) {
        const box = await timeEl.boundingBox();
        expect(box.width).toBeGreaterThanOrEqual(44);
        expect(box.height).toBeGreaterThanOrEqual(44);
    }
    expect(problems).toEqual([]);
});
