// Round 3 interaction probes for the T0368 wireframe. Run: node probe-interact.cjs <worktree>
const worktree = process.argv[2];
const { chromium } = require(require.resolve('playwright', { paths: [worktree] }));
const path = require('node:path');
const out = __dirname;
const url = (theme, start) => 'file://' + worktree + '/docs/design/ui-wireframes.html?theme=' + theme + '&start=' + start + '#list-and-map-editors';
const panel = async page => {
    await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 0)));
    return page.locator('#wireframe-value').innerText();
};
const line = async (page, prefix) => JSON.parse((await panel(page)).split('\n').find(l => l.startsWith(prefix + ': ')).slice(prefix.length + 2));
const focused = page => page.evaluate(() => {
    const n = document.activeElement;
    return n.tagName + ' ' + (n.getAttribute('aria-label') || n.id || n.textContent.trim().slice(0, 30));
});

(async () => {
    const browser = await chromium.launch();
    const log = (...a) => console.log(...a);
    try {
        // Element shots of the usage-limit field at each width, light and dark.
        for (const width of [1280, 390, 320]) {
            for (const theme of ['light', 'dark']) {
                const page = await browser.newPage({ viewport: { width, height: 900 } });
                await page.goto(url(theme, 'filled'));
                const usage = page.locator('#editors-form .field').nth(2);
                await usage.screenshot({ path: path.join(out, `usage-field-${width}-${theme}.png`) });
                await page.locator('#editors-form .field').nth(0).screenshot({ path: path.join(out, `roots-field-${width}-${theme}.png`) });
                await page.locator('.wireframe-table').screenshot({ path: path.join(out, `table-${width}-${theme}.png`) });
                // Remove focus ring inside a sunken list row: does the ring paint past the row?
                const remove = page.locator('#editors-form').getByRole('button', { name: 'Remove /srv/example-team/tools', exact: true });
                await remove.focus();
                await page.keyboard.press('Shift+Tab');
                await page.keyboard.press('Tab');
                const ring = await remove.evaluate(node => {
                    const s = getComputedStyle(node);
                    const b = node.getBoundingClientRect();
                    const row = node.parentElement.getBoundingClientRect();
                    return { outline: s.outlineStyle + ' ' + s.outlineWidth + ' off ' + s.outlineOffset, boxShadow: s.boxShadow, btnRight: b.right, rowRight: row.right, btnTop: b.top, rowTop: row.top, btnBottom: b.bottom, rowBottom: row.bottom };
                });
                log(width, theme, 'remove focus', JSON.stringify(ring));
                await remove.locator('..').screenshot({ path: path.join(out, `list-remove-focus-${width}-${theme}.png`) });
                await page.close();
            }
        }

        const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        page.on('console', m => {
            if (m.type() === 'error') {
                errors.push(m.text());
            }
        });
        await page.goto(url('light', 'filled'));
        const form = page.locator('#editors-form');
        const modernize = page.locator('#modernize-form');

        // Choices list: a stored item outside the choices, removed, can it come back?
        await page.evaluate(() => 0);
        const libs = modernize.getByRole('combobox', { name: 'New copybook library' });
        log('choices options', await libs.locator('option').allInnerTexts());
        log('choices add disabled before pick', await modernize.getByRole('button', { name: 'Add copybook library' }).isDisabled());
        await libs.selectOption('legacy/copy');
        log('choices add disabled after pick', await modernize.getByRole('button', { name: 'Add copybook library' }).isDisabled());
        await libs.press('Enter');
        log('choices after Enter on select', JSON.stringify((await line(page, 'modernize source-copybook-libraries')).value));
        await modernize.getByRole('button', { name: 'Add copybook library' }).click();
        log('choices after Add', JSON.stringify((await line(page, 'modernize source-copybook-libraries')).value), 'focus', await focused(page));
        log('choices options now', await libs.locator('option').allInnerTexts());

        // Map: change old-agent's key to copilot, then try to get old-agent back.
        const limits = form.getByRole('group', { name: 'Agent usage limits' });
        const key3 = limits.getByRole('combobox', { name: 'Agent 3' });
        await key3.selectOption('copilot');
        log('old-agent -> copilot options', await key3.locator('option').allInnerTexts(), JSON.stringify((await line(page, 'form work-agent-max-usage'))));
        // Alias row: change gemini's key away and back to antigravity; does the stored spelling return?
        const key1 = limits.getByRole('combobox', { name: 'Agent 1' });
        await key1.selectOption('claude-code');
        await key1.selectOption('antigravity');
        log('gemini -> claude-code -> antigravity', JSON.stringify(await line(page, 'form work-agent-max-usage')));

        // Untouched stored invalid value: is it flagged on Save?
        await page.goto(url('light', 'filled'));
        await page.evaluate(() => 0);
        // Value touched but equal to stored: an Escape after typing.
        const codex = form.getByRole('textbox', { name: 'Usage limit for codex' });
        let before = (await panel(page)).match(/form change events: (\d+)/)[1];
        await codex.focus();
        await codex.press('End');
        await codex.type('x');
        await codex.press('Escape');
        log('typed x then Escape: changes', before, '->', (await panel(page)).match(/form change events: (\d+)/)[1], JSON.stringify(await line(page, 'form work-agent-max-usage')));
        // Escape on an untouched-value input after a valid edit is committed and refocused.
        await codex.fill('90%');
        await codex.blur();
        await codex.focus();
        await codex.press('Escape');
        log('Escape with no edit since focus keeps', await codex.inputValue());

        // Value edit then blur: is the row now validated, and does the edit count as touched for a valid stored value?
        await codex.fill('');
        await codex.blur();
        log('blank codex', JSON.stringify(await line(page, 'form work-agent-max-usage')), 'error visible', await form.getByText('Enter a usage limit for codex.').isVisible());
        await codex.fill('100%');
        await codex.blur();

        // setError on a key without a row.
        const missing = await page.evaluate(() => 0);
        log('missing', missing);

        // Keyboard: Tab order through the usage field.
        await page.goto(url('light', 'filled'));
        await form.getByRole('button', { name: 'Help for Agent usage limits' }).focus();
        const order = [];
        for (let i = 0; i < 12; i++) {
            order.push(await focused(page));
            await page.keyboard.press('Tab');
        }
        log('tab order', JSON.stringify(order));

        // Remove every usage row by keyboard: focus lands on Add, empty line shows.
        for (let i = 0; i < 3; i++) {
            await limits.getByRole('button', { name: /^Remove / }).first().focus();
            await page.keyboard.press('Enter');
        }
        log('after removing all usage rows focus', await focused(page), 'empty visible', await form.getByText('No agent limits; work-max-usage applies.').isVisible());
        // Add every agent: Add disables and focus?
        const addAgent = limits.getByRole('button', { name: 'Add agent' });
        for (let i = 0; i < 4; i++) {
            await addAgent.click();
        }
        log('after adding 4 rows: add disabled', await addAgent.isDisabled(), 'focus', await focused(page));
        log('get with 4 blank added rows', JSON.stringify(await line(page, 'form work-agent-max-usage')));
        log('visible row errors before Save', await limits.locator('.field__error:not([hidden])').count());
        await page.getByRole('button', { name: 'Save' }).click();
        log('after Save focus', await focused(page), 'visible errors', await limits.locator('.field__error:not([hidden])').count());
        await limits.screenshot({ path: path.join(out, 'usage-all-blank-after-save-1280-light.png') });

        // Live region: the harness pre is aria-live; error lines have no role alert.
        log('error line roles', await page.evaluate(() => [...document.querySelectorAll('.field__error')].slice(0, 2).map(n => n.getAttribute('role') + '/' + n.getAttribute('aria-live'))));

        // Read-only: table Context disabled, inputs readonly, help toggles still work, Tab stops.
        await page.goto(url('light', 'readonly'));
        log('readonly value inputs focusable', await page.locator('#editors-form input.map-field__value').count(), 'readonly attr', await page.locator('#editors-form input.map-field__value[readonly]').count());
        log('readonly list rows aria', await page.evaluate(() => [...document.querySelectorAll('#editors-form .list-field__items')].map(n => n.getAttribute('aria-label') + ' ' + n.children.length)));

        // Empty: map Add focuses the new key select at 320 px; layout of a new row with an error.
        const narrow = await browser.newPage({ viewport: { width: 320, height: 900 } });
        await narrow.goto(url('dark', 'empty'));
        const nlimits = narrow.locator('#editors-form').getByRole('group', { name: 'Agent usage limits' });
        await nlimits.getByRole('button', { name: 'Add agent' }).click();
        await narrow.getByRole('button', { name: 'Save' }).click();
        await narrow.locator('#editors-form .field').nth(2).screenshot({ path: path.join(out, 'usage-new-row-error-320-dark.png') });
        const listAdd = narrow.locator('#editors-form').getByRole('textbox', { name: 'New project root' });
        await listAdd.fill('/srv/a');
        await listAdd.press('Enter');
        await listAdd.fill('/srv/a');
        await listAdd.press('Enter');
        await narrow.locator('#editors-form .field').nth(0).screenshot({ path: path.join(out, 'roots-duplicate-320-dark.png') });
        await narrow.close();
        log('errors', JSON.stringify(errors));
        await page.close();
    }
    finally {
        await browser.close();
    }
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
