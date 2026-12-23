// Confirms both pages really switch theme, so the dark comparison is meaningful.
import { chromium, open, S } from './common.mjs';
const browser = await chromium.launch();
for (const theme of ['light', 'dark']) {
    const g = await browser.newContext({ colorScheme: theme }); const gp = await g.newPage();
    await gp.goto(`${process.env.GALLERY}/demo/visual-style-gallery.html?theme=${theme}`);
    await gp.evaluate(t => { document.documentElement.dataset.theme = t; }, theme);
    const gbg = await gp.evaluate(() => getComputedStyle(document.querySelector('#banner .banner--warning')).backgroundColor);
    const { context, page } = await open(browser, { width: 1280, theme, query: 'start=filled' });
    const wbg = await page.evaluate(() => getComputedStyle(document.querySelector('#wf-steady-refresh .account-menu__button')).backgroundColor);
    const gacc = await gp.evaluate(() => getComputedStyle(document.querySelector('#account-menu .account-menu__button')).backgroundColor);
    console.log(theme, 'gallery banner', gbg, 'gallery account', gacc, 'screen account', wbg);
    await g.close(); await context.close();
}
await browser.close();
