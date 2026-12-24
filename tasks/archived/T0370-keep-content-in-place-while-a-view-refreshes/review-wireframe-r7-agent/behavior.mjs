// Behavior checks for R5-01 to R5-09 and W1 to W20.
import { chromium, open, S, sleep, next, refresh, click, OUT } from './common.mjs';
import { ax } from './ax.mjs';
const browser = await chromium.launch();
const R = {};
const actionsState = page => page.evaluate(() => { const b = document.querySelector('#wf-steady-refresh [popovertarget="wf-steady-refresh-actions"]'); return { hiddenAttr: b.hidden, display: getComputedStyle(b).display, title: b.title }; });
const active = page => page.evaluate(() => { const a = document.activeElement; return a.localName + (a.id ? '#' + a.id : '') + (a.className && typeof a.className === 'string' ? '.' + a.className.split(' ').join('.') : '') + ` "${(a.textContent || '').trim().slice(0, 30)}"`; });

// R5-01: Actions hides while empty in every state that has no actions.
{
    R['R5-01'] = {};
    for (const [name, query, act] of [
        ['filled', 'start=filled'], ['error', 'start=error'], ['loading', 'start=loading', p => sleep(200)], ['sign-in', 'route=sign-in'],
        ['first-load-401', 'start=loading', async p => { await next(p, 'unauthorized'); await refresh(p, 2200); }],
        ['readonly', 'start=readonly'], ['signed-out', 'start=filled', async p => { await next(p, 'unauthorized'); await refresh(p); }]
    ]) {
        const { context, page } = await open(browser, { width: 1280, query });
        if (act) { await act(page); }
        R['R5-01'][name] = await actionsState(page);
        await context.close();
    }
    // Focus on Actions, then the view reopens: Actions hides; where does focus go?
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled' });
    await page.focus(`${S} [popovertarget="wf-steady-refresh-actions"]`);
    await click(page, `${S} [data-wf-steady-refresh-run="reopen"]`);
    await sleep(20);
    const during = await active(page);
    await sleep(600);
    R['R5-01'].reopenFocus = { during, after: await active(page), actions: await actionsState(page) };
    // Same while the Actions menu is open with focus on an item.
    await page.focus(`${S} [popovertarget="wf-steady-refresh-actions"]`);
    await page.keyboard.press('ArrowDown'); await sleep(100);
    const inMenu = await active(page);
    await click(page, `${S} [data-wf-steady-refresh-run="reopen"]`);
    await sleep(20);
    R['R5-01'].reopenFromMenu = { inMenu, during: await active(page), menuOpen: await page.locator('#wf-steady-refresh-actions').evaluate(n => n.matches(':popover-open')) };
    await sleep(600);
    R['R5-01'].reopenFromMenu.after = await active(page);
    await context.close();
    // Menu structure and the read-only item.
    const ro = await open(browser, { width: 1280, query: 'start=readonly' });
    await ro.page.click(`${S} [popovertarget="wf-steady-refresh-actions"]`); await sleep(150);
    R['R5-01'].menu = await ro.page.locator('#wf-steady-refresh-actions').evaluate(m => [...m.children].map(c => `${c.getAttribute('role')}:${c.textContent.trim()}${c.getAttribute('aria-disabled') ? ' [aria-disabled]' : ''}`));
    R['R5-01'].noteItem = await ax(ro.page, '#wf-steady-refresh-actions [data-key="note"]');
    // Keyboard reaches the disabled item, and Enter on it does nothing.
    await ro.page.keyboard.press('ArrowDown'); await ro.page.keyboard.press('ArrowDown');
    R['R5-01'].keyOnDisabled = await active(ro.page);
    await ro.page.keyboard.press('Enter'); await sleep(100);
    R['R5-01'].afterEnterOpen = await ro.page.locator('#wf-steady-refresh-actions').evaluate(n => n.matches(':popover-open'));
    await ro.page.locator(`${S} .wf-steady-refresh-app`).screenshot({ path: `${OUT}/actions-readonly-1280-light.png` });
    await ro.context.close();
}

