const {chromium} = require(require.resolve('playwright', {paths:[process.cwd()]}));
const assert = require('node:assert/strict');
(async () => {
    const browser = await chromium.launch();
    try {
        const page = await browser.newPage();
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        page.on('requestfailed', r => errors.push(r.url()));
        page.on('console', m => { if (m.type() === 'error') { errors.push(m.text()); } });
        for (const width of [390,1280]) {
            for (const theme of ['light','dark']) {
                await page.setViewportSize({width,height:720});
                await page.goto('file://' + process.cwd() + '/docs/design/ui-wireframes.html?theme=' + theme + '#readings');
                assert.equal(await page.evaluate(() => document.documentElement.scrollWidth),width);
                assert.equal(await page.evaluate(() => document.documentElement.dataset.theme),theme);
                const sort = page.getByRole('button',{name:/Energy/});
                for (const value of ['9.25','105.00','18.50']) {
                    await sort.press('Enter');
                    assert.ok((await page.locator('tbody tr').first().innerText()).includes(value));
                }
                const filter = page.getByRole('searchbox');
                await filter.fill('KITCHEN');
                assert.equal(await page.locator('tbody tr').count(),2);
                await filter.fill('xyz');
                assert.ok(await page.getByText('No matching readings.').isVisible());
                await page.reload();
                assert.equal(await filter.inputValue(),'xyz');
                assert.deepEqual(errors,[]);
                console.log(width,theme,'passed');
            }
        }
    }
    finally { await browser.close(); }
})();
