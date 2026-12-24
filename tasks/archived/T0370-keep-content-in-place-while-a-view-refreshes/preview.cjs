// Checks the T0370 round 3 screen #wf-steady-refresh of ui-wireframes.html at 1280, 390 and 320 px in light and dark.
// It samples the view every 100 ms through each outcome, opens every menu, and saves screenshots under round-3/.
// Run from the task worktree: node {{companion-dir}}/preview.cjs
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd(), path.resolve(__dirname, '../../..')] }));
const assert = require('node:assert/strict');

const shots = path.join(__dirname, 'round-3');
fs.mkdirSync(shots, { recursive: true });
const pageUrl = (theme, extra = '') => 'file://' + process.cwd() + '/docs/design/ui-wireframes.html?theme=' + theme + extra + '#wf-steady-refresh';
const S = '#wf-steady-refresh';
const AGE = /Showing data from (\d{1,2}:\d\d( [AP]M)?|.+, \d{4},? .+)\./;

/** Read one sample of the screen. */
function sample(page) {
    return page.evaluate(sel => {
        const root = document.querySelector(sel);
        return {
            loading: Boolean(root.querySelector('.wf-steady-refresh-view [data-wf-steady-refresh-loading]')),
            header: Boolean(root.querySelector('[data-key="header"]')),
            warnings: root.querySelectorAll('[data-wf-steady-refresh-warning]').length,
            retries: root.querySelectorAll('.wf-steady-refresh-view [data-wf-steady-refresh-retry]').length,
            notice: Boolean(root.querySelector('[data-wf-steady-refresh-notice]')),
            log: root.querySelector('.wireframe-log').textContent,
            requests: Number(root.dataset.requests || 0)
        };
    }, S);
}

/** Pick an outcome and refresh without moving focus or scroll; sample every 100 ms until the log says `expect`. */
async function refresh(page, outcome, expect) {
    const before = await page.evaluate(([sel, next]) => {
        const root = document.querySelector(sel);
        root.querySelector(`[data-wf-steady-refresh-next="${next}"]`).click();
        const text = root.querySelector('.wireframe-log').textContent;
        root.querySelector('[data-wf-steady-refresh-run="refresh"]').click();
        return text;
    }, [S, outcome]);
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
    assert.ok(samples.every(s => !s.loading && s.header), `${outcome}: content stayed, no loading line: ${JSON.stringify(samples.at(-1))}`);
    return samples;
}

/** Open a menu by its button and check it sits 4 px under or over the button, inside the viewport. */
async function openMenu(page, name) {
    const button = page.locator(`${S} [data-wf-steady-refresh-menu-button][aria-label="${name}"], ${S} [data-wf-steady-refresh-menu-button]:has-text("${name}")`).first();
    await button.click();
    const id = await button.getAttribute('popovertarget');
    // The toggle event places the menu and moves focus into it, after the popover opens.
    await page.waitForFunction(menu => document.getElementById(menu).matches(':popover-open')
        && document.querySelector(`[popovertarget="${menu}"]`).getAttribute('aria-expanded') === 'true'
        && document.getElementById(menu).contains(document.activeElement), id);
    const m = await page.evaluate(([menu, label]) => {
        const box = document.getElementById(menu).getBoundingClientRect();
        const trigger = document.querySelector(`[popovertarget="${menu}"]`).getBoundingClientRect();
        return { label, top: box.top, bottom: box.bottom, left: box.left, right: box.right, below: trigger.bottom, above: trigger.top, width: innerWidth, height: innerHeight };
    }, [id, name]);
    assert.ok(m.left >= 3.5 && m.right <= m.width - 3.5 && m.top >= 3.5 && m.bottom <= m.height - 3.5, `menu ${name} inside the viewport: ${JSON.stringify(m)}`);
    assert.ok(Math.abs(m.top - (m.below + 4)) < 0.6 || Math.abs(m.bottom - (m.above - 4)) < 0.6, `menu ${name} 4 px from its button: ${JSON.stringify(m)}`);
    return { button, id };
}

