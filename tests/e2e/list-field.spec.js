// Browser checks of the list and map field specimens in the gallery's #list-field and #map-field sections, at 1280, 390, and 320 px.
import { expect, test } from '@playwright/test';
import { TEXT_200, TEXT_SPACING, escapingText, expectAnchored, midWordBreaks, openGallery, smallTargets } from './gallery-helpers.js';

const WIDTHS = [1280, 390, 320];
const live = (page) => page.locator('[data-live-region="polite"]');

/**
 * Open the gallery at a width and return the two sections and the console problem list.
 * @param {import('@playwright/test').Page} page page to drive
 * @param {number} width viewport width in pixels
 * @returns {Promise<{problems: string[], lists: import('@playwright/test').Locator, maps: import('@playwright/test').Locator}>} the sections
 */
async function open(page, width) {
    await page.setViewportSize({ width, height: 900 });
    const problems = await openGallery(page);
    return { problems, lists: page.locator('#list-field'), maps: page.locator('#map-field') };
}

/**
 * Return the field built in a gallery slot.
 * @param {import('@playwright/test').Locator} section the gallery section
 * @param {string} label the field label
 * @returns {import('@playwright/test').Locator} the `.field`
 */
const field = (section, label) => section.locator('.field').filter({ has: section.page().locator(`.field__label:text-is("${label}")`) });

/**
 * Measure the start of the first text line of an element, through a text range box.
 * @param {import('@playwright/test').Locator} locator the element
 * @returns {Promise<number>} the start x of its text
 */
function textStart(locator) {
    return locator.evaluate((element) => {
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        for (let text = walker.nextNode(); text; text = walker.nextNode()) {
            if (text.data.trim()) {
                const range = document.createRange();
                range.selectNodeContents(text);
                return range.getClientRects()[0].left;
            }
        }
        return Number.NaN;
    });
}

/**
 * Measure where the text inside an input or select starts.
 * @param {import('@playwright/test').Locator} control the control
 * @returns {Promise<number>} the start x of its text
 */
function controlTextStart(control) {
    return control.evaluate((element) => {
        const style = getComputedStyle(element);
        return element.getBoundingClientRect().left + Number.parseFloat(style.borderInlineStartWidth) + Number.parseFloat(style.paddingInlineStart);
    });
}

/**
 * List the visible elements of a section that end past the viewport, skipping the content of scrolling table frames.
 * @param {import('@playwright/test').Locator} section the gallery section
 * @returns {Promise<string[]>} each element past the viewport edge
 */
function pastViewport(section) {
    return section.evaluate((root) => [...root.querySelectorAll('*')]
        .filter((element) => element.checkVisibility() && !element.parentElement.closest('.table__frame')
            && element.getBoundingClientRect().right > document.documentElement.clientWidth + 0.5)
        .map((element) => `${element.localName}.${[...element.classList].join('.')}`));
}

