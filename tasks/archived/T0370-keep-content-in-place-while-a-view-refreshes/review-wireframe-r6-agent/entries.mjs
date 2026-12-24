// W1 to W20 checks that the R5 probe does not cover, plus the stale-mount and focus-in-menu paths.
import { chromium, open, S, sleep, next, refresh, click, OUT } from './common.mjs';
const browser = await chromium.launch();
const R = {};
const active = page => page.evaluate(() => { const a = document.activeElement; return a.localName + (a.id ? '#' + a.id : '') + ` "${(a.textContent || '').trim().slice(0, 30)}"`; });
// W1, W6, W8, W9, W12 sampling.
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled' });
    await page.evaluate(() => { window.__loading = 0; window.__iv = setInterval(() => { for (const s of document.querySelectorAll('#wf-steady-refresh .loading__status')) { if (s.textContent.trim()) { window.__loading++; } } }, 100); window.__h = document.querySelector('#wf-steady-refresh h3'); window.__l = document.querySelector('#wf-steady-refresh .wf-steady-refresh-entries'); window.__i = document.querySelector('#wf-steady-refresh-note'); });
    await page.locator(`${S} .wf-steady-refresh-entries`).evaluate(n => { n.scrollTop = n.scrollHeight; });
    await page.fill('#wf-steady-refresh-note', 'user draft text');
    await page.evaluate(() => document.querySelector('#wf-steady-refresh-note').setSelectionRange(5, 10));
    for (let i = 0; i < 4; i++) { await next(page, 'entry'); await refresh(page); }
    await next(page, 'turn'); await refresh(page);
    R.W1 = await page.evaluate(() => { const i = document.querySelector('#wf-steady-refresh-note'); const l = document.querySelector('#wf-steady-refresh .wf-steady-refresh-entries');
        return { sameHeader: window.__h === document.querySelector('#wf-steady-refresh h3'), sameList: window.__l === l, sameInput: window.__i === i, value: i.value, focus: document.activeElement === i, sel: [i.selectionStart, i.selectionEnd], atEnd: l.scrollTop + l.clientHeight >= l.scrollHeight - 2, entries: l.children.length, loadingSamples: window.__loading, turn: document.querySelector('[data-wf-steady-refresh-turn]').textContent }; });
    await page.focus(`${S} [popovertarget="wf-steady-refresh-actions"]`); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown');
    const item = await page.evaluate(() => { window.__item = document.activeElement; return document.activeElement.textContent; });
    await next(page, 'turn'); await refresh(page);
    R.W6 = { before: item, open: await page.locator('#wf-steady-refresh-actions').evaluate(n => n.matches(':popover-open')), sameFocused: await page.evaluate(() => document.activeElement === window.__item), after: await page.evaluate(() => document.activeElement.textContent) };
    await page.keyboard.press('Escape');
    await next(page, 'failed'); await refresh(page);
    const w = await page.evaluate(() => { window.__w = document.querySelector('[data-wf-steady-refresh-warning]'); const b = window.__w; return { text: b.querySelector('.banner__text').innerText, time: b.querySelector('time')?.getAttribute('datetime'), role: b.getAttribute('role'), aboveHeader: b.getBoundingClientRect().bottom <= document.querySelector('#wf-steady-refresh h3').getBoundingClientRect().top }; });
    await sleep(100);
    const live1 = await page.locator(`${S} .wf-steady-refresh-live`).textContent();
    await refresh(page);
    R.W9 = { ...w, live: live1, sameNodeOnRepeat: await page.evaluate(() => window.__w === document.querySelector('[data-wf-steady-refresh-warning]')), banners: await page.locator(`${S} [data-wf-steady-refresh-warning]`).count(), contentKept: await page.locator(`${S} .wf-steady-refresh-entries li`).count() };
    await page.locator(`${S} .wf-steady-refresh-app`).screenshot({ path: `${OUT}/refresh-failed-1280-light.png` });
    await next(page, 'unauthorized'); await refresh(page);
    const req0 = Number(await page.locator(S).getAttribute('data-requests'));
    await page.check('#wf-steady-refresh-poll'); await sleep(5000);
    R.W4 = { warnings: await page.locator(`${S} [data-wf-steady-refresh-warning]`).count(), retry: await page.locator(`${S} [data-wf-steady-refresh-retry]`).count(), notice: await page.locator(`${S} [data-wf-steady-refresh-notice]`).count(), requests: [req0, Number(await page.locator(S).getAttribute('data-requests'))], footer: await page.locator(`${S} .wf-steady-refresh-footer`).textContent(), loadingSamples: await page.evaluate(() => window.__loading), entriesKept: await page.locator(`${S} .wf-steady-refresh-entries li`).count() };
    // Dismiss by keyboard; notice stays hidden through paused polls.
    await page.focus(`${S} [data-wf-steady-refresh-notice] .icon-button`); await page.keyboard.press('Enter'); await sleep(4500);
    R.W4.dismissFocus = await active(page); R.W4.noticeAfterPolls = await page.locator(`${S} [data-wf-steady-refresh-notice]`).count();
    await page.uncheck('#wf-steady-refresh-poll');
    await context.close();
}
// W10: polls never overlap with a slow server.
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled&speed=slow' });
    await sleep(1500);
    await page.evaluate(() => { const s = document.querySelector('#wf-steady-refresh'); window.__max = 0; window.__reqs = []; new MutationObserver(() => window.__reqs.push([performance.now() | 0, s.dataset.requests])).observe(s, { attributes: true, attributeFilter: ['data-requests'] }); });
    await page.check('#wf-steady-refresh-poll'); await sleep(9000); await page.uncheck('#wf-steady-refresh-poll');
    R.W10 = await page.evaluate(() => window.__reqs);
    await context.close();
}
// W3, W7, W16: tabs switch at once; link tabs; tab widths.
{
    const { context, page } = await open(browser, { width: 320, query: 'start=readonly', text: '200sp' });
    R.W16 = { tabs: await page.locator(`${S} .wf-steady-refresh-tabs a`).evaluateAll(a => a.map(x => [x.textContent, Math.round(x.getBoundingClientRect().width), Math.round(x.getBoundingClientRect().height), x.getAttribute('aria-current')])) };
    await context.close();
    const p = await open(browser, { width: 1280, query: 'start=filled&speed=slow' });
    await sleep(1800);
    await click(p.page, `${S} .wf-steady-refresh-tabs a[data-key="overview"]`); await sleep(30);
    R.W3 = { overviewAt30ms: await p.page.locator(`${S} .wf-steady-refresh-steps li`).count() };
    await click(p.page, `${S} .wf-steady-refresh-tabs a[data-key="log"]`); await sleep(30);
    R.W3.logKeptAt30ms = await p.page.locator(`${S} .wf-steady-refresh-entries li`).count();
    await p.context.close();
}
// W12: slow first load shows no loading line at 150 ms and one at 500 ms.
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled&speed=slow' });
    await sleep(1600);
    await click(page, `${S} [data-wf-steady-refresh-run="reopen"]`);
    await sleep(150); const a = await page.locator(`${S} .loading__status`).first().textContent();
    await sleep(350); const b = await page.locator(`${S} .loading__status`).first().textContent();
    R.W12 = { at150: a, at500: b };
    await context.close();
}
// Stale mount: reopen while the first slow load is in flight.
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled&speed=slow', height: 900 });
    // The page's first load started at goto; open() waited 500 ms. Reopen now.
    await click(page, `${S} [data-wf-steady-refresh-run="reopen"]`);
    const samples = [];
    for (let i = 0; i < 22; i++) {
        samples.push(await page.evaluate(() => ({ t: performance.now() | 0, header: Boolean(document.querySelector('#wf-steady-refresh h3')), status: [...document.querySelectorAll('#wf-steady-refresh .loading__status')].map(s => s.textContent).join('|'), panel: document.querySelector('#wf-steady-refresh .wf-steady-refresh-view > div:last-child')?.textContent.slice(0, 40), actions: !document.querySelector('#wf-steady-refresh [popovertarget="wf-steady-refresh-actions"]').hidden })));
        if (i === 8) { await page.locator(`${S} .wf-steady-refresh-app`).screenshot({ path: `${OUT}/stale-mount-reopen-1280-light.png` }); }
        await sleep(100);
    }
    R.staleMount = samples.filter((s, i) => i === 0 || JSON.stringify({ ...s, t: 0 }) !== JSON.stringify({ ...samples[i - 1], t: 0 }));
    await context.close();
}
// Focus in the open Actions menu when the view changes through a route change (sign out from Account is a different menu, so use reopen).
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled' });
    await page.focus(`${S} [popovertarget="wf-steady-refresh-actions"]`); await page.keyboard.press('ArrowDown'); await sleep(50);
    await page.evaluate(() => document.querySelector('#wf-steady-refresh [data-wf-steady-refresh-run="reopen"]').click());
    await sleep(800);
    R.menuFocusOnReopen = await active(page);
    await context.close();
}
// W19: Add log 401 error markup.
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled' });
    await next(page, 'unauthorized'); await refresh(page);
    await page.fill('#wf-steady-refresh-note', 'draft'); await page.focus('#wf-steady-refresh-note'); await page.keyboard.press('Enter'); await sleep(500);
    R.W19 = await page.evaluate(() => { const i = document.querySelector('#wf-steady-refresh-note'); const e = document.querySelector('#wf-steady-refresh-note-error'); return { invalid: i.getAttribute('aria-invalid'), describedby: i.getAttribute('aria-describedby'), errorText: e.textContent, icon: Boolean(e.querySelector('svg use[href$="alert"]')), border: getComputedStyle(i).borderColor, value: i.value, focus: document.activeElement === i, role: e.getAttribute('role') }; });
    await context.close();
}
await browser.close();
console.log(JSON.stringify(R, null, 1));
