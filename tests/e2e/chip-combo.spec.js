// Browser checks of the chip combo specimens in the gallery's #chip-combo section, at 1280, 390, and 320 px.
import { expect, test } from '@playwright/test';
import { brokenWords, enlargeText, expectAnchored, expectOnTop, openGallery, selectGalleryLook, smallTargets, squeezedChipButtons } from './gallery-helpers.js';

const WIDTHS = [1280, 390, 320];
const live = (page) => page.locator('[data-live-region="polite"]');
const chipLabels = (field) => field.locator('.chip-combo__chip-label').allTextContents();

/**
 * Open the gallery at a width and return the live specimens of the chip combo section.
 * @param {import('@playwright/test').Page} page page to drive
 * @param {number} width viewport width in pixels
 * @returns {Promise<{problems: string[], agents: import('@playwright/test').Locator, needs: import('@playwright/test').Locator,
 *   folders: import('@playwright/test').Locator}>} the problem list and the specimens
 */
async function open(page, width) {
    await page.setViewportSize({ width, height: 900 });
    const problems = await openGallery(page);
    const section = page.locator('#chip-combo');
    await section.scrollIntoViewIfNeeded();
    return {
        problems,
        agents: section.locator('[data-gallery-chip-combo="agents"] .chip-combo'),
        needs: section.locator('[data-gallery-chip-combo="needs"] .chip-combo'),
        folders: section.locator('[data-gallery-chip-combo="folders"] .chip-combo')
    };
}

/**
 * Measure where a field's open list sits: inside the viewport, and its distance from the input, negative when it overlaps.
 * @param {import('@playwright/test').Locator} field the chip combo
 * @returns {Promise<{inside: boolean, gap: number}>} whether the list fits the viewport, and its gap to the input
 */
function popupPlacement(field) {
    return field.evaluate((root) => {
        const input = root.querySelector('.chip-combo__input').getBoundingClientRect();
        const popup = root.querySelector('.chip-combo__popup').getBoundingClientRect();
        const below = popup.top >= input.top;
        return {
            inside: popup.top >= -0.5 && popup.bottom <= window.innerHeight + 0.5,
            gap: Math.round(below ? popup.top - input.bottom : input.top - popup.bottom)
        };
    });
}

/**
 * Scroll the page so a field's input ends a few pixels above the viewport bottom.
 * @param {import('@playwright/test').Locator} input the combobox input
 */
async function toViewportBottom(input) {
    await input.evaluate((element) => window.scrollBy(0, element.getBoundingClientRect().bottom - window.innerHeight + 8));
}

