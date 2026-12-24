// Round 8 checks for R7-01 and R7-02: submit button placement, hint alignment, and the turn badge.
// Run with WT={{worktree}} node r8.mjs.
import { chromium, open, S, sleep, next, refresh, click, OUT } from './common.mjs';
const browser = await chromium.launch();
const out = {};
const geo = (page, formSel, inputSel, hintSel) => page.evaluate(([f, i, h]) => {
    const form = document.querySelector(f);
    const fs = getComputedStyle(form);
    const fb = form.getBoundingClientRect();
    const contentEnd = fb.right - parseFloat(fs.paddingRight) - parseFloat(fs.borderRightWidth);
    const b = form.querySelector('button[type=submit]').getBoundingClientRect();
    const input = document.querySelector(i);
    const ib = input.getBoundingClientRect();
    const is = getComputedStyle(input);
    const hint = document.querySelector(h);
    let hintText = null;
    if (hint && !hint.hidden) {
        const w = document.createTreeWalker(hint, NodeFilter.SHOW_TEXT, { acceptNode: t => t.data.trim() ? 1 : 3 });
        const t = w.nextNode(); const r = document.createRange(); r.selectNodeContents(t); hintText = Math.round(r.getClientRects()[0].left);
    }
    return {
        contentEnd: Math.round(contentEnd), buttonStart: Math.round(b.left), buttonEnd: Math.round(b.right), endGap: Math.round(contentEnd - b.right),
        buttonTop: Math.round(b.top), buttonH: Math.round(b.height), inputTop: Math.round(ib.top), inputH: Math.round(ib.height), inputEnd: Math.round(ib.right),
        besideInput: Math.abs(b.top - ib.top) < 2, gapInputButton: Math.round(b.left - ib.right),
        inputText: Math.round(ib.left + parseFloat(is.borderLeftWidth) + parseFloat(is.paddingLeft)), hintText,
        hintBelowInput: hint && !hint.hidden ? Math.round(hint.getBoundingClientRect().top - ib.bottom) : null,
        buttonBelowField: Math.round(b.top - ib.bottom)
    };
}, [formSel, inputSel, hintSel]);
for (const width of [1280, 390, 320]) {
    for (const text of ['100', '200', '200sp']) {
        let { context, page } = await open(browser, { width, query: 'start=filled', text });
        out[`addLog-${width}-${text}`] = await geo(page, `${S} .wf-steady-refresh-add`, '#wf-steady-refresh-note', '#wf-steady-refresh-note-submit-hint');
        if (text !== '200sp' || width === 320) { await page.locator(`${S} .wf-steady-refresh-add`).screenshot({ path: `${OUT}/r8-add-log-${width}-${text}-light.png` }); }
        await context.close();
        ({ context, page } = await open(browser, { width, query: 'start=readonly', text }));
        out[`addLogReadonly-${width}-${text}`] = await geo(page, `${S} .wf-steady-refresh-add`, '#wf-steady-refresh-note', '#wf-steady-refresh-note-reason');
        await context.close();
        ({ context, page } = await open(browser, { width, query: 'route=sign-in', text }));
        out[`signIn-${width}-${text}`] = await geo(page, `${S} [data-wf-steady-refresh-signin]`, '#wf-steady-refresh-token', '#wf-steady-refresh-token-submit-hint');
        out[`signIn-${width}-${text}`].existingHintText = await page.evaluate(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('#wf-steady-refresh-token-hint').firstChild); return Math.round(r.getClientRects()[0].left); });
        if (text !== '200sp' || width === 320) { await page.locator(`${S} [data-wf-steady-refresh-signin]`).screenshot({ path: `${OUT}/r8-sign-in-${width}-${text}-light.png` }); }
        await context.close();
    }
}
// R7-02: the badge after each Turn advances refresh.
{
    const { context, page } = await open(browser, { width: 1280, query: 'start=filled&tab=agent-logs' });
    const seq = [await page.locator(`${S} [data-wf-steady-refresh-turn]`).textContent()];
    for (let i = 0; i < 9; i++) { await next(page, 'turn'); await refresh(page, 400); seq.push(await page.locator(`${S} [data-wf-steady-refresh-turn]`).textContent()); }
    out.turnBadges = seq;
    out.turnRuns = await page.evaluate(() => [...document.querySelectorAll('#wf-steady-refresh .wf-steady-refresh-runs > li')].map(li => li.textContent.replace(/\s+/g, ' ').trim().slice(0, 40)));
    out.dupIds = await page.evaluate(() => { const ids = [...document.querySelectorAll('#wf-steady-refresh [id]')].map(n => n.id); return ids.filter((x, i) => ids.indexOf(x) !== i); });
    out.dupKeys = await page.evaluate(() => { const k = [...document.querySelectorAll('#wf-steady-refresh .wf-steady-refresh-runs > li')].map(n => n.dataset.key); return k.filter((x, i) => k.indexOf(x) !== i); });
    await page.locator(`${S} .wf-steady-refresh-header-region`).screenshot({ path: `${OUT}/r8-turn-badge-after-9-1280-light.png` });
    await context.close();
}
await browser.close();
console.log(JSON.stringify(out, null, 1));
