// Measures where message lines start against the text of the control they explain.
import { chromium, open, S, sleep, next, refresh, click } from './common.mjs';
const browser = await chromium.launch();
const textStart = (page, sel) => page.evaluate(sel => { const n = document.querySelector(sel); if (!n) { return null; } const r = document.createRange(); const walker = document.createTreeWalker(n, NodeFilter.SHOW_TEXT, { acceptNode: t => t.data.trim() ? 1 : 3 }); const t = walker.nextNode(); if (!t) { return null; } r.selectNodeContents(t); return Math.round(r.getClientRects()[0].left); }, sel);
const inputText = (page, sel) => page.evaluate(sel => { const i = document.querySelector(sel); const s = getComputedStyle(i); return Math.round(i.getBoundingClientRect().left + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft)); }, sel);
const out = {};
for (const width of [1280, 320]) {
    let { context, page } = await open(browser, { width, query: 'start=filled' });
    out[`addLog-${width}`] = { inputText: await inputText(page, '#wf-steady-refresh-note'), buttonText: await textStart(page, `${S} .wf-steady-refresh-add button`), reason: await textStart(page, '#wf-steady-refresh-note-submit-hint'), reasonClass: await page.locator('#wf-steady-refresh-note-submit-hint').getAttribute('class') };
    await context.close();
    ({ context, page } = await open(browser, { width, query: 'route=sign-in' }));
    out[`signIn-${width}`] = { inputText: await inputText(page, '#wf-steady-refresh-token'), fieldHint: await textStart(page, '#wf-steady-refresh-token-hint'), buttonText: await textStart(page, `${S} [data-wf-steady-refresh-signin] button`), reason: await textStart(page, '#wf-steady-refresh-token-submit-hint') };
    await context.close();
    ({ context, page } = await open(browser, { width, query: 'start=filled&tab=overview' }));
    await next(page, 'unauthorized'); await refresh(page); await click(page, `${S} .wf-steady-refresh-steps li:nth-child(3) input`); await sleep(500);
    out[`stepError-${width}`] = { checkboxLabel: await textStart(page, `${S} .wf-steady-refresh-steps li:nth-child(3) .checkbox__label`), errorText: await textStart(page, '#wf-steady-refresh-steps-error span'), errorIcon: await page.evaluate(() => Math.round(document.querySelector('#wf-steady-refresh-steps-error svg').getBoundingClientRect().left)), box: await page.evaluate(() => Math.round(document.querySelector('#wf-steady-refresh .wf-steady-refresh-steps li:nth-child(3) input').getBoundingClientRect().left)) };
    await context.close();
}
// Gallery reference: a field__error after a checkbox, and a field__hint after a button.
const g = await browser.newContext({ viewport: { width: 1280, height: 900 } }); const gp = await g.newPage();
await gp.goto(`${process.env.GALLERY}/demo/visual-style-gallery.html`); await sleep(500);
out.galleryCheckbox = await gp.evaluate(() => { const li = document.querySelector('#checkbox input[aria-invalid="true"]').closest('li'); const lab = li.querySelector('.checkbox__label'); const err = li.querySelector('.field__error'); const r = document.createRange(); r.selectNodeContents(err.lastChild.nodeType === 3 ? err.lastChild : err); return { label: Math.round(lab.getBoundingClientRect().left), errorText: Math.round(r.getClientRects()[0].left), box: Math.round(li.querySelector('input').getBoundingClientRect().left) }; });
await g.close();
await browser.close();
console.log(JSON.stringify(out, null, 1));
