// Checks the T0368 wireframe at 1280, 390 and 320 px in light and dark, and at 390 and 320 px with 200% text, and saves screenshots beside this script.
// Run from the task worktree: node {{companion-dir}}/preview.cjs
// The page is served over http from the worktree, so the pickers load the real chip combo module; one run opens it as a file.
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd()] }));
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const shots = __dirname;
const root = process.cwd();
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };
const server = http.createServer((request, response) => {
    const file = path.join(root, decodeURIComponent(new URL(request.url, 'http://x').pathname));
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        response.writeHead(404).end();
        return;
    }
    response.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' }).end(fs.readFileSync(file));
});
let base = '';
const url = (theme, start) => base + '/docs/design/ui-wireframes.html?theme=' + theme + '&start=' + start + '#wf-list-map';
const fileUrl = (theme, start) => 'file://' + root + '/docs/design/ui-wireframes.html?theme=' + theme + '&start=' + start + '#wf-list-map';
const REM = 16;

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

// Fails when two cells of one table row, or two parts of one editor row, overlap.
async function assertNoOverlap(page, label) {
    const overlaps = await page.evaluate(() => {
        const hit = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
        // Table rows compare what their cells hold, since content can spill out of a fixed-height cell.
        const cells = [...document.querySelectorAll('#wf-list-map-table tbody > tr')].map(row => [...row.querySelectorAll(':scope > td > *')]);
        const rows = [...document.querySelectorAll('.map-field__row, .list-field__item, .list-field__add')].map(row => [...row.children]);
        const groups = [...cells, ...rows].map(parts => parts.filter(node => node.getClientRects().length && !node.matches('datalist, input[type=hidden]')));
        return groups.flatMap(parts => parts.flatMap((part, at) => parts.slice(at + 1)
            .filter(other => hit(part.getBoundingClientRect(), other.getBoundingClientRect()))
            .map(other => (part.className || part.tagName) + ' / ' + (other.className || other.tagName))));
    });
    assert.deepEqual(overlaps, [], label + ': parts overlap');
}

// Fails when the text of a key select or a value input is wider than the space inside it.
// fitColumnLabels stacks label-column fields whose label does not fit, so no width skips an input.
async function assertTextFits(page, label) {
    const skip = ':not(*)';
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
    return page.locator('#wf-list-map-value').innerText();
};
const lineOf = async (page, prefix) => JSON.parse((await panel(page))
    .split('\n').find(line => line.startsWith(prefix + ': ')).slice(prefix.length + 2));
const read = (page, key) => lineOf(page, 'form ' + key);
const changes = async page => Number((await panel(page)).match(/form change events: (\d+)/)[1]);

// Fails when the settings frame scrolls sideways, or shows the wrong layout for its width: cards below 40rem.
async function assertTableLayout(page, label) {
    const state = await page.locator('.wf-list-map-table').evaluate(node => ({
        width: node.clientWidth, scroll: node.scrollWidth, cards: node.classList.contains('wf-list-map-table--cards'),
        narrow: [...node.querySelectorAll('.wf-list-map-value-cell > :is(.list-field, .map-field)')]
            .filter(editor => editor.getBoundingClientRect().width < editor.parentElement.getBoundingClientRect().width - 40)
            .map(editor => editor.parentElement.parentElement.querySelector('code').textContent),
        labels: [...node.querySelectorAll('tbody > tr > td[data-label]')]
            .filter(cell => cell.getClientRects().length).map(cell => getComputedStyle(cell, '::before').content)
    }));
    assert.ok(state.scroll <= state.width, label + ': table frame scrolls sideways ' + state.scroll + ' > ' + state.width);
    if (state.width < 40 * REM) {
        assert.ok(state.cards, label + ': no cards at frame width ' + state.width);
    }
    if (state.cards) {
        assert.deepEqual([...new Set(state.labels)], ['"Value"', '"Context"'], label + ': card labels ' + state.labels);
        assert.deepEqual(state.narrow, [], label + ': card editors narrower than their card');
    }
    else {
        assert.ok(state.labels.every(content => content === 'none' || content === 'normal'), label + ': table cells show card labels');
    }
    return state;
}

