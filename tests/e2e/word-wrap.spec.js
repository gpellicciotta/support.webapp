// Browser checks that library text wraps between words, not inside them, on phones with 200% text.
import { expect, test } from '@playwright/test';
import { TEXT_200, TEXT_SPACING, escapingText, midWordBreaks, openGallery } from './gallery-helpers.js';

for (const width of [390, 320]) {
    test(`gallery text wraps only between words at ${width} px with 200% text`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        const problems = await openGallery(page);
        await page.addStyleTag({ content: TEXT_200 });
        expect(await midWordBreaks(page.locator('main'))).toEqual([]);
        expect(problems).toEqual([]);
    });

    for (const [name, styles] of [['200% text', [TEXT_200]], ['200% text and text spacing', [TEXT_200, TEXT_SPACING]]]) {
        test(`gallery text stays inside its boxes at ${width} px with ${name}`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
            await page.setViewportSize({ width, height: 900 });
            const problems = await openGallery(page);
            for (const content of styles) {
                await page.addStyleTag({ content });
            }
            expect(await escapingText(page.locator('main'))).toEqual([]);
            expect(problems).toEqual([]);
        });
    }
}

for (const [name, styles] of [['200% text', [TEXT_200]], ['200% text and text spacing', [TEXT_200, TEXT_SPACING]]]) {
    test(`the gallery controls stay inside a 320 px viewport with ${name}`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 900 });
        const problems = await openGallery(page);
        for (const content of styles) {
            await page.addStyleTag({ content });
        }
        const outside = await page.locator('.gallery-controls').evaluate((form) => [...form.querySelectorAll('*')].flatMap((element) => {
            const box = element.getBoundingClientRect();
            if (box.width === 0 || (box.left >= -0.5 && box.right <= innerWidth + 0.5)) {
                return [];
            }
            return [`${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ''} ${Math.round(box.left)}-${Math.round(box.right)}`];
        }));
        expect(outside, 'gallery controls past the viewport edge').toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 'page scrolls sideways').toBeLessThanOrEqual(0);
        expect(problems).toEqual([]);
    });
}

test('the gallery controls keep menu-wide selects on one row at 1280 px with 100% text', { tag: '@any-width' }, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const problems = await openGallery(page);
    const layout = await page.locator('.gallery-controls').evaluate((form) => {
        const menu = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--width-menu')) * Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
        const tops = [...form.children].map((child) => Math.round(child.getBoundingClientRect().bottom));
        return { menu, widths: [...form.querySelectorAll('select')].map((select) => select.getBoundingClientRect().width), bottoms: new Set(tops).size };
    });
    expect(layout.widths).toEqual([layout.menu, layout.menu]);
    expect(layout.bottoms, 'look, accent, and theme controls share one row').toBe(1);
    expect(problems).toEqual([]);
});

