// Where the submit buttons sit against their form, here and in T0369's Add log form on the same page, at 1280 and 390 px.
import { chromium, OUT, sleep, PAGE } from './common.mjs';
const browser = await chromium.launch();
const out = {};
for (const width of [1280, 390, 320]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, timezoneId: 'America/New_York' });
    const page = await context.newPage();
    for (const [name, anchor, form, button, extra] of [
        ['t0370-add-log', 'wf-steady-refresh', '#wf-steady-refresh .wf-steady-refresh-add', '#wf-steady-refresh .wf-steady-refresh-add button[type=submit]', ''],
        ['t0370-sign-in', 'wf-steady-refresh', '#wf-steady-refresh [data-wf-steady-refresh-signin]', '#wf-steady-refresh [data-wf-steady-refresh-signin] button[type=submit]', '&route=sign-in'],
        ['t0369-add-log', 'wf-actions-menu', '#wf-actions-menu .wf-actions-menu-add-log', '#wf-actions-menu .wf-actions-menu-add-log button[type=submit]', '']
    ]) {
        await page.goto(`${PAGE}?theme=light&start=filled${extra}#${anchor}`); await sleep(500);
        if (anchor === 'wf-actions-menu') { await page.evaluate(() => document.querySelector('input[name="wf-actions-menu-place"][value="task"]').click()); await sleep(300); }
        out[`${name}-${width}`] = await page.evaluate(([f, b]) => {
            const fb = document.querySelector(f).getBoundingClientRect(); const bb = document.querySelector(b).getBoundingClientRect();
            const input = document.querySelector(f).querySelector('input').getBoundingClientRect();
            return { formStart: Math.round(fb.left), formEnd: Math.round(fb.right), buttonStart: Math.round(bb.left), buttonEnd: Math.round(bb.right), endGap: Math.round(fb.right - bb.right), besideInput: Math.abs(bb.top - input.top) < input.height };
        }, [form, button]);
        if (width === 1280 && name !== 't0370-sign-in') { await page.locator(form).screenshot({ path: `${OUT}/form-${name}-1280-light.png` }); }
    }
    await context.close();
}
await browser.close();
console.log(JSON.stringify(out, null, 1));
