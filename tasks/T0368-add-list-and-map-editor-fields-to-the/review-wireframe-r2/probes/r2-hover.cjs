const { chromium } = require(require.resolve('playwright', { paths: [process.cwd()] }));
const path = require('node:path');
const shots = process.argv[2];
const base = 'file://' + process.cwd() + '/docs/design/ui-wireframes.html';
(async () => {
    const browser = await chromium.launch();
    for (const theme of ['light', 'dark']) {
        const page = await browser.newPage({ viewport: { width: 390, height: 900 }, reducedMotion: 'reduce' });
        await page.goto(base + '?theme=' + theme + '&start=filled#list-and-map-editors');
        const b = page.locator('#editors-form .list-field__item .icon-button').first();
        await b.hover();
        await page.waitForTimeout(400);
        const hover = await b.evaluate(n => ({ btn: getComputedStyle(n).backgroundColor, row: getComputedStyle(n.closest('li')).backgroundColor }));
        await page.mouse.move(0, 0);
        await b.focus();
        await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab');
        await page.waitForTimeout(300);
        const focus = await b.evaluate(n => ({ shadow: getComputedStyle(n).boxShadow, outline: getComputedStyle(n).outline, matches: n.matches(':focus-visible') }));
        await b.hover(); await page.waitForTimeout(300);
        await page.locator('#editors-form .list-field').first().screenshot({ path: path.join(shots, `list-remove-hover-focus-390-${theme}.png`) });
        console.log(theme, JSON.stringify({ hover, focus }));
        await page.close();
    }
    await browser.close();
})();
