// Checks the T0368 wireframe at 1280, 390 and 320 px in light and dark, and saves screenshots beside this script.
// Run from the task worktree: node {{companion-dir}}/preview.cjs
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd()] }));
const assert = require('node:assert/strict');
const path = require('node:path');

const shots = __dirname;
const url = (theme, start) => 'file://' + process.cwd() + '/docs/design/ui-wireframes.html?theme=' + theme + '&start=' + start + '#list-and-map-editors';

// Fails when any element inside the editors ends past its field, or the page scrolls sideways.
async function assertNoOverflow(page, width, label) {
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, label + ': page scrolls sideways');
    const spill = await page.evaluate(() => [...document.querySelectorAll('#editors-form :is(.list-field, .map-field)')].flatMap(field => {
        const box = field.getBoundingClientRect();
        return [...field.querySelectorAll('*')].filter(node => node.getBoundingClientRect().right > box.right + 0.5)
            .map(node => node.className.baseVal ?? node.className);
    }));
    assert.deepEqual(spill, [], label + ': editor content spills');
}

// Fails when a select's selected text is wider than the space inside it.
async function assertSelectsFit(page, label) {
    const clipped = await page.evaluate(() => [...document.querySelectorAll('.map-field__key')].filter(select => {
        const probe = document.createElement('span');
        probe.style.font = getComputedStyle(select).font;
        probe.style.position = 'absolute';
        probe.textContent = select.selectedOptions[0].textContent;
        document.body.append(probe);
        const style = getComputedStyle(select);
        const room = select.clientWidth - parseFloat(style.paddingInlineStart) - parseFloat(style.paddingInlineEnd);
        const fits = probe.getBoundingClientRect().width <= room;
        probe.remove();
        return !fits;
    }).map(select => select.value));
    assert.deepEqual(clipped, [], label + ': key selects clip their text');
}

const read = async (page, key) => JSON.parse((await page.locator('#wireframe-value').innerText())
    .split('\n').find(line => line.startsWith('form ' + key + ': ')).slice(('form ' + key + ': ').length));

