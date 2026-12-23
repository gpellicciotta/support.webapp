// Visible actions missing from the Actions menu: pager buttons in client and server paging, Retry in the error state.
// Usage: node menu-gaps.mjs <worktree> <out-dir>
import { chromium, OUT, open } from './common.mjs';
const browser = await chromium.launch();
for (const [width, start, paging] of [[1280, 'filled', 'client'], [1280, 'filled', 'server'], [390, 'error', 'all']]) {
    const { ctx, page } = await open(browser, { width, start, height: 900 });
    if (paging !== 'all') {
        await page.selectOption('#wf-table-paging', paging);
        await page.locator('#wf-table-pager').scrollIntoViewIfNeeded();
    }
    const visible = await page.$$eval('#wf-table .pager__buttons button, #wf-table-retry', bs => bs.filter(b => b.getBoundingClientRect().width > 0).map(b => b.textContent.trim()));
    await page.locator('#wf-table-screen-actions').click();
    const items = await page.$$eval('#wf-table-actions [role^="menuitem"]', ns => ns.map(n => n.textContent.trim().replace(/\s+/g, ' ')));
    console.log(width, start, paging, 'visible:', visible.join(', '), '| menu:', items.join(', '));
    await page.screenshot({ path: `${OUT}/menu-gap-${start}-${paging}-${width}.png` });
    await ctx.close();
}
await browser.close();
