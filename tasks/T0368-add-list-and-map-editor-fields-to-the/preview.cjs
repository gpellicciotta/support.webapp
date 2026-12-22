// Checks the T0368 wireframe at 390 and 1280 px in light and dark, and saves screenshots beside this script.
// Run from the task worktree: node {{companion-dir}}/preview.cjs
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd()] }));
const assert = require('node:assert/strict');
const path = require('node:path');

const shots = __dirname;
const page_url = (theme, start) => 'file://' + process.cwd() + '/docs/design/ui-wireframes.html?theme=' + theme + '&start=' + start + '#list-and-map-editors';

(async () => {
    const browser = await chromium.launch();
    try {
        for (const width of [390, 1280]) {
            for (const theme of ['light', 'dark']) {
                const page = await browser.newPage({ viewport: { width, height: 900 } });
                const errors = [];
                page.on('pageerror', e => errors.push(e.message));
                page.on('requestfailed', r => errors.push('failed ' + r.url()));
                page.on('console', m => { if (m.type() === 'error') { errors.push(m.text()); } });
                const value = async () => JSON.parse(await page.locator('#wireframe-value').innerText());

                await page.goto(page_url(theme, 'empty'));
                assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
                assert.ok(await page.getByText('No folders yet.').isVisible());
                assert.ok(await page.getByText('No units set.').isVisible());
                assert.deepEqual(await value(), { 'excluded-folders': [], 'counter-units': {} });
                await page.screenshot({ path: path.join(shots, `wireframe-empty-${width}-${theme}.png`), fullPage: true });

                await page.goto(page_url(theme, 'filled'));
                assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme);
                const add = page.getByRole('textbox', { name: 'Excluded folders' });
                assert.ok(await page.getByRole('button', { name: 'Add', exact: true }).isDisabled());
                await add.fill('build');
                await add.press('Enter');
                await add.fill('test-data');
                await page.getByRole('button', { name: 'Add', exact: true }).click();
                assert.ok(await page.getByText('“test-data” is already in the list.').isVisible());
                await page.getByRole('button', { name: 'Remove old-copies' }).click();
                assert.ok(await page.getByRole('button', { name: 'Remove build' }).evaluate(el => el === document.activeElement));
                assert.deepEqual((await value())['excluded-folders'], ['test-data', 'build']);

                await page.getByRole('button', { name: 'Add unit' }).click();
                assert.ok(await page.getByRole('combobox', { name: 'Counter 3' }).evaluate(el => el === document.activeElement));
                const options = await page.getByRole('combobox', { name: 'Counter 3' }).locator('option').allInnerTexts();
                assert.deepEqual(options, ['Sleep', 'Weight']);
                await page.getByRole('textbox', { name: 'Unit for Sleep' }).fill('hours');
                await page.getByRole('button', { name: 'Add unit' }).click();
                assert.ok(await page.getByRole('button', { name: 'Add unit' }).isDisabled());
                assert.deepEqual((await value())['counter-units'], { Steps: 'steps', Water: 'glasses', Sleep: 'hours', Weight: '' });
                assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
                await page.getByRole('combobox', { name: 'Counter 1' }).focus();
                await page.screenshot({ path: path.join(shots, `wireframe-filled-${width}-${theme}.png`), fullPage: true });
                assert.deepEqual(errors, []);
                console.log(width, theme, 'passed');
                await page.close();
            }
        }
    }
    finally {
        await browser.close();
    }
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
