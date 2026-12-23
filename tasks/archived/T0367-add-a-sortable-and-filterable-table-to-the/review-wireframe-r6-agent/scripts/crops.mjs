// Round 6 crops: element screenshots of the parts the round 5 findings named, at the hardest settings.
// Usage: node crops.mjs <worktree> <out-dir>
import { chromium, OUT, open } from './common.mjs';
const browser = await chromium.launch();
const shots = [
    { name: 'z1-pager-client-320-200s', width: 320, mode: '200s', paging: 'client', sel: '#wf-table-pager' },
    { name: 'z1-pager-server-320-200s', width: 320, mode: '200s', paging: 'server', sel: '#wf-table-pager' },
    { name: 'z1-pager-client-320-100', width: 320, mode: '100', paging: 'client', sel: '#wf-table-pager' },
    { name: 'z1-pager-client-390-200', width: 390, mode: '200', paging: 'client', sel: '#wf-table-pager' },
    { name: 'z6-log-server-320-200s', width: 320, mode: '200s', paging: 'server', sel: '#wf-table .wireframe-log' },
    { name: 'z5-controls-320-200s', width: 320, mode: '200s', sel: '#wf-table > .wireframe-controls' },
    { name: 'z12-title-320-200s', width: 320, mode: '200s', sel: '#wf-table .wf-table-frame', clipH: 700 },
    { name: 'z14-toolbar-390-200', width: 390, mode: '200', sel: '#wf-table .toolbar' },
    { name: 'z2-cards40-700-100', width: 700, mode: '100', cards: '40rem', sel: '#wf-table .wf-table-frame' },
    { name: 'z2-cards40-767-100', width: 767, mode: '100', cards: '40rem', sel: '#wf-table .wf-table-frame' },
    { name: 'z2-cards40-1440-200', width: 1440, mode: '200', cards: '40rem', sel: '#wf-table .wf-table-frame' },
    { name: 'z2-cards40-1440-200s', width: 1440, mode: '200s', cards: '40rem', sel: '#wf-table .wf-table-frame', clipH: 900 },
    { name: 'table-1280-light-100', width: 1280, mode: '100', sel: '#wf-table .wf-table-frame' },
    { name: 'table-1280-dark-100', width: 1280, theme: 'dark', mode: '100', sel: '#wf-table .wf-table-frame' },
    { name: 'cards-390-light-100', width: 390, mode: '100', sel: '#wf-table .wf-table-frame', clipH: 1100 },
    { name: 'cards-320-dark-200s', width: 320, theme: 'dark', mode: '200s', sel: '#wf-table .wf-table-frame', clipH: 1600 },
    { name: 'intro-320-200s', width: 320, mode: '200s', sel: '#wf-table .wf-table-intro', clipH: 1400 }
];
for (const s of shots) {
    const { ctx, page } = await open(browser, { width: s.width, theme: s.theme ?? 'light', mode: s.mode });
    if (s.paging) {
        await page.selectOption('#wf-table-paging', s.paging);
    }
    if (s.cards) {
        await page.selectOption('#wf-table-cards', s.cards);
    }
    await page.waitForTimeout(150);
    const el = page.locator(s.sel).first();
    const box = await el.boundingBox();
    if (s.clipH && box.height > s.clipH) {
        await el.scrollIntoViewIfNeeded();
        await page.setViewportSize({ width: s.width, height: Math.ceil(s.clipH) + 40 });
        await el.evaluate(n => n.scrollIntoView({ block: 'start' }));
        await page.waitForTimeout(100);
        const b = await el.boundingBox();
        await page.screenshot({ path: `${OUT}/${s.name}.png`, clip: { x: 0, y: Math.max(0, b.y), width: s.width, height: s.clipH } });
    }
    else {
        await el.screenshot({ path: `${OUT}/${s.name}.png` });
    }
    await ctx.close();
}
await browser.close();
console.log('done', shots.length);
