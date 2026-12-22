// Loads review.html at 1440 px, checks the panes fit, steps with j, decides with 2, reloads, and reads the export.
const { chromium } = require(require.resolve('playwright', { paths: [process.env.PW_ROOT] }));
const path = require('node:path');
const [reviewFile, outDir] = process.argv.slice(2);
(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => m.type() === 'error' && errors.push(m.text()));
    page.on('requestfailed', r => errors.push('failed ' + r.url()));
    await page.goto('file://' + reviewFile);
    for (const w of ['1280', '390', '320']) {
        await page.selectOption('#width', w);
        await page.waitForTimeout(800);
        console.log(w, await page.evaluate(() => {
            const p = document.querySelector('.panes');
            return { panesScroll: p.scrollWidth - p.clientWidth, pageScroll: document.documentElement.scrollWidth - innerWidth };
        }));
    }
    await page.keyboard.press('j');
    await page.keyboard.press('2');
    await page.reload();
    console.log('after reload P2:', await page.$eval('#P2 select', s => s.value));
    console.log('export:', decodeURIComponent((await page.$eval('#export', a => a.href)).split(',')[1]).split('\n').slice(0, 4).join(' | '));
    await page.screenshot({ path: path.join(outDir, 'review-page-1440.png') });
    await page.evaluate(() => localStorage.clear());
    console.log('errors', errors);
    await browser.close();
})();
