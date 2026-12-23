// Browser checks that library text wraps between words, not inside them, on phones with 200% text.
import { expect, test } from '@playwright/test';
import { TEXT_200, TEXT_SPACING, escapingText, midWordBreaks, openGallery } from './gallery-helpers.js';

// Gallery sections whose text still escapes its boxes with 200% text, each with the task that fixes it.
const KNOWN_ESCAPES = {
    menu: 'T0386', popover: 'T0386', tooltip: 'T0386', toast: 'T0386', 'account-menu': 'T0386', 'detail-panel': 'T0386'
};

for (const width of [390, 320]) {
    test(`gallery text wraps only between words at ${width} px with 200% text`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        const problems = await openGallery(page);
        await page.addStyleTag({ content: TEXT_200 });
        expect(await midWordBreaks(page.locator('main'))).toEqual([]);
        expect(problems).toEqual([]);
    });

    for (const [name, styles] of [['200% text', [TEXT_200]], ['200% text and text spacing', [TEXT_200, TEXT_SPACING]]]) {
        test(`gallery text stays inside its boxes at ${width} px with ${name}`, async ({ page }) => {
            await page.setViewportSize({ width, height: 900 });
            const problems = await openGallery(page);
            for (const content of styles) {
                await page.addStyleTag({ content });
            }
            const escaped = await escapingText(page.locator('main'));
            expect(escaped.filter((entry) => !KNOWN_ESCAPES[entry.section])).toEqual([]);
            expect(problems).toEqual([]);
        });
    }
}

test('the escaping text probe flags text past its row and text clipped without an ellipsis', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    const problems = await openGallery(page);
    await page.locator('#card').evaluate((section) => {
        const fixture = document.createElement('div');
        fixture.id = 'escape-fixture';
        fixture.innerHTML = `
            <div style="display: flex; inline-size: 8rem"><span style="flex: none">Unbreakable-sample-text-wider-than-row</span></div>
            <div style="inline-size: 8rem; overflow: hidden; white-space: nowrap">Clipped sample text without ellipsis</div>
            <div style="inline-size: 8rem; overflow: hidden; white-space: nowrap; text-overflow: ellipsis" title="Truncated sample text with a title">Truncated sample text with a title</div>
            <div style="inline-size: 8rem; overflow-x: auto; white-space: nowrap">Scrolling sample text inside a scroll container</div>`;
        section.prepend(fixture);
    });
    const escaped = await escapingText(page.locator('#escape-fixture'));
    expect(escaped.map((entry) => entry.text)).toEqual(['Unbreakable-sample-text-wider-than-row', 'Clipped sample text without ellipsis']);
    expect(escaped[1].overflow).toContain('clipped');
    expect(problems).toEqual([]);
});

test('a card keeps its button labels whole and stacks the buttons when they do not fit', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    const problems = await openGallery(page);
    await page.addStyleTag({ content: TEXT_200 });
    const card = page.locator('#card .card:has(.card__actions)').first();
    await card.evaluate((root) => {
        const actions = root.querySelector('.card__actions');
        actions.replaceChildren(...['Retry', 'Dismiss', 'Notifications'].map((label) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'button button--secondary';
            button.textContent = label;
            return button;
        }));
    });
    expect(await midWordBreaks(card)).toEqual([]);
    const fits = await card.evaluate((root) => {
        const actions = root.querySelector('.card__actions').getBoundingClientRect();
        return [...root.querySelectorAll('.card__actions .button')].every((button) => {
            const box = button.getBoundingClientRect();
            return box.left >= actions.left - 0.5 && box.right <= actions.right + 0.5;
        });
    });
    expect(fits, 'every button stays inside the actions row').toBe(true);
    expect(await card.evaluate((root) => root.scrollWidth - root.clientWidth), 'the card does not scroll sideways').toBe(0);
    expect(problems).toEqual([]);
});

