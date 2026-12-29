import { expect, test } from '@playwright/test';
import { expectRing, forcedRing, openGallery, styles, tokenColor, tokenLength } from './gallery-helpers.js';

/**
 * Open the gallery on a paused page clock, so a slow run cannot settle the 600 ms name check or 800 ms save early.
 * @param {import('@playwright/test').Page} page page to open the gallery in
 * @returns {Promise<string[]>} the page problems collected by `openGallery`
 */
async function openPausedGallery(page) {
    await page.clock.install();
    const problems = await openGallery(page);
    // Pause well ahead of the page clock, so a slow round trip cannot make the target time lie in the past.
    await page.clock.pauseAt(await page.evaluate(() => Date.now()) + 60_000);
    return problems;
}

test('a failed submit by Enter fills the error summary, announces it, and focuses it', async ({ page }) => {
    const problems = await openGallery(page);
    const form = page.locator('#form form[data-form]');
    const summary = form.locator('.error-summary');
    await expect(summary).toBeHidden();
    await form.getByLabel('Name', { exact: true }).press('Enter');
    await expect(summary).toBeVisible();
    await expect(summary).toBeFocused();
    await expect(summary).toHaveAttribute('role', 'alert');
    await expect(summary.locator('.error-summary__title')).toHaveText('Fix 2 fields');
    const links = summary.locator('.error-summary__link');
    await expect(links).toHaveCount(2);
    expect(await links.evaluateAll((items) => items.map((link) => link.getAttribute('href')))).toEqual(['#form-name', '#form-url']);
    await expect(form.locator('[aria-invalid="true"]')).toHaveCount(2);
    await expect(page.locator('[data-live-region="polite"]')).toHaveCount(1);
    await expect(page.locator('.field__live')).toHaveCount(0);
    expectRing(await forcedRing(summary), await tokenColor(page, '--color-focus'), 'focused summary');
    expect((await styles(summary, ['border-inline-start-color']))['border-inline-start-color']).toBe(await tokenColor(page, '--color-danger'));
    expect(problems).toEqual([]);
});

test('each summary link moves focus to its field', { tag: '@any-theme' }, async ({ page }) => {
    const problems = await openGallery(page);
    const form = page.locator('#form form[data-form]');
    await form.getByRole('button', { name: 'Save' }).click();
    const summary = form.locator('.error-summary');
    await expect(summary).toBeFocused();
    await summary.locator('.error-summary__link').nth(1).click();
    await expect(form.locator('#form-url')).toBeFocused();
    await summary.locator('.error-summary__link').first().focus();
    await page.keyboard.press('Enter');
    await expect(form.locator('#form-name')).toBeFocused();
    expect(problems).toEqual([]);
});

test('an async check shows the pending state, then its error', { tag: '@any-theme' }, async ({ page }) => {
    const problems = await openPausedGallery(page);
    const form = page.locator('#form form[data-form]');
    const field = form.locator('.field:has(#form-name)');
    const status = field.locator('.field__status');
    await form.locator('#form-name').fill('taken');
    await form.locator('#form-name').blur();
    await expect(field).toHaveAttribute('aria-busy', 'true');
    await expect(status).toHaveText('Checking the name.');
    await page.clock.runFor(600);
    await expect(field).not.toHaveAttribute('aria-busy', 'true');
    await expect(field.locator('.field__error')).toHaveText('That name is taken.');
    await form.locator('#form-name').fill('Steps');
    await form.locator('#form-name').blur();
    await expect(field).toHaveAttribute('aria-busy', 'true');
    await page.clock.runFor(600);
    await expect(field).not.toHaveAttribute('aria-busy', 'true');
    await expect(status).toHaveText('Name is free.');
    expect(problems).toEqual([]);
});

