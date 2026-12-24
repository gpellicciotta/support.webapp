// Dark-theme crops of the Add log row (empty and after a 401) and the Sign in form after Invalid token, at 390 px.
import { chromium, open, S, sleep, next, refresh, click, OUT } from './common.mjs';
const browser = await chromium.launch();
let { context, page } = await open(browser, { width: 390, theme: 'dark', query: 'start=filled' });
await page.locator(`${S} .wf-steady-refresh-add`).screenshot({ path: `${OUT}/r8-add-log-390-100-dark.png` });
await next(page, 'unauthorized'); await refresh(page);
await page.fill('#wf-steady-refresh-note', 'Checked the limiter under load.');
await click(page, `${S} .wf-steady-refresh-add button[type=submit]`); await sleep(600);
await page.locator(`${S} .wf-steady-refresh-add`).screenshot({ path: `${OUT}/r8-add-log-401-390-100-dark.png` });
await context.close();
({ context, page } = await open(browser, { width: 390, theme: 'dark', query: 'route=sign-in' }));
await page.fill('#wf-steady-refresh-token', 'wrong'); await click(page, `${S} [data-wf-steady-refresh-signin] button[type=submit]`); await sleep(600);
await page.locator(`${S} [data-wf-steady-refresh-signin]`).screenshot({ path: `${OUT}/r8-sign-in-invalid-390-100-dark.png` });
await context.close();
await browser.close();
