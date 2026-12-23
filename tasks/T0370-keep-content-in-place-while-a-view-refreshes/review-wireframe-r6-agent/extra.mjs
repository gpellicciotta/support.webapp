// W6 and W3 with settled waits, duplicate ids per state, and how field errors reach screen readers.
import { chromium, open, S, sleep, next, refresh, click } from './common.mjs';
import { STATES } from './states.mjs';
import { ax } from './ax.mjs';
const browser = await chromium.launch();
const R = {};
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled' });
    await page.focus(`${S} [popovertarget="wf-steady-refresh-actions"]`); await page.keyboard.press('ArrowDown'); await sleep(150); await page.keyboard.press('ArrowDown'); await sleep(50);
    const before = await page.evaluate(() => { window.__item = document.activeElement; return document.activeElement.textContent.trim(); });
    await next(page, 'turn'); await refresh(page);
    R.W6 = { before, open: await page.locator('#wf-steady-refresh-actions').evaluate(n => n.matches(':popover-open')), sameNode: await page.evaluate(() => document.activeElement === window.__item), after: await page.evaluate(() => document.activeElement.textContent.trim()) };
    await context.close();
}
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled&speed=slow' });
    await sleep(3600);
    const n0 = await page.locator(`${S} .wf-steady-refresh-entries li`).count();
    await click(page, `${S} .wf-steady-refresh-tabs a[data-key="overview"]`); await sleep(30);
    const ov = await page.locator(`${S} .wf-steady-refresh-steps li`).count();
    await click(page, `${S} .wf-steady-refresh-tabs a[data-key="log"]`); await sleep(30);
    R.W3 = { logBefore: n0, overviewAt30ms: ov, logKeptAt30ms: await page.locator(`${S} .wf-steady-refresh-entries li`).count(), loadingLine: await page.locator(`${S} .card .loading__status`).textContent() };
    await context.close();
}
R.duplicateIds = {};
for (const [name, st] of Object.entries(STATES)) {
    const { context, page } = await open(browser, { width: 1280, query: st.query });
    if (st.act) { await st.act(page); }
    const d = await page.evaluate(() => { const ids = [...document.querySelectorAll('[id]')].map(n => n.id); return [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))]; });
    if (d.length) { R.duplicateIds[name] = d; }
    await context.close();
}
// Add log error while already paused: what reaches a screen reader?
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled' });
    await next(page, 'unauthorized'); await refresh(page);
    await page.evaluate(() => { window.__live = []; for (const r of document.querySelectorAll('[role=status], [role=alert], [aria-live]')) { new MutationObserver(() => window.__live.push([r.className || r.getAttribute('role'), r.textContent.trim().slice(0, 60)])).observe(r, { childList: true, subtree: true, characterData: true }); } });
    await page.fill('#wf-steady-refresh-note', 'draft'); await page.focus('#wf-steady-refresh-note'); await page.keyboard.press('Enter'); await sleep(500);
    R.addLogError = { liveChanges: await page.evaluate(() => window.__live.filter(x => !/wireframe-log/.test(x[0]))), errorRole: await page.locator('#wf-steady-refresh-note-error').getAttribute('role'), errorLive: await page.locator('#wf-steady-refresh-note-error').getAttribute('aria-live'), input: await ax(page, '#wf-steady-refresh-note') };
    await context.close();
}
// The same with a non-401 write failure is not reachable (writes ignore Fails); sign-in Invalid token role timing.
{
    const { context, page } = await open(browser, { width: 1280, query: 'route=sign-in' });
    const before = await page.locator('#wf-steady-refresh-token-error').getAttribute('role');
    await page.fill('#wf-steady-refresh-token', 'wrong'); await page.focus('#wf-steady-refresh-token'); await page.keyboard.press('Enter'); await sleep(500);
    R.signInError = { roleBeforeError: before, roleAfter: await page.locator('#wf-steady-refresh-token-error').getAttribute('role'), focus: await page.evaluate(() => document.activeElement.id) };
    await context.close();
}
await browser.close();
console.log(JSON.stringify(R, null, 1));
