const { chromium } = require(require.resolve('playwright', { paths: [process.cwd()] }));
const base = 'file://' + process.cwd() + '/docs/design/ui-wireframes.html';
(async () => {
    const browser = await chromium.launch();
    for (const width of [1280, 390, 320]) {
        const page = await browser.newPage({ viewport: { width, height: 900 } });
        await page.goto(base + '?theme=light&start=filled#list-and-map-editors');
        const r = await page.evaluate(() => {
            const v = document.querySelector('#editors-form .map-field__value');
            v.value = '5h=90%,week=80%';
            const all = [...document.querySelectorAll('#editors-form .map-field__value')];
            return all.map(n => ({ text: n.value, clipped: n.scrollWidth > n.clientWidth, w: n.clientWidth, need: n.scrollWidth }));
        });
        console.log(width, JSON.stringify(r));
        await page.close();
    }
    await browser.close();
})();
