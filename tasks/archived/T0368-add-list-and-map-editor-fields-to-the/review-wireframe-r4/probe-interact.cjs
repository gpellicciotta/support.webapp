// Drives #wf-list-map controls: re-addable stored choices, Escape, server errors, Tab order in a phone card, and focus.
const { chromium } = require(require.resolve('playwright', { paths: [process.env.PW_ROOT] }));
const path = require('node:path');
const [pageFile, outDir] = process.argv.slice(2);
const panel = page => page.evaluate(() => new Promise(r => setTimeout(() => r(document.querySelector('#wf-list-map-value').innerText), 0)));
(async () => {
    const browser = await chromium.launch();
    for (const [width, theme] of [[1280, 'light'], [390, 'dark'], [320, 'light']]) {
        const page = await browser.newPage({ viewport: { width, height: 900 } });
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        page.on('console', m => m.type() === 'error' && errors.push(m.text()));
        await page.goto('file://' + pageFile + '?theme=' + theme + '&start=filled#wf-list-map');
        console.log('== ' + width + ' ' + theme);
        // P4: remove the stored folder outside the choices, then look for it in the select.
        const lib = '#wf-list-map-modernize-source-copybook-libraries-add';
        await page.click('[aria-label="Remove old/removed-folder"]');
        console.log('P4 options after remove:', await page.$$eval(lib + ' option', o => o.map(x => x.value).filter(Boolean)));
        console.log('P4 focus after remove:', await page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.id));
        await page.selectOption(lib, 'old/removed-folder');
        await page.click('[aria-label="Add copybook library"]');
        console.log('P4 re-added:', (await panel(page)).split('\n').find(l => l.startsWith('modernize source-copybook-libraries')));
        // P7: type then Escape in a value input, count form changes.
        const before = (await panel(page)).match(/form change events: (\d+)/)[1];
        const v = page.locator('#wf-list-map-form [aria-label="Usage limit for codex"]');
        await v.focus();
        await page.keyboard.type('x');
        await page.keyboard.press('Escape');
        await v.blur?.();
        await page.locator('#wf-list-map-form-title').click();
        const after = (await panel(page)).match(/form change events: (\d+)/)[1];
        console.log('P7 changes before/after type+Escape:', before, after, 'value', await v.inputValue());
        // P6: server error without a row -> banner.
        await page.click('#wf-list-map-server-banner');
        console.log('P6 banner:', await page.$eval('#wf-list-map-form-banner', b => ({ hidden: b.hidden, text: b.textContent.trim(), focused: document.activeElement === b, tabindex: b.getAttribute('tabindex') })));
        await page.click('#wf-list-map-server-error');
        console.log('P6 row error:', await page.evaluate(() => ({ focus: document.activeElement.getAttribute('aria-label'), banner: document.querySelector('#wf-list-map-form-banner').hidden })));
        // Tab order through the first table card.
        await page.focus('#wf-list-map-table-body code');
        await page.locator('.wf-list-map-table').focus();
        const order = [];
        for (let i = 0; i < 9; i++) {
            await page.keyboard.press('Tab');
            order.push(await page.evaluate(() => {
                const a = document.activeElement;
                const r = a.getBoundingClientRect();
                return (a.getAttribute('aria-label') || a.id || a.tagName) + '@' + Math.round(r.left) + ',' + Math.round(r.top);
            }));
        }
        console.log('Tab from table frame:', order.join(' > '));
        // Focus ring of a remove button inside a card, and Add in a map card.
        const rm = page.locator('#wf-list-map-table-body [aria-label="Remove codex"]').first();
        await rm.focus();
        await page.keyboard.press('Shift+Tab');
        await page.keyboard.press('Tab');
        await page.locator('#wf-list-map-table-body tr').nth(4).screenshot({ path: path.join(outDir, 'card-remove-focus-' + width + '-' + theme + '.png') });
        // Map Add in a card: focus goes to new key select.
        await page.click('#wf-list-map-table-body tr:nth-child(5) [aria-label="Add agent"]');
        console.log('Add focus:', await page.evaluate(() => document.activeElement.getAttribute('aria-label') + ' ' + document.activeElement.value));
        console.log('errors:', errors);
        await page.close();
    }
    await browser.close();
})();
