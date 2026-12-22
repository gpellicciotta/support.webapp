// Checks the T0368 wireframe at 1280, 390 and 320 px in light and dark, and saves screenshots beside this script.
// Run from the task worktree: node {{companion-dir}}/preview.cjs
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd()] }));
const assert = require('node:assert/strict');
const path = require('node:path');

const shots = __dirname;
const url = (theme, start) => 'file://' + process.cwd() + '/docs/design/ui-wireframes.html?theme=' + theme + '&start=' + start + '#list-and-map-editors';

// Fails when the page scrolls sideways, or any element inside an editor ends past the editor, in forms and table cells.
async function assertNoOverflow(page, width, label) {
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, label + ': page scrolls sideways');
    const spill = await page.evaluate(() => [...document.querySelectorAll(':is(.list-field, .map-field)')].flatMap(field => {
        const box = field.getBoundingClientRect();
        return [...field.querySelectorAll('*')].filter(node => node.getBoundingClientRect().right > box.right + 0.5)
            .map(node => field.closest('[id]').id + ' ' + (node.className.baseVal ?? node.className));
    }));
    assert.deepEqual(spill, [], label + ': editor content spills');
}

// Fails when the text of a key select or a value input is wider than the space inside it.
// At 320 px the label column leaves label-column value inputs 130 px of text, as for any text input there; W13 and T0375 cover it.
async function assertTextFits(page, label, width) {
    const skip = width <= 320 ? '#editors-form input.map-field__value' : ':not(*)';
    const clipped = await page.evaluate(skip => [...document.querySelectorAll('select.map-field__key, input.map-field__value')].filter(control => !control.matches(skip)).filter(control => {
        const text = control.matches('select') ? control.selectedOptions[0].textContent : control.value;
        if (!text) {
            return false;
        }
        const probe = document.createElement('span');
        probe.style.font = getComputedStyle(control).font;
        probe.style.position = 'absolute';
        probe.style.whiteSpace = 'pre';
        probe.textContent = text;
        document.body.append(probe);
        const style = getComputedStyle(control);
        const room = control.clientWidth - parseFloat(style.paddingInlineStart) - parseFloat(style.paddingInlineEnd);
        const fits = probe.getBoundingClientRect().width <= room;
        probe.remove();
        return !fits;
    }).map(control => control.closest('[id]').id + ' ' + (control.value)), skip);
    assert.deepEqual(clipped, [], label + ': control text clips');
}

// The harness panel refreshes one task after each event, so reads wait for it.
const panel = async page => {
    await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 0)));
    return page.locator('#wireframe-value').innerText();
};
const lineOf = async (page, prefix) => JSON.parse((await panel(page))
    .split('\n').find(line => line.startsWith(prefix + ': ')).slice(prefix.length + 2));