// Checks the plan New Task and Edit Task pickers, composed from the real chip combo over http.
async function checkPickers(page, label) {
    const pickers = page.locator('#wf-list-map-pickers');
    const needs = pickers.getByRole('combobox', { name: 'Needs' });
    const agents = pickers.getByRole('combobox', { name: 'Agents' });
    const models = pickers.getByRole('combobox', { name: 'Agent models' });
    assert.deepEqual((await lineOf(page, 'pickers needs')).value, ['support.webapp#T0367']);
    assert.deepEqual((await lineOf(page, 'pickers agents')).value, ['claude-code', 'codex']);
    assert.deepEqual((await lineOf(page, 'pickers models')).value, { 'claude-code': 'claude-opus-4-1' });
    assert.ok(await pickers.getByText('T0367 Add a sortable and filterable table', { exact: false }).first().isVisible(), label + ': chip shows the task label');

    // Needs: async, labeled candidates narrow as you type; the edited task never offers itself.
    await needs.fill('T01');
    assert.ok(await pickers.getByText('Loading tasks…').isVisible(), label + ': no loading line');
    const option = pickers.getByRole('option', { name: /T0102 Draw the review queue/ });
    await option.waitFor();
    assert.equal(await pickers.getByRole('option', { name: /T0104/ }).count(), 0, label + ': the task offers itself');
    await needs.fill('T0102');
    await pickers.getByRole('option', { name: /T0102 Draw/ }).waitFor();
    await needs.press('Enter');
    assert.deepEqual((await lineOf(page, 'pickers needs')).value, ['support.webapp#T0367', 'T0102']);
    await needs.fill('modernize');
    await pickers.getByRole('option', { name: /modernize\.server#T0201/ }).waitFor();
    await pickers.getByRole('option', { name: /modernize\.server#T0201/ }).click();
    assert.equal((await lineOf(page, 'pickers needs')).value.length, 3);

    // Agents: stacked chips move with Move up and Move down, and the move is announced.
    await pickers.getByRole('button', { name: 'Move codex up' }).click();
    assert.deepEqual((await lineOf(page, 'pickers agents')).value, ['codex', 'claude-code']);
    // The shared live region sets its text 100 ms after clearing it, so the check waits for the message.
    await page.getByText('codex moved to 1 of 2').waitFor({ state: 'attached', timeout: 2000 });

    // Models: one combo box of agent and model pairs; an agent with a model offers no other pair.
    await models.fill('claude');
    await page.waitForTimeout(50);
    assert.equal(await pickers.getByRole('option').count(), 0, label + ': claude-code offers a second model');
    await models.fill('gpt');
    await pickers.getByRole('option', { name: /codex gpt-5-codex/ }).waitFor();
    await models.press('ArrowDown');
    assert.equal((await lineOf(page, 'pickers models')).value.codex, undefined, label + ': ArrowDown added a model');
    await models.press('Enter');
    assert.deepEqual((await lineOf(page, 'pickers models')).value, { 'claude-code': 'claude-opus-4-1', codex: 'gpt-5-codex' });

    // Removing an agent that still has a model flags the models field.
    await pickers.getByRole('button', { name: 'Remove codex', exact: true }).click();
    assert.equal((await lineOf(page, 'pickers models')).error, 'codex is not in Agents: add it there or remove its model.');
    assert.ok(await pickers.getByText('codex is not in Agents: add it there or remove its model.').isVisible(), label + ': models error hidden');
}

(async () => {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    base = 'http://127.0.0.1:' + server.address().port;
    const browser = await chromium.launch();
    try {
        // Opened as a file, the pickers are drawn from the same data, and say that typing needs http.
        {
            const page = await browser.newPage({ viewport: { width: 390, height: 900 } });
            const errors = [];
            page.on('pageerror', e => errors.push(e.message));
            page.on('console', m => { if (m.type() === 'error') { errors.push(m.text()); } });
            await page.goto(fileUrl('light', 'filled'));
            const pickers = page.locator('#wf-list-map-pickers');
            assert.ok(await pickers.getByText('Opened as a file, the pickers are drawn: serve the page over http to type in them.').isVisible());
            assert.equal(await pickers.locator('.chip-combo__chip').count(), 4);
            assert.ok(await pickers.getByRole('button', { name: 'Move codex up' }).isVisible());
            await page.screenshot({ path: path.join(shots, 'wireframe-pickers-file-390-light.png'), fullPage: true });
            assert.deepEqual(errors, []);
            await page.close();
            console.log('file 390 light passed');
        }

        // The settings table: one layout per frame width, from 560 to 1100 px viewports, with text spacing too.
        {
            const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
            await page.goto(url('light', 'filled'));
            for (let width = 560; width <= 1100; width += 20) {
                await page.setViewportSize({ width, height: 900 });
                await assertTableLayout(page, 'sweep ' + width);
            }
            await page.addStyleTag({ content: '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-block-end: 2em !important; }' });
            for (let width = 560; width <= 1100; width += 20) {
                await page.setViewportSize({ width, height: 900 });
                await assertTableLayout(page, 'sweep spacing ' + width);
            }
            // A long help text wraps inside its help row at 1280 px.
            await page.setViewportSize({ width: 1280, height: 900 });
            await page.getByRole('button', { name: 'Help for work-agent-max-usage' }).click();
            await page.locator('#wf-list-map-table-work-agent-max-usage-help').evaluate(cell => {
                cell.textContent = 'Quota usage limits per agent that override work-max-usage. '.repeat(4);
            });
            const help = await page.locator('#wf-list-map-table-work-agent-max-usage-help').evaluate(cell => getComputedStyle(cell).whiteSpace);
            assert.equal(help, 'normal', 'help rows keep nowrap');
            await assertTableLayout(page, 'long help 1280');
            await page.screenshot({ path: path.join(shots, 'wireframe-table-long-help-1280-light.png'), fullPage: false });
            await page.close();
            console.log('table sweep passed');
        }

        // 200% text, as a browser text-size setting: no page scroll, every control inside the viewport, parts apart, labels whole.
        for (const width of [390, 320]) {
            for (const theme of ['light', 'dark']) {
                const page = await browser.newPage({ viewport: { width, height: 900 } });
                const errors = [];
                page.on('pageerror', e => errors.push(e.message));
                page.on('requestfailed', r => errors.push('failed ' + r.url()));
                page.on('console', m => { if (m.type() === 'error') { errors.push(m.text()); } });
                const label = width + ' ' + theme + ' 200% text';
                await page.goto(url(theme, 'filled'));
                await page.locator('#wf-list-map-pickers .chip-combo').first().waitFor();
                await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
                await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
                await assertNoOverflow(page, width, label);
                await assertNoOverlap(page, label);
                await assertTableLayout(page, label);
                const outside = await page.evaluate(width => [...document.querySelectorAll('#wf-list-map :is(button, select, input:not([type=hidden]))')]
                    .filter(control => control.getClientRects().length && control.getBoundingClientRect().right > width + 0.5)
                    .map(control => control.getAttribute('aria-label') || control.textContent), width);
                assert.deepEqual(outside, [], label + ': controls outside the viewport');
                const besideOrAbove = await page.locator('#wf-list-map-form').evaluate(form => [...form.querySelectorAll(':scope > .field')].filter(field => {
                    const name = field.querySelector(':scope > .field__label').getBoundingClientRect();
                    const editor = field.querySelector(':scope > :is(.list-field, .map-field)').getBoundingClientRect();
                    return name.bottom > editor.top + 0.5 && name.right > editor.left + 0.5;
                }).map(field => field.querySelector('.field__label').textContent));
                assert.deepEqual(besideOrAbove, [], label + ': labels overlap their editors');
                // Every help toggle opens its help inside the viewport, and the pickers' Needs list opens under its input.
                for (const toggle of await page.locator('#wf-list-map-form .field__help-toggle').all()) {
                    await toggle.click();
                    const help = await page.locator('#' + await toggle.getAttribute('aria-controls')).boundingBox();
                    assert.ok(help && help.x >= 0 && help.x + help.width <= width + 0.5, label + ': help outside the viewport');
                }
                await checkPickers(page, label);
                await page.screenshot({ path: path.join(shots, `wireframe-filled-${width}-${theme}-text200.png`), fullPage: true });
                assert.deepEqual(errors, []);
                console.log(label, 'passed');
                await page.close();
            }
        }

        for (const width of [1280, 390, 320]) {
            for (const theme of ['light', 'dark']) {
                const page = await browser.newPage({ viewport: { width, height: 900 } });
                const errors = [];
                page.on('pageerror', e => errors.push(e.message));
                page.on('requestfailed', r => errors.push('failed ' + r.url()));
                page.on('console', m => { if (m.type() === 'error') { errors.push(m.text()); } });
                const label = width + ' ' + theme;
                const form = page.locator('#wf-list-map-form');

                // Empty start: muted lines and empty values without an error key.
                await page.goto(url(theme, 'empty'));
                assert.ok(await form.getByText('No roots; any directory is accepted.').isVisible());
                assert.ok(await form.getByText('No agent limits; work-max-usage applies.').isVisible());
                assert.deepEqual(await read(page, 'server-project-roots'), { value: [], edited: false });
                assert.deepEqual(await read(page, 'work-agent-max-usage'), { value: {}, edited: false });
                await page.locator('#wf-list-map-pickers .chip-combo').first().waitFor();
                assert.deepEqual(await lineOf(page, 'pickers needs'), { value: [] });
                assert.deepEqual(await lineOf(page, 'pickers models'), { value: {} });
                await assertNoOverflow(page, width, label + ' empty');
                await assertNoOverlap(page, label + ' empty');
                await page.screenshot({ path: path.join(shots, `wireframe-empty-${width}-${theme}.png`), fullPage: true });

                // Read-only start: no edit controls, text clear of row ends, map values wrapping and ending with list rows.
                await page.goto(url(theme, 'readonly'));
                assert.equal(await page.locator('.list-field__add, .map-field > .button, .list-field .icon-button, .map-field .icon-button').count(), 0);
                assert.equal(await page.locator('.map-field__value:not(.map-field__value-text)').count(), 0);
                assert.equal(await page.locator('.map-field__value-text').evaluateAll(nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1).length), 0);
                assert.ok(await page.getByRole('button', { name: 'Save' }).isDisabled());
                await page.locator('#wf-list-map-pickers .chip-combo').first().waitFor();
                assert.equal(await page.locator('#wf-list-map-pickers').getByRole('combobox').count(), 0, label + ': read-only pickers keep inputs');
                assert.equal(await page.locator('#wf-list-map-pickers .chip-combo__chip button').count(), 0, label + ': read-only chips keep buttons');
                assert.equal(await page.locator('#wf-list-map-pickers .chip-combo__chip').count(), 4);
                assert.ok(await form.getByText('old-agent is not a configured agent; plan keeps its value.').isVisible());
                const edges = await page.evaluate(() => {
                    const row = document.querySelector('#wf-list-map-form .list-field__item');
                    const text = row.querySelector('.list-field__text');
                    const value = document.querySelector('#wf-list-map-form .map-field__value');
                    return { gap: row.getBoundingClientRect().right - text.getBoundingClientRect().right, rowEnd: row.getBoundingClientRect().right, valueEnd: value.getBoundingClientRect().right };
                });
                assert.ok(edges.gap >= 12, label + ': read-only text touches its row end, gap ' + edges.gap);
                assert.ok(Math.abs(edges.rowEnd - edges.valueEnd) <= 0.5, label + ': read-only value ends at ' + edges.valueEnd + ', rows at ' + edges.rowEnd);
                await assertNoOverflow(page, width, label + ' read-only');
                await assertNoOverlap(page, label + ' read-only');
                await page.screenshot({ path: path.join(shots, `wireframe-readonly-${width}-${theme}.png`), fullPage: true });

                // Filled start.
                await page.goto(url(theme, 'filled'));
                assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme);
                await assertNoOverflow(page, width, label + ' filled');
                await assertNoOverlap(page, label + ' filled');
                await assertTextFits(page, label + ' filled');

                // Paths and origins offer break chances after / . : and -, so they never break mid-word first.
                const chances = await page.locator('#wf-list-map-form .list-field__text').first().evaluate(node => [node.querySelectorAll('wbr').length, node.textContent]);
                assert.ok(chances[0] >= 6, label + ': break chances ' + chances);
                assert.equal(chances[1], '/srv/example-team/repositories/modernization-reference-software-options/checkouts');

                await checkPickers(page, label);
                await page.goto(url(theme, 'filled'));

                // Each screen script keeps its names in its own scope.
                assert.ok(await page.evaluate(() => ['theme', 'start', 'params', 'body', 'fields'].every(name => !(name in window))), label + ': names leak');

                // The table copies plan's nowrap cells on wide frames, and the editors still wrap.
                if (width === 1280) {
                    assert.equal(await page.locator('.wf-list-map-table td').first().evaluate(node => getComputedStyle(node).whiteSpace), 'nowrap');
                }
                assert.equal(await page.locator('.wf-list-map-table .list-field__text').first().evaluate(node => getComputedStyle(node).whiteSpace), 'normal');

                // Groups are described by their hint and help.
                const described = await page.evaluate(() => [...document.querySelectorAll('#wf-list-map-form [role="group"]')].map(group =>
                    group.getAttribute('aria-describedby').split(' ').every(id => document.getElementById(id))));
                assert.deepEqual(described, [true, true, true, true]);

                // Label column: each label's first line sits level with the first text line of its editor.
                if (width === 1280) {
                    const offsets = await page.evaluate(() => [...document.querySelectorAll('#wf-list-map-form .field')].map(field => {
                        const labelBox = field.querySelector('.field__label');
                        const first = field.querySelector('.list-field__add > .field__control, .list-field__text, .map-field__key, .list-field__empty, .map-field__empty:not([hidden])');
                        const style = getComputedStyle(first);
                        const top = first.getBoundingClientRect().top + parseFloat(style.paddingBlockStart) + parseFloat(style.borderBlockStartWidth);
                        return Math.abs(top - labelBox.getBoundingClientRect().top - parseFloat(getComputedStyle(labelBox).paddingBlockStart));
                    }));
                    assert.ok(offsets.every(offset => offset <= 1), label + ': label offsets ' + offsets);
                }

                // Help toggle opens and closes its help.
                const helpToggle = form.getByRole('button', { name: 'Help for Agent usage limits' });
                await helpToggle.click();
                assert.ok(await form.locator('.field__help').getByText('Quota usage limits per agent that override work-max-usage.').isVisible());
                await assertNoOverflow(page, width, label + ' help open');
                await helpToggle.click();

                // List: remove hover differs from its row; typing in the add input raises no form change.
                const removeTools = form.getByRole('button', { name: 'Remove /srv/example-team/tools', exact: true });
                await removeTools.hover();
                const grounds = await removeTools.evaluate(node => [getComputedStyle(node).backgroundColor, getComputedStyle(node.closest('.list-field__item')).backgroundColor]);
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

                // Map: unknown keys keep their option; each select lists its own key and the unused ones.
                const limits = form.getByRole('group', { name: 'Agent usage limits' });
                const modelsGroup = form.getByRole('group', { name: 'Agent default models' });
                assert.deepEqual(await limits.getByRole('combobox', { name: 'Agent 2' }).locator('option').allInnerTexts(), ['claude-code', 'codex', 'copilot', 'dummy']);
                assert.ok(await form.getByText('old-agent is not a configured agent; plan keeps its value until you remove it.').isVisible());
                assert.deepEqual(await limits.getByRole('combobox', { name: 'Agent 3' }).locator('option').allInnerTexts(), ['old-agent', 'claude-code', 'copilot', 'dummy']);
                assert.deepEqual(await read(page, 'work-agent-max-usage'), { value: { antigravity: 'week=80%', codex: '100%', 'old-agent': '90%' }, edited: false });

                // Map: aliases and case variants resolve to their agent in default models, which keeps stored spellings.
                assert.equal(await modelsGroup.getByRole('combobox', { name: 'Agent 2' }).inputValue(), 'antigravity');
                assert.ok(await modelsGroup.getByText('Stored as gemini, a name of antigravity.').isVisible());
                assert.equal(await modelsGroup.getByRole('combobox', { name: 'Agent 3' }).inputValue(), 'codex');
                assert.ok(await modelsGroup.getByText('Stored as Codex.').isVisible());
                assert.deepEqual(await modelsGroup.locator('datalist').first().locator('option').evaluateAll(nodes => nodes.map(node => node.value)),
                    ['claude-sonnet-4-5', 'claude-opus-4-1']);

                // Map: below 16rem, rows are divided, and each remove button ends inside its own row.
                const narrow = await limits.evaluate(group => {
                    const rows = [...group.querySelectorAll('.map-field__row')];
                    return { width: group.getBoundingClientRect().width, divided: rows.slice(1).every(row => parseFloat(getComputedStyle(row).borderBlockStartWidth) > 0),
                        contained: rows.every((row, at) => !rows[at + 1] || row.querySelector('.icon-button').getBoundingClientRect().bottom <= rows[at + 1].getBoundingClientRect().top) };
                });
                assert.ok(narrow.contained, label + ': remove leaves its row');
                if (narrow.width < 256) {
                    assert.ok(narrow.divided, label + ': narrow rows have no dividers');
                }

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
                    ['foo=80%', false], ['101%', false], ['eighty', false], ['5h=90%,5h=80%', false], ['0.5m=80%', false], ['1.5m=80%', true]]) {
                    await codex.fill(text);
                    await codex.blur();
                    assert.equal('error' in (await read(page, 'work-agent-max-usage')), !accepted, label + ': limit ' + text);
                }
                await codex.fill('100%');
                await codex.blur();
                const usage = await read(page, 'work-agent-max-usage');
                assert.deepEqual(usage, { value: { antigravity: 'week=80%', codex: '100%', 'old-agent': '90%' }, edited: false });

                // Escape restores a value without a form change; a server error lands on its row and takes focus.
                const antigravity = limits.getByRole('textbox', { name: 'Usage limit for antigravity' });
                before = await changes(page);
                await antigravity.focus();
                await antigravity.fill('50%');
                await antigravity.press('Escape');
                assert.equal(await antigravity.inputValue(), 'week=80%');
                assert.equal(await changes(page), before, label + ': Escape raised a change');
                await page.getByRole('button', { name: 'Server rejects codex' }).click();
                assert.ok(await form.getByText('The server refused this limit for codex.').isVisible());
                assert.ok(await codex.evaluate(node => node === document.activeElement));
                await codex.fill('90%');
                const afterServer = await read(page, 'work-agent-max-usage');
                assert.equal('error' in afterServer, false, label + ': ' + JSON.stringify(afterServer));

                // A server error without a matching row shows in the view banner.
                await page.getByRole('button', { name: 'Server error without a row' }).click();
                assert.ok(await page.getByRole('alert').filter({ hasText: "Invalid work_agent_max_usage entry for 'copilot': empty quota limit" }).isVisible());
                assert.ok(await page.locator('#wf-list-map-form-banner').evaluate(node => node === document.activeElement), label + ': banner not focused');
                await assertNoOverflow(page, width, label + ' banner');

                // Save reports blank new rows and focuses the first; Add disables when every agent has a row.
                const models = modelsGroup.getByRole('button', { name: 'Add agent' });
                await models.click();
                await models.click();
                assert.ok(await models.isDisabled());
                await page.getByRole('button', { name: 'Save' }).click();
                assert.ok(await page.evaluate(() => document.activeElement.getAttribute('aria-invalid') === 'true'));
                assert.ok(await form.getByText('Enter a model for copilot.').isVisible());

                // Form data carries each editor's JSON value through its hidden input.
                const data = await lineOf(page, 'form data');
                assert.deepEqual(JSON.parse(data['work-agent-default-models']), { 'claude-code': 'claude-sonnet-4-5', gemini: 'gemini-2.5-pro', Codex: 'gpt-5', copilot: '', dummy: '' });

                // List: the end remove button keeps its focus glow inside its row.
                const glow = await form.locator('.list-field__item .icon-button').first().evaluate(node => {
                    node.classList.add('is-focus');
                    const shadow = getComputedStyle(node).boxShadow;
                    node.classList.remove('is-focus');
                    return shadow;
                });
                assert.ok(glow.includes('inset'), label + ': remove focus glow is not inset');

                // Modernize: a choices list and a map whose Add fills a default value.
                const modernize = page.locator('#wf-list-map-modernize-form');
                await modernize.getByRole('combobox', { name: 'New copybook library' }).selectOption('copybooks/shared');
                await modernize.getByRole('button', { name: 'Add copybook library' }).click();
                assert.deepEqual((await lineOf(page, 'modernize source-copybook-libraries')).value, ['copybooks', 'old/removed-folder', 'copybooks/shared']);
                await modernize.getByRole('button', { name: 'Remove old/removed-folder' }).click();
                assert.ok((await modernize.getByRole('combobox', { name: 'New copybook library' }).locator('option').allInnerTexts()).includes('old/removed-folder'));
                await modernize.getByRole('button', { name: 'Add program' }).click();
                assert.deepEqual(await lineOf(page, 'modernize naming-programs'), { value: { 'CUST-MAINT': 'CustMaint', 'PAYROLL-RUN': 'PayrollRun' }, edited: true });

                await assertNoOverflow(page, width, label + ' edited');
                await assertNoOverlap(page, label + ' edited');
                await assertTextFits(page, label + ' edited');
                await page.screenshot({ path: path.join(shots, `wireframe-filled-${width}-${theme}.png`), fullPage: true });

                // Table: the frame stays inside the page; on phones it shows cards, so nothing scrolls inside it.
                const frame = await page.locator('.wf-list-map-table').boundingBox();
                assert.ok(frame.x + frame.width <= width + 0.5, label + ': table frame wider than the page');
                await assertTableLayout(page, label + ' edited');
                const outside = await page.locator('.wf-list-map-table').evaluate(node => {
                    const box = node.getBoundingClientRect();
                    return [...node.querySelectorAll('button, select, input:not([type=hidden])')]
                        .filter(control => control.getClientRects().length && (control.getBoundingClientRect().right > box.right + 0.5 || control.getBoundingClientRect().left < box.left - 0.5))
                        .map(control => control.getAttribute('aria-label') || control.textContent);
                });
                assert.deepEqual(outside, [], label + ': table controls outside the frame');
                await page.getByRole('button', { name: 'Help for work-agent-max-usage' }).click();
                assert.ok(await page.locator('#wf-list-map-table-work-agent-max-usage-help').isVisible());

                assert.deepEqual(errors, []);
                console.log(label, 'passed');
                await page.close();
            }
        }
    }
    finally {
        await browser.close();
        server.close();
    }
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
