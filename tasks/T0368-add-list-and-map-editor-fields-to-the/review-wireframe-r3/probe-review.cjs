// Round 3 probes of T0368 review.html and edge cases of the field prototypes. Run: node probe-review.cjs <worktree>
const worktree = process.argv[2];
const { chromium } = require(require.resolve('playwright', { paths: [worktree] }));
const path = require('node:path');
const out = __dirname;
const review = 'file://' + path.resolve(out, '..', 'review.html');
const wire = 'file://' + worktree + '/docs/design/ui-wireframes.html?theme=light&start=filled#list-and-map-editors';

(async () => {
    const browser = await chromium.launch();
    try {
        const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        page.on('requestfailed', r => errors.push('failed ' + r.url()));
        await page.goto(wire);
        // A stored choices item outside the choices: once removed, can it be added back?
        const edge = await page.evaluate(() => {
            const libs = fields.find(f => f.setting.key === 'source-copybook-libraries').editor;
            libs.set(['copybooks', 'old/removed-folder']);
            libs.node.querySelector('[aria-label="Remove old/removed-folder"]').click();
            const options = [...libs.node.querySelectorAll('select option')].map(o => o.textContent);
            const usage = fields.find(f => f.group === 'form' && f.setting.key === 'work-agent-max-usage').editor;
            const missing = usage.setError('copilot', 'Server says no.');
            const shown = [...usage.node.querySelectorAll('.field__error:not([hidden])')].map(n => n.textContent);
            // An untouched stored value plan would refuse: is it flagged in the browser?
            usage.set({ codex: 'foo=80%' });
            const untouched = usage.get();
            return { optionsAfterRemovingStored: options, setErrorWithoutRow: missing, shownAfterMissing: shown, untouched };
        });
        console.log('edge', JSON.stringify(edge));

        await page.goto(review);
        await page.waitForTimeout(800);
        const frames = await page.evaluate(() => [...document.querySelectorAll('iframe')].map(f => ({ id: f.id, src: f.getAttribute('src'), h1: f.contentDocument?.querySelector('h1')?.textContent, sheets: f.contentDocument?.styleSheets.length, width: f.width })));
        console.log('frames', JSON.stringify(frames));
        for (let i = 0; i < 3; i++) {
            await page.keyboard.press('j');
        }
        await page.keyboard.press('2');
        const state = await page.evaluate(() => ({
            current: document.querySelector('.entry[aria-current="true"]').id,
            entryTop: Math.round(document.querySelector('.entry[aria-current="true"]').getBoundingClientRect().top),
            panesBottom: Math.round(document.querySelector('.panes').getBoundingClientRect().bottom),
            store: localStorage.getItem('T0368-review-r3'),
            exportHref: decodeURIComponent(document.querySelector('#export').href).slice(0, 160)
        }));
        console.log('review', JSON.stringify(state));
        await page.screenshot({ path: path.join(out, 'review-page-1440.png') });
        await page.selectOption('#width', '1280');
        await page.waitForTimeout(500);
        console.log('panes 1280', JSON.stringify(await page.evaluate(() => {
            const panes = document.querySelector('.panes');
            return { client: panes.clientWidth, scroll: panes.scrollWidth, height: panes.offsetHeight, viewport: innerHeight };
        })));
        await page.reload();
        console.log('after reload', await page.evaluate(() => document.querySelector('#N4 select').value));
        console.log('errors', JSON.stringify(errors));
        await page.evaluate(() => localStorage.removeItem('T0368-review-r3'));
    }
    finally {
        await browser.close();
    }
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