(async () => {
    const browser = await chromium.launch();
    try {
        for (const width of [1280, 390, 320]) {
            for (const theme of ['light', 'dark']) {
                const page = await browser.newPage({ viewport: { width, height: 900 } });
                const errors = [];
                page.on('pageerror', e => errors.push(e.message));
                page.on('requestfailed', r => errors.push('failed ' + r.url()));
                page.on('console', m => { if (m.type() === 'error') { errors.push(m.text()); } });
                const label = width + ' ' + theme;
                const form = page.locator('#editors-form');

                // Empty start: muted lines, empty values.
                await page.goto(url(theme, 'empty'));
                assert.ok(await form.getByText('No roots; any directory is accepted.').isVisible());
                assert.ok(await form.getByText('No agent limits; work-max-usage applies.').isVisible());
                assert.deepEqual((await read(page, 'server-project-roots')).value, []);
                assert.deepEqual((await read(page, 'work-agent-max-usage')).value, {});
                await assertNoOverflow(page, width, label + ' empty');
                await page.screenshot({ path: path.join(shots, `wireframe-empty-${width}-${theme}.png`), fullPage: true });

                // Read-only start: no add, remove, or save controls.
                await page.goto(url(theme, 'readonly'));
                assert.equal(await page.locator('.list-field__add, .map-field > .button, .list-field .icon-button, .map-field .icon-button').count(), 0);
                assert.equal(await page.locator('.map-field__value:not([readonly])').count(), 0);
                assert.ok(await form.getByRole('button', { name: 'Save' }).isDisabled());
                assert.ok(await form.getByText('/srv/example-team/tools').isVisible());
                await assertNoOverflow(page, width, label + ' read-only');
                await page.screenshot({ path: path.join(shots, `wireframe-readonly-${width}-${theme}.png`), fullPage: true });

                // Filled start.
                await page.goto(url(theme, 'filled'));
                assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme);
                await assertNoOverflow(page, width, label + ' filled');
                await assertSelectsFit(page, label);

                // Label column: each label's first line sits level with the first text line of its editor.
                const offsets = await page.evaluate(() => [...document.querySelectorAll('#editors-form .field')].map(field => {
                    const labelBox = field.querySelector('.field__label');
                    const first = field.querySelector('.list-field__text, .map-field__key, .list-field__empty, .map-field__empty:not([hidden])');
                    const text = first.matches('select') ? first : first;
                    const style = getComputedStyle(text);
                    const top = text.getBoundingClientRect().top + parseFloat(style.paddingBlockStart) + parseFloat(style.borderBlockStartWidth);
                    const labelTop = labelBox.getBoundingClientRect().top + parseFloat(getComputedStyle(labelBox).paddingBlockStart);
                    return Math.abs(top - labelTop);
                }));
                if (width === 1280) {
                    assert.ok(offsets.every(offset => offset <= 1), label + ': label offsets ' + offsets);
                }

                // Help toggle opens and closes its help.
                const helpToggle = form.getByRole('button', { name: 'Help for Agent usage limits' });
                await helpToggle.click();
                assert.ok(await form.getByText('Quota usage limits per agent that override work-max-usage.').isVisible());
                await assertNoOverflow(page, width, label + ' help open');
                await helpToggle.click();

                // List: long items wrap, duplicates and case rules, validation, Escape, remove focus.
                const roots = form.getByRole('textbox', { name: 'New project root' });
                assert.ok(await form.getByRole('button', { name: 'Add project root' }).isDisabled());
                await roots.fill('/srv/example-team/tools');
                await roots.press('Enter');
                assert.ok(await form.getByText('“/srv/example-team/tools” is already in the list.').isVisible());
                await roots.fill('/srv/Example-Team/tools');
                await roots.press('Enter');
                await roots.fill('/tmp/discard-me');
                await roots.press('Escape');
                assert.equal(await roots.inputValue(), '');
                await form.getByRole('button', { name: 'Remove /srv/example-team/tools', exact: true }).click();
                assert.ok(await form.getByRole('button', { name: 'Remove /srv/Example-Team/tools', exact: true }).evaluate(node => node === document.activeElement));
                assert.deepEqual((await read(page, 'server-project-roots')).value,
                    ['/srv/example-team/repositories/modernization-reference-software-options/checkouts', '/srv/Example-Team/tools']);
                const origins = form.getByRole('textbox', { name: 'New origin' });
                await origins.fill('HTTPS://INTRANET.EXAMPLE.COM:8443');
                await origins.press('Enter');
                assert.ok(await form.getByText('is already in the list.').isVisible());
                await origins.fill('https://example.com/path');
                await origins.press('Enter');
                assert.ok(await form.getByText('Enter an origin such as https://example.com, without a path.').isVisible());
                await origins.fill('');

                // Map: unknown stored key, unused-key options, blank and invalid values, key order, change events.
                assert.ok(await form.getByText('old-agent is not a configured agent; plan keeps its value until you remove it.').isVisible());
                assert.equal(await form.getByRole('combobox', { name: 'Agent 3' }).inputValue(), 'old-agent');
                assert.deepEqual(await form.getByRole('combobox', { name: 'Agent 3' }).locator('option').allInnerTexts(), ['old-agent', 'claude-code', 'copilot']);
                const changesBefore = Number((await page.locator('#wireframe-value').innerText()).match(/form change events: (\d+)/)[1]);
                await form.getByRole('button', { name: 'Remove codex' }).first().click();
                await form.getByRole('button', { name: 'Add agent' }).first().click();
                const added = form.getByRole('combobox', { name: 'Agent 3' });
                assert.ok(await added.evaluate(node => node === document.activeElement));
                await added.selectOption('codex');
                let usage = await read(page, 'work-agent-max-usage');
                assert.equal(usage.error, 'Enter a usage limit for codex.');
                await form.getByRole('textbox', { name: 'Usage limit for codex' }).fill('eighty');
                await form.getByRole('textbox', { name: 'Usage limit for codex' }).blur();
                assert.ok(await form.getByText('Use a percent such as 80%, or windows such as 5h=90%,week=80%.').isVisible());
                await form.getByRole('textbox', { name: 'Usage limit for codex' }).fill('100%');
                usage = await read(page, 'work-agent-max-usage');
                assert.deepEqual(Object.keys(usage.value), ['antigravity', 'codex', 'old-agent']);
                assert.equal(usage.error, '');
                assert.equal(usage.edited, false);
                const changesAfter = Number((await page.locator('#wireframe-value').innerText()).match(/form change events: (\d+)/)[1]);
                assert.ok(changesAfter >= changesBefore + 3, label + ': change events ' + changesBefore + ' → ' + changesAfter);
                const value = form.getByRole('textbox', { name: 'Usage limit for antigravity' });
                await value.focus();
                await value.fill('50%');
                await value.press('Escape');
                assert.equal(await value.inputValue(), 'week=80%');

                // Save reports a blank row and focuses it; Add disables when every agent has a row.
                const models = form.getByRole('button', { name: 'Add agent' }).nth(1);
                await models.click();
                await models.click();
                assert.ok(await models.isDisabled());
                await form.getByRole('button', { name: 'Save' }).click();
                assert.ok(await page.evaluate(() => document.activeElement.getAttribute('aria-invalid') === 'true'));
                assert.ok(await form.getByText('Enter a model for antigravity.').isVisible());
                await assertNoOverflow(page, width, label + ' edited');
                await assertSelectsFit(page, label + ' edited');
                await page.screenshot({ path: path.join(shots, `wireframe-filled-${width}-${theme}.png`), fullPage: true });

                // Table cell: the editors stay inside their frame and the frame scrolls on its own.
                const frame = await page.locator('.wireframe-table').boundingBox();
                assert.ok(frame.x + frame.width <= width + 0.5, label + ': table frame wider than the page');
                await page.getByRole('button', { name: 'Help for work-agent-max-usage' }).click();
                assert.ok(await page.locator('#table-work-agent-max-usage-help').isVisible());

                assert.deepEqual(errors, []);
                console.log(label, 'passed');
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