// R5-02: focus on Retry and sign-in.
{
    const out = {};
    // Refresh warning Retry by Enter while the next refresh fails again.
    let { context, page } = await open(browser, { width: 1280, query: 'start=filled' });
    await next(page, 'failed'); await refresh(page);
    await page.focus(`${S} [data-wf-steady-refresh-warning] [data-wf-steady-refresh-retry]`);
    await page.keyboard.press('Enter'); await sleep(60);
    out.refreshRetryDuring = [await active(page), await page.locator(`${S} [data-wf-steady-refresh-warning] [data-wf-steady-refresh-retry]`).getAttribute('aria-disabled')];
    await sleep(600);
    out.refreshRetryAfterFail = [await active(page), await page.locator(`${S} [data-wf-steady-refresh-warning] [data-wf-steady-refresh-retry]`).getAttribute('aria-disabled')];
    // Then success.
    await next(page, 'same'); await page.keyboard.press('Enter'); await sleep(600);
    out.refreshRetryAfterSuccess = await active(page);
    // Nested log warning Retry success: where does focus land?
    await page.fill('#wf-steady-refresh-note', 'x'); await next(page, 'failed'); await click(page, `${S} .wf-steady-refresh-add button[type=submit]`); await sleep(800);
    await page.focus(`${S} .card [data-wf-steady-refresh-retry]`);
    await next(page, 'same'); await page.keyboard.press('Enter'); await sleep(600);
    out.nestedRetrySuccess = await active(page);
    await context.close();
    // First-load Retry fails again, then succeeds.
    ({ context, page } = await open(browser, { width: 1280, query: 'start=error' }));
    await next(page, 'failed');
    await page.evaluate(() => { window.__b = document.querySelector('#wf-steady-refresh .banner--danger'); });
    await page.focus(`${S} .banner--danger [data-wf-steady-refresh-retry]`);
    await page.keyboard.press('Enter'); await sleep(60);
    out.firstRetryDuring = await active(page);
    await sleep(600);
    out.firstRetryAfterFail = [await active(page), await page.evaluate(() => window.__b === document.querySelector('#wf-steady-refresh .banner--danger'))];
    // A screen reader hears anything after the second failure? Count live/alert changes.
    await next(page, 'same'); await page.keyboard.press('Enter'); await sleep(600);
    out.firstRetryAfterSuccess = await active(page);
    await context.close();
    // Keyboard sign-in.
    ({ context, page } = await open(browser, { width: 1280, query: 'route=sign-in' }));
    await page.focus('#wf-steady-refresh-token'); await page.keyboard.type('token'); await page.keyboard.press('Enter');
    const samples = [];
    for (let i = 0; i < 12; i++) { samples.push(await active(page)); await sleep(50); }
    out.signInSamples = [...new Set(samples)];
    out.signInFinal = await active(page);
    await context.close();
    // Retry while a 401 arrives.
    ({ context, page } = await open(browser, { width: 1280, query: 'start=filled' }));
    await next(page, 'failed'); await refresh(page);
    await page.focus(`${S} [data-wf-steady-refresh-retry]`);
    await next(page, 'unauthorized');
    await page.evaluate(() => { /* session lapses server side */ });
    await refresh(page, 0);
    await page.keyboard.press('Enter'); await sleep(700);
    out.retryDuring401 = await active(page);
    await context.close();
    R['R5-02'] = out;
}

