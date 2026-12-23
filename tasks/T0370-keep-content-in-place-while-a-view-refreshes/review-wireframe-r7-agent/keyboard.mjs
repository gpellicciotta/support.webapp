// Tab order through #wf-steady-refresh, with the focus indicator of each stop, at 1280 and 320 px.
import { chromium, open, S, sleep, next, refresh, OUT } from './common.mjs';
const browser = await chromium.launch();
const R = {};
async function walk(page) {
    await page.evaluate(() => { const h = document.querySelector('#wf-steady-refresh-title'); h.tabIndex = -1; h.focus(); });
    const stops = [];
    for (let i = 0; i < 60; i++) {
        await page.keyboard.press('Tab'); await sleep(60);
        const s = await page.evaluate(() => {
            const a = document.activeElement;
            if (!a.closest('#wf-steady-refresh')) { return null; }
            const st = getComputedStyle(a);
            const visible = a.getClientRects().length > 0;
            const r = a.getBoundingClientRect();
            const label = (a.getAttribute('aria-label') || a.textContent || a.placeholder || '').trim().replace(/\s+/g, ' ').slice(0, 28);
            const tip = a.getAttribute('aria-describedby') ? [...a.getAttribute('aria-describedby').split(' ')].map(id => document.getElementById(id)).some(n => n?.matches?.(':popover-open')) : false;
            return { el: a.localName + (a.className && typeof a.className === 'string' ? '.' + a.className.trim().split(/\s+/)[0] : ''), label, glow: st.boxShadow !== 'none' || (st.outlineStyle !== 'none' && st.outlineColor !== 'rgba(0, 0, 0, 0)'), visible, inApp: Boolean(a.closest('.wf-steady-refresh-app')), size: [Math.round(r.width), Math.round(r.height)], tip, labelTip: document.querySelector('#wf-steady-refresh-label').matches(':popover-open'), ariaDisabled: a.getAttribute('aria-disabled') };
        });
        if (!s) { break; }
        stops.push(s);
    }
    return stops;
}
for (const width of [1280, 320]) {
    for (const [name, query, act] of [
        ['filled', 'start=filled'], ['readonly-overview', 'start=readonly&tab=overview'],
        ['signed-out', 'start=filled', async p => { await next(p, 'unauthorized'); await refresh(p); }],
        ['sign-in', 'route=sign-in'], ['error', 'start=error'], ['agent-logs', 'start=filled&tab=agent-logs']
    ]) {
        const { context, page } = await open(browser, { width, query });
        if (act) { await act(page); }
        const stops = await walk(page);
        R[`${name}-${width}`] = stops.filter(s => s.inApp).map(s => `${s.el} "${s.label}"${s.glow ? '' : ' NO-GLOW'}${s.visible ? '' : ' INVISIBLE'}${s.tip ? ' +utc' : ''}${s.labelTip ? ' +label' : ''}${s.ariaDisabled ? ' aria-disabled' : ''} ${s.size.join('x')}`);
        await context.close();
    }
}
// Activation by keyboard.
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled' });
    const out = {};
    await page.focus(`${S} .wf-steady-refresh-tabs a[data-key="agent-logs"]`); await page.keyboard.press('Enter'); await sleep(400);
    out.tabEnter = [await page.locator(`${S} .wf-steady-refresh-tabs a[aria-current]`).textContent(), await page.evaluate(() => document.activeElement.textContent)];
    await page.focus(`${S} .wf-steady-refresh-runs button`); await page.keyboard.press('Space'); await sleep(100);
    out.viewLogSpace = (await page.locator(`${S} .wireframe-log`).textContent()).split('· ').pop();
    await page.focus(`${S} .wf-steady-refresh-tabs a[data-key="overview"]`); await page.keyboard.press('Enter'); await sleep(200);
    await page.focus(`${S} .wf-steady-refresh-steps input`); await page.keyboard.press('Space'); await sleep(400);
    out.stepSpace = (await page.locator(`${S} .wireframe-log`).textContent()).split('· ').pop();
    // Projects menu: ArrowDown opens at first, type-ahead, Enter picks, focus returns.
    await page.focus(`${S} [popovertarget="wf-steady-refresh-projects"]`); await page.keyboard.press('ArrowDown'); await sleep(100);
    const first = await page.evaluate(() => document.activeElement.textContent.trim());
    await page.keyboard.press('b'); const typed = await page.evaluate(() => document.activeElement.textContent.trim());
    await page.keyboard.press('Enter'); await sleep(100);
    out.projects = { first, typed, after: await page.evaluate(() => [document.activeElement.textContent.trim(), document.activeElement.getAttribute('aria-expanded')]) };
    // Space on a menu item.
    await page.keyboard.press('ArrowDown'); await sleep(100); await page.keyboard.press('Space'); await sleep(100);
    out.projectsSpace = { open: await page.locator('#wf-steady-refresh-projects').evaluate(n => n.matches(':popover-open')), log: (await page.locator(`${S} .wireframe-log`).textContent()).split('· ').pop() };
    await page.keyboard.press('Escape');
    // Account: ArrowUp opens on last item; Tab closes and moves on.
    await page.focus(`${S} .account-menu__button`); await page.keyboard.press('ArrowUp'); await sleep(100);
    out.accountUp = await page.evaluate(() => document.activeElement.textContent.trim());
    await page.keyboard.press('Tab'); await sleep(100);
    out.accountTab = { open: await page.locator('#wf-steady-refresh-account').evaluate(n => n.matches(':popover-open')), focus: await page.evaluate(() => document.activeElement.localName + ' ' + (document.activeElement.className || '') + ' ' + document.activeElement.textContent.trim().slice(0, 30)) };
    // Execution log list scrolls with arrows.
    await page.focus(`${S} .wf-steady-refresh-tabs a[data-key="log"]`); await page.keyboard.press('Enter'); await sleep(300);
    for (let i = 0; i < 5; i++) { await next(page, 'entry'); await page.evaluate(() => document.querySelector('#wf-steady-refresh [data-wf-steady-refresh-run="refresh"]').click()); await sleep(500); }
    await page.focus(`${S} .wf-steady-refresh-entries`);
    const top0 = await page.locator(`${S} .wf-steady-refresh-entries`).evaluate(n => n.scrollTop);
    await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowUp'); await sleep(200);
    out.listScroll = [top0, await page.locator(`${S} .wf-steady-refresh-entries`).evaluate(n => n.scrollTop)];
    R.activation = out;
    await context.close();
}
await browser.close();
console.log(JSON.stringify(R, null, 1));
