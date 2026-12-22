// Takes one screenshot of a selector at a width, theme and start, optionally with WCAG text spacing.
const { chromium } = require(require.resolve('playwright', { paths: [process.env.PW_ROOT] }));
const [pageFile, out, width, theme, start, selector, spacing] = process.argv.slice(2);
(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: Number(width), height: 900 } });
    await page.goto('file://' + pageFile + '?theme=' + theme + '&start=' + start + '#wf-list-map');
    if (spacing === 'spacing') {
        await page.addStyleTag({ content: '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-block-end: 2em !important; }' });
    }
    await page.locator(selector).first().screenshot({ path: out });
    await browser.close();
})();
