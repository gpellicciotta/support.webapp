// Browser checks that reload specs ignore only the requests their own page reload aborts.
import { expect, test } from '@playwright/test';
import { createServer } from 'node:http';
import { isReloadAbort, reloadPage } from './gallery-helpers.js';

test('a reload that aborts an in-flight icon sprite request is not a problem, but an abort outside a reload is', { tag: '@any-theme' }, async ({ page }) => {
    test.skip(page.viewportSize().width < 1024, 'admin console demo targets desktop widths');
    const problems = [];
    const failures = [];
    page.on('requestfailed', (request) => failures.push(request.failure()?.errorText));
    page.on('requestfailed', (request) => isReloadAbort(page, request) || problems.push(`request failed: ${request.url()} ${request.failure()?.errorText}`));
    await page.goto('/demo/shell-admin-console.html', { waitUntil: 'load' });
    const pager = page.locator('[data-table-state-pager]');

    // Send the next sprite request to a server that never answers, so the reload is sure to abort it in flight.
    let received;
    const sprite = new Promise(resolve => {
        received = resolve;
    });
    const stalled = createServer(() => received());
    await new Promise(resolve => stalled.listen(0, '127.0.0.1', resolve));
    try {
        await page.route('**/icons.svg', (route) => route.continue({ url: `http://127.0.0.1:${stalled.address().port}/icons.svg` }), { times: 1 });
        await pager.locator('[data-table-state-action="next"]').click();
        await sprite;
        await reloadPage(page, { waitUntil: 'load' });
    }
    finally {
        stalled.closeAllConnections();
        await new Promise(resolve => stalled.close(resolve));
    }
    expect(failures).toEqual(['net::ERR_ABORTED']);
    expect(problems).toEqual([]);

    // The same abort outside a reload is still a problem.
    await page.route('**/icons.svg', (route) => route.abort('aborted'));
    await pager.locator('[data-table-state-action="first"]').click();
    await expect.poll(() => problems).toEqual([expect.stringMatching(/icons\.svg net::ERR_ABORTED$/)]);
});