for (const width of WIDTHS) {
    test.describe(`at ${width} px`, () => {
        test('the section shows every use and state without overflow', async ({ page }, testInfo) => {
            const { problems } = await open(page, width);
            const section = page.locator('#chip-combo');
            await expect(section.locator('h2')).toHaveText('Chip combo box');
            await expect(section.getByRole('combobox', { name: 'Agents' })).toBeVisible();
            await expect(section.getByRole('combobox', { name: 'Needs' })).toBeVisible();
            await expect(section.getByRole('combobox', { name: 'Copybook libraries' })).toBeVisible();
            await expect(section.locator('[data-gallery-chip-combo="readonly"] .chip-combo__chip')).not.toHaveCount(0);
            await expect(section.locator('[data-gallery-chip-combo="readonly"] .chip__remove')).toHaveCount(0);
            await expect(section.locator('[data-gallery-chip-combo="disabled"] .chip-combo__input')).toBeDisabled();
            await expect(section.locator('[data-gallery-chip-combo="invalid"] .field__error')).toBeVisible();
            await expect(section.locator('.chip-combo__option.is-hover')).toHaveCount(1);
            await expect(section.locator('.chip-combo__option[aria-selected="true"]')).not.toHaveCount(0);
            expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
            // Every chip stays inside its field, wrapping long values instead of widening the page.
            const escaped = await section.locator('.chip-combo__chip').evaluateAll((chips) => chips.filter((chip) => {
                const field = chip.closest('.chip-combo').getBoundingClientRect();
                const box = chip.getBoundingClientRect();
                return box.left < field.left - 0.5 || box.right > field.right + 0.5;
            }).map((chip) => chip.textContent));
            expect(escaped).toEqual([]);
            await section.screenshot({ path: testInfo.outputPath(`chip-combo-${width}.png`) });
            expect(problems).toEqual([]);
        });

        test('chip buttons and options are 44 px targets with names', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
            const { agents } = await open(page, width);
            const { count, small } = await smallTargets(page, '#chip-combo .chip-combo__chip button, #chip-combo .chip-combo__option');
            expect(count).toBeGreaterThanOrEqual(8);
            expect(small).toEqual([]);
            await expect(agents.getByRole('button', { name: 'Remove claude' })).toBeVisible();
            await expect(agents.getByRole('button', { name: 'Move claude down' })).toBeEnabled();
            await expect(agents.getByRole('button', { name: 'Move claude up' })).toBeDisabled();
            await expect(agents.getByRole('button', { name: 'Move claude up' })).toHaveAccessibleDescription('claude is already first.');
            await expect(agents.getByRole('list', { name: 'Agents chosen' })).toBeVisible();
        });

        test('typing narrows the list, Enter adds a chip, and Backspace removes it, with announcements', { tag: '@any-theme' }, async ({ page }) => {
            const { agents, problems } = await open(page, width);
            const input = agents.getByRole('combobox', { name: 'Agents' });
            await input.click();
            await input.pressSequentially('ge');
            const listbox = page.getByRole('listbox', { name: 'Agents' });
            await expect(listbox).toBeVisible();
            await expect(listbox.getByRole('option')).toHaveText(['gemini']);
            await expect(input).toHaveAttribute('aria-expanded', 'true');
            await expectAnchored(page, input, agents.locator('.chip-combo__popup'));
            await expectOnTop(listbox.getByRole('option').first());
            const popup = await agents.locator('.chip-combo__popup').boundingBox();
            const field = await input.boundingBox();
            expect(Math.abs(popup.x - field.x)).toBeLessThan(1);
            expect(Math.abs(popup.width - field.width)).toBeLessThan(1);
            await input.press('Enter');
            expect(await chipLabels(agents)).toEqual(['claude', 'codex', 'gemini']);
            await expect(input).toHaveValue('');
            await expect(input).toBeFocused();
            await expect(live(page)).toHaveText('Added gemini.');
            await input.press('Backspace');
            expect(await chipLabels(agents)).toEqual(['claude', 'codex']);
            await expect(live(page)).toHaveText('Removed gemini.');
            await input.press('ArrowDown');
            await expect(input).toHaveAttribute('aria-activedescendant', /.+/);
            await input.press('Escape');
            await expect(input).toHaveAttribute('aria-expanded', 'false');
            await expect(listbox).toBeHidden();
            expect(problems).toEqual([]);
        });

        test('a click on an option adds it and keeps focus in the input', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
            const { agents } = await open(page, width);
            const input = agents.getByRole('combobox', { name: 'Agents' });
            await input.click();
            await input.pressSequentially('cop');
            await page.getByRole('listbox', { name: 'Agents' }).getByRole('option', { name: 'copilot', exact: true }).click();
            expect(await chipLabels(agents)).toEqual(['claude', 'codex', 'copilot']);
            await expect(input).toBeFocused();
        });

        test('async choices show loading, then labeled results', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
            const { needs } = await open(page, width);
            const input = needs.getByRole('combobox', { name: 'Needs' });
            await input.click();
            await input.pressSequentially('T03');
            await expect(needs.locator('.chip-combo__message')).toHaveText('Loading…');
            const option = page.getByRole('option', { name: /T0369 Anchor every Actions menu/ });
            await expect(option).toBeVisible();
            await expect(option.locator('.chip-combo__option-value')).toHaveText('support.webapp#T0369');
            await option.click();
            await expect(needs.locator('.chip-combo__chip-label').last()).toHaveText('T0369 Anchor every Actions menu under its button');
            await expect(needs.locator('input[type="hidden"]').last()).toHaveValue('support.webapp#T0369');
        });

        test('at 200% text, chip labels keep whole words and chip buttons wrap below a label they would squeeze', async ({ page }, testInfo) => {
            const { problems } = await open(page, width);
            const section = page.locator('#chip-combo');
            const chips = section.locator('.chip-combo__chip');
            expect(await squeezedChipButtons(chips), 'at 100% text').toEqual([]);
            await enlargeText(page);
            await expect(chips).not.toHaveCount(0);
            expect(await brokenWords(section.locator('.chip-combo__chip-label'))).toEqual([]);
            expect(await squeezedChipButtons(chips)).toEqual([]);
            const escaped = await chips.evaluateAll((elements) => elements.filter((chip) => {
                const field = chip.closest('.chip-combo').getBoundingClientRect();
                const box = chip.getBoundingClientRect();
                return box.left < field.left - 0.5 || box.right > field.right + 0.5 || box.right > window.innerWidth + 0.5;
            }).map((chip) => chip.textContent));
            expect(escaped).toEqual([]);
            await section.screenshot({ path: testInfo.outputPath(`chip-combo-${width}-text-200.png`) });
            expect(problems).toEqual([]);
        });

        test('at 200% text, a refused choice shows and announces its reason in whole words', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
            const { needs, folders, problems } = await open(page, width);
            await enlargeText(page);
            const input = needs.getByRole('combobox', { name: 'Needs' });
            const before = await chipLabels(needs);
            await input.click();
            await input.pressSequentially('T0105');
            const reason = needs.locator('.chip-combo__message--refusal');
            await expect(reason).toHaveText('T0105 Draw the review queue is already chosen.');
            await expect(reason).toBeInViewport();
            await expect(live(page)).toHaveText('T0105 Draw the review queue is already chosen.');
            expect(await brokenWords(reason)).toEqual([]);
            await input.press('Enter');
            expect(await chipLabels(needs)).toEqual(before);
            await expect(reason).toBeVisible();
            await input.fill('');
            await input.pressSequentially('T0104');
            await expect(reason).toHaveText('T0104 cannot need itself.');
            await expect(live(page)).toHaveText('T0104 cannot need itself.');
            await input.fill('');
            await input.pressSequentially('T03');
            const listbox = page.getByRole('listbox', { name: 'Needs' });
            await expect(listbox.getByRole('option')).not.toHaveCount(0);
            expect(await brokenWords(listbox.locator('.chip-combo__option-label, .chip-combo__option-value'))).toEqual([]);
            await input.press('Escape');
            const folder = folders.getByRole('combobox', { name: 'Copybook libraries' });
            await folder.click();
            await folder.pressSequentially('copylib');
            await folder.press('Enter');
            await expect(folders.locator('.chip-combo__message--refusal')).toHaveText('copylib is already chosen.');
            await expect(folders.locator('.chip-combo__message--refusal')).toBeInViewport();
            expect(await chipLabels(folders)).toEqual(['copylib', 'src/main/cobol/copy-books-from-the-old-mainframe']);
            expect(problems).toEqual([]);
        });

        for (const big of [false, true]) {
            test(`an open list stays in the viewport and next to its input, near the bottom too${big ? ', at 200% text' : ''}`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
                const { problems } = await open(page, width);
                if (big) {
                    await enlargeText(page);
                }
                const section = page.locator('#chip-combo');
                const models = section.locator('[data-gallery-chip-combo="models"] .chip-combo');
                const needs = section.locator('[data-gallery-chip-combo="needs"] .chip-combo');
                // Gap of 4 px, the --space-1 step, doubled at 200% text.
                const gap = big ? 8 : 4;
                const input = models.getByRole('combobox', { name: 'Agent models' });
                await toViewportBottom(input);
                await input.focus();
                await input.press('ArrowDown');
                await expect(models.getByRole('option')).not.toHaveCount(0);
                expect(await popupPlacement(models)).toEqual({ inside: true, gap });
                await input.pressSequentially('zz');
                await expect(models.locator('.chip-combo__message')).toHaveText('No matches.');
                expect(await popupPlacement(models)).toEqual({ inside: true, gap });
                await input.press('Escape');
                await input.press('Escape');
                const task = needs.getByRole('combobox', { name: 'Needs' });
                await task.scrollIntoViewIfNeeded();
                await task.click();
                await task.pressSequentially('T03');
                await expect(page.getByRole('listbox', { name: 'Needs' }).getByRole('option')).not.toHaveCount(0);
                expect(await popupPlacement(needs)).toEqual({ inside: true, gap });
                expect(problems).toEqual([]);
            });
        }

        test('chip buttons keep 44 px targets in a narrow field, read-only chips stay compact, and wrapped buttons sit close below', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
            const { agents, problems } = await open(page, width);
            const section = page.locator('#chip-combo');
            const readonly = section.locator('[data-gallery-chip-combo="readonly"] .chip-combo__chip').first();
            const plain = await readonly.evaluate((chip) => {
                const sample = chip.ownerDocument.createElement('span');
                sample.className = 'chip';
                sample.textContent = chip.textContent;
                // Measured outside the chip row, which would stretch it to its neighbors' height.
                chip.closest('section').append(sample);
                const height = sample.getBoundingClientRect().height;
                sample.remove();
                return height;
            });
            expect(Math.round((await readonly.boundingBox()).height), 'read-only chip height').toBe(Math.round(plain));
            for (const field of [140, 120]) {
                await agents.evaluate((element, size) => {
                    element.style.inlineSize = `${size}px`;
                }, field);
                const sizes = await agents.locator('.chip-combo__chip button').evaluateAll((buttons) => buttons.map((button) => {
                    const box = button.getBoundingClientRect();
                    const chip = button.closest('.chip-combo__chip').getBoundingClientRect();
                    return { narrow: box.width < 43.5, outside: box.left < chip.left - 0.5 || box.right > chip.right + 0.5 };
                }));
                expect(sizes.filter((size) => size.narrow || size.outside), `${field} px field`).toEqual([]);
            }
            await agents.evaluate((element) => {
                element.style.inlineSize = '';
            });
            for (const text of [false]) {
                for (const look of ['neutral', 'warm', 'bright']) {
                    await selectGalleryLook(page, look);
                    // A read-only chip centers its label like a plain chip, inside its border.
                    const offset = await readonly.evaluate((chip) => {
                        const box = chip.getBoundingClientRect();
                        const label = chip.querySelector('.chip-combo__chip-label').getBoundingClientRect();
                        return Math.abs((label.top + label.bottom) / 2 - (box.top + box.bottom) / 2);
                    });
                    expect(offset, `${look} read-only label offset${text ? ' at 200% text' : ''}`).toBeLessThanOrEqual(1);
                }
            }
            await selectGalleryLook(page, 'neutral');
            await enlargeText(page);
            // A label whose buttons wrap below keeps them within one --space-2 step of its last line, plus the chip gap.
            const gaps = await section.locator('.chip-combo__chip').evaluateAll((chips) => chips.flatMap((chip) => {
                const label = chip.querySelector('.chip-combo__chip-label');
                const button = chip.querySelector('button');
                if (!label || !button) {
                    return [];
                }
                const range = document.createRange();
                range.selectNodeContents(label);
                const rects = [...range.getClientRects()];
                const text = rects.at(-1).bottom;
                const top = button.getBoundingClientRect().top;
                return top >= text - 0.5 ? [{ label: label.textContent, gap: Math.round(top - text) }] : [];
            }));
            const rem = await page.evaluate(() => Number.parseFloat(getComputedStyle(document.documentElement).fontSize));
            expect(gaps.filter((entry) => entry.gap > rem * 0.75)).toEqual([]);
            for (const text of [true]) {
                for (const look of ['neutral', 'warm', 'bright']) {
                    await selectGalleryLook(page, look);
                    // A read-only chip centers its label like a plain chip, inside its border.
                    const offset = await readonly.evaluate((chip) => {
                        const box = chip.getBoundingClientRect();
                        const label = chip.querySelector('.chip-combo__chip-label').getBoundingClientRect();
                        return Math.abs((label.top + label.bottom) / 2 - (box.top + box.bottom) / 2);
                    });
                    expect(offset, `${look} read-only label offset${text ? ' at 200% text' : ''}`).toBeLessThanOrEqual(1);
                }
            }
            await selectGalleryLook(page, 'neutral');
            expect(problems).toEqual([]);
        });

        test('a reorderable field stacks its chips one per row at full width, with the buttons at the end edge', async ({ page }, testInfo) => {
            const { agents, problems } = await open(page, width);
            const input = agents.getByRole('combobox', { name: 'Agents' });
            await input.click();
            await input.pressSequentially('ge');
            await input.press('Enter');
            await input.press('Escape');
            expect(await chipLabels(agents)).toEqual(['claude', 'codex', 'gemini']);
            for (const big of [false, true]) {
                if (big) {
                    await enlargeText(page);
                }
                const rows = await agents.locator('.chip-combo__chips').evaluate((list) => {
                    const box = list.getBoundingClientRect();
                    return [...list.children].map((chip) => {
                        const own = chip.getBoundingClientRect();
                        const actions = chip.querySelector('.chip-combo__chip-actions').getBoundingClientRect();
                        const end = Number.parseFloat(getComputedStyle(chip).paddingInlineEnd) + Number.parseFloat(getComputedStyle(chip).borderInlineEndWidth);
                        return {
                            label: chip.querySelector('.chip-combo__chip-label').textContent,
                            fullWidth: Math.abs(own.left - box.left) < 0.5 && Math.abs(own.right - box.right) < 0.5,
                            atEnd: Math.abs(actions.right - (own.right - end)) < 0.5,
                            top: own.top,
                            bottom: own.bottom
                        };
                    });
                });
                const text = big ? ' at 200% text' : '';
                expect(rows.filter((row) => !row.fullWidth).map((row) => row.label), `chips narrower than the field${text}`).toEqual([]);
                expect(rows.filter((row) => !row.atEnd).map((row) => row.label), `buttons away from the end edge${text}`).toEqual([]);
                const overlapping = rows.slice(1).filter((row, at) => row.top < rows[at].bottom - 0.5).map((row) => row.label);
                expect(overlapping, `chips sharing a row${text}`).toEqual([]);
                expect(await brokenWords(agents.locator('.chip-combo__chip-label')), `broken words${text}`).toEqual([]);
                expect(await squeezedChipButtons(agents.locator('.chip-combo__chip')), `squeezed buttons${text}`).toEqual([]);
            }
            // A field without reorderable keeps its chips side by side.
            const folders = page.locator('#chip-combo [data-gallery-chip-combo="folders"] .chip-combo__chips');
            await expect(folders).not.toHaveClass(/chip-combo__chips--stacked/);
            expect(await folders.evaluate((list) => getComputedStyle(list).flexDirection)).toBe('row');
            await agents.screenshot({ path: testInfo.outputPath(`chip-combo-stacked-${width}.png`) });
            expect(problems).toEqual([]);
        });

        test('Move up and Move down reorder chips from the keyboard and keep focus, announcing the new position', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
            const { agents } = await open(page, width);
            const down = agents.getByRole('button', { name: 'Move claude down' });
            await down.focus();
            await page.keyboard.press('Enter');
            expect(await chipLabels(agents)).toEqual(['codex', 'claude']);
            await expect(live(page)).toHaveText('Moved claude to position 2 of 2.');
            // Move down is disabled on the last chip, so focus moves to Move up.
            const up = agents.getByRole('button', { name: 'Move claude up' });
            await expect(up).toBeFocused();
            await expect(agents.getByRole('button', { name: 'Move claude down' })).toHaveAccessibleDescription('claude is already last.');
            await page.keyboard.press('Space');
            expect(await chipLabels(agents)).toEqual(['claude', 'codex']);
            await expect(live(page)).toHaveText('Moved claude to position 1 of 2.');
            await expect(agents.getByRole('button', { name: 'Move claude down' })).toBeFocused();
        });
    });
}