test('the escaping text probe flags text past its row and text clipped without an ellipsis', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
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

test('a card keeps its button labels whole and stacks the buttons when they do not fit', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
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

test('a button keeps its label whole inside a container that breaks anywhere', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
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
        test(`form, field, field-group, segmented, and switch keep text and help buttons inside at ${width} px with ${name}`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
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
        test(`selection rows, chips, and entry-list chips keep their text inside at ${width} px with ${name}`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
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
        test(`the help page keeps its text inside its boxes at ${width} px with ${name}`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
            const errors = [];
            page.on('pageerror', (error) => errors.push(String(error)));
            await page.setViewportSize({ width, height: 900 });
            await page.goto('/demo/help-page.html');
            await page.waitForLoadState('load');
            for (const content of styles) {
                await page.addStyleTag({ content });
            }
            expect(await escapingText(page.locator('body'))).toEqual([]);
            expect(await midWordBreaks(page.locator('body'), { allowWideWords: false })).toEqual([]);
            expect(errors).toEqual([]);
        });
    }
}

test('the help page keeps expanded FAQ and release notes words whole at 320 px with 200% text and text spacing', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto('/demo/help-page.html');
    await page.waitForLoadState('load');
    await page.locator('[data-help-page-faq-toggle]').click();
    await page.locator('[data-release-notes-filter="all"]').click();
    while (await page.locator('[data-help-page-release-notes] button[aria-expanded="false"]').count() > 0) {
        await page.locator('[data-help-page-release-notes] button[aria-expanded="false"]').first().click();
    }
    await page.addStyleTag({ content: TEXT_200 });
    await page.addStyleTag({ content: TEXT_SPACING });
    expect(await escapingText(page.locator('body'))).toEqual([]);
    expect(await midWordBreaks(page.locator('body'), { allowWideWords: false })).toEqual([]);
    expect(errors).toEqual([]);
});

test('a field stacks its help toggle below its label at 320 px with 200% text and text spacing so words stay whole', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    const problems = await openGallery(page);
    await page.locator('#field').evaluate((section) => {
        const card = document.createElement('div');
        card.id = 'field-help-wrap-fixture';
        card.className = 'card';
        const row = (id, hint) => `<div class="field" data-field>
            <label class="field__label" for="${id}">Copybook libraries</label>
            <button class="field__help-toggle" type="button" aria-expanded="false" aria-controls="${id}-help" aria-label="Help for Copybook libraries"><svg class="icon" aria-hidden="true" focusable="false"><use href="../looks/neutral/icons.svg#icon-help"/></svg></button>
            <p class="field__help" id="${id}-help" hidden>Folders searched for COBOL copybooks.</p>
            <input class="field__control" id="${id}" value="copylib">${hint}<p class="field__counter">120 / 200</p></div>`;
        card.innerHTML = row('fixture-copybook', '<p class="field__hint">Suggested folders or typed paths.</p>') + row('fixture-counter-only', '');
        section.prepend(card);
    });
    const fixture = page.locator('#field-help-wrap-fixture');
    const besideAt100 = await fixture.locator('.field').evaluateAll((fields) => fields.every((field) => {
        const label = field.querySelector(':scope > .field__label').getBoundingClientRect();
        const toggle = field.querySelector(':scope > .field__help-toggle').getBoundingClientRect();
        return toggle.left >= label.right - 0.5 && toggle.top < label.bottom && toggle.bottom > label.top;
    }));
    expect(besideAt100, 'help toggle stays beside its label at 100% text').toBe(true);
    await page.addStyleTag({ content: TEXT_200 });
    await page.addStyleTag({ content: TEXT_SPACING });
    expect(await escapingText(fixture)).toEqual([]);
    expect(await midWordBreaks(fixture, { allowWideWords: false })).toEqual([]);
    const stackedAt200 = await fixture.locator('.field').evaluateAll((fields) => fields.every((field) => {
        const box = field.getBoundingClientRect();
        const label = field.querySelector(':scope > .field__label').getBoundingClientRect();
        const toggle = field.querySelector(':scope > .field__help-toggle').getBoundingClientRect();
        return toggle.top >= label.bottom - 0.5 && toggle.left >= box.left - 0.5 && toggle.right <= box.right + 0.5 && toggle.width >= 43.5 && toggle.height >= 43.5;
    }));
    expect(stackedAt200, 'help toggle stacks below its label and keeps its target inside the field at 200% text').toBe(true);
    expect(problems).toEqual([]);
});

test('a nested card eases its padding below a narrow container width so its words stay whole', { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    const problems = await openGallery(page);
    await page.addStyleTag({ content: TEXT_200 });
    await page.addStyleTag({ content: TEXT_SPACING });
    await page.locator('#card').evaluate((section) => {
        const outer = document.createElement('div');
        outer.id = 'nested-card-fixture';
        outer.className = 'card';
        const inner = document.createElement('a');
        inner.className = 'card';
        inner.href = '#card';
        inner.innerHTML = '<span class="card__body"><span class="card__title">Portal Shell Demo</span><span class="card__text">Explore the portal shell, notices, and notifications inbox.</span></span>';
        outer.append(inner);
        section.prepend(outer);
    });
    expect(await escapingText(page.locator('#nested-card-fixture'))).toEqual([]);
    expect(await midWordBreaks(page.locator('#nested-card-fixture'), { allowWideWords: false })).toEqual([]);
    expect(problems).toEqual([]);
});

