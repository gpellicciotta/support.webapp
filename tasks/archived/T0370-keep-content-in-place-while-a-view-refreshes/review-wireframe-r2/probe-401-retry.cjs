// Checks whether a refresh-failed Retry still sends requests after a 401 paused refreshes.
const worktree = '/mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0370-keep-content-in-place-while-a-view-refreshes';
const { chromium } = require(require.resolve('playwright', { paths: [worktree] }));
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
    await page.goto('file://' + worktree + '/docs/design/ui-wireframes.html?theme=light#refresh-execution-log');
    await wait(500);
    const run = async next => { await page.evaluate(n => { document.querySelector(`[data-wf-next="${n}"]`).click(); document.querySelector('[data-wf-run="refresh"]').click(); }, next); await wait(450); };
    await run('failed');
    await run('unauthorized');
    const req = () => page.evaluate(() => Number(document.querySelector('#wf-log').dataset.requests));
    const before = await req();
    const banners = await page.evaluate(() => document.querySelectorAll('.banner').length);
    await page.click('#wf-main [data-wf-error] button');
    await wait(450);
    console.log(JSON.stringify({ bannersAfter401: banners, requestsBefore: before, requestsAfterRetry: await req(), log: await page.textContent('#wf-log') }));
    await browser.close();
})();
