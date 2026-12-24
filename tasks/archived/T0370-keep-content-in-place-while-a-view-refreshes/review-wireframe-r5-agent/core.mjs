import { chromium, open, sleep } from './common.mjs';
const s = '#wf-steady-refresh';
const browser = await chromium.launch();
const R = {};
const js = (page, sel) => page.evaluate(sel => document.querySelector(sel).click(), sel);
const nextO = (page, o) => js(page, `${s} [data-wf-steady-refresh-next="${o}"]`);
const refresh = async (page, wait = 600) => { await js(page, `${s} [data-wf-steady-refresh-run="refresh"]`); await sleep(wait); };
// W1, W8, W12: draft, focus and selection survive a changed refresh; list follows its end; no loading line on refresh.
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled' });
    await page.evaluate(() => { window.__loading = 0; window.__iv = setInterval(() => { if (document.querySelector('#wf-steady-refresh [data-wf-steady-refresh-loading]')) window.__loading++; }, 100); });
    const nodes = await page.evaluate(() => { window.__h = document.querySelector('#wf-steady-refresh h3'); window.__l = document.querySelector('#wf-steady-refresh .wf-steady-refresh-entries'); window.__i = document.querySelector('#wf-steady-refresh-note'); });
    await page.locator(`${s} .wf-steady-refresh-entries`).evaluate(n => { n.scrollTop = n.scrollHeight; });
    await page.fill('#wf-steady-refresh-note', 'user draft text');
    await page.evaluate(() => document.querySelector('#wf-steady-refresh-note').setSelectionRange(5, 10));
    await nextO(page, 'entry'); await refresh(page); await nextO(page, 'turn'); await refresh(page);
    R.W1 = await page.evaluate(() => { const i = document.querySelector('#wf-steady-refresh-note'); const l = document.querySelector('#wf-steady-refresh .wf-steady-refresh-entries');
        return { sameHeader: window.__h === document.querySelector('#wf-steady-refresh h3'), sameList: window.__l === l, sameInput: window.__i === i, value: i.value, focus: document.activeElement === i, sel: [i.selectionStart, i.selectionEnd], atEnd: l.scrollTop + l.clientHeight >= l.scrollHeight - 2, entries: l.children.length, loadingSeen: window.__loading, turn: document.querySelector('[data-wf-steady-refresh-turn]').textContent }; });
    // W6: Actions menu stays open through a Turn advances refresh, keeping its focused item.
    await page.click(`${s} [popovertarget="wf-steady-refresh-actions"]`); await sleep(100); await page.keyboard.press('ArrowDown');
    const item = await page.evaluate(() => { window.__item = document.activeElement; return document.activeElement.textContent; });
    await nextO(page, 'turn'); await refresh(page);
    R.W6 = { before: item, open: await page.locator('#wf-steady-refresh-actions').evaluate(n => n.matches(':popover-open')), after: await page.evaluate(() => [document.activeElement === window.__item, document.activeElement.textContent]) };
    await page.keyboard.press('Escape');
    // W9: failure warning, same node on repeat, live text.
    await nextO(page, 'failed'); await refresh(page);
    const w1 = await page.evaluate(() => { window.__w = document.querySelector('[data-wf-steady-refresh-warning]'); return document.querySelector('[data-wf-steady-refresh-warning] .banner__text').innerText; });
    await refresh(page);
    R.W9 = { text: w1, sameNode: await page.evaluate(() => window.__w === document.querySelector('[data-wf-steady-refresh-warning]')), count: await page.locator(`${s} [data-wf-steady-refresh-warning]`).count(), live: await page.locator(`${s} .wf-steady-refresh-live`).textContent(), contentKept: await page.locator(`${s} .wf-steady-refresh-entries li`).count() };
    // W4: 401 removes warning, pauses polls, Retry gone.
    await nextO(page, 'unauthorized'); await refresh(page);
    const req0 = Number(await page.locator(s).getAttribute('data-requests'));
    await page.check('#wf-steady-refresh-poll'); await sleep(5000);
    R.W4 = { warnings: await page.locator(`${s} [data-wf-steady-refresh-warning]`).count(), retry: await page.locator(`${s} [data-wf-steady-refresh-retry]`).count(), notice: await page.locator(`${s} [data-wf-steady-refresh-notice]`).count(), requestsBefore: req0, requestsAfter5s: Number(await page.locator(s).getAttribute('data-requests')), footer: await page.locator(`${s} .wf-steady-refresh-footer`).textContent(), loadingSeen: await page.evaluate(() => window.__loading) };
    await context.close();
}
// W2: View log binding after Turn advances on Agent Logs.
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled&tab=agent-logs' });
    await nextO(page, 'turn'); await refresh(page);
    const rows = page.locator(`${s} .wf-steady-refresh-runs li`);
    const out = [];
    for (let i = 0; i < await rows.count(); i++) { await rows.nth(i).locator('button').click(); out.push([(await rows.nth(i).innerText()).split('\n')[0], (await page.locator(`${s} .wireframe-log`).textContent()).split('· ').pop()]); }
    R.W2 = out;
    await context.close();
}
// W12: slow first load shows no loading line before 300 ms, then shows it.
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled&speed=slow' });
    await js(page, `${s} [data-wf-steady-refresh-run="reopen"]`);
    await sleep(150); const a = await page.locator(`${s} [data-wf-steady-refresh-loading]`).count();
    await sleep(350); const b = await page.locator(`${s} [data-wf-steady-refresh-loading]`).count();
    R.W12 = { at150: a, at500: b };
    await context.close();
}
await browser.close();
console.log(JSON.stringify(R, null, 1));
