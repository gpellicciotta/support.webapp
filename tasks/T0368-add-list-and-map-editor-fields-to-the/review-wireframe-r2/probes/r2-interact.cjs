// T0368 round 2: interaction probes. Run with cwd = task worktree.
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd()] }));
const path = require('node:path');

const shots = process.argv[2];
const base = 'file://' + process.cwd() + '/docs/design/ui-wireframes.html';
const url = (theme, start) => base + '?theme=' + theme + '&start=' + start + '#list-and-map-editors';
const log = (key, value) => console.log(key, JSON.stringify(value));
const readForm = async (page, key) => JSON.parse((await page.locator('#wireframe-value').innerText())
    .split('\n').find(line => line.startsWith('form ' + key + ': ')).slice(('form ' + key + ': ').length));
const changes = async page => Number((await page.locator('#wireframe-value').innerText()).match(/form change events: (\d+)/)[1]);

(async () => {
    const browser = await chromium.launch();
    const errors = [];
    try {
        const page = await browser.newPage({ viewport: { width: 390, height: 900 } });
        page.on('pageerror', e => errors.push(e.message));
        page.on('console', m => { if (m.type() === 'error') { errors.push(m.text()); } });
        await page.goto(url('light', 'filled'));
        const form = page.locator('#editors-form');

        // 1. get() shape when valid: does it carry an error key? modernize checks `'error' in read`.
        log('valid get keys', await page.evaluate(() => Object.keys(fields[0].editor.get())));
        log('modernize edited() emulation', await page.evaluate(() => {
            for (const { editor } of fields) {
                const read = editor.get();
                if ('error' in read) {
                    return { treatedAsError: true, error: read.error };
                }
            }
            return { treatedAsError: false };
        }));

        // 2. Typing in the list add input, then leaving it, without adding: does the form see a change?
        const before = await changes(page);
        const roots = form.getByRole('textbox', { name: 'New project root' });
        await roots.fill('/tmp/typed-not-added');
        await roots.press('Tab');
        const after = await changes(page);
        log('add input change events without adding', { before, after, value: (await readForm(page, 'server-project-roots')) });
        await roots.fill('');
        await roots.press('Tab');

        // 3. Unknown key: change old-agent's select to a known agent. Can the user get old-agent back?
        const agent3 = form.getByRole('combobox', { name: 'Agent 3' }).first();
        log('agent 3 options before', await agent3.locator('option').allInnerTexts());
        await agent3.selectOption('claude-code');
        log('agent 3 options after', await agent3.locator('option').allInnerTexts());
        log('usage after key change', await readForm(page, 'work-agent-max-usage'));
        log('unknown note still shown', await form.getByText('old-agent is not a configured agent').count());

        // 4. Blank value: Add agent then Save.
        await page.goto(url('light', 'filled'));
        await form.getByRole('button', { name: 'Add agent' }).first().click();
        const focused1 = await page.evaluate(() => document.activeElement.getAttribute('aria-label'));
        const usage = await readForm(page, 'work-agent-max-usage');
        log('after Add agent', { focused: focused1, usage });
        await form.getByRole('button', { name: 'Save' }).click();
        log('after Save focus', await page.evaluate(() => ({ label: document.activeElement.getAttribute('aria-label'), invalid: document.activeElement.getAttribute('aria-invalid') })));
        await page.screenshot({ path: path.join(shots, 'blank-value-save-390-light.png'), fullPage: true });

        // 5. Plan quota grammar: values plan accepts vs wireframe validate().
        const samples = ['80', '0.8', '80%', 'week=80%, 90%', '1.5d=80%', 'Week=80%', '5h = 90%', 'block=90%', 'foo=80%', '5h=90%,week=80%', '101%'];
        log('validate verdicts', await page.evaluate(samples => samples.map(s => [s, SETTINGS[2].validate(s) ? 'refused' : 'accepted']), samples));

        // 6. Alias keys in plan's default models: {"gemini": ...} is plan's own documented example.
        log('alias probe', await page.evaluate(() => {
            const field = createMapField({ id: 'probe', labelledBy: 'x', empty: 'none', keys: AGENTS, keyName: 'agent', keyLabel: 'Agent', valueLabel: 'Model',
                valueName: 'a model', ignoreCase: true, unknownNote: key => key + ' is not a configured agent', rowsLabel: 'probe' });
            document.body.append(field.node);
            field.set({ gemini: 'gemini-2.5-pro' });
            const note = field.node.querySelector('.field__hint')?.textContent;
            field.node.querySelector('.map-field > .button').click();
            const second = field.node.querySelectorAll('.map-field__key')[1];
            const options = [...second.options].map(o => o.value);
            second.value = 'antigravity';
            second.dispatchEvent(new Event('change'));
            field.node.querySelectorAll('.map-field__value')[1].value = 'gemini-3';
            field.node.querySelectorAll('.map-field__value')[1].dispatchEvent(new Event('input'));
            const got = field.get();
            field.node.remove();
            return { note, secondRowOptions: options, value: got.value, error: got.error };
        }));

        // 7. Case variant stored key with ignoreCase.
        log('case probe', await page.evaluate(() => {
            const field = createMapField({ id: 'probe2', labelledBy: 'x', empty: 'none', keys: AGENTS, keyName: 'agent', keyLabel: 'Agent', valueLabel: 'Model',
                valueName: 'a model', ignoreCase: true, unknownNote: key => key + ' is not a configured agent', rowsLabel: 'probe' });
            document.body.append(field.node);
            field.set({ Codex: 'gpt-5' });
            const note = field.node.querySelector('.field__hint')?.textContent;
            const options = [...field.node.querySelector('.map-field__key').options].map(o => o.value);
            field.node.remove();
            return { note, options };
        }));

        // 8. Stored value with spaces reads as edited?
        log('whitespace probe', await page.evaluate(() => {
            const field = createMapField({ id: 'probe3', labelledBy: 'x', empty: 'none', keys: AGENTS, keyName: 'agent', keyLabel: 'Agent', valueLabel: 'Model',
                valueName: 'a model', unknownNote: key => key, rowsLabel: 'probe' });
            field.set({ codex: 'gpt-5 ' });
            return JSON.stringify(field.get().value) === JSON.stringify({ codex: 'gpt-5 ' });
        }));

        // 9. Keyboard: Escape on add input restores; Enter adds; remove focus; remove all rows focuses Add.
        await page.goto(url('light', 'filled'));
        const models = form.getByRole('group', { name: 'Agent default models' });
        await models.getByRole('button', { name: 'Remove claude-code' }).click();
        log('focus after remove 1', await page.evaluate(() => document.activeElement.getAttribute('aria-label')));
        await page.keyboard.press('Enter');
        log('focus after remove all', await page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent));
        log('models empty line visible', await models.getByText('No default models; each agent picks its own.').isVisible());

        // 10. Tab order through one map row.
        await page.goto(url('light', 'filled'));
        await form.getByRole('combobox', { name: 'Agent 1' }).first().focus();
        const order = [];
        for (let i = 0; i < 8; i += 1) {
            order.push(await page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.trim()));
            await page.keyboard.press('Tab');
        }
        log('tab order from usage row 1', order);

        // 11. Read-only: focusables inside editors and note wording.
        await page.goto(url('light', 'readonly'));
        log('readonly focusables', await page.evaluate(() => [...document.querySelectorAll('#editors-form :is(.list-field, .map-field) :is(button, input, select)')].map(n => n.tagName + ':' + (n.readOnly ? 'ro' : '') + (n.disabled ? 'dis' : ''))));
        log('readonly notes', await page.evaluate(() => [...document.querySelectorAll('#editors-form .map-field .field__hint')].map(n => n.textContent)));
        log('readonly value input style', await page.evaluate(() => {
            const v = document.querySelector('#editors-form .map-field__value');
            const s = getComputedStyle(v);
            return { bg: s.backgroundColor, border: s.borderColor, cursor: s.cursor };
        }));
        log('editable value input style', await (async () => {
            const p2 = await browser.newPage({ viewport: { width: 390, height: 900 } });
            await p2.goto(url('light', 'filled'));
            const r = await p2.evaluate(() => {
                const v = document.querySelector('#editors-form .map-field__value');
                const s = getComputedStyle(v);
                return { bg: s.backgroundColor, border: s.borderColor, cursor: s.cursor };
            });
            await p2.close();
            return r;
        })());

        // 12. Description: are hints and help tied to the group?
        await page.goto(url('light', 'filled'));
        log('group describedby', await page.evaluate(() => [...document.querySelectorAll('#editors-form [role=group]')].map(g => g.getAttribute('aria-describedby'))));

        // 13. Plan's real table cells set white-space: nowrap; emulate plan's .app__table-wrap rule.
        for (const width of [1280, 390]) {
            await page.setViewportSize({ width, height: 900 });
            await page.goto(url('light', 'filled'));
            await page.addStyleTag({ content: '.wireframe-table .table :is(th, td, .button) { white-space: nowrap; vertical-align: baseline; }' });
            const res = await page.evaluate(() => {
                const frame = document.querySelector('.table__frame');
                const item = document.querySelector('.wireframe-table .list-field__text');
                const cell = item.closest('td').getBoundingClientRect();
                return { frameClient: frame.clientWidth, frameScroll: frame.scrollWidth, itemRight: Math.round(item.getBoundingClientRect().right), cellRight: Math.round(cell.right), itemWidth: Math.round(item.scrollWidth), itemBox: Math.round(item.clientWidth) };
            });
            log('plan nowrap table ' + width, res);
            await page.locator('.wireframe-table').screenshot({ path: path.join(shots, `plan-nowrap-table-${width}-light.png`) });
        }

        // 14. Add button alignment and text start alignment of empty/hint lines vs control text (1280).
        await page.setViewportSize({ width: 1280, height: 900 });
        await page.goto(url('dark', 'filled'));
        log('alignment 1280', await page.evaluate(() => {
            const textStart = node => {
                const r = document.createRange();
                r.selectNodeContents(node);
                return Math.round(r.getClientRects()[0]?.left ?? -1);
            };
            const map = document.querySelector('#editors-form .map-field');
            const list = document.querySelector('#editors-form .list-field');
            const addMap = map.querySelector(':scope > .button').getBoundingClientRect();
            const addList = list.querySelector('.list-field__add .button').getBoundingClientRect();
            const mapBox = map.getBoundingClientRect();
            const listBox = list.getBoundingClientRect();
            const hint = map.parentElement.querySelector(':scope > .field__hint');
            const keySel = map.querySelector('.map-field__key');
            const item = list.querySelector('.list-field__text');
            const input = list.querySelector('.field__control');
            const st = getComputedStyle(input);
            return {
                mapAddLeftOffset: Math.round(addMap.left - mapBox.left), mapAddRightGap: Math.round(mapBox.right - addMap.right),
                listAddRightGap: Math.round(listBox.right - addList.right),
                hintTextStart: textStart(hint), keySelectTextStart: Math.round(keySel.getBoundingClientRect().left + parseFloat(getComputedStyle(keySel).paddingInlineStart) + parseFloat(getComputedStyle(keySel).borderInlineStartWidth)),
                itemTextStart: textStart(item), inputTextStart: Math.round(input.getBoundingClientRect().left + parseFloat(st.paddingInlineStart) + parseFloat(st.borderInlineStartWidth))
            };
        }));

        // 15. 200% text zoom approximation at 1280 (640 CSS px) and WCAG 1.4.12 spacing at 390.
        await page.setViewportSize({ width: 640, height: 900 });
        await page.goto(url('light', 'filled'));
        log('640 page scroll', await page.evaluate(() => document.documentElement.scrollWidth));
        await page.setViewportSize({ width: 390, height: 900 });
        await page.goto(url('light', 'filled'));
        await page.addStyleTag({ content: '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-block-end: 2em !important; }' });
        log('390 text spacing', await page.evaluate(() => {
            const spill = [...document.querySelectorAll('#editors-form :is(.list-field, .map-field)')].flatMap(field => {
                const box = field.getBoundingClientRect();
                return [...field.querySelectorAll('*')].filter(n => n.getBoundingClientRect().right > box.right + 0.5 && n.getClientRects().length).map(n => n.className.baseVal ?? n.className);
            });
            const clipped = [...document.querySelectorAll('.map-field__key')].filter(s => s.scrollWidth > s.clientWidth).length;
            return { page: document.documentElement.scrollWidth, spill, clipped };
        }));
        await page.screenshot({ path: path.join(shots, 'text-spacing-390-light.png'), fullPage: true });

        // 16. Hover/focus state of a remove button inside a sunken list row: does it paint past the row?
        await page.goto(url('light', 'filled'));
        const removeBtn = page.locator('#editors-form .list-field__item .icon-button').first();
        await removeBtn.hover();
        log('remove button vs row', await removeBtn.evaluate(b => {
            const r = b.getBoundingClientRect();
            const row = b.closest('li').getBoundingClientRect();
            return { btn: [Math.round(r.top), Math.round(r.right), Math.round(r.bottom)], row: [Math.round(row.top), Math.round(row.right), Math.round(row.bottom)], bg: getComputedStyle(b).backgroundColor };
        }));
        await page.locator('#editors-form .list-field').first().screenshot({ path: path.join(shots, 'list-remove-hover-390-light.png') });

        log('errors', errors);
        await browser.close();
    }
    catch (e) {
        console.error(e);
        await browser.close();
        process.exit(1);
    }
})();