test('a mouse drag moves a chip into the place of the chip it lands on', { tag: '@any-theme' }, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name.startsWith('mobile'), 'Dragging is a desktop pointer feature.');
    const { agents } = await open(page, 1280);
    const input = agents.getByRole('combobox', { name: 'Agents' });
    await input.click();
    await input.pressSequentially('ge');
    await input.press('Enter');
    expect(await chipLabels(agents)).toEqual(['claude', 'codex', 'gemini']);
    await agents.locator('.chip-combo__chip').nth(2).dragTo(agents.locator('.chip-combo__chip').nth(0));
    expect(await chipLabels(agents)).toEqual(['gemini', 'claude', 'codex']);
    await expect(live(page)).toHaveText('Moved gemini to position 1 of 3.');
});

test('allowNew adds typed folders, and the open list escapes a clipping container', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    const { folders } = await open(page, 390);
    const input = folders.getByRole('combobox', { name: 'Copybook libraries' });
    await input.click();
    await input.pressSequentially('src/shared/copy');
    await input.press('Enter');
    await expect(folders.locator('.chip-combo__chip-label').last()).toHaveText('src/shared/copy');
    await input.press('ArrowDown');
    await expect(folders.locator('.chip-combo__popup')).toBeVisible();
    // The popup is in the top layer, so its own topmost element is itself, not a later specimen.
    await expectOnTop(folders.getByRole('option').first());
});

