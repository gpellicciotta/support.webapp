// Round 6: compares the first text line of each cell in the first table row, per viewport width, with Cards below 40rem.
// Usage: node baseline.mjs <worktree> <out-dir>
import { chromium, OUT, open } from './common.mjs';
const browser = await chromium.launch();
for (const width of [700, 767, 769, 900, 1280]) {
    const { ctx, page } = await open(browser, { width });
    await page.selectOption('#wf-table-cards', '40rem');
    await page.waitForTimeout(100);
    const row = await page.evaluate(() => {
        const tr = document.querySelector('#wf-table-body tr');
        const firstLine = el => {
            const range = document.createRange();
            range.selectNodeContents(el);
            const r = [...range.getClientRects()].filter(x => x.width > 0)[0];
            return r ? Math.round(r.bottom) : null;
        };
        return { cards: document.querySelector('#wf-table .table-view').classList.contains('table-view--cards'), session: firstLine(tr.querySelector('th a')), size: firstLine(tr.children[3]), time: firstLine(tr.querySelector('time')), task: firstLine(tr.children[4]) };
    });
    console.log(width, JSON.stringify(row));
    if (width === 767) {
        await page.locator('#wf-table-body tr').first().screenshot({ path: `${OUT}/started-offset-767-cards40.png` });
    }
    await ctx.close();
}
await browser.close();
