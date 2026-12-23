// Round 6: measures the chosen text of every native select in #wf-table and the page header against its box.
// Usage: node selects.mjs <worktree> <out-dir>
import { chromium, open } from './common.mjs';
const browser = await chromium.launch();
for (const width of [390, 320]) {
    for (const mode of ['100', '200', '200s']) {
        const { ctx, page } = await open(browser, { width, mode });
        const rows = await page.evaluate(() => [...document.querySelectorAll('select')].filter(s => s.getBoundingClientRect().width > 0).map(s => {
            const cs = getComputedStyle(s);
            const span = document.createElement('span');
            span.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:${cs.font};letter-spacing:${cs.letterSpacing};word-spacing:${cs.wordSpacing}`;
            span.textContent = s.selectedOptions[0]?.textContent ?? '';
            document.body.append(span);
            const text = span.getBoundingClientRect().width;
            span.remove();
            // Native selects reserve about 20 px for the arrow besides the padding.
            const inner = s.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
            return { id: s.id, appearance: cs.appearance, text: Math.round(text), inner: Math.round(inner), box: Math.round(s.getBoundingClientRect().width), label: s.selectedOptions[0]?.textContent };
        }));
        console.log(width, mode, JSON.stringify(rows.filter(r => r.id.startsWith('wf-table') || r.id.startsWith('wireframe'))));
        await ctx.close();
    }
}
await browser.close();