for (const width of [1280, 390]) {
    test(`chip-combo chips keep their buttons beside a wrapped label at ${width} px with 100% text`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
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

test('a hidden entry-list chip stays hidden', { tag: '@any-theme' }, async ({ page }) => {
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
        test(`open menu, popover, tooltip, toast, account menu, and detail panel keep text inside at ${width} px with ${name}`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
            await page.setViewportSize({ width, height: 900 });
            const problems = await openGallery(page);
            for (const content of styles) {
                await page.addStyleTag({ content });
            }
            const expectInsideViewport = async (locator, label) => {
                const box = await locator.boundingBox();
                expect(box.x, `${label} left`).toBeGreaterThanOrEqual(0);
                expect(box.x + box.width, `${label} right`).toBeLessThanOrEqual(width + 0.5);
                expect(await escapingText(locator), `${label} escaping text`).toEqual([]);
                if (styles.length === 1) {
                    expect(await midWordBreaks(locator), `${label} mid-word breaks`).toEqual([]);
                }
            };

            const menuTrigger = page.locator('#menu-demo-trigger');
            const menu = page.locator('#menu-demo');
            await menuTrigger.scrollIntoViewIfNeeded();
            await menuTrigger.click();
            await expect(menu).toBeVisible();
            await expectInsideViewport(menu, 'open menu');
            await page.keyboard.press('Escape');
            await expect(menu).toBeHidden();

            const popoverTrigger = page.locator('#popover-demo-trigger');
            const popover = page.locator('#popover-demo');
            await popoverTrigger.scrollIntoViewIfNeeded();
            await popoverTrigger.click();
            await expect(popover).toBeVisible();
            await expectInsideViewport(popover, 'open popover');
            await page.keyboard.press('Escape');
            await expect(popover).toBeHidden();

            const tooltipTrigger = page.locator('#tooltip-demo-trigger');
            const tooltip = page.locator('#tooltip-demo');
            await tooltipTrigger.scrollIntoViewIfNeeded();
            await tooltipTrigger.focus();
            await expect(tooltip).toBeVisible();
            await expectInsideViewport(tooltip, 'open tooltip');
            await page.keyboard.press('Escape');
            await expect(tooltip).toBeHidden();

            const toastTrigger = page.locator('#toast-demo-delete');
            await toastTrigger.scrollIntoViewIfNeeded();
            await toastTrigger.click();
            const toast = page.locator('#toast-demo-region .toast').first();
            await expect(toast).toBeVisible();
            await expectInsideViewport(toast, 'open toast');
            await toast.getByRole('button', { name: 'Undo' }).click();

            const accountTrigger = page.locator('#account-menu-demo-button');
            const accountPanel = page.locator('#account-menu-demo');
            await accountTrigger.scrollIntoViewIfNeeded();
            await accountTrigger.click();
            await expect(accountPanel).toBeVisible();
            await expectInsideViewport(accountPanel, 'open account menu');
            await page.keyboard.press('Escape');
            await expect(accountPanel).toBeHidden();

            const detailPanel = page.locator('#detail-panel .detail-panel:not([hidden])').first();
            await detailPanel.scrollIntoViewIfNeeded();
            await expectInsideViewport(detailPanel, 'detail panel');
            expect(await detailPanel.locator('.detail-panel__body').evaluate((el) => el.scrollWidth - el.clientWidth), 'detail panel body horizontal overflow').toBe(0);

            expect(problems).toEqual([]);
        });

        test(`inbox and expanded release notes keep their text inside at ${width} px with ${name}`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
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

        test(`the portal inbox keeps its text inside at ${width} px with ${name}`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
            const errors = [];
            page.on('pageerror', (error) => errors.push(String(error)));
            await page.setViewportSize({ width, height: 900 });
            await page.goto('/demo/shell-portal.html', { waitUntil: 'load' });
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

test('hidden inbox and release-notes chips stay hidden', { tag: '@any-theme' }, async ({ page }) => {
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
