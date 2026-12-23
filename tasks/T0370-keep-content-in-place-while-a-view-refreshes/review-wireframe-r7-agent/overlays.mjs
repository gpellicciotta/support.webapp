// Opens every menu and tooltip at 1280, 390 and 320 px with 100%, 200%, and 200% plus spacing text; checks gap and viewport.
import { chromium, open, S, sleep, next, refresh, OUT } from './common.mjs';
const browser = await chromium.launch();
const rows = [];
const geo = (page, ctl, pop) => page.evaluate(([c, p]) => {
    const a = document.querySelector(c).getBoundingClientRect(); const pe = document.querySelector(p); const b = pe.getBoundingClientRect();
    const gap = b.top >= a.bottom ? b.top - a.bottom : a.top - b.bottom;
    return { open: pe.matches(':popover-open'), gap: Math.round(gap), side: b.top >= a.bottom ? 'below' : 'above', left: Math.round(b.left), right: Math.round(innerWidth - b.right), top: Math.round(b.top), bottom: Math.round(innerHeight - b.bottom), ctl: [Math.round(a.left), Math.round(a.right)], pop: [Math.round(b.left), Math.round(b.right)], endAligned: Math.abs(a.right - b.right) < 1.5, startAligned: Math.abs(a.left - b.left) < 1.5, scrollW: pe.scrollWidth - pe.clientWidth };
}, [ctl, pop]);
for (const width of [1280, 390, 320]) {
    for (const text of ['100', '200', '200sp']) {
        const theme = width === 390 ? 'dark' : 'light';
        const tag = `${width}-${text}-${theme}`;
        const { context, page } = await open(browser, { width, theme, query: 'start=readonly', text });
        for (const [name, btn, menu] of [['projects', '[popovertarget="wf-steady-refresh-projects"]', '#wf-steady-refresh-projects'], ['actions', '[popovertarget="wf-steady-refresh-actions"]', '#wf-steady-refresh-actions'], ['account', '.account-menu__button', '#wf-steady-refresh-account']]) {
            await page.locator(`${S} ${btn}`).scrollIntoViewIfNeeded();
            await page.click(`${S} ${btn}`); await sleep(150);
            rows.push({ tag, name, ...(await geo(page, `${S} ${btn}`, menu)) });
            if (text !== '200') { await page.screenshot({ path: `${OUT}/overlay-${name}-${tag}.png` }); }
            await page.keyboard.press('Escape'); await sleep(100);
        }
        // UTC tooltip by keyboard focus on the first entry time.
        await page.locator(`${S} .wf-steady-refresh-entries time`).first().scrollIntoViewIfNeeded();
        await page.focus(`${S} .wf-steady-refresh-entries time`); await sleep(150);
        const id = await page.locator(`${S} .wf-steady-refresh-entries time`).first().getAttribute('aria-describedby');
        rows.push({ tag, name: 'utc', ...(await geo(page, `${S} .wf-steady-refresh-entries time`, '#' + id)), size: await page.locator(`${S} .wf-steady-refresh-entries time`).first().evaluate(t => [Math.round(t.getBoundingClientRect().width), Math.round(t.getBoundingClientRect().height)]) });
        if (text !== '200') { await page.screenshot({ path: `${OUT}/overlay-utc-${tag}.png` }); }
        await page.keyboard.press('Escape');
        // Label tooltips by mouse hover.
        for (const [name, ctl] of [['label-actions', '[popovertarget="wf-steady-refresh-actions"]'], ['label-account', '.account-menu__button']]) {
            await page.locator(`${S} ${ctl}`).scrollIntoViewIfNeeded();
            await page.hover(`${S} ${ctl}`); await sleep(150);
            rows.push({ tag, name, ...(await geo(page, `${S} ${ctl}`, '#wf-steady-refresh-label')), centered: await page.evaluate(c => { const a = document.querySelector(c).getBoundingClientRect(); const b = document.querySelector('#wf-steady-refresh-label').getBoundingClientRect(); return Math.round((a.left + a.right) / 2 - (b.left + b.right) / 2); }, `${S} ${ctl}`) });
            await page.mouse.move(1, 1); await sleep(100);
        }
        // Dismiss label after a 401.
        await next(page, 'unauthorized'); await refresh(page);
        const dz = `${S} [data-wf-steady-refresh-notice] .icon-button`;
        await page.locator(dz).scrollIntoViewIfNeeded(); await page.hover(dz); await sleep(150);
        rows.push({ tag, name: 'label-dismiss', ...(await geo(page, dz, '#wf-steady-refresh-label')), text: await page.locator('#wf-steady-refresh-label').textContent(), labelBox: await page.locator('#wf-steady-refresh-label').evaluate(l => [l.scrollWidth, l.clientWidth]) });
        if (text !== '200') { await page.screenshot({ path: `${OUT}/overlay-label-dismiss-${tag}.png` }); }
        await context.close();
    }
}
// Touch: tap a time at 390 px.
{
    const { context, page } = await open(browser, { width: 390, query: 'start=filled', touch: true });
    const t = page.locator(`${S} .wf-steady-refresh-entries time`).first();
    await t.scrollIntoViewIfNeeded(); await t.tap(); await sleep(150);
    const id = await t.getAttribute('aria-describedby');
    rows.push({ tag: '390-touch', name: 'utc-tap', ...(await geo(page, `${S} .wf-steady-refresh-entries time`, '#' + id)), size: await t.evaluate(x => [Math.round(x.getBoundingClientRect().width), Math.round(x.getBoundingClientRect().height)]) });
    await page.tap(`${S} .wf-steady-refresh-footer`); await sleep(150);
    rows.push({ tag: '390-touch', name: 'utc-after-outside-tap', open: await page.locator('#' + id).evaluate(n => n.matches(':popover-open')) });
    await page.tap(`${S} [popovertarget="wf-steady-refresh-actions"]`); await sleep(150);
    rows.push({ tag: '390-touch', name: 'label-on-tap', open: await page.locator('#wf-steady-refresh-label').evaluate(n => n.matches(':popover-open')) });
    await context.close();
}
await browser.close();
const bad = rows.filter(r => r.open === false && !/after-outside|label-on-tap/.test(r.name) || (r.gap !== undefined && r.gap !== 4) || r.left < 4 || r.right < 4 || r.top < 4 || r.bottom < 4);
for (const r of rows) { console.log(JSON.stringify(r)); }
console.log(`${rows.length} overlays, ${bad.length} outside the 4 px rules`);