test('a valid submit sets the busy state, then confirms the save', { tag: '@any-theme' }, async ({ page }) => {
    const problems = await openPausedGallery(page);
    const form = page.locator('#form form[data-form]');
    const polite = page.locator('[data-live-region="polite"]');
    await expect(page.locator('#form .banner--success')).toBeHidden();
    await form.locator('#form-name').fill('Steps');
    await form.locator('#form-url').fill('https://example.test');
    await form.getByRole('button', { name: 'Save' }).click();
    // The submit first runs the 600 ms name check, then marks the form busy for the 800 ms save.
    await expect(form.locator('.field:has(#form-name)')).toHaveAttribute('aria-busy', 'true');
    await expect(form).not.toHaveAttribute('aria-busy', 'true');
    await page.clock.runFor(600);
    await expect(form).toHaveAttribute('aria-busy', 'true');
    await expect(form.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-disabled', 'true');
    // The live region sets the busy message 100 ms after clearing the region.
    await page.clock.runFor(100);
    await expect(polite).toHaveCount(1);
    await expect(polite).toHaveText('Saving.');
    await expect(form).toHaveAttribute('aria-busy', 'true');
    await page.clock.runFor(700);
    await expect(form).not.toHaveAttribute('aria-busy', 'true');
    await expect(form.getByRole('button', { name: 'Save' })).not.toHaveAttribute('aria-disabled', 'true');
    await expect(page.locator('#form .banner--success')).toBeVisible();
    await expect(form.locator('.error-summary')).toBeHidden();
    expect(problems).toEqual([]);
});

test('the error summary section shows a filled summary with links to fields', { tag: '@any-theme' }, async ({ page }) => {
    await openGallery(page);
    const summary = page.locator('#error-summary .error-summary');
    await expect(summary).toBeVisible();
    await expect(summary.locator('.error-summary__title')).toHaveText(/\S/);
    for (const link of await summary.locator('.error-summary__link').all()) {
        const target = await link.getAttribute('href');
        await expect(page.locator(target)).toHaveCount(1);
    }
});

test('an edit during a pending check discards the old result and checks the new value', { tag: '@any-theme' }, async ({ page }) => {
    // The paused clock keeps a slow run from settling the 600 ms check before the edit.
    const problems = await openPausedGallery(page);
    const form = page.locator('#form form[data-form]');
    const field = form.locator('.field:has(#form-name)');
    const status = field.locator('.field__status');
    const name = form.locator('#form-name');
    await name.fill('taken');
    await name.blur();
    await expect(field).toHaveAttribute('aria-busy', 'true');
    await name.press('End');
    await name.press('s');
    await expect(field).not.toHaveAttribute('aria-busy', 'true');
    await expect(status).toBeHidden();
    // The overtaken check of "taken" settles by checking "takens" instead, which passes.
    await page.clock.runFor(600);
    await expect(field).toHaveAttribute('aria-busy', 'true');
    await expect(status).toHaveText('Checking the name.');
    await page.clock.runFor(600);
    await expect(field).not.toHaveAttribute('aria-busy', 'true');
    await expect(status).toHaveText('Name is free.');
    await expect(field.locator('.field__error')).toBeHidden();
    await expect(name).not.toHaveAttribute('aria-invalid', 'true');
    expect(problems).toEqual([]);
});

test('clearing the address while the name check runs during submit blocks the send', { tag: '@any-theme' }, async ({ page }) => {
    // The paused clock holds the 600 ms check open, so the address is cleared before the submit can send.
    const problems = await openPausedGallery(page);
    const form = page.locator('#form form[data-form]');
    await form.locator('#form-name').fill('Steps');
    await form.locator('#form-url').fill('https://example.test');
    await form.getByRole('button', { name: 'Save' }).click();
    await expect(form.locator('.field:has(#form-name)')).toHaveAttribute('aria-busy', 'true');
    await form.locator('#form-url').fill('');
    // The edit makes the submit check every field again, so the name check runs a second time.
    await page.clock.runFor(600);
    await expect(form.locator('#form-url')).toHaveAttribute('aria-invalid', 'true');
    await expect(form.locator('.field:has(#form-name)')).toHaveAttribute('aria-busy', 'true');
    await page.clock.runFor(600);
    const summary = form.locator('.error-summary');
    await expect(summary).toBeFocused();
    await expect(summary.locator('.error-summary__link')).toHaveText(['Enter an address.']);
    await expect(form.locator('#form-url')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#form .banner--success')).toBeHidden();
    expect(problems).toEqual([]);
});

test('column form layout aligns labels with the first text line and starts every control in one column', { tag: '@any-theme' }, async ({ page }) => {
    const problems = await openGallery(page);
    const form = page.locator('#form .form--columns');
    await expect(form).toBeVisible();
    const metrics = await form.evaluate((root) => {
        const lineCenter = (node) => {
            const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
            let text = walker.nextNode();
            while (text && !text.textContent.trim()) {
                text = walker.nextNode();
            }
            const range = document.createRange();
            range.setStart(text, 0);
            range.setEnd(text, 1);
            const rect = range.getBoundingClientRect();
            return (rect.top + rect.bottom) / 2;
        };
        const controlLineCenter = (control) => {
            if (control.classList.contains('segmented')) {
                return lineCenter(control.querySelector('.segmented__option'));
            }
            if (control.classList.contains('field-group')) {
                return lineCenter(control.querySelector('.radio__label, .checkbox__label'));
            }
            const box = control.getBoundingClientRect();
            const style = getComputedStyle(control);
            const lineHeight = Number.parseFloat(style.lineHeight);
            if (control.tagName === 'TEXTAREA') {
                return box.top + Number.parseFloat(style.borderTopWidth) + Number.parseFloat(style.paddingTop) + lineHeight / 2;
            }
            return box.top + box.height / 2;
        };
        const rows = [...root.querySelectorAll(':scope > .field')].map((field) => {
            const label = field.querySelector(':scope > .field__label');
            const control = field.querySelector(':scope > .field__control, :scope > .segmented, :scope > .field-group');
            const helpToggle = field.querySelector(':scope > .field__help-toggle');
            const hint = field.querySelector(':scope > .field__hint');
            const counter = field.querySelector(':scope > .field__counter');
            const error = field.querySelector(':scope > .field__error:not([hidden])');
            const labelBox = label.getBoundingClientRect();
            const controlBox = control.getBoundingClientRect();
            const helpBox = helpToggle ? helpToggle.getBoundingClientRect() : null;
            const hintBox = hint ? hint.getBoundingClientRect() : null;
            const counterBox = counter ? counter.getBoundingClientRect() : null;
            const segmentedOptions = control.classList.contains('segmented')
                ? [...control.querySelectorAll('.segmented__option')].map((option) => {
                    const optionBox = option.getBoundingClientRect();
                    const walker = document.createTreeWalker(option, NodeFilter.SHOW_TEXT);
                    let text = walker.nextNode();
                    while (text && !text.textContent.trim()) {
                        text = walker.nextNode();
                    }
                    const range = document.createRange();
                    range.selectNodeContents(text);
                    const textBox = range.getBoundingClientRect();
                    return {
                        top: optionBox.top,
                        width: optionBox.width,
                        textFits: textBox.left >= optionBox.left + 2 && textBox.right <= optionBox.right - 2
                    };
                })
                : null;
            const messageBoxes = [...field.querySelectorAll(':scope > :is(.field__hint, .field__status, .field__error):not([hidden])')]
                .map((item) => ({ top: item.getBoundingClientRect().top, bottom: item.getBoundingClientRect().bottom }));
            const labelStyle = getComputedStyle(label);
            const labelContentHeight = labelBox.height - Number.parseFloat(labelStyle.paddingTop);
            const labelLines = Math.round(labelContentHeight / Number.parseFloat(labelStyle.lineHeight));
            return {
                id: control.id || control.getAttribute('aria-labelledby') || control.className,
                isFieldControl: control.classList.contains('field__control'),
                labelX: labelBox.left,
                labelRight: labelBox.right,
                labelLines,
                labelCenter: lineCenter(label),
                controlX: controlBox.left,
                controlRight: controlBox.right,
                controlWidth: controlBox.width,
                controlTop: controlBox.top,
                controlBottom: controlBox.bottom,
                controlCenter: controlLineCenter(control),
                helpX: helpBox ? helpBox.left : null,
                helpRight: helpBox ? helpBox.right : null,
                helpTop: helpBox ? helpBox.top : null,
                hintTop: hintBox ? hintBox.top : null,
                counterTop: counterBox ? counterBox.top : null,
                counterX: counterBox ? counterBox.left : null,
                hintRight: hintBox ? hintBox.right : null,
                segmentedOptions,
                messageBoxes,
                errorX: error ? error.getBoundingClientRect().left : null
            };
        });
        return {
            overflow: root.scrollWidth > root.clientWidth,
            rows
        };
    });
    const step = Number.parseFloat(await tokenLength(page, '--space-1'));
    expect(metrics.overflow).toBe(false);
    expect(metrics.rows.length).toBeGreaterThanOrEqual(7);
    expect(metrics.rows.some((row) => row.labelLines >= 3), 'at least one label wraps beyond two lines').toBe(true);
    const controlXs = metrics.rows.map((row) => row.controlX);
    const fieldControlWidths = metrics.rows.filter((row) => row.isFieldControl).map((row) => row.controlWidth);
    for (const row of metrics.rows) {
        expect(row.controlX, `${row.id}: control starts to the right of its label`).toBeGreaterThanOrEqual(row.labelRight);
        expect(Math.abs(row.controlX - controlXs[0]), `${row.id}: control shares column x`).toBeLessThanOrEqual(1);
        expect(Math.abs(row.labelCenter - row.controlCenter), `${row.id}: label first line matches control`).toBeLessThanOrEqual(1);
        if (row.isFieldControl) {
            expect(Math.abs(row.controlWidth - fieldControlWidths[0]), `${row.id}: control keeps full column width`).toBeLessThanOrEqual(1);
        }
        if (row.helpX !== null) {
            expect(row.helpRight, `${row.id}: help toggle stays in label column`).toBeLessThanOrEqual(row.controlX);
            expect(Math.abs(row.helpTop - row.controlTop), `${row.id}: help toggle aligns with control top`).toBeLessThanOrEqual(1);
        }
        if (row.messageBoxes.length > 0) {
            expect(row.messageBoxes[0].top - row.controlBottom, `${row.id}: message sits one small step below control`).toBeLessThanOrEqual(step + 0.5);
            for (let i = 1; i < row.messageBoxes.length; i++) {
                expect(row.messageBoxes[i].top - row.messageBoxes[i - 1].bottom, `${row.id}: consecutive messages stay one small step apart`).toBeLessThanOrEqual(step + 0.5);
            }
        }
        if (row.hintTop !== null && row.counterTop !== null) {
            expect(Math.abs(row.hintTop - row.counterTop), `${row.id}: hint and counter share one row`).toBeLessThanOrEqual(1);
            expect(row.counterX, `${row.id}: counter sits after hint`).toBeGreaterThanOrEqual(row.hintRight);
        }
        if (row.segmentedOptions !== null) {
            for (const option of row.segmentedOptions) {
                expect(Math.abs(option.top - row.segmentedOptions[0].top), `${row.id}: segmented options share one row`).toBeLessThanOrEqual(1);
                expect(Math.abs(option.width - row.segmentedOptions[0].width), `${row.id}: segmented options share equal width`).toBeLessThanOrEqual(1);
                expect(option.textFits, `${row.id}: segmented option text fits inside its box`).toBe(true);
            }
        }
        if (row.errorX !== null) {
            expect(Math.abs(row.errorX - controlXs[0]), `${row.id}: error stays in column 2`).toBeLessThanOrEqual(1);
        }
    }
    expect(problems).toEqual([]);
});

test('column form keeps hint and error tight below the control under a tall label', { tag: '@any-theme' }, async ({ page }) => {
    const problems = await openGallery(page);
    const form = page.locator('#form .form--columns');
    const step = Number.parseFloat(await tokenLength(page, '--space-1'));
    const gaps = await form.evaluate((root) => {
        const field = root.querySelector('.field:has(#form-columns-email)');
        field.querySelector('.field__label').textContent = 'Primary notification email address for weekly digests, status reports, and urgent security alerts';
        const control = field.querySelector('.field__control');
        const hint = document.createElement('p');
        hint.className = 'field__hint';
        hint.textContent = 'Use a monitored inbox.';
        field.insertBefore(hint, field.querySelector('.field__error'));
        const boxes = [control, hint, field.querySelector('.field__error')].map((el) => {
            const box = el.getBoundingClientRect();
            return { top: box.top, bottom: box.bottom };
        });
        return boxes.slice(1).map((box, index) => box.top - boxes[index].bottom);
    });
    for (const gap of gaps) {
        expect(gap, 'consecutive message gaps stay within one small step').toBeLessThanOrEqual(step + 0.5);
    }
    expect(problems).toEqual([]);
});

test('column form opens help right under its label, wrapping inside the label column', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    const problems = await openGallery(page);
    const form = page.locator('#form .form--columns');
    const step = Number.parseFloat(await tokenLength(page, '--space-1'));
    const longHelp = 'Shown as the heading in weekly summary emails. Keep it short, since mail apps cut long subjects, and avoid dates, which the email adds itself.';
    for (const width of [390, 800, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        for (const name of ['title', 'long help', 'roots', 'textarea']) {
            const metrics = await form.evaluate((root, { name, longHelp }) => {
                const titleHelp = root.querySelector('#form-columns-title-help');
                const titleText = titleHelp.textContent;
                const titleToggle = root.querySelector('[aria-controls="form-columns-title-help"]');
                const rootsToggle = root.querySelector('[aria-controls="form-columns-roots-help"]');
                const notes = root.querySelector('.field:has(#form-columns-notes)');
                const notesHelp = document.createElement('p');
                notesHelp.className = 'field__help';
                notesHelp.textContent = 'Notes go to every reviewer.';
                if (name === 'long help') {
                    titleHelp.textContent = longHelp;
                }
                if (name === 'roots') {
                    rootsToggle.click();
                    titleToggle.click();
                }
                if (name === 'textarea') {
                    titleToggle.click();
                    notes.insertBefore(notesHelp, notes.querySelector('.field__control'));
                }
                const field = [...root.querySelectorAll(':scope > .field')].find((item) => item.querySelector(':scope > .field__help:not([hidden])'));
                const textBox = (element) => {
                    const range = document.createRange();
                    range.selectNodeContents(element);
                    const rects = [...range.getClientRects()];
                    return {
                        left: Math.min(...rects.map((rect) => rect.left)),
                        right: Math.max(...rects.map((rect) => rect.right)),
                        bottom: Math.max(...rects.map((rect) => rect.bottom))
                    };
                };
                const label = field.querySelector(':scope > .field__label');
                const toggle = field.querySelector(':scope > .field__help-toggle');
                const help = field.querySelector(':scope > .field__help');
                const control = field.querySelector(':scope > .field__control');
                const hint = field.querySelector(':scope > .field__hint');
                const other = root.querySelector('.field:has(#form-columns-priority) > .field__control');
                const headBottom = Math.max(label.getBoundingClientRect().bottom, toggle ? toggle.getBoundingClientRect().bottom : 0);
                const result = {
                    stacked: field.classList.contains('field--stacked') || control.getBoundingClientRect().top >= label.getBoundingClientRect().bottom - 0.5,
                    labelLeft: textBox(label).left,
                    headBottom,
                    help: help.getBoundingClientRect(),
                    helpText: textBox(help),
                    control: control.getBoundingClientRect(),
                    otherLeft: other.getBoundingClientRect().left,
                    hintTop: hint ? hint.getBoundingClientRect().top : null
                };
                titleHelp.textContent = titleText;
                if (name === 'roots') {
                    rootsToggle.click();
                    titleToggle.click();
                }
                if (name === 'textarea') {
                    notesHelp.remove();
                    titleToggle.click();
                }
                return result;
            }, { name, longHelp });
            const where = `${width} px, ${name}`;
            expect(metrics.help.top, `${where}: help starts below the label row`).toBeGreaterThanOrEqual(metrics.headBottom - 0.5);
            expect(metrics.help.top - metrics.headBottom, `${where}: help sits right under the label row`).toBeLessThanOrEqual(step + 0.5);
            if (!metrics.stacked) {
                expect(Math.abs(metrics.helpText.left - metrics.labelLeft), `${where}: help text starts with the label text`).toBeLessThanOrEqual(1);
                expect(metrics.help.right, `${where}: help wraps inside the label column`).toBeLessThanOrEqual(metrics.control.left + 0.5);
                expect(metrics.helpText.right, `${where}: help text ends before the control`).toBeLessThan(metrics.control.left);
                expect(Math.abs(metrics.control.left - metrics.otherLeft), `${where}: control keeps the shared start column`).toBeLessThanOrEqual(1);
                expect(metrics.control.top, `${where}: control stays level with its label`).toBeLessThan(metrics.help.top);
                if (metrics.hintTop !== null) {
                    expect(metrics.hintTop - metrics.control.bottom, `${where}: hint stays right under the control`).toBeLessThanOrEqual(step + 0.5);
                    expect(metrics.hintTop - metrics.control.bottom, `${where}: hint keeps one small step from the control`).toBeGreaterThanOrEqual(step - 0.5);
                }
            }
        }
    }
    expect(problems).toEqual([]);
});

/**
 * Measure every column form label: words that break across lines or leave the label's content box, and where it sits.
 * @param {import('@playwright/test').Locator} form the column form
 * @returns {Promise<Array<{label: string, broken: string[], stacked: boolean, inColumn: boolean}>>} one entry per label
 */
function measureColumnLabels(form) {
    return form.evaluate((root) => [...root.querySelectorAll(':scope > .field')].map((field) => {
        const label = field.querySelector(':scope > .field__label');
        const control = field.querySelector(':scope > :is(.field__control, .segmented, .field-group)');
        const style = getComputedStyle(label);
        const box = label.getBoundingClientRect();
        const contentLeft = box.left + Number.parseFloat(style.borderLeftWidth) + Number.parseFloat(style.paddingLeft);
        const contentRight = box.right - Number.parseFloat(style.borderRightWidth) - Number.parseFloat(style.paddingRight);
        const broken = [];
        const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
        for (let text = walker.nextNode(); text; text = walker.nextNode()) {
            for (const match of text.data.matchAll(/\S+/gu)) {
                const range = document.createRange();
                range.setStart(text, match.index);
                range.setEnd(text, match.index + match[0].length);
                const rects = [...range.getClientRects()].filter((rect) => rect.width > 0);
                const lines = new Set(rects.map((rect) => Math.round(rect.top)));
                const outside = rects.some((rect) => rect.left < contentLeft - 0.5 || rect.right > contentRight + 0.5);
                if (lines.size > 1 || outside) {
                    broken.push(match[0]);
                }
            }
        }
        const controlBox = control.getBoundingClientRect();
        return {
            label: label.textContent.trim(),
            broken,
            stacked: box.bottom <= controlBox.top + 0.5,
            inColumn: box.right <= controlBox.left + 0.5 && box.top < controlBox.bottom
        };
    }));
}

test('column form labels wrap only between words and stack when a word does not fit, at 320 to 390 px', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    const problems = await openGallery(page);
    const form = page.locator('#form .form--columns');
    // A long single-word label, as translations produce, added after load so the layout must react to new fields.
    await form.evaluate((root) => {
        const field = root.querySelector('.field:has(#form-columns-priority)').cloneNode(true);
        field.querySelector('.field__label').textContent = 'Benachrichtigungseinstellungen';
        field.querySelector('.field__label').htmlFor = 'form-columns-long';
        field.querySelector('.field__control').id = 'form-columns-long';
        root.querySelector('.field:has(#form-columns-notes)').before(field);
    });
    for (const width of [320, 360, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        await expect.poll(async () => (await measureColumnLabels(form)).filter((row) => row.broken.length > 0),
            `${width} px: no label word breaks or overflows`).toEqual([]);
        const rows = await measureColumnLabels(form);
        for (const row of rows) {
            expect(row.stacked || row.inColumn, `${width} px: ${row.label} sits in the label column or above its control`).toBe(true);
        }
        expect(rows.find((row) => row.label === 'Benachrichtigungseinstellungen').stacked, `${width} px: the long word stacks`).toBe(true);
        expect(rows.find((row) => row.label === 'Project roots').stacked, `${width} px: Project roots stacks only at 320 px`).toBe(width === 320);
        expect(rows.find((row) => row.label === 'Priority').inColumn, `${width} px: short labels keep the column`).toBe(true);
    }
    expect(problems).toEqual([]);
});

test('form help toggle sits directly after its label text in stacked and column forms', { tag: '@any-theme' }, async ({ page }) => {
    const problems = await openGallery(page);
    const fields = page.locator('#form .field:has(> .field__help-toggle)');
    expect(await fields.count()).toBeGreaterThanOrEqual(3);
    const gaps = await fields.evaluateAll((list) => list.map((field) => {
        const label = field.querySelector(':scope > .field__label');
        const toggle = field.querySelector(':scope > .field__help-toggle').getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(label);
        const textRight = Math.max(...[...range.getClientRects()].map((rect) => rect.right));
        return { label: label.textContent.trim(), gap: toggle.left - textRight };
    }));
    for (const { label, gap } of gaps) {
        expect(gap, `${label} toggle sits beside its label text`).toBeGreaterThanOrEqual(0);
        expect(gap, `${label} toggle never sits in a column of its own`).toBeLessThanOrEqual(24);
    }
    await expect(page.locator('#form .form--columns #form-columns-title-help')).toBeVisible();
    expect(problems).toEqual([]);
});

test('column form help field keeps a long hint clear of a wide counter', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    const problems = await openGallery(page);
    const field = page.locator('#form .form--columns .field:has(> .field__help-toggle):has(> .field__counter)');
    const others = page.locator('#form .form--columns .field:not(.field--stacked):not(:has(> .field__help-toggle)) > .field__control');
    for (const width of [390, 800, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await field.evaluate((element) => {
            element.querySelector(':scope > .field__control').maxLength = 5000;
            element.querySelector(':scope > .field__hint').textContent = 'Shown as the heading in weekly summary emails, so keep it short and specific to the week.';
        });
        await field.locator('.field__control').fill('x'.repeat(1200));
        await expect(field.locator('.field__counter')).toHaveText('1200 / 5000');
        const boxes = await field.evaluate((element) => {
            const textBox = (part) => {
                const range = document.createRange();
                range.selectNodeContents(element.querySelector(`:scope > ${part}`));
                const rects = [...range.getClientRects()];
                return { left: Math.min(...rects.map((rect) => rect.left)), right: Math.max(...rects.map((rect) => rect.right)) };
            };
            return { hint: textBox('.field__hint'), counter: textBox('.field__counter'), control: element.querySelector(':scope > .field__control').getBoundingClientRect().left };
        });
        const otherLeft = await others.first().evaluate((control) => control.getBoundingClientRect().left);
        expect(boxes.hint.right, `${width}px hint ends before the counter starts`).toBeLessThan(boxes.counter.left);
        expect(Math.abs(boxes.control - otherLeft), `${width}px control keeps the shared start column`).toBeLessThanOrEqual(1);
    }
    expect(problems).toEqual([]);
});

test('column form help toggle collapses on click and previews its help on hover', { tag: '@any-theme' }, async ({ page }) => {
    const problems = await openGallery(page);
    const field = page.locator('#form .form--columns .field[data-field]').first();
    const toggle = field.locator('.field__help-toggle');
    const help = field.locator('.field__help');
    const preview = page.getByRole('tooltip').filter({ hasText: await help.textContent() });
    await toggle.evaluate(button => button.scrollIntoView({ block: 'center' }));
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(help).toBeVisible();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(help).toBeHidden();
    await page.mouse.move(0, 0);
    await toggle.hover();
    await expect(preview).toBeVisible();
    const [toggleBox, previewBox] = [await toggle.boundingBox(), await preview.boundingBox()];
    expect(Math.abs((previewBox.x + previewBox.width / 2) - (toggleBox.x + toggleBox.width / 2)), 'preview centers on its toggle').toBeLessThanOrEqual(previewBox.width / 2);
    expect(Math.min(Math.abs(previewBox.y - (toggleBox.y + toggleBox.height)), Math.abs(toggleBox.y - (previewBox.y + previewBox.height))), 'preview sits next to its toggle').toBeLessThanOrEqual(16);
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(help).toBeVisible();
    await expect(preview).toBeHidden();
    expect(problems).toEqual([]);
});