// R5-03: aria-disabled submits with reasons.
{
    const out = {};
    let { context, page } = await open(browser, { width: 1280, query: 'start=filled' });
    const btn = `${S} .wf-steady-refresh-add button[type=submit]`;
    out.addLog = { ax: await ax(page, btn), reasonVisible: await page.locator('#wf-steady-refresh-note-submit-hint').isVisible(), reason: await page.locator('#wf-steady-refresh-note-submit-hint').textContent() };
    await page.focus('#wf-steady-refresh-note'); await page.keyboard.press('Tab');
    out.addLog.tabFromInput = await active(page);
    const before = Number(await page.locator(S).getAttribute('data-requests'));
    await page.keyboard.press('Enter'); await page.keyboard.press('Space'); await sleep(400);
    out.addLog.requestsAfterEnter = Number(await page.locator(S).getAttribute('data-requests')) - before;
    await page.fill('#wf-steady-refresh-note', '   ');
    out.addLog.whitespace = await page.locator(btn).getAttribute('aria-disabled');
    await page.fill('#wf-steady-refresh-note', 'abc');
    out.addLog.typed = { aria: await page.locator(btn).getAttribute('aria-disabled'), reasonVisible: await page.locator('#wf-steady-refresh-note-submit-hint').isVisible(), ax: await ax(page, btn) };
    out.addLog.style = await page.evaluate(sel => { const b = document.querySelector(sel); const s = getComputedStyle(b); return { bg: s.backgroundColor, color: s.color, opacity: s.opacity, cursor: s.cursor }; }, btn);
    await page.fill('#wf-steady-refresh-note', '');
    out.addLog.disabledStyle = await page.evaluate(sel => { const b = document.querySelector(sel); const s = getComputedStyle(b); return { bg: s.backgroundColor, color: s.color, opacity: s.opacity, cursor: s.cursor }; }, btn);
    // During the send: Retry-like aria-disabled without a reason.
    await page.fill('#wf-steady-refresh-note', 'abc'); await click(page, btn); await sleep(40);
    out.addLog.sending = { aria: await page.locator(btn).getAttribute('aria-disabled'), described: await page.locator(btn).getAttribute('aria-describedby') };
    await sleep(500);
    await context.close();
    ({ context, page } = await open(browser, { width: 1280, query: 'route=sign-in' }));
    const sb = `${S} [data-wf-steady-refresh-signin] button[type=submit]`;
    out.signIn = { ax: await ax(page, sb), reasonVisible: await page.locator('#wf-steady-refresh-token-submit-hint').isVisible() };
    await page.focus('#wf-steady-refresh-token'); await page.keyboard.press('Tab');
    out.signIn.tabFromInput = await active(page);
    await page.keyboard.press('Enter'); await sleep(300);
    out.signIn.afterEnter = { route: await page.locator(`${S} .wf-steady-refresh-bar-title`).textContent(), error: await page.locator('#wf-steady-refresh-token-error').isVisible() };
    await page.locator(`${S} .wf-steady-refresh-app`).screenshot({ path: `${OUT}/sign-in-empty-1280-light.png` });
    await context.close();
    R['R5-03'] = out;
}

// R5-04: status lines mount empty, then their text updates without replacing them.
{
    const out = {};
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled&speed=slow' });
    await page.evaluate(() => {
        window.__muts = [];
        new MutationObserver(list => { for (const m of list) { for (const n of m.addedNodes) { if (n.nodeType === 1) { for (const s of [n, ...n.querySelectorAll('[role=status]')]) { if (s.matches('[role=status]')) { window.__muts.push(['added', s.className, s.textContent, performance.now() | 0]); s.__seen = true; } } } } if (m.type === 'characterData' || (m.type === 'childList' && m.target.matches?.('[role=status]'))) { const t = m.target.nodeType === 1 ? m.target : m.target.parentElement; window.__muts.push(['text', t.className, t.textContent, performance.now() | 0, Boolean(t.__seen)]); } } }).observe(document.querySelector('#wf-steady-refresh'), { childList: true, subtree: true, characterData: true });
    });
    await click(page, `${S} [data-wf-steady-refresh-run="reopen"]`); await sleep(2000);
    await click(page, `${S} .wf-steady-refresh-tabs a[data-key="agent-logs"]`); await sleep(2000);
    out.reopenAndTab = await page.evaluate(() => window.__muts.filter(m => /loading__status/.test(m[1])));
    await context.close();
    const s2 = await open(browser, { width: 1280, query: 'route=sign-in&speed=slow' });
    await s2.page.evaluate(() => { window.__muts = []; new MutationObserver(list => { for (const m of list) { if (m.target.closest?.('[role=status]') || m.target.parentElement?.closest('[role=status]')) { window.__muts.push([m.type, (m.target.nodeType === 1 ? m.target : m.target.parentElement).textContent]); } } }).observe(document.querySelector('#wf-steady-refresh'), { childList: true, subtree: true, characterData: true }); });
    await s2.page.fill('#wf-steady-refresh-token', 'abc'); await click(s2.page, `${S} [data-wf-steady-refresh-signin] button[type=submit]`); await sleep(2000);
    out.signIn = await s2.page.evaluate(() => window.__muts);
    await s2.context.close();
    R['R5-04'] = out;
}