test('a same-project option whose label starts with its ID shows the ID once', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    const { needs, problems } = await open(page, 390);
    const input = needs.getByRole('combobox', { name: 'Needs' });
    await input.click();
    await input.pressSequentially('T0106');
    const option = page.getByRole('option', { name: 'T0106 Show refusal reasons' });
    await expect(option).toBeVisible();
    await expect(option.locator('.chip-combo__option-value')).toHaveCount(0);
    expect(problems).toEqual([]);
});

test('agent models hide the other models of an agent that has one', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    const { problems } = await open(page, 390);
    const models = page.locator('#chip-combo [data-gallery-chip-combo="models"] .chip-combo');
    const input = models.getByRole('combobox', { name: 'Agent models' });
    await input.click();
    await input.press('ArrowDown');
    const listbox = page.getByRole('listbox', { name: 'Agent models' });
    await expect(listbox.getByRole('option')).toHaveText(['codex · gpt-5codex=gpt-5', 'codex · gpt-5-minicodex=gpt-5-mini', 'gemini · progemini=pro']);
    await input.press('Enter');
    await input.press('ArrowDown');
    await expect(listbox.getByRole('option')).toHaveText(['gemini · progemini=pro']);
    expect(problems).toEqual([]);
});

// 256 px is the reflow height of WCAG 1.4.10, the shortest viewport the list must fit.
for (const [width, height] of [[320, 568], [1280, 256], [320, 256], [1280, 220]]) {
    test(`at ${width} by ${height} px with 200% text, the open list stays in the viewport, keeping its message inside and an option in view`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
        await page.setViewportSize({ width, height });
        const problems = await openGallery(page);
        await enlargeText(page);
        const section = page.locator('#chip-combo');
        const needs = section.locator('[data-gallery-chip-combo="needs"] .chip-combo');
        const models = section.locator('[data-gallery-chip-combo="models"] .chip-combo');
        const measure = (field) => field.evaluate((root) => {
            const popup = root.querySelector('.chip-combo__popup').getBoundingClientRect();
            const input = root.querySelector('.chip-combo__input').getBoundingClientRect();
            const message = root.querySelector('.chip-combo__message');
            const list = root.querySelector('.chip-combo__listbox');
            const option = list.querySelector('[role="option"]');
            const own = message.textContent ? message.getBoundingClientRect() : popup;
            const scrolls = ['auto', 'scroll'].includes(getComputedStyle(root.querySelector('.chip-combo__popup')).overflowY);
            return {
                // A popup that scrolls keeps a taller message inside its border, reachable by scrolling.
                messageInside: scrolls || (own.top >= popup.top - 0.5 && own.bottom <= popup.bottom + 0.5),
                coversInput: popup.top < input.bottom - 0.5 && popup.bottom > input.top + 0.5,
                inViewport: popup.top >= -0.5 && popup.bottom <= window.innerHeight + 0.5,
                optionFits: !option || list.clientHeight >= option.getBoundingClientRect().height - 0.5
            };
        });
        const task = needs.getByRole('combobox', { name: 'Needs' });
        await task.evaluate((element) => element.scrollIntoView({ block: 'center' }));
        await task.focus();
        await task.pressSequentially('T0105');
        await expect(needs.locator('.chip-combo__message--refusal')).toHaveText('T0105 Draw the review queue is already chosen.');
        expect(await measure(needs), 'Needs refusal').toEqual({ messageInside: true, coversInput: false, inViewport: true, optionFits: true });
        await task.press('Escape');
        await task.press('Escape');
        const model = models.getByRole('combobox', { name: 'Agent models' });
        await model.evaluate((element) => element.scrollIntoView({ block: 'center' }));
        await model.focus();
        await model.press('ArrowDown');
        await expect(models.getByRole('option')).not.toHaveCount(0);
        expect(await measure(models), 'Agent models list').toEqual({ messageInside: true, coversInput: false, inViewport: true, optionFits: true });
        expect(problems).toEqual([]);
    });
}

