// Opens each settings table help row at 1280 px and reports its white-space and the frame's sideways scroll,
// first with the wireframe's help text, then with a longer help text such as plan's real ones.
const { chromium } = require(require.resolve('playwright', { paths: [process.env.PW_ROOT] }));
const path = require('node:path');
const [pageFile, outDir] = process.argv.slice(2);
(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.goto('file://' + pageFile + '?theme=light&start=filled#wf-list-map');
    const frameScroll = () => page.evaluate(() => {
        const f = document.querySelector('.wf-list-map-table');
        return f.scrollWidth - f.clientWidth;
    });
    console.log('closed', await frameScroll());
    await page.click('[aria-label="Help for work-agent-max-usage"]');
    console.log('open', await frameScroll(), await page.$eval('#wf-list-map-table-work-agent-max-usage-help > td', td => getComputedStyle(td).whiteSpace));
    await page.$eval('#wf-list-map-table-work-agent-max-usage-help > td', td => {
        td.textContent = 'Quota usage limits per agent that override work-max-usage. Each entry is a bare percent, windows such as 5h=90%,week=80%, or both; plan pauses the agent once any window passes its limit.';
    });
    console.log('long help', await frameScroll());
    await page.locator('.wf-list-map-table').screenshot({ path: path.join(outDir, 'table-1280-long-help-light.png') });
    await browser.close();
})();
