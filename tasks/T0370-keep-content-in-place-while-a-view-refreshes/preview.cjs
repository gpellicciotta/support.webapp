// Checks the T0370 round 2 wireframe, a plan task detail refreshing in place, at 1280, 390 and 320 px in light and dark.
// It samples the view every 100 ms through each refresh outcome and saves screenshots under round-2/.
// Run from the task worktree: node {{companion-dir}}/preview.cjs
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd(), path.resolve(__dirname, '../../..')] }));
const assert = require('node:assert/strict');

const shots = path.join(__dirname, 'round-2');
fs.mkdirSync(shots, { recursive: true });
const pageUrl = (theme, extra = '') => 'file://' + process.cwd() + '/docs/design/ui-wireframes.html?theme=' + theme + extra + '#refresh-execution-log';

/** Read what one sample of the view shows. */
function sample(page) {
    return page.evaluate(() => ({
        loading: Boolean(document.querySelector('#wf-main [data-wf-status]')),
        header: Boolean(document.querySelector('#wf-main [data-key="header"]')),
        banner: document.querySelector('#wf-main > [data-wf-error]')?.dataset.wfError ?? null,
        signin: Boolean(document.querySelector('[data-wf-signin-banner]')),
        log: document.querySelector('#wf-log').textContent,
        requests: Number(document.querySelector('#wf-log').dataset.requests || 0)
    }));
}

/** Pick an outcome and refresh without moving focus or scroll, then sample every 100 ms until the log says `expect`. */
async function refresh(page, outcome, expect) {
    const before = await page.evaluate(next => {
        document.querySelector(`[data-wf-next="${next}"]`).click();
        const text = document.querySelector('#wf-log').textContent;
        document.querySelector('[data-wf-run="refresh"]').click();
        return text;
    }, outcome);
    const samples = [];
    for (;;) {
        const now = await sample(page);
        samples.push(now);
        if (now.log !== before && now.log.includes(expect)) {
            break;
        }
        assert.ok(samples.length < 60, `refresh ${outcome} never logged "${expect}": ${now.log}`);
        await page.waitForTimeout(100);
    }
    assert.ok(samples.every(s => !s.loading && s.header), `${outcome}: content stayed, no loading line: ${JSON.stringify(samples)}`);
    return samples;
}