test('the gallery pairs its refusal line with the chosen chip it refers to', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    await open(page, 1280);
    const refused = page.locator('#chip-combo').locator('.chip-combo-specimen').filter({ has: page.locator('.chip-combo__message--refusal') });
    await expect(refused.locator('.chip-combo__input')).toHaveValue('T0105');
    await expect(refused.locator('.chip-combo__chip-label')).toHaveText('T0105 Draw the review queue');
});

test('every chosen-chip list in the gallery has role="list" and exposes list semantics', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    const { problems } = await open(page, 1280);
    const lists = page.locator('.chip-combo__chips');
    const count = await lists.count();
    expect(count).toBeGreaterThanOrEqual(8);
    let visibleLists = 0;
    for (let index = 0; index < count; index += 1) {
        const list = lists.nth(index);
        await expect(list).toHaveAttribute('role', 'list');
        const chipCount = await list.locator('.chip-combo__chip').count();
        if (chipCount > 0) {
            visibleLists += 1;
            const label = await list.getAttribute('aria-label');
            const accessible = page.getByRole('list', { name: label, exact: true });
            await expect(accessible).toBeVisible();
            await expect(accessible.getByRole('listitem')).toHaveCount(chipCount);
        }
    }
    expect(visibleLists).toBeGreaterThanOrEqual(7);
    expect(problems).toEqual([]);
});

