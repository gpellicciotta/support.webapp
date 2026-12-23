// Vertical boxes of the sign-in form's parts, empty and after Invalid token, at 1280 and 320 px.
import { chromium, open, S, sleep } from './common.mjs';
import { STATES } from './states.mjs';
const browser = await chromium.launch();
const out = {};
for (const name of ['sign-in', 'sign-in-invalid']) {
    for (const [width, text] of [[1280, '100'], [320, '100'], [320, '200sp']]) {
        const st = STATES[name];
        const { context, page } = await open(browser, { width, query: st.query, text });
        if (st.act) { await st.act(page); }
        await sleep(300);
        out[`${name}-${width}-${text}`] = await page.evaluate(() => {
            const form = document.querySelector('#wf-steady-refresh [data-wf-steady-refresh-signin]');
            const rows = [];
            const walk = n => { for (const c of n.children) { const b = c.getBoundingClientRect(); const s = getComputedStyle(c); if (['DIV', 'FORM', 'SECTION'].includes(c.tagName) && c.children.length) { rows.push(`[${c.tagName.toLowerCase()}.${c.className} display:${s.display} gap:${s.rowGap}]`); walk(c); continue; } rows.push(`${c.localName}.${c.className || ''}${c.hidden ? '[hidden]' : ''} top ${Math.round(b.top)} h ${Math.round(b.height)} mt ${s.marginTop} mb ${s.marginBottom} "${c.textContent.trim().slice(0, 24)}"`); } };
            walk(form);
            return rows;
        });
        await context.close();
    }
}
await browser.close();
console.log(JSON.stringify(out, null, 1));
