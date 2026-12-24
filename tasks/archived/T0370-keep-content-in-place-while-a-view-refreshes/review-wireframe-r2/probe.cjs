// Reviewer probes for the T0370 round 2 wireframe. Run from anywhere: node probe.cjs
// Loads the wireframe and review.html from file://, drives every state, and prints JSON findings.
const path = require('node:path');
const worktree = '/mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0370-keep-content-in-place-while-a-view-refreshes';
const { chromium } = require(require.resolve('playwright', { paths: [worktree] }));

const out = __dirname;
const wf = (theme, extra = '', hash = '#refresh-execution-log') => 'file://' + worktree + '/docs/design/ui-wireframes.html?theme=' + theme + extra + hash;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const results = {};

async function open(browser, width, theme, extra, hash) {
    const page = await browser.newPage({ viewport: { width, height: 800 } });
    const problems = [];
    page.on('console', msg => msg.type() === 'error' && problems.push('console: ' + msg.text()));
    page.on('pageerror', err => problems.push('pageerror: ' + err.message));
    page.on('requestfailed', req => problems.push('failed: ' + req.url()));
    await page.goto(wf(theme, extra, hash));
    await wait(500);
    return { page, problems };
}

// Picks an outcome and refreshes through script clicks, so focus stays where the test put it.
async function refresh(page, outcome) {
    await page.evaluate(next => {
        document.querySelector(`[data-wf-next="${next}"]`).click();
        document.querySelector('[data-wf-run="refresh"]').click();
    }, outcome);
    await wait(450);
}

const overflow = page => page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    spill: [...document.querySelectorAll('#refresh-execution-log *')].filter(node => node.getBoundingClientRect().right > document.documentElement.clientWidth + 0.5).map(node => node.tagName + '.' + (node.className.baseVal ?? node.className)).slice(0, 5)
}));