test('at 320 by 256 px with 200% text, scrolling up with the list open moves the page instead of snapping back', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 256 });
    const problems = await openGallery(page);
    await enlargeText(page);
    const models = page.locator('#chip-combo [data-gallery-chip-combo="models"] .chip-combo');
    const input = models.getByRole('combobox', { name: 'Agent models' });
    await input.evaluate((element) => element.scrollIntoView({ block: 'center' }));
    await input.focus();
    await input.press('ArrowDown');
    await expect(models.getByRole('option')).not.toHaveCount(0);
    // The input keeps room above it for its focus glow.
    expect(await input.evaluate((element) => Math.round(element.getBoundingClientRect().top))).toBeGreaterThan(0);
    const before = await page.evaluate(() => window.scrollY);
    // 60 px up leaves too little room on either side of the input, where a re-placement used to scroll it back.
    await page.evaluate(() => window.scrollBy(0, -60));
    await page.waitForTimeout(300);
    expect(Math.round(before - await page.evaluate(() => window.scrollY))).toBe(60);
    expect(problems).toEqual([]);
});

test.describe('touch tap at 390 px', () => {
    test.use({ hasTouch: true });

    test('a tap on the input opens the listbox with every option, and tapping an option adds it', { tag: '@any-theme' }, async ({ page }) => {
        const { agents, problems } = await open(page, 390);
        const input = agents.getByRole('combobox', { name: 'Agents' });
        const listbox = page.getByRole('listbox', { name: 'Agents' });
        await input.tap();
        await expect(input).toHaveAttribute('aria-expanded', 'true');
        await expect(input).not.toHaveAttribute('aria-activedescendant', /.+/);
        await expect(listbox).toBeVisible();
        await expect(listbox.getByRole('option')).toHaveText(['gemini', 'copilot']);
        await expectAnchored(page, input, agents.locator('.chip-combo__popup'));
        await expectOnTop(listbox.getByRole('option').first());
        expect(await popupPlacement(agents)).toEqual({ inside: true, gap: 4 });
        await listbox.getByRole('option', { name: 'gemini', exact: true }).tap();
        expect(await chipLabels(agents)).toEqual(['claude', 'codex', 'gemini']);
        await expect(listbox).toBeHidden();
        await input.tap();
        await expect(listbox.getByRole('option')).toHaveText(['copilot']);
        expect(problems).toEqual([]);
    });

    test('typing after tapping the input filters the list, and stray text still validates on blur', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
        const { problems } = await open(page, 390);
        const models = page.locator('#chip-combo [data-gallery-chip-combo="models"] .chip-combo');
        const input = models.getByRole('combobox', { name: 'Agent models' });
        const listbox = page.getByRole('listbox', { name: 'Agent models' });
        await input.scrollIntoViewIfNeeded();
        await input.tap();
        await expect(listbox.getByRole('option')).toHaveText([
            'codex · gpt-5codex=gpt-5', 'codex · gpt-5-minicodex=gpt-5-mini', 'gemini · progemini=pro'
        ]);
        await input.pressSequentially('gem');
        await expect(listbox.getByRole('option')).toHaveText(['gemini · progemini=pro']);
        await input.fill('unknown');
        await page.locator('#chip-combo-title').tap();
        await expect(listbox).toBeHidden();
        await expect(models.locator('.field__error')).toHaveText('Choose a match or clear the typed text.');
        expect(problems).toEqual([]);
    });
});