for (const width of WIDTHS) {
    test.describe(`at ${width} px`, () => {
        test('both sections show every use and state without overflow, clipping, or broken words', async ({ page }, testInfo) => {
            const { problems, lists, maps } = await open(page, width);
            await expect(lists.locator('h2')).toHaveText('List field');
            await expect(maps.locator('h2')).toHaveText('Map field');
            await expect(lists.getByRole('group', { name: 'Project roots' })).toBeVisible();
            await expect(lists.getByRole('group', { name: 'Project roots' }).getByRole('list', { name: 'Project roots' }).getByRole('listitem')).toHaveCount(2);
            await expect(field(lists, 'Allowed hosts').locator('.list-field__empty')).toHaveText('No hosts; every host is allowed.');
            await expect(field(lists, 'Mirrors').locator('.list-field__error')).toHaveText('“/srv/mirror-a” is already in the list.');
            await expect(field(lists, 'Read-only').locator('button')).toHaveCount(0);
            await expect(maps.getByRole('group', { name: 'Agent default models' }).locator('.map-field__row')).toHaveCount(3);
            await expect(field(maps, 'Agent default models').locator('.map-field__note').first()).toHaveText('Stored as gemini, a name of antigravity.');
            await expect(field(maps, 'Agent usage limits').locator('.map-field__note')).toHaveText('old-agent is not a configured agent; its limit is kept until you remove it.');
            await expect(field(maps, 'Agent timeouts').locator('.map-field__empty')).toBeVisible();
            await expect(field(maps, 'Read-only').locator('.map-field__value-text')).toHaveCount(2);
            await expect(maps.locator('.list-map-table .list-field')).toHaveCount(1);
            await expect(maps.locator('.list-map-table .map-field')).toHaveCount(1);
            expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
            for (const section of [lists, maps]) {
                expect(await escapingText(section)).toEqual([]);
                expect(await midWordBreaks(section)).toEqual([]);
            }
            const targets = await smallTargets(page, ':is(#list-field, #map-field) :is(.list-field, .map-field) button');
            expect(targets.count).toBeGreaterThan(10);
            expect(targets.small).toEqual([]);
            await lists.screenshot({ path: testInfo.outputPath(`list-field-${width}.png`) });
            await maps.screenshot({ path: testInfo.outputPath(`map-field-${width}.png`) });
            expect(problems).toEqual([]);
        });

        test('editors keep their text inside their boxes at 200% text with text spacing', async ({ page }, testInfo) => {
            test.skip(width === 1280, 'phone widths only');
            const { problems, lists, maps } = await open(page, width);
            await page.addStyleTag({ content: `${TEXT_200}\n${TEXT_SPACING}` });
            await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
            await field(maps, 'Agent usage limits').locator('input.map-field__value').first().fill('lots');
            await field(maps, 'Agent usage limits').locator('input.map-field__value').first().press('Tab');
            await maps.locator('[data-gallery-map-server-error]').click();
            // Other gallery sections overflow at 200% text, so only these two sections are measured; the table frame scrolls.
            for (const section of [lists, maps]) {
                expect(await pastViewport(section)).toEqual([]);
                expect(await escapingText(section)).toEqual([]);
                expect(await midWordBreaks(section)).toEqual([]);
            }
            await lists.screenshot({ path: testInfo.outputPath(`list-field-${width}-text200.png`) });
            await maps.screenshot({ path: testInfo.outputPath(`map-field-${width}-text200.png`) });
            expect(problems).toEqual([]);
        });

        test('a list field adds, refuses duplicates, removes, and reorders, emitting a JSON array', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
            const { problems, lists } = await open(page, width);
            const roots = field(lists, 'Project roots');
            const input = roots.getByRole('textbox', { name: 'New project root' });
            const status = lists.locator('[data-list-field-result]');
            await expect(roots.getByRole('button', { name: 'Add project root' })).toBeDisabled();
            await input.fill('/srv/example-team/scratch');
            await input.press('Enter');
            await expect(roots.locator('.list-field__text')).toHaveText([
                '/srv/example-team/repositories/modernization-reference-software-options/checkouts', '/srv/example-team/tools', '/srv/example-team/scratch'
            ]);
            await expect(input).toBeFocused();
            await expect(status).toContainText('Changes: 1. Project roots sends ["/srv/example-team/repositories/modernization-reference-software-options/checkouts","/srv/example-team/tools","/srv/example-team/scratch"].');
            await input.fill('/srv/example-team/tools');
            await roots.getByRole('button', { name: 'Add project root' }).click();
            const error = roots.locator('.list-field__error');
            await expect(error).toHaveText('“/srv/example-team/tools” is already in the list.');
            await expect(input).toHaveAttribute('aria-invalid', 'true');
            // The error line starts where the input's text starts, with its alert icon.
            expect(Math.abs((await error.locator('.icon').boundingBox()).x - await controlTextStart(input))).toBeLessThan(2);
            await input.press('Escape');
            await roots.getByRole('button', { name: 'Remove /srv/example-team/tools' }).click();
            await expect(error).toBeHidden();
            await expect(roots.getByRole('button', { name: 'Remove /srv/example-team/scratch' })).toBeFocused();
            await roots.getByRole('button', { name: 'Move /srv/example-team/scratch up' }).click();
            await expect(roots.locator('.list-field__text').first()).toHaveText('/srv/example-team/scratch');
            await expect(roots.getByRole('button', { name: 'Move /srv/example-team/scratch down' })).toBeFocused();
            await expect(live(page)).toHaveText('/srv/example-team/scratch moved to 1 of 2.');
            await expect(status).toContainText('Changes: 3.');
            // The text of every row starts where the add input's text starts, and the buttons end inside the row.
            const start = await controlTextStart(input);
            for (const text of await roots.locator('.list-field__text').all()) {
                expect(Math.abs(await textStart(text) - start)).toBeLessThan(2);
            }
            const outside = await roots.locator('.list-field__item').evaluateAll((items) => items.filter((item) => {
                const row = item.getBoundingClientRect();
                return [...item.querySelectorAll('button')].some((button) => {
                    const box = button.getBoundingClientRect();
                    return box.left < row.left - 0.5 || box.right > row.right + 0.5 || box.top < row.top - 0.5 || box.bottom > row.bottom + 0.5;
                });
            }).length);
            expect(outside).toBe(0);
            expect(problems).toEqual([]);
        });

        test('a choices list adds back a removed stored item, and an origins list refuses a case variant', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
            const { problems, lists } = await open(page, width);
            const libraries = field(lists, 'Copybook libraries');
            const select = libraries.getByRole('combobox', { name: 'New copybook library' });
            await libraries.getByRole('button', { name: 'Remove old/removed-folder' }).click();
            await select.selectOption('old/removed-folder');
            await libraries.getByRole('button', { name: 'Add copybook library' }).click();
            await expect(libraries.locator('.list-field__text')).toHaveText(['copybooks', 'old/removed-folder']);
            // Copybook libraries are searched in order, so the list is reorderable; Embed origins has no order.
            await expect(libraries.getByRole('button', { name: 'Move copybooks up' })).toBeDisabled();
            await libraries.getByRole('button', { name: 'Move old/removed-folder up' }).click();
            await expect(libraries.locator('.list-field__text')).toHaveText(['old/removed-folder', 'copybooks']);
            const origins = field(lists, 'Embed origins');
            await expect(origins.getByRole('button', { name: /^Move /u })).toHaveCount(0);
            const input = origins.getByRole('textbox', { name: 'New origin' });
            await input.fill('https://INTRANET.example.com:8443');
            await input.press('Enter');
            await expect(origins.locator('.list-field__error')).toHaveText('“https://INTRANET.example.com:8443” is already in the list.');
            await input.fill('https://example.com/path');
            await input.press('Enter');
            await expect(origins.locator('.list-field__error')).toHaveText('Enter an origin such as https://example.com, without a path.');
            expect(problems).toEqual([]);
        });

        test('a map field adds the first unused key, validates changed values, and shows server errors, emitting a JSON object', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
            const { problems, maps } = await open(page, width);
            const limits = field(maps, 'Agent usage limits');
            const status = maps.locator('[data-map-field-result]');
            await limits.getByRole('button', { name: 'Add agent' }).click();
            const added = limits.getByRole('combobox', { name: 'Agent 4' });
            await expect(added).toBeFocused();
            await expect(added).toHaveValue('claude-code');
            await expect(added.locator('option')).toHaveText(['claude-code', 'copilot']);
            await expect(status).toContainText('Changes: 1. Agent usage limits sends {"antigravity":"80%","codex":"100%","old-agent":"90%","claude-code":""}, with the error: Enter a usage limit for claude-code.');
            await added.selectOption('copilot');
            await expect(limits.getByRole('combobox', { name: 'Agent 4' })).toBeFocused();
            const value = limits.getByRole('textbox', { name: 'Usage limit for copilot' });
            await value.fill('lots');
            await value.press('Tab');
            const error = limits.locator('.map-field__row').nth(3).locator('.map-field__error');
            await expect(error).toHaveText('Use a percent from 0 to 100, such as 80%.');
            await expect(value).toHaveAttribute('aria-invalid', 'true');
            expect(Math.abs((await error.locator('.icon').boundingBox()).x - await controlTextStart(limits.locator('select.map-field__key').nth(3)))).toBeLessThan(2);
            await value.fill('75%');
            await expect(error).toBeHidden();
            await maps.locator('[data-gallery-map-server-error]').click();
            const codex = limits.getByRole('textbox', { name: 'Usage limit for codex' });
            await expect(codex).toBeFocused();
            await expect(limits.locator('.map-field__row').nth(1).locator('.map-field__error')).toHaveText('The server refused this limit for codex.');
            await codex.fill('90%');
            await codex.press('Tab');
            await expect(status).toContainText('Agent usage limits sends {"antigravity":"80%","codex":"90%","old-agent":"90%","copilot":"75%"}.');
            await limits.getByRole('button', { name: 'Remove old-agent' }).click();
            await expect(limits.getByRole('button', { name: 'Remove copilot' })).toBeFocused();
            const programs = field(maps, 'Program names');
            await programs.getByRole('button', { name: 'Add program' }).click();
            await expect(programs.getByRole('textbox', { name: 'Java name for PAYROLL-RUN' })).toHaveValue('PayrollRun');
            expect(problems).toEqual([]);
        });

        test('rows share their columns, and value text fits inside its input', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
            const { problems, maps } = await open(page, width);
            const models = field(maps, 'Agent default models');
            const fits = await models.locator(':is(select, input).field__control').evaluateAll((controls) => controls
                .filter((control) => control.scrollWidth > control.clientWidth + 1).map((control) => control.value));
            expect(fits).toEqual([]);
            const keys = await models.locator('select.map-field__key').evaluateAll((selects) => selects.map((select) => Math.round(select.getBoundingClientRect().left)));
            expect(new Set(keys).size).toBe(1);
            const removes = await models.locator('.map-field__remove').evaluateAll((buttons) => buttons.map((button) => Math.round(button.getBoundingClientRect().right)));
            expect(new Set(removes).size).toBe(1);
            if (width === 1280) {
                // Wide fields keep key, value, and remove on one line, level with each other.
                const row = models.locator('.map-field__row').first();
                const top = async (selector) => Math.round((await row.locator(selector).boundingBox()).y);
                expect(await top('.map-field__value')).toBe(await top('.map-field__key'));
            }
            expect(problems).toEqual([]);
        });

        test('a settings form keeps its label column from 40rem and shows labels as headings above editors below it', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
            const { problems, lists, maps } = await open(page, width);
            for (const section of [lists, maps]) {
                const form = section.locator('form');
                const narrow = await form.evaluate((element) => element.clientWidth < 40 * Number.parseFloat(getComputedStyle(document.documentElement).fontSize));
                expect(narrow).toBe(width < 1280);
                await expect(form).toHaveClass(narrow ? /list-map-form--headings/ : /form--columns/);
                const root = section.locator('.field').first();
                const label = await root.locator('.field__label').boundingBox();
                const editor = await root.locator(':is(.list-field, .map-field)').boundingBox();
                if (narrow) {
                    expect(await root.locator('.field__label').evaluate((element) => getComputedStyle(element).fontWeight)).toBe('600');
                    expect(editor.y).toBeGreaterThanOrEqual(label.y + label.height - 0.5);
                    expect(Math.abs(editor.x - label.x)).toBeLessThan(1);
                }
                else {
                    expect(editor.x).toBeGreaterThan(label.x + label.width);
                }
            }
            expect(problems).toEqual([]);
        });

        test('the help toggle previews help in a tooltip and opens it under its label', { tag: '@any-theme' }, async ({ page }) => {
            const { problems, lists } = await open(page, width);
            const roots = field(lists, 'Project roots');
            const toggle = roots.getByRole('button', { name: 'Help for Project roots' });
            const help = roots.locator('.field__help');
            await toggle.hover();
            const preview = page.getByRole('tooltip').filter({ hasText: 'Directories under which new projects may be registered.' });
            await expect(preview).toBeVisible();
            await expectAnchored(page, toggle, preview);
            const editorBefore = await roots.locator('.list-field').boundingBox();
            await toggle.click();
            await expect(help).toBeVisible();
            await expect(preview).toBeHidden();
            await expect(toggle).toHaveAttribute('aria-expanded', 'true');
            const label = await roots.locator('.field__label').boundingBox();
            const box = await help.boundingBox();
            expect(box.y).toBeGreaterThanOrEqual(label.y + label.height - 1);
            // Help starts with its label in a label column; a stacked field starts it with its hint, as field.css does for messages.
            const column = await roots.evaluate((element) => element.closest('.form--columns') !== null && !element.classList.contains('field--stacked'));
            const expected = await textStart(roots.locator(column ? '.field__label' : '.field__hint'));
            expect(Math.abs(await textStart(help) - expected)).toBeLessThan(1);
            if (width === 1280) {
                // In the label column, open help wraps beside the editor, which stays where it was.
                const editor = await roots.locator('.list-field').boundingBox();
                expect(Math.abs(editor.y - editorBefore.y)).toBeLessThan(1);
                expect(box.x + box.width).toBeLessThanOrEqual(editor.x);
            }
            expect(problems).toEqual([]);
        });

        test('a help toggle at the bottom edge scrolls its opened help into view', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
            const { problems, lists } = await open(page, width);
            await page.setViewportSize({ width, height: 640 });
            const roots = field(lists, 'Project roots');
            const toggle = roots.getByRole('button', { name: 'Help for Project roots' });
            // Put the toggle on the viewport's bottom edge, where help opening below it starts off-screen.
            await toggle.evaluate((element) => window.scrollBy(0, element.getBoundingClientRect().bottom - window.innerHeight + 2));
            await toggle.click();
            const help = roots.locator('.field__help');
            await expect(help).toBeVisible();
            await expect.poll(() => help.evaluate((element) => element.getBoundingClientRect().bottom <= window.innerHeight + 0.5)).toBe(true);
            expect(problems).toEqual([]);
        });

        test('table cells keep editors at their minimum width and wrap their text', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
            const { problems, maps } = await open(page, width);
            const table = maps.locator('.list-map-table');
            const sizes = await table.locator(':is(.list-field, .map-field)').evaluateAll((editors) => editors.map((editor) => ({
                width: editor.getBoundingClientRect().width,
                min: Number.parseFloat(getComputedStyle(editor).minInlineSize),
                whiteSpace: getComputedStyle(editor).whiteSpace
            })));
            for (const size of sizes) {
                expect(size.width).toBeGreaterThanOrEqual(size.min - 0.5);
                expect(size.whiteSpace).toBe('normal');
            }
            await expect(table.getByRole('group', { name: 'project-roots' })).toBeVisible();
            await expect(table.getByRole('group', { name: 'agent-models' })).toBeVisible();
            expect(problems).toEqual([]);
        });
    });
}

test('the label of a column form field is level with the first line of its editor', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    const { problems, lists, maps } = await open(page, 1280);
    for (const [section, label, control] of [[lists, 'Project roots', '.list-field__input'], [maps, 'Agent default models', 'select.map-field__key']]) {
        const root = field(section, label);
        const caption = await root.locator('.field__label').evaluate((element) => {
            const range = document.createRange();
            range.selectNodeContents(element);
            const rect = range.getClientRects()[0];
            return rect.top + rect.height / 2;
        });
        const box = await root.locator(control).first().boundingBox();
        expect(Math.abs(caption - (box.y + box.height / 2))).toBeLessThan(2);
    }
    expect(problems).toEqual([]);
});