// R5-05 and W18: title attributes and the label tooltip.
{
    const out = {};
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled' });
    out.titles = await page.evaluate(() => [...document.querySelectorAll('#wf-steady-refresh .wf-steady-refresh-app :is(.icon-button, .account-menu__button, [popovertarget])')].map(b => [b.getAttribute('aria-label') || b.textContent.trim(), b.title]));
    await page.hover(`${S} [popovertarget="wf-steady-refresh-actions"]`); await sleep(150);
    out.hoverActions = await page.evaluate(() => ({ title: document.querySelector('#wf-steady-refresh [popovertarget="wf-steady-refresh-actions"]').getAttribute('title'), label: document.querySelector('#wf-steady-refresh-label').textContent, open: document.querySelector('#wf-steady-refresh-label').matches(':popover-open') }));
    await page.hover(`${S} .account-menu__button`); await sleep(150);
    out.hoverAccount = await page.evaluate(() => ({ actionsTitle: document.querySelector('#wf-steady-refresh [popovertarget="wf-steady-refresh-actions"]').getAttribute('title'), title: document.querySelector('#wf-steady-refresh .account-menu__button').getAttribute('title'), label: document.querySelector('#wf-steady-refresh-label').textContent }));
    await page.mouse.move(5, 5); await sleep(150);
    out.afterLeave = await page.evaluate(() => [...document.querySelectorAll('#wf-steady-refresh .wf-steady-refresh-app :is(.icon-button, .account-menu__button)')].map(b => b.getAttribute('title')));
    // Hover account, then a 401 changes the name while its label shows.
    await page.hover(`${S} .account-menu__button`); await sleep(150);
    await next(page, 'unauthorized'); await refresh(page);
    out.labelAfter401 = await page.evaluate(() => ({ label: document.querySelector('#wf-steady-refresh-label').textContent, aria: document.querySelector('#wf-steady-refresh .account-menu__button').getAttribute('aria-label') }));
    await page.mouse.move(5, 5); await sleep(150);
    out.accountTitleAfter401 = await page.locator(`${S} .account-menu__button`).getAttribute('title');
    await context.close();
    R['R5-05'] = out;
}

// R5-06 and W13: per-time tooltips, unique ids, descriptions.
{
    const out = {};
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled&tab=agent-logs' });
    out.agentLogs = await page.evaluate(() => [...document.querySelectorAll('#wf-steady-refresh time')].map(t => [t.textContent, t.getAttribute('aria-describedby'), document.getElementById(t.getAttribute('aria-describedby'))?.textContent]));
    out.axRun = await ax(page, `${S} .wf-steady-refresh-runs time`);
    // Six Turn advances wrap the turn back to 3: duplicate keys and ids?
    await next(page, 'turn');
    for (let i = 0; i < 6; i++) { await refresh(page, 400); }
    out.afterWrap = await page.evaluate(() => {
        const ids = [...document.querySelectorAll('#wf-steady-refresh [id]')].map(n => n.id);
        const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
        const keys = [...document.querySelectorAll('#wf-steady-refresh .wf-steady-refresh-runs > li')].map(li => li.dataset.key);
        return { duplicateIds: [...new Set(dup)], rowKeys: keys, badge: document.querySelector('[data-wf-steady-refresh-turn]').textContent };
    });
    // Does each View log still open its own turn after the wrap?
    const rows = page.locator(`${S} .wf-steady-refresh-runs li`);
    out.viewLogAfterWrap = [];
    for (let i = 0; i < await rows.count(); i++) { await rows.nth(i).locator('button').click(); out.viewLogAfterWrap.push([(await rows.nth(i).innerText()).split('\n')[0], (await page.locator(`${S} .wireframe-log`).textContent()).split('· ').pop()]); }
    await page.locator(`${S} .wf-steady-refresh-app`).screenshot({ path: `${OUT}/agent-logs-after-turn-wrap-1280-light.png` });
    await context.close();
    // Focus one time, then a New log entry refresh: focus, tooltip open, placement.
    const p2 = await open(browser, { width: 1280, query: 'start=filled' });
    await p2.page.focus(`${S} .wf-steady-refresh-entries time`);
    await next(p2.page, 'entry'); await refresh(p2.page);
    out.afterPatch = await p2.page.evaluate(() => { const t = document.activeElement; const tip = document.getElementById(t.getAttribute('aria-describedby')); const a = t.getBoundingClientRect(); const b = tip.getBoundingClientRect(); return { focus: t.localName, open: tip.matches(':popover-open'), gap: Math.round(b.top - a.bottom), openCount: document.querySelectorAll('#wf-steady-refresh .tooltip:popover-open').length }; });
    await p2.page.keyboard.press('Escape'); await sleep(50);
    out.afterEscape = await p2.page.evaluate(() => ({ focus: document.activeElement.localName, open: document.querySelectorAll('#wf-steady-refresh .tooltip:popover-open').length }));
    // T0369 wiring on the same page, for comparison.
    out.t0369 = await p2.page.evaluate(() => [...document.querySelectorAll('#wf-actions-menu time')].slice(0, 2).map(t => ({ tab: t.getAttribute('tabindex'), described: t.getAttribute('aria-describedby'), tipClass: document.getElementById(t.getAttribute('aria-describedby') || '')?.className, text: t.textContent })));
    out.t0370 = await p2.page.evaluate(() => [...document.querySelectorAll('#wf-steady-refresh time')].slice(0, 1).map(t => ({ tab: t.getAttribute('tabindex'), described: t.getAttribute('aria-describedby'), tipClass: document.getElementById(t.getAttribute('aria-describedby') || '')?.className, text: t.textContent })));
    await p2.context.close();
    R['R5-06'] = out;
}

