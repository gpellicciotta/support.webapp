// Close-up captures of the sweep failures: the pager at 200% text, the 40rem table, and the Cards below control.
// Usage: node focus-shots.mjs <worktree> <out-dir>
import { chromium, OUT, open } from './common.mjs';
const browser = await chromium.launch();
async function go(opts, prep, target, name) {
    const errors = [];
    const { ctx, page } = await open(browser, { ...opts, errors });
    await prep(page);
    await page.waitForTimeout(120);
    const el = page.locator(target);
    await el.scrollIntoViewIfNeeded();
    const box = await el.boundingBox();
    const vp = page.viewportSize();
    await page.screenshot({ path: `${OUT}/${name}.png`, clip: { x: 0, y: Math.max(0, box.y - 40), width: vp.width, height: Math.min(vp.height, box.height + 80) } });
    console.log(name, JSON.stringify(box), errors.length);
    await ctx.close();
}
await go({ width: 320, mode: '200' }, p => p.selectOption('#wf-table-paging', 'client'), '#wf-table-pager', 'pager-client-320-200');
await go({ width: 320, mode: '200s' }, p => p.selectOption('#wf-table-paging', 'server'), '#wf-table-pager', 'pager-server-320-200s');
await go({ width: 390, mode: '200s' }, p => p.selectOption('#wf-table-paging', 'client'), '#wf-table-pager', 'pager-client-390-200s');
await go({ width: 320, mode: '200s' }, p => p.selectOption('#wf-table-paging', 'server'), '#wf-table .wireframe-log', 'log-server-320-200s');
await go({ width: 700, mode: '100' }, p => p.selectOption('#wf-table-cards', '40rem'), '#wf-table-head', 'cards40-700-100');
await go({ width: 1440, mode: '200s' }, p => p.selectOption('#wf-table-cards', '40rem'), '#wf-table-head', 'cards40-1440-200s');
await go({ width: 320, mode: '200s' }, async () => {}, '#wf-table .wireframe-controls', 'controls-320-200s');
await go({ width: 320, mode: '200s' }, async () => {}, '#wf-table .view-header', 'title-320-200s');
await browser.close();
