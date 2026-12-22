const path = require('node:path');
const { chromium } = require(require.resolve('playwright', { paths: ['/mnt/dev-volume/Dev-Projects/support.webapp'] }));
(async () => {
    const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
    for (const width of [1280, 390]) {
        for (const theme of ['light', 'dark']) {
            const page = await browser.newPage({ viewport: { width, height: 720 }, colorScheme: theme });
            const errors = [];
            page.on('pageerror', e => errors.push(e.message));
            await page.goto('file://' + process.cwd() + '/src/demo/shell-toolbar.html');
            await page.evaluate(t => { document.documentElement.dataset.theme = t; }, theme);
            await page.getByRole('button', { name: 'More actions' }).click();
            await page.waitForFunction(() => document.querySelector('[data-demo-menu]').contains(document.activeElement));
            const m = await page.evaluate(() => {
                const r = e => { const b = e.getBoundingClientRect(); return [b.top, b.bottom, b.left, b.right].map(Math.round).join(','); };
                return 'button ' + r(document.querySelector('[data-demo-menu-button]')) + ' menu ' + r(document.querySelector('[data-demo-menu]'));
            });
            console.log(width, theme, m, errors.join('; '));
            await page.screenshot({ path: path.join(process.argv[2], `before-toolbar-${width}-${theme}.png`) });
            await page.close();
        }
    }
    await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
