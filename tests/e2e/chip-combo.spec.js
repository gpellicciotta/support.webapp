// Browser checks of the chip combo specimens in the gallery's #chip-combo section, at 1280, 390, and 320 px.
import { expect, test } from '@playwright/test';
import { expectAnchored, expectOnTop, openGallery, smallTargets } from './gallery-helpers.js';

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

        test('chip buttons and options are 44 px targets with names', async ({ page }) => {
            const { agents } = await open(page, width);
            const { count, small } = await smallTargets(page, '#chip-combo .chip-combo__chip button, #chip-combo .chip-combo__option');
            expect(count).toBeGreaterThanOrEqual(8);
            expect(small).toEqual([]);
            await expect(agents.getByRole('button', { name: 'Remove claude' })).toBeVisible();
            await expect(agents.getByRole('button', { name: 'Move claude later' })).toBeEnabled();
            await expect(agents.getByRole('button', { name: 'Move claude earlier' })).toBeDisabled();
            await expect(agents.getByRole('list', { name: 'Agents chosen' })).toBeVisible();
        });

        test('typing narrows the list, Enter adds a chip, and Backspace removes it, with announcements', async ({ page }) => {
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

        test('a click on an option adds it and keeps focus in the input', async ({ page }) => {
            const { agents } = await open(page, width);
            const input = agents.getByRole('combobox', { name: 'Agents' });
            await input.click();
            await input.pressSequentially('cop');
            await page.getByRole('listbox', { name: 'Agents' }).getByRole('option', { name: 'copilot', exact: true }).click();
            expect(await chipLabels(agents)).toEqual(['claude', 'codex', 'copilot']);
            await expect(input).toBeFocused();
        });

        test('async choices show loading, then labeled results', async ({ page }) => {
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

        test('move buttons reorder chips and keep focus, announcing the new position', async ({ page }) => {
            const { agents } = await open(page, width);
            const later = agents.getByRole('button', { name: 'Move claude later' });
            await later.focus();
            await page.keyboard.press('Enter');
            expect(await chipLabels(agents)).toEqual(['codex', 'claude']);
            await expect(live(page)).toHaveText('Moved claude to position 2 of 2.');
            await expect(agents.getByRole('button', { name: 'Move claude earlier' })).toBeFocused();
        });
    });
}

test('a mouse drag moves a chip into the place of the chip it lands on', async ({ page }, testInfo) => {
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

test('allowNew adds typed folders, and the open list escapes a clipping container', async ({ page }) => {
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

test('agent models hide the other models of an agent that has one', async ({ page }) => {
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
