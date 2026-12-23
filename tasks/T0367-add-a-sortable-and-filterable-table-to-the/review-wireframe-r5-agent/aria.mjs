// Accessibility tree of the table in table mode and card mode.
import { chromium, open } from './common.mjs';
const browser = await chromium.launch();
for (const width of [1280, 390]) {
    const { ctx, page } = await open(browser, { width });
    const snap = await page.locator('#wf-table .table').ariaSnapshot();
    console.log(`== ${width}\n${snap.split('\n').slice(0, 22).join('\n')}`);
    const top = await page.locator('#wf-table .wf-table-bar').ariaSnapshot();
    console.log(`-- bar\n${top}`);
    await ctx.close();
}
await browser.close();
