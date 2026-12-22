// Checks the T0370 refreshing-view wireframe at 1280 and 390 px in light and dark.
// It samples the view every 100 ms through each refresh outcome and saves screenshots beside this script.
// Run from the task worktree: node {{companion-dir}}/preview.cjs
const path = require('node:path');
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd(), path.resolve(__dirname, '../../..')] }));
const assert = require('node:assert/strict');

const shots = __dirname;
const pageUrl = theme => 'file://' + process.cwd() + '/docs/design/ui-wireframes.html?theme=' + theme + '#refreshing-view';

/** Read what a 100 ms sample of the view shows. */
function sample(page) {
    return page.evaluate(() => {
        const host = document.querySelector('#wf-host');
        return {
            loading: Boolean(host.querySelector('[data-wf-status]')),
            content: host.querySelectorAll('[data-wf-content]').length,
            banner: host.querySelector(':scope > .banner')?.dataset.wfError ?? null,
            busy: host.getAttribute('aria-busy')
        };
    });
}

/** Run one refresh with the given outcome, sampling every 100 ms until the log reports its result. */
async function refresh(page, outcome, expect) {
    // Pick the outcome, focus a row as a user working there would, and refresh, all without scrolling.
    const before = await page.evaluate(next => {
        document.querySelector(`[data-wf-next="${next}"]`).click();
        document.querySelector('#wf-host [data-session] input').focus({ preventScroll: true });
        const text = document.querySelector('#wf-log').textContent;
        document.querySelector('[data-wf-run="refresh"]').click();
        return text;
    }, outcome);
    const samples = [];
    for (;;) {
        samples.push(await sample(page));
        const now = await page.evaluate(() => document.querySelector('#wf-log').textContent);
        if (now !== before && now.includes(expect)) {
            break;
        }
        assert.ok(samples.length < 50, `refresh ${outcome} never settled`);
        await page.waitForTimeout(100);
    }
    samples.push(await sample(page));
    assert.ok(samples.every(s => !s.loading && s.content === 3), `${outcome}: content stayed, no loading line: ${JSON.stringify(samples)}`);
    assert.ok(samples.some(s => s.busy === 'true'), `${outcome}: aria-busy while refreshing`);
    return samples;
}

(async () => {
    const browser = await chromium.launch();
    try {
        for (const width of [1280, 390]) {
            for (const theme of ['light', 'dark']) {
                const page = await browser.newPage({ viewport: { width, height: 800 } });
                const errors = [];
                page.on('pageerror', e => errors.push(e.message));
                page.on('requestfailed', r => errors.push('failed ' + r.url()));
                page.on('console', m => {
                    if (m.type() === 'error') {
                        errors.push(m.text());
                    }
                });
                await page.goto(pageUrl(theme));
                assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme);

                // First load: the loading line, then the content.
                const first = await sample(page);
                assert.ok(first.loading && first.content === 0, `first load shows the loading line: ${JSON.stringify(first)}`);
                await page.locator('#wf-host [data-wf-content]').first().waitFor();
                await page.screenshot({ path: path.join(shots, `wireframe-loading-${width}-${theme}.png`) });

                // Check a row, scroll the page, and keep node identity to prove unchanged data is not rendered again.
                const box = page.locator('#wf-host [data-session] input').nth(2);
                await box.check();
                await page.evaluate(() => {
                    window.wfFirstRow = document.querySelector('#wf-host [data-session]');
                    scrollTo(0, 120);
                });
                const scroll = await page.evaluate(() => scrollY);

                await refresh(page, 'same', 'data unchanged');
                let state = await page.evaluate(() => ({
                    same: window.wfFirstRow === document.querySelector('#wf-host [data-session]'),
                    checked: document.querySelectorAll('#wf-host [data-session] input')[2].checked,
                    focused: document.activeElement === document.querySelector('#wf-host [data-session] input'),
                    scroll: scrollY
                }));
                assert.deepEqual(state, { same: true, checked: true, focused: true, scroll }, 'unchanged refresh keeps nodes, focus, checks, scroll');
                await page.screenshot({ path: path.join(shots, `wireframe-loaded-${width}-${theme}.png`) });

                await refresh(page, 'failed', 'Refresh failed');
                assert.equal((await sample(page)).banner, 'failed');
                assert.equal(await page.locator('#wf-host > .banner').getAttribute('role'), 'status');
                assert.ok(await page.locator('#wf-host > .banner').evaluate(node => node.nextElementSibling?.matches('[data-wf-content]')), 'banner sits above the content');
                await page.evaluate(() => scrollTo(0, 0));
                await page.screenshot({ path: path.join(shots, `wireframe-refresh-failed-${width}-${theme}.png`) });

                await refresh(page, 'unauthorized', 'Refresh failed');
                assert.equal((await sample(page)).banner, 'unauthorized');
                await page.screenshot({ path: path.join(shots, `wireframe-refresh-401-${width}-${theme}.png`) });

                await refresh(page, 'same', 'data unchanged');
                assert.equal((await sample(page)).banner, null, 'a successful refresh clears the warning');

                await refresh(page, 'changed', 'data changed');
                state = await page.evaluate(() => ({
                    replaced: window.wfFirstRow !== document.querySelector('#wf-host [data-session]'),
                    sessions: document.querySelector('[data-fact="sessions"]').textContent
                }));
                assert.deepEqual(state, { replaced: true, sessions: '10' }, 'changed data replaces the content');

                // A failed first load keeps the existing danger banner with Retry.
                await page.locator('[data-wf-next="failed"]').click();
                await page.locator('[data-wf-run="first"]').click();
                assert.ok((await sample(page)).loading, 'first load again shows the loading line');
                await page.locator('#wf-host > .banner--danger').waitFor();
                assert.equal(await page.locator('#wf-host > .banner--danger').getAttribute('role'), 'alert');
                await page.screenshot({ path: path.join(shots, `wireframe-first-failed-${width}-${theme}.png`) });

                assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, 'no horizontal page scrolling');
                assert.deepEqual(errors, []);
                console.log(width, theme, 'passed');
                await page.close();
            }
        }
    }
    finally {
        await browser.close();
    }
})().catch(error => {
    console.error(error);
    process.exit(1);
});
