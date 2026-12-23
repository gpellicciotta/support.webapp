// Lists every element past the right viewport edge on the whole wireframe page, per screen.
import { chromium, open } from './common.mjs';
const browser = await chromium.launch();
for (const [width, mode] of [[320, '200'], [320, '200s'], [390, '200s']]) {
    const { ctx, page } = await open(browser, { width, mode });
    const r = await page.evaluate(() => {
        const over = document.documentElement.scrollWidth - innerWidth;
        const by = {};
        for (const el of document.querySelectorAll('body *')) {
            const b = el.getBoundingClientRect();
            if (b.width && b.right > innerWidth + 0.5 && el.checkVisibility()) {
                const id = el.closest('section[id^="wf-"]')?.id ?? 'page';
                by[id] = by[id] ?? [];
                if (by[id].length < 3) {
                    by[id].push(`${el.localName}${el.id ? `#${el.id}` : ''}.${[...el.classList].join('.')} →${Math.round(b.right)}`);
                }
            }
        }
        return { over, by };
    });
    console.log(width, mode, JSON.stringify(r));
    await ctx.close();
}
await browser.close();