(async () => {
    const browser = await chromium.launch();
    try {
        for (const width of [1280, 390, 320]) {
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

                // F9: a fast first load never flashes the loading line; a slow one shows it after 300 ms.
                await page.goto(pageUrl(theme));
                const fast = [];
                for (let at = 0; at < 6; at += 1) {
                    fast.push(await sample(page));
                    await page.waitForTimeout(50);
                }
                assert.ok(fast.every(s => !s.loading), `fast first load shows no loading line: ${JSON.stringify(fast)}`);
                await page.goto(pageUrl(theme, '&speed=slow'));
                assert.equal((await sample(page)).loading, false, 'no loading line before 300 ms');
                await page.locator('#wf-main [data-wf-status]').waitFor();
                await page.screenshot({ path: path.join(shots, `first-load-slow-${width}-${theme}.png`) });
                await page.goto(pageUrl(theme));
                await page.locator('#wf-main [data-key="entries"]').waitFor();
                assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme);

                // F1: a new log entry patches in place: header, list, draft, focus, selection and scroll survive.
                const draft = page.locator('#wf-log-text');
                await draft.fill('Draft note typed during a refresh');
                // A short list scrolls, so its scroll position is observable; a test style, not the patch target.
                const shortList = await page.addStyleTag({ content: '[data-key="entries"] { max-block-size: 4rem; }' });
                const scrolled = await page.evaluate(() => {
                    const input = document.querySelector('#wf-log-text');
                    input.focus({ preventScroll: true });
                    input.setSelectionRange(0, 5);
                    const list = document.querySelector('[data-key="entries"]');
                    list.scrollTop = 20;
                    window.wfNodes = { header: document.querySelector('[data-key="header"]'), list, input };
                    return list.scrollTop;
                });
                assert.equal(scrolled, 20, 'the short list scrolls');
                await refresh(page, 'entry', 'Log entries: changed data patched in place');
                let state = await page.evaluate(() => ({
                    header: window.wfNodes.header === document.querySelector('[data-key="header"]'),
                    list: window.wfNodes.list === document.querySelector('[data-key="entries"]'),
                    input: window.wfNodes.input === document.querySelector('#wf-log-text'),
                    focused: document.activeElement === window.wfNodes.input,
                    draft: window.wfNodes.input.value,
                    selection: [window.wfNodes.input.selectionStart, window.wfNodes.input.selectionEnd],
                    scroll: window.wfNodes.list.scrollTop,
                    entries: window.wfNodes.list.children.length
                }));
                assert.deepEqual(state, { header: true, list: true, input: true, focused: true, draft: 'Draft note typed during a refresh', selection: [0, 5], scroll: 20, entries: 4 },
                    'new entry patched in place');

                await refresh(page, 'turn', 'Log entries: data unchanged');
                state = await page.evaluate(() => ({
                    header: window.wfNodes.header === document.querySelector('[data-key="header"]'),
                    turn: document.querySelector('[data-key="header"] .badge:not(.badge--success)').textContent,
                    focused: document.activeElement === window.wfNodes.input
                }));
                assert.deepEqual(state, { header: true, turn: 'Implement · Turn 4/8', focused: true }, 'turn change patched in place');
                await shortList.evaluate(node => node.remove());
                await page.screenshot({ path: path.join(shots, `log-patched-${width}-${theme}.png`) });

                // F1: a check the user made survives a changed-data refresh that arrives before the save completes.
                await page.getByRole('tab', { name: 'Overview & Steps' }).click();
                const step = page.getByRole('checkbox', { name: 'Verify integration suite' });
                await step.check();
                await refresh(page, 'turn', 'Task: changed data patched in place');
                assert.ok(await step.isChecked(), 'the check survives');
                assert.ok(await step.evaluate(node => node === document.activeElement), 'focus stays on the step');
                await page.screenshot({ path: path.join(shots, `overview-patched-${width}-${theme}.png`) });
                await page.getByRole('tab', { name: 'Execution Log' }).click();
                await page.locator('[data-key="entries"]').waitFor();

                // F6, F7, F8: a failed refresh keeps content; the warning has one sentence per line, an age, and is announced.
                await refresh(page, 'failed', 'Task: refresh failed, content kept');
                const banner = page.locator('#wf-main > [data-wf-error="failed"]');
                assert.equal(await banner.evaluate(node => node.nextElementSibling?.dataset.key), 'header', 'banner above the content');
                assert.equal(await banner.locator('.banner__text br').count(), 1, 'one sentence per line');
                assert.match(await banner.locator('.banner__text').textContent(), /Showing data from \d\d:\d\d( [AP]M)?\./);
                assert.match(await page.locator('#wf-live').textContent(), /Task could not be refreshed: .+\. Showing data from /);
                await page.evaluate(() => scrollTo(0, 0));
                await page.screenshot({ path: path.join(shots, `refresh-failed-${width}-${theme}.png`) });
                const node = await banner.elementHandle();
                await refresh(page, 'failed', 'Task: refresh failed, content kept');
                assert.ok(await node.evaluate(el => el.isConnected), 'a repeated failure keeps the same banner node');

                // F5: a successful Retry removes the banner and moves focus to the view heading.
                await page.locator('[data-wf-next="same"]').click();
                await banner.getByRole('button', { name: 'Retry' }).click();
                await page.waitForFunction(() => !document.querySelector('#wf-main > [data-wf-error]'));
                assert.equal(await page.evaluate(() => document.activeElement.id), 'wf-task-title', 'focus on the heading');

                // F4: a 401 shows the sign-in notice once and pauses polling; no request goes out for 6 s.
                await refresh(page, 'unauthorized', '401: refreshes paused until sign-in');
                const notice = await page.locator('[data-wf-signin-banner]').elementHandle();
                const sent = (await sample(page)).requests;
                await page.locator('#wf-auto').check();
                const polls = [];
                for (let at = 0; at < 60; at += 1) {
                    polls.push(await sample(page));
                    await page.waitForTimeout(100);
                }
                assert.ok(polls.every(s => s.header && s.signin && !s.loading), 'content and notice stay');
                assert.ok(await notice.evaluate(el => el.isConnected), 'the notice node never changes');
                assert.ok(polls.some(s => s.log.includes('Poll skipped: paused until sign-in')), 'polls skipped');
                assert.equal(polls.at(-1).requests, sent, 'no request while paused');
                await page.evaluate(() => scrollTo(0, 0));
                await page.screenshot({ path: path.join(shots, `signed-out-${width}-${theme}.png`) });

                // The sign-in page never polls; signing in resumes refreshes and removes the notice.
                await page.locator('[data-wf-signin-banner] a').click();
                await page.locator('#refresh-sign-in').waitFor();
                await page.waitForTimeout(2500);
                const offline = await sample(page);
                assert.equal(offline.requests, sent, 'no request on the sign-in page');
                assert.match(offline.log, /never polls|no polling/);
                await page.getByRole('button', { name: 'Sign in' }).click();
                assert.match(await page.locator('[data-wf-signin-message]').textContent(), /No token entered yet\./);
                await page.screenshot({ path: path.join(shots, `sign-in-${width}-${theme}.png`) });
                await page.locator('#wf-token').fill('example-token');
                await page.getByRole('button', { name: 'Sign in' }).click();
                await page.locator('#wf-main [data-key="entries"]').waitFor();
                assert.equal(await page.locator('[data-wf-signin-banner]').count(), 0, 'notice removed after sign-in');
                await page.locator('#wf-auto').uncheck();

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
