import { chromium, open, OUT, sleep } from './common.mjs';
const s = '#wf-steady-refresh';
const browser = await chromium.launch();
const R = {};
const active = page => page.evaluate(() => { const a = document.activeElement; return a ? `${a.tagName}${a.id ? '#' + a.id : ''} "${(a.getAttribute('aria-label') || a.textContent).trim().replace(/\s+/g, ' ').slice(0, 40)}"` : null; });
const clickJs = (page, sel) => page.evaluate(sel => document.querySelector(sel).click(), sel);
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled' });
    await page.click(`${s} [data-wf-steady-refresh-next="entry"]`);
    await page.locator(`${s} .wf-steady-refresh-entries time`).nth(1).focus(); await sleep(100);
    const before = await page.locator(`${s} .wf-steady-refresh-entries time`).nth(1).evaluate(n => n);
    await clickJs(page, `${s} [data-wf-steady-refresh-run="refresh"]`); await sleep(700);
    R.patchWhileFocused = { active: await active(page), describedby: await page.evaluate(() => [...document.querySelectorAll('#wf-steady-refresh .wf-steady-refresh-entries time')].map(t => t.getAttribute('aria-describedby'))), tip: await page.locator('#wf-steady-refresh-utc').evaluate(n => [n.matches(':popover-open'), n.textContent]), entries: await page.locator(`${s} .wf-steady-refresh-entries li`).count() };
    await context.close();
}
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=error' });
    await page.click(`${s} [data-wf-steady-refresh-next="unauthorized"]`);
    await clickJs(page, `${s} [data-wf-steady-refresh-run="refresh"]`); await sleep(700);
    R.firstLoad401 = { notice: await page.locator(`${s} [data-wf-steady-refresh-notice]`).count(), view: (await page.locator(`${s} .wf-steady-refresh-view`).innerText()).slice(0, 120), actions: await page.locator(`${s} [popovertarget="wf-steady-refresh-actions"]`).evaluate(n => ({ disabled: n.disabled, hidden: n.hidden })) };
    await page.locator(`${s} .wf-steady-refresh-app`).screenshot({ path: `${OUT}/first-load-401-1280-light.png` });
    if (R.firstLoad401.notice) { await page.focus(`${s} [data-wf-steady-refresh-notice] .icon-button`); await page.keyboard.press('Enter'); await sleep(300); R.firstLoad401.dismissFocus = await active(page); R.firstLoad401.label = await page.locator('#wf-steady-refresh-label').evaluate(n => n.matches(':popover-open') ? n.textContent : null); }
    await context.close();
}
// Tab order through the screen at 1280 and 320 px.
for (const width of [1280, 320]) {
    const { context, page } = await open(browser, { width, query: 'start=filled' });
    await page.focus('#wf-steady-refresh-slow');
    const order = [];
    for (let i = 0; i < 30; i++) {
        const info = await page.evaluate(() => { const a = document.activeElement; const st = getComputedStyle(a); return { t: `${a.tagName.toLowerCase()} "${(a.getAttribute('aria-label') || a.textContent).trim().replace(/\s+/g, ' ').slice(0, 30)}"`, ring: st.boxShadow !== 'none' || st.outlineStyle !== 'none', inSection: Boolean(a.closest('#wf-steady-refresh')) }; });
        if (!info.inSection) break;
        order.push(`${info.t}${info.ring ? '' : ' [NO RING]'}`);
        await page.keyboard.press('Tab');
    }
    R['tab' + width] = order;
    await context.close();
}
// Keyboard: tabs by Enter, Actions menu keys, account Sign out and sign in by keyboard.
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled' });
    await page.focus(`${s} .wf-steady-refresh-tabs a[data-key="agent-logs"]`); await page.keyboard.press('Enter'); await sleep(500);
    R.tabEnter = { current: await page.locator(`${s} .wf-steady-refresh-tabs a[aria-current=page]`).textContent(), focus: await active(page) };
    await page.focus(`${s} .wf-steady-refresh-runs li:nth-child(1) button`); await page.keyboard.press('Enter');
    R.viewLog = await page.locator(`${s} .wireframe-log`).textContent();
    await page.focus(`${s} [popovertarget="wf-steady-refresh-actions"]`);
    const keys = [];
    for (const k of ['Enter', 'ArrowDown', 'End', 'Home', 'ArrowUp', 'd', 'Escape']) { await page.keyboard.press(k); await sleep(80); keys.push(`${k}->${await active(page)}`); }
    R.actionsKeys = keys;
    await page.focus(`${s} [popovertarget="wf-steady-refresh-account"]`); await page.keyboard.press('ArrowUp'); await sleep(100);
    R.accountUp = await active(page);
    await page.keyboard.press('Enter'); await sleep(400);
    R.signOut = { focus: await active(page), title: await page.locator(`${s} .wf-steady-refresh-bar-title`).textContent() };
    await page.keyboard.type('token-ok'); await page.keyboard.press('Enter'); await sleep(700);
    R.signInKeyboard = { focus: await active(page), footer: await page.locator(`${s} .wf-steady-refresh-footer`).textContent(), account: await page.locator(`${s} .account-menu__button`).getAttribute('aria-label') };
    await context.close();
}
// Touch tap on a time at 390 px.
{
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, timezoneId: 'America/New_York' });
    const page = await context.newPage();
    const { PAGE } = await import('./common.mjs');
    await page.goto(PAGE() + '?theme=light#wf-steady-refresh'); await sleep(600);
    const t = page.locator(`${s} .wf-steady-refresh-entries time`).nth(0);
    await t.scrollIntoViewIfNeeded(); await t.tap(); await sleep(200);
    R.tap = { open: await page.locator('#wf-steady-refresh-utc').evaluate(n => n.matches(':popover-open')), text: await page.locator('#wf-steady-refresh-utc').textContent(), size: await t.evaluate(n => [n.offsetWidth, n.offsetHeight]) };
    await page.locator(`${s} h3`).tap(); await sleep(250);
    R.tap.afterTapElsewhere = await page.locator('#wf-steady-refresh-utc').evaluate(n => n.matches(':popover-open'));
    // Icon buttons on touch show no label tooltip.
    await page.locator(`${s} [popovertarget="wf-steady-refresh-actions"]`).tap(); await sleep(200);
    R.tap.labelOnTouch = await page.locator('#wf-steady-refresh-label').evaluate(n => n.matches(':popover-open'));
    await context.close();
}
await browser.close();
console.log(JSON.stringify(R, null, 1));
