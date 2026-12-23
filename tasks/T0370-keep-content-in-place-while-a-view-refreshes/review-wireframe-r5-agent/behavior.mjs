// Behavior probes of #wf-steady-refresh for R4-02 to R4-11 and further focus checks, at 1280 px light.
import { chromium, open, OUT, sleep } from './common.mjs';
const s = '#wf-steady-refresh';
const browser = await chromium.launch();
const R = {};
const active = page => page.evaluate(() => { const a = document.activeElement; return a ? `${a.tagName}${a.id ? '#' + a.id : ''} "${(a.getAttribute('aria-label') || a.textContent).trim().slice(0, 30)}"` : null; });
const next = (page, o) => page.click(`${s} [data-wf-steady-refresh-next="${o}"]`);
const refresh = async page => { await page.click(`${s} [data-wf-steady-refresh-run="refresh"]`); await sleep(600); };

async function axTimes(page) {
    const cdp = await page.context().newCDPSession(page);
    const { nodes } = await cdp.send('Accessibility.getFullAXTree');
    return nodes.filter(n => n.role?.value === 'time' || (n.name?.value && /^\d\d:\d\d$|^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(n.name.value)))
        .map(n => `${n.name?.value}|${n.description?.value ?? ''}`);
}
// R4-02: descriptions per time before focus, while focused, after Escape, after a patch while focused.
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled' });
    const times = page.locator(`${s} .wf-steady-refresh-entries time`);
    const r = { before: await axTimes(page) };
    await times.nth(0).focus(); await sleep(100);
    r.focus0 = await axTimes(page);
    r.describedby = await page.evaluate(() => [...document.querySelectorAll('#wf-steady-refresh time')].map(t => t.getAttribute('aria-describedby')));
    await page.keyboard.press('Escape'); await sleep(100);
    r.afterEscape = await axTimes(page);
    r.focusAfterEscape = await active(page);
    r.tipText = await page.locator('#wf-steady-refresh-utc').textContent();
    await times.nth(1).focus(); await sleep(100);
    // Patch while focused: New log entry, refresh with focus kept on the time.
    await next(page, 'entry');
    await page.evaluate(() => document.querySelector('#wf-steady-refresh [data-wf-steady-refresh-run="refresh"]').click());
    await sleep(700);
    r.afterPatchActive = await active(page);
    r.afterPatchDescribedby = await page.evaluate(() => [...document.querySelectorAll('#wf-steady-refresh .wf-steady-refresh-entries time')].map(t => t.getAttribute('aria-describedby')));
    r.afterPatchTip = await page.locator('#wf-steady-refresh-utc').evaluate(n => [n.matches(':popover-open'), n.textContent]);
    R['R4-02'] = r;
    await context.close();
}
// R4-03: Actions state per start state and route.
{
    const r = {};
    for (const q of ['start=error', 'start=loading', 'route=sign-in', 'start=filled', 'start=empty']) {
        const { context, page } = await open(browser, { width: 1280, query: q });
        if (q === 'start=loading') await sleep(100);
        const b = page.locator(`${s} [popovertarget="wf-steady-refresh-actions"]`);
        r[q] = await b.evaluate(n => ({ hidden: n.hidden, disabled: n.disabled, visible: n.getBoundingClientRect().width > 0, items: document.querySelectorAll('#wf-steady-refresh-actions [role^=menuitem]').length,
            project: !document.querySelector('#wf-steady-refresh [popovertarget="wf-steady-refresh-projects"]').hidden,
            account: !document.querySelector('#wf-steady-refresh .account-menu').hidden, title: document.querySelector('#wf-steady-refresh .wf-steady-refresh-bar-title').textContent }));
        if (q === 'start=error') await page.locator(`${s} .wf-steady-refresh-app`).screenshot({ path: `${OUT}/r4-03-actions-start-error-1280.png` });
        await context.close();
    }
    // Focus on Actions when the view loses its items: reopen the view with Actions focused.
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled&speed=slow' });
    await sleep(1800);
    await page.focus(`${s} [popovertarget="wf-steady-refresh-actions"]`);
    await page.evaluate(() => document.querySelector('#wf-steady-refresh [data-wf-steady-refresh-run="reopen"]').click());
    await sleep(100);
    r.focusWhenActionsEmptied = await active(page);
    R['R4-03'] = r;
    await context.close();
}
// R4-04: tooltip closes when its time scrolls out of the list.
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled' });
    for (let i = 0; i < 4; i++) { await next(page, 'entry'); await refresh(page); }
    const list = page.locator(`${s} .wf-steady-refresh-entries`);
    await list.evaluate(n => { n.scrollTop = 0; });
    await page.locator(`${s} .wf-steady-refresh-entries time`).nth(0).focus();
    await sleep(100);
    const openBefore = await page.locator('#wf-steady-refresh-utc').evaluate(n => n.matches(':popover-open'));
    await list.evaluate(n => { n.scrollTop = n.scrollHeight; });
    await sleep(200);
    R['R4-04'] = { openBefore, openAfterScroll: await page.locator('#wf-steady-refresh-utc').evaluate(n => n.matches(':popover-open')), describedbyAfter: await page.locator(`${s} .wf-steady-refresh-entries time`).nth(0).getAttribute('aria-describedby'), active: await active(page) };
    await context.close();
}
// R4-06/07/11: account menu, titles, primary classes, empty states.
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=empty' });
    R['R4-06'] = await page.evaluate(() => {
        const b = document.querySelector('#wf-steady-refresh .account-menu__button');
        return { radius: getComputedStyle(b).borderRadius, size: [b.offsetWidth, b.offsetHeight], face: b.firstElementChild.className, text: b.textContent.trim(), title: b.getAttribute('title'), label: b.getAttribute('aria-label') };
    });
    R['R4-07'] = await page.evaluate(() => [...document.querySelectorAll('#wf-steady-refresh .wf-steady-refresh-app [title]')].map(n => n.outerHTML.slice(0, 80)));
    R['R4-11'] = await page.evaluate(() => ({ primary: document.querySelectorAll('#wf-steady-refresh .button--primary').length, empty: [...document.querySelectorAll('#wf-steady-refresh .empty-state')].map(n => [n.tagName, n.querySelector('.icon--lg') ? 'icon' : 'no icon', n.querySelector('.empty-state__title')?.tagName, n.querySelector('.empty-state__text')?.textContent]) }));
    await context.close();
}
// R4-08: Add log 401 field error.
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled' });
    const submit = page.locator(`${s} .wf-steady-refresh-add button[type=submit]`);
    const r = { submitDisabledEmpty: await submit.isDisabled() };
    await next(page, 'unauthorized'); await refresh(page);
    await page.fill('#wf-steady-refresh-note', 'Draft text');
    await submit.click(); await sleep(500);
    r.after = await page.evaluate(() => {
        const input = document.querySelector('#wf-steady-refresh-note');
        const err = document.querySelector('#wf-steady-refresh-note-error');
        return { invalid: input.getAttribute('aria-invalid'), border: getComputedStyle(input).borderColor, draft: input.value, icon: Boolean(err.querySelector('use[href$="icon-alert"]')), text: err.textContent, describedby: input.getAttribute('aria-describedby'), errColor: getComputedStyle(err).color };
    });
    r.danger = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--color-danger').trim());
    await page.locator(`${s} .wf-steady-refresh-add`).screenshot({ path: `${OUT}/r4-08-add-log-401-1280.png` });
    await page.type('#wf-steady-refresh-note', 'x'); await sleep(100);
    r.afterInput = await page.evaluate(() => ({ invalid: document.querySelector('#wf-steady-refresh-note').getAttribute('aria-invalid'), hidden: document.querySelector('#wf-steady-refresh-note-error').hidden }));
    // Step save 401 on Overview: is the checkbox marked invalid?
    await page.click(`${s} .wf-steady-refresh-tabs a[data-key="overview"]`); await sleep(300);
    await page.click(`${s} .wf-steady-refresh-steps li:nth-child(3) .checkbox`); await sleep(500);
    r.step = await page.evaluate(() => { const box = document.querySelectorAll('#wf-steady-refresh .wf-steady-refresh-steps input')[2]; const m = document.querySelector('#wf-steady-refresh .card .field__error'); return { checked: box.checked, invalid: box.getAttribute('aria-invalid'), describedby: box.getAttribute('aria-describedby'), message: m?.textContent, icon: Boolean(m?.querySelector('use')), focus: document.activeElement === box }; });
    R['R4-08'] = r;
    await context.close();
}
// R4-09: overview checkbox stacking at 320 px, 200% text with spacing.
{
    const { context, page } = await open(browser, { width: 320, query: 'start=filled&tab=overview', text: '200sp' });
    R['R4-09'] = await page.evaluate(() => [...document.querySelectorAll('#wf-steady-refresh .wf-steady-refresh-steps .checkbox')].map(c => {
        const box = c.querySelector('input').getBoundingClientRect(); const label = c.querySelector('.checkbox__label').getBoundingClientRect();
        return { stacked: label.top >= box.bottom - 1, list: Math.round(c.closest('ol').getBoundingClientRect().width), em9: 9 * parseFloat(getComputedStyle(c.closest('ol')).fontSize), labelW: Math.round(label.width) };
    }));
    await context.close();
}
// R4-10: keyboard Dismiss of the sign-in notice, and the notice after it.
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled' });
    await next(page, 'unauthorized'); await refresh(page);
    await page.focus(`${s} [data-wf-steady-refresh-notice] .icon-button`);
    await page.keyboard.press('Enter'); await sleep(200);
    R['R4-10'] = { focus: await active(page), notice: await page.locator(`${s} [data-wf-steady-refresh-notice]`).count() };
    // Dismiss on the Agent Logs tab and on a first-load 401 (no heading).
    await context.close();
}
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=error' });
    // Session expires on a view whose first load failed: no heading exists.
    await next(page, 'unauthorized'); await page.click(`${s} [data-wf-steady-refresh-retry]`); await sleep(600);
    const n = await page.locator(`${s} [data-wf-steady-refresh-notice]`).count();
    R.noticeOnFirstLoadFailure = { notice: n, view: await page.locator(`${s} .wf-steady-refresh-view`).innerText() };
    if (n) { await page.focus(`${s} [data-wf-steady-refresh-notice] .icon-button`); await page.keyboard.press('Enter'); await sleep(200); R.noticeOnFirstLoadFailure.focus = await active(page); }
    await context.close();
}
// Retry focus: refresh warning Retry fails again, run with keyboard; first-load Retry fails again.
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled' });
    await next(page, 'failed'); await refresh(page);
    await page.focus(`${s} [data-wf-steady-refresh-warning] button`);
    await page.keyboard.press('Enter'); await sleep(60);
    const during = await active(page);
    await sleep(600);
    R.retryRefreshFailsAgain = { during, after: await active(page), retryEnabled: await page.locator(`${s} [data-wf-steady-refresh-warning] button`).isEnabled() };
    await context.close();
}
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=error' });
    await next(page, 'failed');
    await page.focus(`${s} [data-wf-steady-refresh-retry]`);
    await page.keyboard.press('Enter'); await sleep(60);
    const during = await active(page);
    const bannerDuring = await page.locator(`${s} .banner--danger`).count();
    await sleep(600);
    R.retryFirstLoadFailsAgain = { during, bannerDuring, after: await active(page) };
    await next(page, 'same');
    await page.focus(`${s} [data-wf-steady-refresh-retry]`);
    await page.keyboard.press('Enter'); await sleep(600);
    R.retryFirstLoadSucceeds = await active(page);
    await context.close();
}
// Loading line: is the live region mounted empty before its text, outside the busy content?
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled' });
    await page.evaluate(() => {
        window.__mut = [];
        new MutationObserver(list => { for (const m of list) for (const n of m.addedNodes) if (n.nodeType === 1 && n.matches('[role=status]')) window.__mut.push({ text: n.textContent, parentBusy: n.parentElement.getAttribute('aria-busy') }); })
            .observe(document.querySelector('#wf-steady-refresh .wf-steady-refresh-view'), { childList: true, subtree: true });
    });
    await page.check('#wf-steady-refresh-slow');
    await page.evaluate(() => document.querySelector('#wf-steady-refresh [data-wf-steady-refresh-run="reopen"]').click());
    await sleep(800);
    R.loadingStatus = await page.evaluate(() => window.__mut);
    await context.close();
}
// Read-only Actions item markup and menu order.
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=readonly' });
    await page.click(`${s} [popovertarget="wf-steady-refresh-actions"]`); await sleep(150);
    R.actionsMenu = await page.evaluate(() => [...document.querySelector('#wf-steady-refresh-actions').children].map(n => `${n.getAttribute('role')}:${n.textContent.trim()}${n.getAttribute('aria-disabled') ? ' [aria-disabled]' : ''}${n.querySelector('.menu__hint') ? ' .menu__hint' : ''}${n.querySelector('.wf-steady-refresh-hint') ? ' .wf-steady-refresh-hint' : ''}`));
    await page.screenshot({ path: `${OUT}/actions-menu-readonly-1280.png` });
    await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown');
    R.actionsDisabledItemFocus = await active(page);
    await page.keyboard.press('Enter'); await sleep(100);
    R.actionsDisabledItemEnter = { open: await page.locator('#wf-steady-refresh-actions').evaluate(n => n.matches(':popover-open')), log: await page.locator(`${s} .wireframe-log`).textContent() };
    await context.close();
}
// Sign-in empty submit and plan's sign-in shape.
{
    const { context, page } = await open(browser, { width: 320, query: 'route=sign-in', text: '200sp' });
    const submit = page.locator(`${s} [data-wf-steady-refresh-signin] button[type=submit]`);
    R.signIn = { disabled: await submit.isDisabled(), focusable: await submit.evaluate(n => { n.focus(); return document.activeElement === n; }) };
    await page.fill('#wf-steady-refresh-token', '   ');
    R.signIn.whitespaceDisabled = await submit.isDisabled();
    await page.locator(`${s} [data-wf-steady-refresh-signin]`).screenshot({ path: `${OUT}/sign-in-empty-320-200sp-light.png` });
    await context.close();
}
await browser.close();
console.log(JSON.stringify(R, null, 1));