test('a button keeps its label whole inside a container that breaks anywhere', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    const problems = await openGallery(page);
    await page.addStyleTag({ content: TEXT_200 });
    const row = page.locator('#card');
    await row.evaluate((section) => {
        const banner = document.createElement('div');
        banner.id = 'anywhere-banner';
        banner.style.cssText = 'display: flex; overflow-wrap: anywhere';
        const message = document.createElement('p');
        message.textContent = 'The first load failed because the server did not answer in time.';
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'button button--secondary';
        button.textContent = 'Retry';
        banner.append(message, button);
        section.prepend(banner);
    });
    expect(await midWordBreaks(page.locator('#anywhere-banner .button'))).toEqual([]);
    expect(problems).toEqual([]);
});

for (const width of [390, 320]) {
    for (const [name, styles] of [['200% text', [TEXT_200]], ['200% text and text spacing', [TEXT_200, TEXT_SPACING]]]) {
        test(`form, field, field-group, segmented, and switch keep text and help buttons inside at ${width} px with ${name}`, async ({ page }) => {
            await page.setViewportSize({ width, height: 900 });
            const problems = await openGallery(page);
            for (const content of styles) {
                await page.addStyleTag({ content });
            }
            const sections = ['form', 'field', 'field-group', 'segmented', 'switch'];
            const escaped = [];
            for (const id of sections) {
                escaped.push(...(await escapingText(page.locator(`#${id}`))).map((entry) => ({ section: id, ...entry })));
            }
            expect(escaped).toEqual([]);
            for (const id of sections) {
                expect(await midWordBreaks(page.locator(`#${id}`)), id).toEqual([]);
            }
            const outsideToggles = await page.locator('#form .field, #field .field').evaluateAll((fields) => fields.flatMap((field) => {
                const toggle = field.querySelector(':scope > .field__help-toggle');
                if (!toggle) {
                    return [];
                }
                const fieldBox = field.getBoundingClientRect();
                const toggleBox = toggle.getBoundingClientRect();
                if (toggleBox.left >= fieldBox.left - 0.5 && toggleBox.right <= fieldBox.right + 0.5) {
                    return [];
                }
                return [field.querySelector(':scope > .field__label')?.textContent.trim() ?? ''];
            }));
            expect(outsideToggles, 'every help button stays inside its field').toEqual([]);
            const switchErrorOffset = await page.locator('#switch .state:has(#switch-error)').evaluate((state) => {
                const label = state.querySelector('.switch__label');
                const error = state.querySelector('#switch-error');
                const range = document.createRange();
                range.selectNodeContents(label.firstChild);
                const labelStart = range.getBoundingClientRect().left;
                const errorStart = error.getBoundingClientRect().left + Number.parseFloat(getComputedStyle(error).paddingLeft);
                return Math.abs(errorStart - labelStart);
            });
            expect(switchErrorOffset, 'switch error aligns with its stacked label').toBeLessThanOrEqual(1);
            expect(problems).toEqual([]);
        });
    }
}

for (const width of [390, 320]) {
    for (const [name, styles] of [['200% text', [TEXT_200]], ['200% text and text spacing', [TEXT_200, TEXT_SPACING]]]) {
        test(`selection rows, chips, and entry-list chips keep their text inside at ${width} px with ${name}`, async ({ page }) => {
            await page.setViewportSize({ width, height: 900 });
            const problems = await openGallery(page);
            for (const content of styles) {
                await page.addStyleTag({ content });
            }
            await page.locator('#selection .selection__control').nth(1).check();
            const escaped = [];
            for (const id of ['selection', 'chip', 'entry-list']) {
                escaped.push(...(await escapingText(page.locator(`#${id}`))).map((entry) => ({ section: id, ...entry })));
            }
            expect(escaped).toEqual([]);
            for (const id of ['selection', 'chip', 'entry-list']) {
                expect(await midWordBreaks(page.locator(`#${id}`)), id).toEqual([]);
            }
            expect(problems).toEqual([]);
        });
    }
}

for (const width of [390, 320]) {
    for (const [name, styles] of [['200% text', [TEXT_200]], ['200% text and text spacing', [TEXT_200, TEXT_SPACING]]]) {
        test(`the help page keeps its text inside its boxes at ${width} px with ${name}`, async ({ page }) => {
            const errors = [];
            page.on('pageerror', (error) => errors.push(String(error)));
            await page.setViewportSize({ width, height: 900 });
            await page.goto('/demo/help-page.html');
            await page.waitForLoadState('networkidle');
            for (const content of styles) {
                await page.addStyleTag({ content });
            }
            expect(await escapingText(page.locator('body'))).toEqual([]);
            expect(await midWordBreaks(page.locator('body'))).toEqual([]);
            expect(errors).toEqual([]);
        });
    }
}

