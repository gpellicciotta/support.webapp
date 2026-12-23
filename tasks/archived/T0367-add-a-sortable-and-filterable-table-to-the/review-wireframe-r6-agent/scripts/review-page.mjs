// Round 6: opens review.html, checks both live frames and gallery captures load, and captures the page.
// Usage: node review-page.mjs <worktree> <out-dir> <review.html path>
import { pathToFileURL } from 'node:url';
import { chromium, OUT } from './common.mjs';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => m.type() === 'error' && errors.push(m.text()));
await page.goto(pathToFileURL(process.argv[4]).href);
await page.waitForTimeout(1500);
const frames = {};
for (const id of ['previous', 'proposal']) {
    const f = await (await page.$(`#${id}`)).contentFrame();
    frames[id] = await f.evaluate(() => ({ title: document.querySelector('#wf-table-title')?.textContent, app: document.querySelector('#wf-table .wf-table-app')?.textContent, rows: document.querySelectorAll('#wf-table-body tr').length, css: getComputedStyle(document.querySelector('.button, button')).borderRadius }));
}
const imgs = await page.$$eval('img', list => list.map(i => `${i.getAttribute('src')} ${i.naturalWidth}`));
await page.screenshot({ path: `${OUT}/review-page-1400.png` });
console.log(JSON.stringify({ frames, imgs, errors, rowCount: await page.locator('tr[data-id]').count(), heading: await page.locator('h2').allTextContents() }));
await browser.close();