(async () => {
    const browser = await chromium.launch();
    const probes = [];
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
                const shot = name => page.screenshot({ path: path.join(shots, `${name}-${width}-${theme}.png`) });

                // F9: a fast first load never shows the loading line; a slow one shows it only after 300 ms.
                await page.goto(pageUrl(theme));
                const fast = [];
                for (let at = 0; at < 6; at += 1) {
                    fast.push(await sample(page));
                    await page.waitForTimeout(50);
                }
                assert.ok(fast.every(s => !s.loading), 'fast first load shows no loading line');
                await page.goto(pageUrl(theme, '&start=loading'));
                assert.equal((await sample(page)).loading, false, 'no loading line before 300 ms');
                await page.locator(`${S} [data-wf-steady-refresh-loading]`).first().waitFor();
                await page.locator(`${S} .wf-steady-refresh-app`).scrollIntoViewIfNeeded();
                await shot('first-load-slow');

                await page.goto(pageUrl(theme));
                await page.locator(`${S} [data-key="entries"]`).waitFor();
                assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme);
                await page.locator(`${S} .wf-steady-refresh-app`).scrollIntoViewIfNeeded();

                // F1, N9: a new entry patches in place; the draft, focus, selection and nodes survive, and an
                // entry list scrolled to its end follows the new entry.
                const shortList = await page.addStyleTag({ content: `${S} [data-key="entries"] { max-block-size: 4rem; }` });
                await page.locator('#wf-steady-refresh-note').fill('Draft note typed during a refresh');
                await page.evaluate(sel => {
                    const root = document.querySelector(sel);
                    const input = root.querySelector('#wf-steady-refresh-note');
                    input.focus({ preventScroll: true });
                    input.setSelectionRange(0, 5);
                    const list = root.querySelector('[data-key="entries"]');
                    list.scrollTop = list.scrollHeight;
                    window.wfNodes = { header: root.querySelector('[data-key="header"]'), list, input };
                }, S);
                await refresh(page, 'entry', 'Log entries: changed data patched in place');
                let state = await page.evaluate(sel => {
                    const root = document.querySelector(sel);
                    const { header, list, input } = window.wfNodes;
                    return {
                        nodes: header === root.querySelector('[data-key="header"]') && list === root.querySelector('[data-key="entries"]') && input === root.querySelector('#wf-steady-refresh-note'),
                        focused: document.activeElement === input,
                        draft: input.value,
                        selection: [input.selectionStart, input.selectionEnd],
                        atEnd: list.scrollTop + list.clientHeight >= list.scrollHeight - 2,
                        entries: list.children.length
                    };
                }, S);
                assert.deepEqual(state, { nodes: true, focused: true, draft: 'Draft note typed during a refresh', selection: [0, 5], atEnd: true, entries: 4 }, 'new entry patched in place, following the end');
                await shortList.evaluate(node => node.remove());
                await shot('log-patched');

                // N6: every shell menu opens anchored; View actions stays open with its focused item through a changed refresh.
                for (const name of ['rate-limiter', 'Account']) {
                    await openMenu(page, name);
                    await page.keyboard.press('Escape');
                }
                const actions = await openMenu(page, 'View actions');
                await page.keyboard.press('ArrowDown');
                const item = await page.evaluate(() => {
                    window.wfItem = document.activeElement;
                    return document.activeElement.textContent;
                });
                assert.equal(item, 'Open turn 3 agent log');
                await refresh(page, 'turn', 'Log entries: data unchanged');
                state = await page.evaluate(id => ({
                    open: document.getElementById(id).matches(':popover-open'),
                    same: document.activeElement === window.wfItem,
                    text: window.wfItem.textContent,
                    header: window.wfNodes.header.isConnected,
                    turn: window.wfNodes.header.querySelector('[data-wf-steady-refresh-turn]').textContent
                }), actions.id);
                assert.deepEqual(state, { open: true, same: true, text: 'Open turn 4 agent log', header: true, turn: 'Implement · Turn 4/8' }, 'menu stays open through a patch');
                await shot('actions-menu-open');
                await page.keyboard.press('Escape');

                // N7, N8, N1: tabs are wrapping links that switch at once; a new agent log row at the top
                // keeps every View log button bound to its own row.
                const tabsBox = await page.locator(`${S} .wf-steady-refresh-tabs`).boundingBox();
                const appBox = await page.locator(`${S} .wf-steady-refresh-app`).boundingBox();
                assert.ok(tabsBox.x + tabsBox.width <= appBox.x + appBox.width + 0.5, 'tabs wrap inside the app');
                await page.locator(`${S} .wf-steady-refresh-tabs a`, { hasText: 'Agent Logs' }).click();
                assert.equal(await page.locator(`${S} .wf-steady-refresh-tabs a[aria-current="page"]`).textContent(), 'Agent Logs', 'tab switched at once');
                await page.locator(`${S} [data-key="runs"]`).waitFor();
                await refresh(page, 'turn', 'Agent logs: changed data patched in place');
                const rows = page.locator(`${S} [data-key="runs"] > li`);
                assert.equal(await rows.count(), 5);
                await rows.nth(0).getByRole('button').click();
                assert.match((await sample(page)).log, /agent log of turn 5\./);
                await rows.nth(1).getByRole('button').click();
                assert.match((await sample(page)).log, /agent log of turn 4\./);
                await shot('agent-logs');

                // F1, N4: a step checked before its save stays checked and focused through a changed refresh.
                await page.locator(`${S} .wf-steady-refresh-tabs a`, { hasText: 'Overview & Steps' }).click();
                const step = page.getByRole('checkbox', { name: 'Verify integration suite' });
                await step.check();
                await refresh(page, 'turn', 'Task: changed data patched in place');
                assert.ok(await step.isChecked(), 'the check survives');
                assert.ok(await step.evaluate(node => node === document.activeElement), 'focus stays on the step');
                await shot('overview');

                // N1, N4, N5 probes of the proposed functions on isolated nodes.
                const probe = await page.evaluate(sel => {
                    const { el, listen, patchChildren } = document.querySelector(sel).steadyRefresh;
                    const said = [];
                    const row = label => listen(el('button', { type: 'button' }, label), 'click', () => said.push(label));
                    const list = el('div', null, row('row A'));
                    const handAdded = el('button', { type: 'button' }, 'hand');
                    handAdded.addEventListener('click', () => said.push('hand old'));
                    list.append(handAdded);
                    const first = list.firstChild;
                    const replacement = el('button', { type: 'button' }, 'hand');
                    replacement.addEventListener('click', () => said.push('hand new'));
                    patchChildren(list, [row('row B'), replacement]);
                    first.click();
                    list.lastChild.click();
                    const host = el('div', null, el('input', { value: 'server A' }), el('input', { value: 'server A' }));
                    const [dirty, clean] = host.children;
                    dirty.value = 'user draft';
                    patchChildren(host, [el('input', { value: 'server B' }), el('input', { value: 'server B' })]);
                    const box = el('input', { type: 'checkbox', checked: true });
                    const boxHost = el('div', null, box);
                    box.checked = false;
                    patchChildren(boxHost, [el('input', { type: 'checkbox', checked: true })]);
                    return { reusedRowCalls: said[0], handAdded: said[1], sameNode: list.firstChild === first, dirty: dirty.value, clean: clean.value, unrevertedCheck: box.checked };
                }, S);
                assert.deepEqual(probe, { reusedRowCalls: 'row B', handAdded: 'hand old', sameNode: true, dirty: 'user draft', clean: 'server B', unrevertedCheck: false });
                probes.push(probe);

                // F6, F7, F8, N10: a failed refresh warns above the content on two lines, with the data age,
                // and is announced; a repeated failure keeps the node.
                await page.locator(`${S} .wf-steady-refresh-tabs a`, { hasText: 'Execution Log' }).click();
                await page.locator(`${S} [data-key="entries"]`).waitFor();
                await refresh(page, 'failed', 'Task: refresh failed, content kept');
                const warning = page.locator(`${S} [data-wf-steady-refresh-warning]`);
                assert.equal(await warning.count(), 1, 'one warning');
                assert.ok(await warning.evaluate(node => Boolean(node.parentElement.nextElementSibling?.querySelector('[data-key="header"]'))), 'warning above the header');
                assert.equal(await warning.locator('.banner__text br').count(), 1, 'one sentence per line');
                assert.match(await warning.locator('.banner__text').textContent(), AGE);
                await page.waitForTimeout(100);
                assert.match(await page.locator(`${S} .wf-steady-refresh-live`).textContent(), /Task could not be refreshed: .+\. Showing data from /);
                await page.locator(`${S} .wf-steady-refresh-app`).scrollIntoViewIfNeeded();
                await shot('refresh-failed');
                const warningNode = await warning.elementHandle();
                await refresh(page, 'failed', 'Task: refresh failed, content kept');
                assert.ok(await warningNode.evaluate(node => node.isConnected), 'a repeated failure keeps the node');

                // F5: a successful Retry removes the warning and focuses the task heading.
                await page.locator(`${S} [data-wf-steady-refresh-next="same"]`).click();
                await warning.getByRole('button', { name: 'Retry' }).click();
                await page.waitForFunction(sel => !document.querySelector(`${sel} [data-wf-steady-refresh-warning]`), S);
                assert.equal(await page.evaluate(() => document.activeElement.id), 'wf-steady-refresh-task', 'focus on the heading');

                // F4, N3: after a failure, a 401 removes the warning and its Retry, shows the notice once,
                // and pauses polling; no read goes out for 6 s.
                await refresh(page, 'failed', 'Task: refresh failed, content kept');
                await refresh(page, 'unauthorized', '401: refreshes paused until sign-in');
                const paused = await sample(page);
                assert.deepEqual([paused.warnings, paused.retries, paused.notice], [0, 0, true], 'no warning or Retry while paused');
                const notice = await page.locator(`${S} [data-wf-steady-refresh-notice]`).elementHandle();
                await page.locator('#wf-steady-refresh-poll').check();
                const polls = [];
                for (let at = 0; at < 60; at += 1) {
                    polls.push(await sample(page));
                    await page.waitForTimeout(100);
                }
                assert.ok(polls.every(s => s.header && s.notice && !s.loading && s.warnings === 0), 'content and notice stay');
                assert.ok(await notice.evaluate(node => node.isConnected), 'the notice node never changes');
                assert.ok(polls.some(s => s.log.includes('Skipped: refreshes are paused until sign-in.')), 'polls skipped');
                assert.equal(polls.at(-1).requests, paused.requests, 'no request while paused');

                // N3: a write while paused answers 401; the draft stays with a reason.
                await page.locator('#wf-steady-refresh-note').fill('Note written while signed out');
                await page.getByRole('button', { name: 'Add log' }).click();
                await page.locator('#wf-steady-refresh-note-error:not([hidden])').waitFor();
                assert.equal(await page.locator('#wf-steady-refresh-note').inputValue(), 'Note written while signed out', 'draft kept');
                assert.match(await page.locator('#wf-steady-refresh-note-error').textContent(), /Not saved: you are not signed in\./);
                await page.locator(`${S} .wf-steady-refresh-app`).scrollIntoViewIfNeeded();
                await shot('signed-out');

                // The sign-in page never polls; the invalid token is a form error; signing in resumes refreshes.
                await page.locator(`${S} [data-wf-steady-refresh-notice] a`).click();
                await page.locator(`${S} [data-wf-steady-refresh-signin]`).waitFor();
                const signInRequests = (await sample(page)).requests;
                await page.waitForTimeout(2500);
                const offline = await sample(page);
                assert.equal(offline.requests, signInRequests, 'no request on the sign-in page');
                assert.match(offline.log, /the sign-in page never polls/);
                await page.locator('#wf-steady-refresh-token').fill('wrong');
                await page.getByRole('button', { name: 'Sign in' }).click();
                await page.locator(`${S} [data-wf-steady-refresh-signin] .banner--danger`).waitFor();
                assert.match(await page.locator(`${S} [data-wf-steady-refresh-signin] .banner__text`).textContent(), /Invalid token\.Check server\.token and try again\./);
                assert.equal((await sample(page)).notice, false, 'no shell notice for the sign-in request');
                await page.locator(`${S} [data-wf-steady-refresh-signin]`).scrollIntoViewIfNeeded();
                await shot('sign-in-invalid');
                await page.locator('#wf-steady-refresh-token').fill('example-token');
                await page.getByRole('button', { name: 'Sign in' }).click();
                await page.locator(`${S} [data-key="entries"]`).waitFor();
                assert.equal(await page.locator(`${S} .wf-steady-refresh-footer`).textContent(), 'stream: live');
                await page.locator('#wf-steady-refresh-poll').uncheck();

                // Dismissing the notice hides it for the session; paused polls never bring it back.
                if (width === 1280 && theme === 'light') {
                    await refresh(page, 'unauthorized', '401: refreshes paused until sign-in');
                    await page.getByRole('button', { name: 'Dismiss sign-in notice' }).click();
                    await page.locator('#wf-steady-refresh-poll').check();
                    await page.waitForTimeout(4500);
                    assert.equal((await sample(page)).notice, false, 'dismissed notice stays hidden');
                    await page.locator('#wf-steady-refresh-poll').uncheck();
                }

                assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, 'no horizontal page scrolling');
                assert.deepEqual(errors, []);
                console.log(width, theme, 'passed');
                await page.close();
            }
        }
        console.log('probe', JSON.stringify(probes[0]));
    }
    finally {
        await browser.close();
    }
})().catch(error => {
    console.error(error);
    process.exit(1);
});
