// Opens review.html's "live round 4" copy at 320 px with 200% text and measures the row menu that round 4's Y1 found escaping.
import { pathToFileURL } from 'node:url';
import { chromium, H, OUT } from './common.mjs';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 320, height: 844 } });
const page = await ctx.newPage();
await page.goto(`${pathToFileURL(`${OUT}/../review-wireframe-r4/ui-wireframes-r4.html`).href}?theme=light#wf-table`);
await page.addStyleTag({ content: H.TEXT_200 });
await page.waitForTimeout(200);
const btn = page.locator('#wf-table-body [aria-haspopup="menu"]').first();
await btn.scrollIntoViewIfNeeded();
await btn.click();
await page.waitForTimeout(100);
const box = await page.locator('#wf-table .menu:popover-open').first().boundingBox();
console.log('round 4 copy row menu at 320 px, 200% text:', JSON.stringify(box));
await page.screenshot({ path: `${OUT}/r4-copy-row-menu-320-200.png` });
await browser.close();
