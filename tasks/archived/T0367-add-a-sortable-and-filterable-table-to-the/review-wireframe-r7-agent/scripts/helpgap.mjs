// Gap between expanded field help and its control: gallery Field specimen versus #wf-table, at 320 and 1280 px.
// Usage: node helpgap.mjs <worktree> <out-dir> <gallery-url>
import { chromium, H, OUT, open } from './common.mjs';
const GALLERY = process.argv[4];
const browser = await chromium.launch();
const measure = (page, field) => page.evaluate(sel => {
    const f = document.querySelector(sel);
    const box = el => {
        const r = el.getBoundingClientRect();
        return { t: Math.round(r.top), b: Math.round(r.bottom), l: Math.round(r.left), r: Math.round(r.right) };
    };
    const s = getComputedStyle(f);
    return { label: box(f.querySelector('.field__label')), toggle: box(f.querySelector('.field__help-toggle')), help: box(f.querySelector('.field__help')), control: box(f.querySelector('.field__control')), display: s.display, rows: s.gridTemplateRows, areas: s.gridTemplateAreas, rowGap: s.rowGap };
}, field);
for (const [width, modes] of [[320, [H.TEXT_200, H.TEXT_SPACING]], [320, [H.TEXT_200]], [390, []], [1280, []]]) {
    const g = await (await browser.newContext({ viewport: { width, height: 900 } })).newPage();
    await g.goto(GALLERY, { waitUntil: 'networkidle' });
    for (const content of modes) {
        await g.addStyleTag({ content });
    }
    await g.click('#field .field__help-toggle');
    await g.waitForTimeout(100);
    const gal = await measure(g, '#field .field:has(> .field__help-toggle)');
    await g.locator('#field .field:has(> .field__help-toggle)').screenshot({ path: `${OUT}/help-gallery-${width}-${modes.length}.png` });
    const mode = modes.length === 2 ? '200s' : modes.length === 1 ? '200' : '100';
    const { ctx, page } = await open(browser, { width, mode, height: 900 });
    await page.click('#wf-table-filter-help-toggle');
    await page.waitForTimeout(100);
    const wf = await measure(page, '#wf-table .toolbar .field:has(> .field__help-toggle)');
    console.log(width, mode, 'gallery', JSON.stringify(gal));
    console.log(width, mode, 'wire   ', JSON.stringify(wf));
    await ctx.close();
    await g.context().close();
}
await browser.close();