(async () => {
    const browser = await chromium.launch();
    try {
        // Layout and screenshots for every state at every width and theme.
        for (const width of [1280, 390, 320]) {
            for (const theme of ['light', 'dark']) {
                const key = `${width}-${theme}`;
                const { page, problems } = await open(browser, width, theme);
                const states = {};
                states.log = await overflow(page);
                await page.screenshot({ path: path.join(out, `log-${key}.png`), fullPage: true });
                await refresh(page, 'failed');
                states.failed = await overflow(page);
                states.failedBanner = await page.evaluate(() => {
                    const banner = document.querySelector('#wf-main > [data-wf-error]');
                    const text = banner.querySelector('.banner__text').getBoundingClientRect();
                    const button = banner.querySelector('button').getBoundingClientRect();
                    return { lines: banner.querySelector('.banner__text').getClientRects().length, textRight: text.right, buttonLeft: button.left, buttonTop: button.top, textTop: text.top, buttonH: button.height, buttonW: button.width };
                });
                await page.screenshot({ path: path.join(out, `failed-${key}.png`), fullPage: true });
                await refresh(page, 'unauthorized');
                states.signedOut = await overflow(page);
                states.notice = await page.evaluate(() => {
                    const link = document.querySelector('[data-wf-signin-banner] a').getBoundingClientRect();
                    return { linkH: link.height, linkW: link.width, dismiss: Boolean(document.querySelector('[data-wf-signin-banner] [aria-label*="Dismiss"]')) };
                });
                await page.screenshot({ path: path.join(out, `signed-out-${key}.png`), fullPage: true });
                await page.click('[data-wf-signin-banner] a');
                await wait(200);
                states.signIn = await overflow(page);
                await page.screenshot({ path: path.join(out, `sign-in-${key}.png`), fullPage: true });
                await page.fill('#wf-token', 'example');
                await page.click('#refresh-sign-in button[type=submit]');
                await wait(500);
                await page.evaluate(() => document.querySelectorAll('.tabs__tab')[0].click());
                await wait(450);
                states.overview = await overflow(page);
                await page.screenshot({ path: path.join(out, `overview-${key}.png`), fullPage: true });
                states.visibleScreenButtons = await page.evaluate(() => [...document.querySelectorAll('#refresh-execution-log button, #refresh-execution-log a.button')].map(node => node.textContent.trim()));
                states.menus = await page.evaluate(() => document.querySelectorAll('#refresh-execution-log [aria-haspopup], #refresh-execution-log [popover]').length);
                states.problems = problems;
                results[key] = states;
                await page.close();
            }
        }

        // Behavior at 1280 light.
        const b = {};
        {
            const { page, problems } = await open(browser, 1280, 'light');
            // Draft, focus and selection across a new entry and a turn change.
            await page.fill('#wf-log-text', 'half typed draft');
            await page.evaluate(() => document.querySelector('#wf-log-text').setSelectionRange(5, 10));
            const nodes = await page.evaluate(() => { window.__h = document.querySelector('[data-key="header"]'); window.__i = document.querySelector('#wf-log-text'); return true; });
            await refresh(page, 'entry');
            await refresh(page, 'turn');
            b.draft = await page.evaluate(() => ({ active: document.activeElement.id, value: document.querySelector('#wf-log-text').value, sel: [document.activeElement.selectionStart, document.activeElement.selectionEnd], sameHeader: window.__h === document.querySelector('[data-key="header"]'), sameInput: window.__i === document.querySelector('#wf-log-text'), entries: document.querySelectorAll('.wf-log li').length }));
            // Log scroll kept, and whether a new entry at the bottom is followed.
            for (let i = 0; i < 6; i++) {
                await refresh(page, 'entry');
            }
            b.scroll = await page.evaluate(() => { const list = document.querySelector('.wf-log'); list.scrollTop = list.scrollHeight; return { before: list.scrollTop, max: list.scrollHeight - list.clientHeight }; });
            await refresh(page, 'entry');
            b.scroll.after = await page.evaluate(() => { const list = document.querySelector('.wf-log'); return { top: list.scrollTop, max: list.scrollHeight - list.clientHeight, lastVisible: list.lastElementChild.getBoundingClientRect().top < list.getBoundingClientRect().bottom }; });
            // Add log after a 401: is a request sent, and is the draft cleared?
            await refresh(page, 'unauthorized');
            const reqBefore = await page.evaluate(() => Number(document.querySelector('#wf-log').dataset.requests));
            await page.check('#wf-auto');
            await wait(6500);
            const reqPoll = await page.evaluate(() => Number(document.querySelector('#wf-log').dataset.requests));
            await page.uncheck('#wf-auto');
            await page.fill('#wf-log-text', 'note written while signed out');
            await page.click('text=Add log');
            await wait(450);
            b.after401 = { reqBefore, reqPoll, reqAfterAdd: await page.evaluate(() => Number(document.querySelector('#wf-log').dataset.requests)), draft: await page.inputValue('#wf-log-text'), entries: await page.evaluate(() => document.querySelectorAll('.wf-log li').length), log: await page.textContent('#wf-log') };
            b.problems = problems;
            await page.close();
        }
        {
            // Live region: fail, succeed, fail again; count announcements as text mutations.
            const { page } = await open(browser, 1280, 'light');
            await page.evaluate(() => { window.__live = []; new MutationObserver(() => window.__live.push(document.querySelector('#wf-live').textContent)).observe(document.querySelector('#wf-live'), { childList: true, characterData: true, subtree: true }); });
            await refresh(page, 'failed');
            const node1 = await page.evaluate(() => { window.__b = document.querySelector('#wf-main > [data-wf-error]'); return true; });
            await refresh(page, 'failed');
            const same = await page.evaluate(() => window.__b === document.querySelector('#wf-main > [data-wf-error]'));
            await refresh(page, 'same');
            await refresh(page, 'failed');
            b.live = { mutations: await page.evaluate(() => window.__live), sameNodeOnRepeat: same, bannerBack: await page.evaluate(() => Boolean(document.querySelector('#wf-main > [data-wf-error]'))) };
            b.bannerRole = await page.evaluate(() => document.querySelector('#wf-main > [data-wf-error]').getAttribute('role'));
            b.bannerText = await page.evaluate(() => document.querySelector('#wf-main > [data-wf-error] .banner__text').innerText);
            // Retry: disabled while running, then focus.
            await page.evaluate(() => document.querySelector('[data-wf-next="same"]').click());
            await page.evaluate(() => document.querySelector('[data-wf-error] button').click());
            const disabledWhile = await page.evaluate(() => document.querySelector('[data-wf-error] button')?.disabled);
            await wait(450);
            b.retry = { disabledWhile, active: await page.evaluate(() => document.activeElement.tagName + '#' + document.activeElement.id), banner: await page.evaluate(() => Boolean(document.querySelector('[data-wf-error]'))) };
            // Keyboard: Tab from heading, tabs arrow keys.
            await page.evaluate(() => document.querySelector('[role=tab][aria-selected=true]').focus());
            await page.keyboard.press('ArrowLeft');
            b.tabsArrow = await page.evaluate(() => document.activeElement.textContent);
            await page.keyboard.press('Enter');
            await wait(100);
            b.tabSwitchImmediate = await page.evaluate(() => document.querySelector('[role=tab][aria-selected=true]').textContent);
            await page.close();
        }
        {
            // Overview: a checked step survives a changed refresh before its save; focus kept.
            const { page } = await open(browser, 1280, 'light', '&tab=overview');
            await page.check('.wf-steps li:nth-child(3) input');
            await refresh(page, 'turn');
            b.step = await page.evaluate(() => ({ checked: document.querySelector('.wf-steps li:nth-child(3) input').checked, focused: document.activeElement === document.querySelector('.wf-steps li:nth-child(3) input') }));
            // A live change the app never posted stays forever: the patch never reconciles it.
            await wait(1200);
            await page.evaluate(() => { document.querySelector('.wf-steps li:nth-child(1) input').checked = false; });
            await refresh(page, 'turn');
            await refresh(page, 'turn');
            b.unposted = await page.evaluate(() => ({ shown: document.querySelector('.wf-steps li:nth-child(1) input').checked, attr: document.querySelector('.wf-steps li:nth-child(1) input').hasAttribute('checked') }));
            await page.close();
        }
        {
            // patchChildren semantics in isolation, using the page's own functions.
            const { page } = await open(browser, 1280, 'light');
            b.patch = await page.evaluate(async () => {
                const box = document.createElement('div');
                document.body.append(box);
                const result = {};
                // 1. A dirty draft in an input whose rendered value changes.
                patchChildren(box, [element('input', { value: 'server A', id: 'p1' })]);
                const input = box.querySelector('#p1');
                input.focus();
                input.value = 'user draft';
                patchChildren(box, [element('input', { value: 'server B', id: 'p1' })]);
                result.dirtyDraft = { value: input.value, focused: document.activeElement === input };
                // 2. Server value returns to the old one while the user edits.
                patchChildren(box, [element('input', { value: 'server A', id: 'p1' })]);
                input.value = 'draft 2';
                patchChildren(box, [element('input', { value: 'server A', id: 'p1' })]);
                result.unchangedAttrKeepsDraft = input.value;
                // 3. Keyed reorder with focus on a moved item.
                const list = id => ['a', 'b', 'c'].map(key => element('button', { 'data-key': key, id: 'k' + key }, key));
                box.replaceChildren();
                patchChildren(box, ['a', 'b', 'c'].map(key => element('button', { 'data-key': key, id: 'k' + key }, key)));
                const first = box.querySelector('#ka');
                first.focus();
                patchChildren(box, ['c', 'b', 'a'].map(key => element('button', { 'data-key': key, id: 'k' + key }, key)));
                result.reorder = { order: [...box.children].map(node => node.id).join(','), sameNode: first === box.querySelector('#ka'), focus: document.activeElement.id || document.activeElement.tagName };
                // 4. Listeners added by hand, as plan's el() requires.
                box.replaceChildren();
                const make = data => {
                    const button = element('button', { id: 'h1' }, data);
                    button.addEventListener('click', () => { window.__clicked = data; });
                    return button;
                };
                patchChildren(box, [make('old data')]);
                patchChildren(box, [make('new data')]);
                box.querySelector('#h1').click();
                result.handAdded = window.__clicked;
                // 5. A select whose server selection changes.
                box.replaceChildren();
                const sel = selected => element('select', { id: 's1' }, ['x', 'y'].map(v => element('option', { value: v, selected: v === selected }, v)));
                patchChildren(box, [sel('x')]);
                patchChildren(box, [sel('y')]);
                result.selectFollows = box.querySelector('#s1').value;
                // 6. Unkeyed insertion at the start shifts positional reuse.
                box.replaceChildren();
                patchChildren(box, [element('input', { id: 'u1' }), element('input', { id: 'u2' })]);
                box.querySelector('#u1').value = 'typed in first';
                patchChildren(box, [element('p', null, 'notice'), element('input', { id: 'u1' }), element('input', { id: 'u2' })]);
                result.positionalShift = [...box.querySelectorAll('input')].map(node => node.id + '=' + node.value).join(',');
                box.remove();
                return result;
            });
            await page.close();
        }
        {
            // 300 ms loading delay on a slow first load; aria-busy on first load.
            const { page } = await open(browser, 1280, 'light', '&speed=slow');
            await page.evaluate(() => document.querySelector('[data-wf-run="first"]').click());
            const samples = [];
            for (let i = 0; i < 18; i++) {
                samples.push(await page.evaluate(() => (document.querySelector('#wf-main [data-wf-status]') ? 'L' : document.querySelector('[data-key="header"]') ? 'C' : '-') + (document.querySelector('#wf-main').getAttribute('aria-busy') ? 'b' : '')));
                await wait(100);
            }
            b.slowFirst = samples.join(' ');
            // Tab switch on a slow server: how long until the tab changes?
            await wait(1500);
            await page.evaluate(() => document.querySelectorAll('.tabs__tab')[0].click());
            const tabSamples = [];
            for (let i = 0; i < 18; i++) {
                tabSamples.push(await page.evaluate(() => document.querySelector('[role=tab][aria-selected=true]').textContent.slice(0, 3)));
                await wait(100);
            }
            b.slowTab = tabSamples.join(' ');
            await page.close();
        }
        results.behavior = b;

        // review.html
        {
            const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
            const problems = [];
            page.on('console', msg => msg.type() === 'error' && problems.push(msg.text()));
            page.on('pageerror', err => problems.push(err.message));
            page.on('requestfailed', req => problems.push('failed: ' + req.url()));
            await page.goto('file://' + path.resolve(out, '..', 'review.html'));
            await wait(1500);
            await page.keyboard.press('j');
            await page.keyboard.press('1');
            await page.reload();
            await wait(800);
            const r = {};
            r.saved = await page.evaluate(() => document.querySelector('#W2 select').value);
            r.iframeHash = await page.evaluate(() => document.querySelector('#after').src.split('#')[1]);
            r.iframeLoaded = await page.frames().length;
            await page.selectOption('#width', '320');
            await wait(500);
            r.beforeAt320 = await page.evaluate(() => document.querySelector('#before').getAttribute('src'));
            r.export = decodeURIComponent((await page.getAttribute('#export', 'href')).split(',')[1]).split('\n').slice(0, 4);
            r.entries = await page.evaluate(() => document.querySelectorAll('.entry').length);
            r.brokenImages = await page.evaluate(() => [...document.images].filter(img => img.complete && img.naturalWidth === 0).map(img => img.getAttribute('src')));
            r.problems = problems;
            await page.screenshot({ path: path.join(out, 'review-page-1280.png') });
            await page.evaluate(() => localStorage.removeItem('T0370-review-r2'));
            results.review = r;
            await page.close();
        }
    }
    finally {
        await browser.close();
    }
    console.log(JSON.stringify(results, null, 1));
})();