for (const width of [1280, 390]) {
    test(`chip-combo chips keep their buttons beside a wrapped label at ${width} px with 100% text`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        const problems = await openGallery(page);
        const dropped = await page.locator('#chip-combo').evaluate((section) => [...section.querySelectorAll('.chip-combo__chip')].flatMap((chip) => {
            const label = chip.querySelector('.chip-combo__chip-label');
            const box = label?.getBoundingClientRect();
            if (!box || box.width === 0) {
                return [];
            }
            return [...chip.querySelectorAll('button')]
                .filter((button) => button.getBoundingClientRect().top >= box.bottom - 1)
                .map(() => label.textContent.trim().slice(0, 40));
        }));
        expect(dropped, 'labels whose buttons dropped below them').toEqual([]);
        expect(problems).toEqual([]);
    });
}

test('a hidden entry-list chip stays hidden', async ({ page }) => {
    const problems = await openGallery(page);
    const display = await page.locator('#entry-list .entry-list__meta').first().evaluate((meta) => {
        const chip = document.createElement('span');
        chip.className = 'chip';
        chip.hidden = true;
        chip.textContent = 'Hidden sample';
        meta.append(chip);
        return getComputedStyle(chip).display;
    });
    expect(display).toBe('none');
    expect(problems).toEqual([]);
});

for (const width of [390, 320]) {
    for (const [name, styles] of [['200% text', [TEXT_200]], ['200% text and text spacing', [TEXT_200, TEXT_SPACING]]]) {
        test(`inbox and expanded release notes keep their text inside at ${width} px with ${name}`, async ({ page }) => {
            await page.setViewportSize({ width, height: 900 });
            const problems = await openGallery(page);
            await page.locator('#release-notes [data-release-notes-filter="all"]').click();
            await page.locator('#release-notes [data-release-notes-more]').click();
            while (await page.locator('#release-notes button[aria-expanded="false"]').count() > 0) {
                await page.locator('#release-notes button[aria-expanded="false"]').first().click();
            }
            for (const content of styles) {
                await page.addStyleTag({ content });
            }
            for (const id of ['inbox', 'release-notes']) {
                expect(await escapingText(page.locator(`#${id}`)), id).toEqual([]);
                expect(await midWordBreaks(page.locator(`#${id}`)), id).toEqual([]);
            }
            expect(problems).toEqual([]);
        });

        test(`the portal inbox keeps its text inside at ${width} px with ${name}`, async ({ page }) => {
            const errors = [];
            page.on('pageerror', (error) => errors.push(String(error)));
            await page.setViewportSize({ width, height: 900 });
            await page.goto('/demo/shell-portal.html', { waitUntil: 'networkidle' });
            await page.locator('#sample-inbox [data-selection-item]').first().check();
            for (const content of styles) {
                await page.addStyleTag({ content });
            }
            expect(await escapingText(page.locator('#sample-inbox'))).toEqual([]);
            expect(await midWordBreaks(page.locator('#sample-inbox'))).toEqual([]);
            expect(errors).toEqual([]);
        });
    }
}

test('hidden inbox and release-notes chips stay hidden', async ({ page }) => {
    const problems = await openGallery(page);
    const hiddenDisplays = await page.evaluate(() => {
        const inboxMeta = document.querySelector('#inbox .inbox__meta');
        const inboxChip = document.createElement('span');
        inboxChip.className = 'chip';
        inboxChip.hidden = true;
        inboxChip.textContent = 'Hidden source';
        inboxMeta.append(inboxChip);

        const releaseStatus = document.querySelector('#release-notes [data-release-notes-status]');
        const clone = releaseStatus.cloneNode(true);
        clone.hidden = true;
        releaseStatus.after(clone);

        return [getComputedStyle(inboxChip).display, getComputedStyle(clone).display];
    });
    expect(hiddenDisplays).toEqual(['none', 'none']);
    expect(problems).toEqual([]);
});
