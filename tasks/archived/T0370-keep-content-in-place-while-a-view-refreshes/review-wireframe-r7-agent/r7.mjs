// Round 7 checks: field error announcements (R6-01), nested Retry focus (R6-07), aria-atomic (R6-08),
// run keys (R6-05), settled aria-disabled styles, and error clearing (W19).
import { chromium, open, S, sleep, next, refresh, click, OUT } from './common.mjs';
const browser = await chromium.launch();
const R = {};
const active = page => page.evaluate(() => { const a = document.activeElement; const st = getComputedStyle(a); return { el: a.localName + (a.id ? '#' + a.id : '') + [...a.classList].map(c => '.' + c).join(''), text: (a.textContent || '').trim().slice(0, 30), focusVisible: a.matches(':focus-visible'), ring: st.boxShadow !== 'none' || (st.outlineStyle !== 'none' && st.outlineWidth !== '0px') }; });
// Records every text change of live regions in the screen, with a timestamp.
const watch = page => page.evaluate(() => {
    window.__live = [];
    const t0 = performance.now();
    const nodes = [...document.querySelectorAll('#wf-steady-refresh [role=status], #wf-steady-refresh [role=alert], #wf-steady-refresh [aria-live]')];
    for (const n of nodes) {
        new MutationObserver(() => window.__live.push([Math.round(performance.now() - t0), n.className || n.localName, n.textContent.trim().slice(0, 70)])).observe(n, { childList: true, subtree: true, characterData: true });
    }
    return nodes.length;
});
const liveLog = page => page.evaluate(() => window.__live.filter(x => !/wireframe-log/.test(x[1])));
const signOut = async page => { await next(page, 'unauthorized'); await refresh(page); };

// R6-01: Add log 401 twice, step save 401, Invalid token twice.
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled' });
    await signOut(page); await sleep(300);
    await watch(page);
    await page.fill('#wf-steady-refresh-note', 'Checked the limiter under load.');
    await page.focus('#wf-steady-refresh-note'); await page.keyboard.press('Enter'); await sleep(600);
    const first = await liveLog(page);
    await page.keyboard.press('Enter'); await sleep(600);
    const second = (await liveLog(page)).slice(first.length);
    await page.keyboard.type('!'); await sleep(100);
    const afterInput = await page.evaluate(() => ({ hidden: document.querySelector('#wf-steady-refresh-note-error').hidden, invalid: document.querySelector('#wf-steady-refresh-note').getAttribute('aria-invalid') }));
    R.addLog = { first, second, afterInput, focus: await active(page) };
    await context.close();
}
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled&tab=overview' });
    await signOut(page); await sleep(300);
    await watch(page);
    await page.focus(`${S} .wf-steady-refresh-steps li:nth-child(3) input`); await page.keyboard.press('Space'); await sleep(600);
    R.step = { live: await liveLog(page), focus: await active(page), error: await page.evaluate(() => { const e = document.querySelector('#wf-steady-refresh-steps-error'); return { inLi: e.parentElement.localName + ' ' + e.parentElement.dataset.key, prev: e.previousElementSibling.className, text: e.textContent.trim() }; }) };
    // Another step while the first error shows: the error moves, and focus stays on the new box.
    await page.focus(`${S} .wf-steady-refresh-steps li:nth-child(2) input`); await page.keyboard.press('Space'); await sleep(600);
    R.step.second = { live: (await liveLog(page)).slice(R.step.live.length), focus: await active(page), errors: await page.locator(`${S} .wf-steady-refresh-steps .field__error`).count(), where: await page.evaluate(() => document.querySelector('#wf-steady-refresh-steps-error').parentElement.dataset.key) };
    await context.close();
}
{
    const { context, page } = await open(browser, { width: 1280, query: 'route=sign-in' });
    await watch(page);
    await page.fill('#wf-steady-refresh-token', 'wrong'); await page.focus('#wf-steady-refresh-token'); await page.keyboard.press('Enter'); await sleep(700);
    const first = await liveLog(page);
    await page.keyboard.press('Enter'); await sleep(700);
    R.signIn = { first, second: (await liveLog(page)).slice(first.length), role: await page.locator('#wf-steady-refresh-token-error').getAttribute('role'), describedby: await page.locator('#wf-steady-refresh-token').getAttribute('aria-describedby'), focus: await active(page) };
    await page.keyboard.type('x'); await sleep(100);
    R.signIn.afterInput = await page.evaluate(() => ({ hidden: document.querySelector('#wf-steady-refresh-token-error').hidden, invalid: document.querySelector('#wf-steady-refresh-token').getAttribute('aria-invalid') }));
    await context.close();
}