const read = (page, key) => lineOf(page, 'form ' + key);
const changes = async page => Number((await panel(page)).match(/form change events: (\d+)/)[1]);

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

                // Empty start: muted lines and empty values without an error key.
                await page.goto(url(theme, 'empty'));
                assert.ok(await form.getByText('No roots; any directory is accepted.').isVisible());
                assert.ok(await form.getByText('No agent limits; work-max-usage applies.').isVisible());
                assert.deepEqual(await read(page, 'server-project-roots'), { value: [], edited: false });
                assert.deepEqual(await read(page, 'work-agent-max-usage'), { value: {}, edited: false });
                await assertNoOverflow(page, width, label + ' empty');
                await page.screenshot({ path: path.join(shots, `wireframe-empty-${width}-${theme}.png`), fullPage: true });

                // Read-only start: no edit controls, text clear of row ends, map values ending with list rows.
                await page.goto(url(theme, 'readonly'));
                assert.equal(await page.locator('.list-field__add, .map-field > .button, .list-field .icon-button, .map-field .icon-button').count(), 0);
                assert.equal(await page.locator('.map-field__value:not([readonly])').count(), 0);
                assert.ok(await page.getByRole('button', { name: 'Save' }).isDisabled());
                assert.ok(await form.getByText('old-agent is not a configured agent; plan keeps its value.').isVisible());
                const edges = await page.evaluate(() => {
                    const row = document.querySelector('#editors-form .list-field__item');
                    const text = row.querySelector('.list-field__text');
                    const value = document.querySelector('#editors-form .map-field__value');
                    return { gap: row.getBoundingClientRect().right - text.getBoundingClientRect().right, rowEnd: row.getBoundingClientRect().right, valueEnd: value.getBoundingClientRect().right };
                });
                assert.ok(edges.gap >= 12, label + ': read-only text touches its row end, gap ' + edges.gap);
                assert.ok(Math.abs(edges.rowEnd - edges.valueEnd) <= 0.5, label + ': read-only value ends at ' + edges.valueEnd + ', rows at ' + edges.rowEnd);
                await assertNoOverflow(page, width, label + ' read-only');
                await page.screenshot({ path: path.join(shots, `wireframe-readonly-${width}-${theme}.png`), fullPage: true });

                // Filled start.
                await page.goto(url(theme, 'filled'));
                assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme);
                await assertNoOverflow(page, width, label + ' filled');
                await assertTextFits(page, label + ' filled', width);

                // The table copies plan's nowrap cells, and the editors still wrap.
                assert.equal(await page.locator('.wireframe-table td').first().evaluate(node => getComputedStyle(node).whiteSpace), 'nowrap');
                assert.equal(await page.locator('.wireframe-table .list-field__text').first().evaluate(node => getComputedStyle(node).whiteSpace), 'normal');

                // Groups are described by their hint and help.
                const described = await page.evaluate(() => [...document.querySelectorAll('#editors-form [role="group"]')].map(group =>
                    group.getAttribute('aria-describedby').split(' ').every(id => document.getElementById(id))));
                assert.deepEqual(described, [true, true, true, true]);

                // Label column: each label's first line sits level with the first text line of its editor.
                if (width === 1280) {
                    const offsets = await page.evaluate(() => [...document.querySelectorAll('#editors-form .field')].map(field => {
                        const labelBox = field.querySelector('.field__label');
                        const first = field.querySelector('.list-field__text, .map-field__key, .list-field__empty, .map-field__empty:not([hidden])');
                        const style = getComputedStyle(first);
                        const top = first.getBoundingClientRect().top + parseFloat(style.paddingBlockStart) + parseFloat(style.borderBlockStartWidth);
                        return Math.abs(top - labelBox.getBoundingClientRect().top - parseFloat(getComputedStyle(labelBox).paddingBlockStart));
                    }));
                    assert.ok(offsets.every(offset => offset <= 1), label + ': label offsets ' + offsets);
                }

                // Help toggle opens and closes its help.
                const helpToggle = form.getByRole('button', { name: 'Help for Agent usage limits' });
                await helpToggle.click();
                assert.ok(await form.getByText('Quota usage limits per agent that override work-max-usage.').isVisible());
                await assertNoOverflow(page, width, label + ' help open');
                await helpToggle.click();

                // List: remove hover differs from its row; typing in the add input raises no form change.
                const removeTools = form.getByRole('button', { name: 'Remove /srv/example-team/tools', exact: true });
                await removeTools.hover();
                const grounds = await removeTools.evaluate(node => [getComputedStyle(node).backgroundColor, getComputedStyle(node.parentElement).backgroundColor]);
                assert.notEqual(grounds[0], grounds[1], label + ': remove hover matches its row');
                const roots = form.getByRole('textbox', { name: 'New project root' });
                let before = await changes(page);
                await roots.fill('/tmp/typed');
                await roots.blur();
                assert.equal(await changes(page), before, label + ': add input leaked a change');
                assert.equal((await read(page, 'server-project-roots')).error, 'Add or clear the new project root.');
                await roots.focus();
                await roots.fill('');

                // List: duplicates compare exactly for paths and without case for origins; Escape; remove focus.
                await roots.fill('/srv/example-team/tools');
                await roots.press('Enter');
                assert.ok(await form.getByText('“/srv/example-team/tools” is already in the list.').isVisible());
                await roots.fill('/srv/Example-Team/tools');
                before = await changes(page);
                await roots.press('Enter');
                assert.equal(await changes(page), before + 1, label + ': one change per add');
                await roots.fill('/tmp/discard-me');
                await roots.press('Escape');
                assert.equal(await roots.inputValue(), '');
                await removeTools.click();
                assert.ok(await form.getByRole('button', { name: 'Remove /srv/Example-Team/tools', exact: true }).evaluate(node => node === document.activeElement));
                assert.deepEqual(await read(page, 'server-project-roots'), {
                    value: ['/srv/example-team/repositories/modernization-reference-software-options/checkouts', '/srv/Example-Team/tools'], edited: true
                });
                const origins = form.getByRole('textbox', { name: 'New origin' });
                await origins.fill('HTTPS://INTRANET.EXAMPLE.COM:8443');
                await origins.press('Enter');
                assert.ok(await form.getByText('is already in the list.').isVisible());
                await origins.fill('https://example.com/path');
                await origins.press('Enter');
                assert.ok(await form.getByText('Enter an origin such as https://example.com, without a path.').isVisible());
                await origins.fill('');

                // Map: aliases and case variants resolve to their agent; unknown keys keep their option.
                const limits = form.getByRole('group', { name: 'Agent usage limits' });
                const modelsGroup = form.getByRole('group', { name: 'Agent default models' });
                assert.equal(await limits.getByRole('combobox', { name: 'Agent 1' }).inputValue(), 'antigravity');
                assert.ok(await form.getByText('Stored as gemini, a name of antigravity.').isVisible());
                assert.equal(await limits.getByRole('combobox', { name: 'Agent 2' }).inputValue(), 'codex');
                assert.deepEqual(await limits.getByRole('combobox', { name: 'Agent 2' }).locator('option').allInnerTexts(), ['claude-code', 'codex', 'copilot']);
                assert.ok(await form.getByText('old-agent is not a configured agent; plan keeps its value until you remove it.').isVisible());
                assert.deepEqual(await limits.getByRole('combobox', { name: 'Agent 3' }).locator('option').allInnerTexts(), ['old-agent', 'claude-code', 'copilot']);
                assert.deepEqual(await read(page, 'work-agent-max-usage'), { value: { gemini: 'week=80%', Codex: '100%', 'old-agent': '90%' }, edited: false });

                // Map: one change per remove, add and key change; new rows are validated with plan's grammar.
                before = await changes(page);
                await limits.getByRole('button', { name: 'Remove codex' }).click();
                await limits.getByRole('button', { name: 'Add agent' }).click();
                const added = limits.getByRole('combobox', { name: 'Agent 3' });
                assert.ok(await added.evaluate(node => node === document.activeElement));
                assert.equal(await added.inputValue(), 'claude-code');
                await added.selectOption('codex');
                assert.equal(await changes(page), before + 3, label + ': one change per edit');
                assert.equal((await read(page, 'work-agent-max-usage')).error, 'Enter a usage limit for codex.');
                const codex = limits.getByRole('textbox', { name: 'Usage limit for codex' });
                for (const [text, accepted] of [['80', true], ['0.8', true], ['week=80%, 90%', true], ['1.5d=80%', true], ['Week=80%', true], ['5h = 90%', true],
                    ['foo=80%', false], ['101%', false], ['eighty', false], ['5h=90%,5h=80%', false]]) {
                    await codex.fill(text);
                    await codex.blur();
                    assert.equal('error' in (await read(page, 'work-agent-max-usage')), !accepted, label + ': limit ' + text);
                }
                await codex.fill('100%');
                await codex.blur();
                const usage = await read(page, 'work-agent-max-usage');
                assert.deepEqual(Object.keys(usage.value), ['gemini', 'codex', 'old-agent']);
                assert.equal('error' in usage, false);

                // Escape restores a value; a server error lands on its row and takes focus.
                const antigravity = limits.getByRole('textbox', { name: 'Usage limit for antigravity' });
                await antigravity.focus();
                await antigravity.fill('50%');
                await antigravity.press('Escape');
                assert.equal(await antigravity.inputValue(), 'week=80%');
                await page.getByRole('button', { name: 'Server rejects codex' }).click();
                assert.ok(await form.getByText('The server refused this limit for codex.').isVisible());
                assert.ok(await codex.evaluate(node => node === document.activeElement));
                await codex.fill('90%');
                const afterServer = await read(page, 'work-agent-max-usage');
                assert.equal('error' in afterServer, false, label + ': ' + JSON.stringify(afterServer));

                // Save reports a blank new row and focuses it; Add disables when every agent has a row.
                const models = modelsGroup.getByRole('button', { name: 'Add agent' });
                await models.click();
                await models.click();
                assert.ok(await models.isDisabled());
                await page.getByRole('button', { name: 'Save' }).click();
                assert.ok(await page.evaluate(() => document.activeElement.getAttribute('aria-invalid') === 'true'));
                assert.ok(await form.getByText('Enter a model for antigravity.').isVisible());

                // Form data carries each editor's JSON value through its hidden input.
                const data = await lineOf(page, 'form data');
                assert.deepEqual(JSON.parse(data['work-agent-default-models']), { 'claude-code': 'claude-sonnet-4-5', codex: 'gpt-5', antigravity: '', copilot: '' });

                // Modernize: a choices list and a map whose Add fills a default value.
                const modernize = page.locator('#modernize-form');
                await modernize.getByRole('combobox', { name: 'New copybook library' }).selectOption('copybooks/shared');
                await modernize.getByRole('button', { name: 'Add copybook library' }).click();
                assert.deepEqual((await lineOf(page, 'modernize source-copybook-libraries')).value, ['copybooks', 'copybooks/shared']);
                await modernize.getByRole('button', { name: 'Add program' }).click();
                assert.deepEqual(await lineOf(page, 'modernize naming-programs'), { value: { 'CUST-MAINT': 'CustMaint', 'PAYROLL-RUN': 'PayrollRun' }, edited: true });

                await assertNoOverflow(page, width, label + ' edited');
                await assertTextFits(page, label + ' edited', width);
                await page.screenshot({ path: path.join(shots, `wireframe-filled-${width}-${theme}.png`), fullPage: true });

                // Table: the frame stays inside the page and help rows open.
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