// R5-07: step save error.
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled&tab=overview' });
    await next(page, 'unauthorized'); await refresh(page);
    await page.focus(`${S} .wf-steady-refresh-steps li:nth-child(3) input`); await page.keyboard.press('Space'); await sleep(500);
    const box = `${S} .wf-steady-refresh-steps li:nth-child(3) input`;
    R['R5-07'] = { ax: await ax(page, box), checked: await page.locator(box).isChecked(), focus: await active(page), outline: await page.locator(box).evaluate(b => { const s = getComputedStyle(b); return [s.outlineStyle, s.outlineColor, s.boxShadow.slice(0, 60)]; }), errorText: await page.locator('#wf-steady-refresh-steps-error').innerText() };
    // Second step fails too: does the first lose its mark?
    await page.focus(`${S} .wf-steady-refresh-steps li:nth-child(1) input`); await page.keyboard.press('Space'); await sleep(500);
    R['R5-07'].second = await page.evaluate(() => [...document.querySelectorAll('#wf-steady-refresh .wf-steady-refresh-steps input')].map(i => [i.checked, i.getAttribute('aria-invalid'), i.getAttribute('aria-describedby')]));
    await page.locator(`${S} .wf-steady-refresh-app`).screenshot({ path: `${OUT}/step-401-1280-light.png` });
    await context.close();
}

// R5-08: step list width at 320 px with 200% text and spacing.
{
    const { context, page } = await open(browser, { width: 320, query: 'start=filled&tab=overview', text: '200sp' });
    R['R5-08'] = await page.evaluate(() => { const l = document.querySelector('#wf-steady-refresh .wf-steady-refresh-steps'); const fs = parseFloat(getComputedStyle(l).fontSize); return { width: l.getBoundingClientRect().width, em9: 9 * fs, stacked: [...l.querySelectorAll('.checkbox')].map(c => getComputedStyle(c).flexDirection || getComputedStyle(c).display) }; });
    await context.close();
}

// R5-09: first-load 401 layout.
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=loading' });
    await next(page, 'unauthorized'); await refresh(page, 2200);
    R['R5-09'] = await page.evaluate(() => { const tabs = document.querySelector('#wf-steady-refresh .wf-steady-refresh-tabs').getBoundingClientRect(); const e = document.querySelector('#wf-steady-refresh .empty-state'); return { emptyBelowTabs: e.getBoundingClientRect().top >= tabs.bottom, title: e.querySelector('h4').textContent, text: e.querySelector('p').textContent, h3: document.querySelectorAll('#wf-steady-refresh .wf-steady-refresh-view h3').length }; });
    // Dismiss the notice by keyboard: where does focus go, and does "Sign in above" still hold?
    await page.focus(`${S} [data-wf-steady-refresh-notice] .icon-button`); await page.keyboard.press('Enter'); await sleep(200);
    R['R5-09'].dismissFocus = await active(page);
    R['R5-09'].signInAboveExists = await page.locator(`${S} .wf-steady-refresh-view a.button, ${S} .wf-steady-refresh-notices a.button`).count();
    await page.locator(`${S} .wf-steady-refresh-app`).screenshot({ path: `${OUT}/first-load-401-dismissed-1280-light.png` });
    // Clicking a tab while paused with no data.
    await click(page, `${S} .wf-steady-refresh-tabs a[data-key="agent-logs"]`); await sleep(300);
    R['R5-09'].tabWhilePaused = { current: await page.locator(`${S} .wf-steady-refresh-tabs a[aria-current]`).textContent(), panel: await page.locator(`${S} .wf-steady-refresh-view > div:last-child`).innerText() };
    await context.close();
}
await browser.close();
console.log(JSON.stringify(R, null, 1));
