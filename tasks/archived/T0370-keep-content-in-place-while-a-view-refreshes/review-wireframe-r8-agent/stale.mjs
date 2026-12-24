// Reopens the view while the first slow load is in flight, then captures the view when the stale load lands.
import { chromium, open, S, sleep, click, OUT } from './common.mjs';
const browser = await chromium.launch();
const { context, page } = await open(browser, { width: 1280, query: 'start=filled&speed=slow' });
await click(page, `${S} [data-wf-steady-refresh-run="reopen"]`);
await page.waitForFunction(() => !document.querySelector('#wf-steady-refresh [popovertarget="wf-steady-refresh-actions"]').hidden);
await sleep(200);
const state = await page.evaluate(() => ({ t: performance.now() | 0, heading: Boolean(document.querySelector('#wf-steady-refresh h3')), status: [...document.querySelectorAll('#wf-steady-refresh .loading__status')].map(s => s.textContent), requests: document.querySelector('#wf-steady-refresh').dataset.requests, log: document.querySelector('#wf-steady-refresh .wireframe-log').textContent }));
await page.locator(`${S} .wf-steady-refresh-app`).screenshot({ path: `${OUT}/stale-mount-reopen-1280-light.png` });
console.log(JSON.stringify(state));
await context.close(); await browser.close();
