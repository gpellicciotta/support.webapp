// Element screenshots of the parts round 7 changed, at 320 and 390 px with 200% text plus spacing, and at 1280 px.
import { chromium, open, S, sleep, OUT } from './common.mjs';
import { STATES } from './states.mjs';
const browser = await chromium.launch();
const PARTS = [
    ['step-401', `${S} section.card:has(.wf-steady-refresh-steps)`],
    ['add-log-401', `${S} section[aria-label="Execution Log"]`],
    ['filled', `${S} section[aria-label="Execution Log"]`],
    ['readonly', `${S} section[aria-label="Execution Log"]`],
    ['sign-in-invalid', `${S} [data-wf-steady-refresh-signin]`],
    ['first-load-401-dismissed', `${S} .wf-steady-refresh-app`],
    ['log-nested-failed', `${S} section[aria-label="Execution Log"]`]
];
for (const [name, sel] of PARTS) {
    for (const [width, text, theme] of [[320, '200sp', 'light'], [390, '200', 'dark'], [1280, '100', 'light']]) {
        const st = STATES[name];
        const { context, page } = await open(browser, { width, theme, query: st.query, text });
        if (st.act) { await st.act(page); }
        await sleep(300);
        await page.locator(sel).first().screenshot({ path: `${OUT}/part-${name}-${width}-${text}-${theme}.png` });
        await context.close();
    }
}
await browser.close();
console.log('done');
