// Sweeps viewport widths and reports the settings table frame's sideways scroll and its mode.
const { chromium } = require(require.resolve('playwright', { paths: [process.env.PW_ROOT] }));
const path = require('node:path');
const [pageFile, outDir] = process.argv.slice(2);
(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.goto('file://' + pageFile + '?theme=light&start=filled#wf-list-map');
    for (let w = 560; w <= 1100; w += 20) {
        await page.setViewportSize({ width: w, height: 900 });
        const m = await page.evaluate(() => {
            const f = document.querySelector('.wf-list-map-table');
            return { frame: f.clientWidth, scroll: f.scrollWidth - f.clientWidth, mode: f.querySelector('thead').getBoundingClientRect().height <= 1 ? 'cards' : 'table', page: document.documentElement.scrollWidth - innerWidth };
        });
        console.log(w, JSON.stringify(m));
        if (w === 700 || w === 760) {
            await page.locator('.wf-list-map-table').screenshot({ path: path.join(outDir, 'table-' + w + '-light.png') });
        }
    }
    await browser.close();
})();