// R6-07: nested Retry focus, Execution Log and Agent Logs, by keyboard.
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled' });
    await page.fill('#wf-steady-refresh-note', 'Checked the limiter under load.');
    await next(page, 'failed'); await click(page, `${S} .wf-steady-refresh-add button[type=submit]`); await sleep(900);
    const retry = `${S} .wf-steady-refresh-loader ~ * [data-wf-steady-refresh-warning] button, ${S} section[aria-label="Execution Log"] [data-wf-steady-refresh-warning] button`;
    const has = await page.locator(retry).count();
    await next(page, 'same');
    await page.locator(retry).first().focus(); await page.keyboard.press('Enter'); await sleep(700);
    R.logRetry = { warnings: has, focus: await active(page) };
    await page.locator(`${S}`).screenshot({ path: `${OUT}/nested-log-retry-focus-1280-light.png` });
    await context.close();
}
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled' });
    await next(page, 'failed');
    await page.focus(`${S} .wf-steady-refresh-tabs a[data-key="agent-logs"]`); await page.keyboard.press('Enter'); await sleep(700);
    const banner = await page.evaluate(() => [...document.querySelectorAll('#wf-steady-refresh section[aria-label="Agent Logs"] .banner')].map(b => b.className + ': ' + b.textContent.trim().slice(0, 60)));
    await next(page, 'same');
    await page.locator(`${S} section[aria-label="Agent Logs"] .banner button`).first().focus(); await page.keyboard.press('Enter'); await sleep(700);
    R.agentRetry = { banner, focus: await active(page) };
    await page.locator(`${S}`).screenshot({ path: `${OUT}/nested-agent-logs-retry-focus-1280-light.png` });
    await context.close();
}

// R6-08: every .loading__status carries aria-atomic="true", in every route and tab.
{
    const out = [];
    for (const [query, act] of [['start=filled'], ['start=filled&tab=agent-logs'], ['start=filled&tab=overview'], ['route=sign-in'], ['start=loading']]) {
        const { context, page } = await open(browser, { width: 1280, query });
        if (act) { await act(page); }
        out.push([query, await page.evaluate(() => [...document.querySelectorAll('#wf-steady-refresh .loading__status')].map(n => `${n.getAttribute('role')}/${n.getAttribute('aria-live')}/${n.getAttribute('aria-atomic')}`))]);
        await context.close();
    }
    R.atomic = out;
}

// R6-05: unique run keys and time ids after 9 turns.
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled&tab=agent-logs' });
    for (let i = 0; i < 9; i++) { await next(page, 'turn'); await refresh(page, 400); }
    R.runs = await page.evaluate(() => {
        const ids = [...document.querySelectorAll('#wf-steady-refresh [id]')].map(n => n.id);
        const keys = [...document.querySelectorAll('#wf-steady-refresh .wf-steady-refresh-runs > li')].map(n => n.dataset.key);
        const times = [...document.querySelectorAll('#wf-steady-refresh .wf-steady-refresh-runs time')].map(t => [t.textContent, document.getElementById(t.getAttribute('aria-describedby'))?.textContent]);
        return { dupIds: ids.filter((id, i) => ids.indexOf(id) !== i), dupKeys: keys.filter((k, i) => keys.indexOf(k) !== i), rows: keys.length, badge: document.querySelector('#wf-steady-refresh [data-wf-steady-refresh-turn]').textContent, firstTimes: times.slice(0, 2) };
    });
    await context.close();
}

// Settled styles of Add log and Sign in: enabled versus aria-disabled, light and dark.
{
    const out = {};
    for (const theme of ['light', 'dark']) {
        const { context, page } = await open(browser, { width: 1280, theme, query: 'start=filled' });
        const btn = `${S} .wf-steady-refresh-add button[type=submit]`;
        const st = () => page.evaluate(sel => { const s = getComputedStyle(document.querySelector(sel)); return `${s.backgroundColor} ${s.color} ${s.cursor}`; }, btn);
        await page.mouse.move(1, 1); await sleep(400);
        const disabled = await st();
        await page.fill('#wf-steady-refresh-note', 'abc'); await page.evaluate(() => document.activeElement.blur()); await sleep(400);
        out[theme] = { disabled, enabled: await st() };
        await context.close();
    }
    R.buttonStyles = out;
}
await browser.close();
console.log(JSON.stringify(R, null, 1));
