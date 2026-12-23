// Compares the new message lines (button reasons, step error) with the gallery's button hint and checkbox error:
// computed styles, the gap below the control, and the text start against the control text. Needs GALLERY={{origin}}.
import { chromium, open, S, sleep, next, refresh, click, OUT } from './common.mjs';
const browser = await chromium.launch();
const PROPS = ['color', 'fontSize', 'fontWeight', 'lineHeight', 'paddingInlineStart', 'marginTop', 'display', 'gap'];
const measure = (page, ctl, line) => page.evaluate(([ctl, line, props]) => {
    const c = document.querySelector(ctl); const l = document.querySelector(line);
    const s = getComputedStyle(l);
    const text = n => { const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT, { acceptNode: t => t.data.trim() ? 1 : 3 }); const t = w.nextNode(); const r = document.createRange(); r.selectNodeContents(t); return Math.round(r.getClientRects()[0].left); };
    const cb = c.getBoundingClientRect(); const lb = l.getBoundingClientRect();
    return { style: Object.fromEntries(props.map(p => [p, s[p]])), gapBelow: Math.round(lb.top - cb.bottom), lineStart: Math.round(lb.left + parseFloat(s.paddingInlineStart)), textStart: text(l), controlText: c.localName === 'input' ? Math.round(cb.left + parseFloat(getComputedStyle(c).borderLeftWidth) + parseFloat(getComputedStyle(c).paddingLeft)) : text(c) };
}, [ctl, line, PROPS]);
const out = {};
for (const theme of ['light', 'dark']) {
    const g = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: theme });
    const gp = await g.newPage();
    await gp.goto(`${process.env.GALLERY}/demo/visual-style-gallery.html?theme=${theme}`);
    await gp.evaluate(t => { document.documentElement.dataset.theme = t; }, theme);
    await sleep(600);
    out[`gallery-button-hint-${theme}`] = await measure(gp, '#button-hint-trigger', '#button-hint');
    out[`gallery-checkbox-error-${theme}`] = await measure(gp, '#checkbox input[aria-invalid="true"] + .checkbox__label', '#checkbox-error');
    out[`gallery-field-error-${theme}`] = await measure(gp, '#field-invalid', '#field-invalid-error');
    await g.close();
    let { context, page } = await open(browser, { width: 1280, theme, query: 'start=filled' });
    out[`addLog-reason-${theme}`] = await measure(page, `${S} .wf-steady-refresh-add button[type=submit]`, '#wf-steady-refresh-note-submit-hint');
    await context.close();
    ({ context, page } = await open(browser, { width: 1280, theme, query: 'route=sign-in' }));
    out[`signIn-reason-${theme}`] = await measure(page, `${S} [data-wf-steady-refresh-signin] button[type=submit]`, '#wf-steady-refresh-token-submit-hint');
    await context.close();
    ({ context, page } = await open(browser, { width: 1280, theme, query: 'start=readonly' }));
    out[`readonly-reason-${theme}`] = await measure(page, `${S} .wf-steady-refresh-add button[type=submit]`, '#wf-steady-refresh-note-reason');
    await context.close();
    ({ context, page } = await open(browser, { width: 1280, theme, query: 'start=filled&tab=overview' }));
    await next(page, 'unauthorized'); await refresh(page); await click(page, `${S} .wf-steady-refresh-steps li:nth-child(3) input`); await sleep(500);
    out[`step-error-${theme}`] = await measure(page, `${S} .wf-steady-refresh-steps li:nth-child(3) .checkbox__label`, '#wf-steady-refresh-steps-error');
    if (theme === 'light') { await page.locator(`${S} .wf-steady-refresh-steps`).screenshot({ path: `${OUT}/step-error-1280-light.png` }); }
    await context.close();
}
await browser.close();
console.log(JSON.stringify(out, null, 1));
