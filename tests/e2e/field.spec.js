import { expect, test } from '@playwright/test';
import { expectRing, forcedRing, openGallery, ring, smallTargets, styles, tokenColor } from './gallery-helpers.js';

const describedBy = (locator) => locator.evaluate((element) => (element.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean));
const glyph = (locator) => locator.locator('svg.icon use').getAttribute('href');

test('the field section shows every field state with its icon, text, and color', async ({ page }) => {
    const problems = await openGallery(page);
    await expect(page.locator('#field h2')).toHaveText('Field');
    const danger = await tokenColor(page, '--color-danger');
    const success = await tokenColor(page, '--color-success');

    const invalid = page.locator('#field .field:has([aria-invalid="true"])').first();
    await expect(invalid.locator('.field__error')).toBeVisible();
    expect(await glyph(invalid.locator('.field__error'))).toMatch(/#icon-alert$/);
    expect((await styles(invalid.locator('.field__error'), ['color'])).color).toBe(danger);
    expect((await styles(invalid.locator('.field__control'), ['border-top-color']))['border-top-color']).toBe(danger);
    expect(await describedBy(invalid.locator('.field__control'))).toContain(await invalid.locator('.field__error').getAttribute('id'));

    const valid = page.locator('#field .field:not([aria-busy="true"]):has(.field__status:not([hidden]))').first();
    await expect(valid.locator('.field__status')).toBeVisible();
    expect(await glyph(valid.locator('.field__status'))).toMatch(/#icon-check$/);
    expect((await styles(valid.locator('.field__status'), ['color'])).color).toBe(success);

    const pending = page.locator('#field .field[aria-busy="true"]').first();
    await expect(pending.locator('.field__status')).toBeVisible();
    expect(await glyph(pending.locator('.field__status'))).toMatch(/#icon-more$/);
    expect((await styles(pending.locator('.field__status'), ['color'])).color).toBe(await tokenColor(page, '--color-text-muted'));

    await expect(page.locator('#field .field__control:disabled')).not.toHaveCount(0);
    await expect(page.locator('#field .field__control[readonly]')).not.toHaveCount(0);
    await expect(page.locator('#field textarea.field__control')).not.toHaveCount(0);
    await expect(page.locator('#field select.field__control')).not.toHaveCount(0);
    for (const state of ['.is-hover', '.is-focus']) {
        await expect(page.locator(`#field .field__control${state}`), state).not.toHaveCount(0);
    }
    expectRing(await forcedRing(page.locator('#field .field__control.is-focus').first()), await tokenColor(page, '--color-focus'), 'focus specimen');
    expect(problems).toEqual([]);
});

test('mouse hover previews field help without changing the inline toggle', { tag: '@any-theme' }, async ({ page }) => {
    const failures = [];
    page.on('requestfailed', request => failures.push(request.url()));
    const problems = await openGallery(page);
    const field = page.locator('#field .field[data-field]').first();
    const toggle = field.locator('.field__help-toggle');
    const help = field.locator('.field__help');
    const preview = page.getByRole('tooltip').filter({ hasText: await help.textContent() });
    await toggle.evaluate(button => button.scrollIntoView({ block: 'center' }));
    await toggle.hover();
    await expect(preview).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(help).toBeHidden();
    await page.mouse.move(0, 0);
    await expect(preview).toBeHidden();
    await toggle.hover();
    await expect(preview).toBeVisible();
    await toggle.click();
    await expect(help).toBeVisible();
    await expect(preview).toBeHidden();
    await toggle.click();
    await expect(help).toBeHidden();
    await expect(preview).toBeHidden();
    expect([...problems, ...failures]).toEqual([]);
});

test('the help preview opens a gap below its button, inside the viewport, and leaves the description once expanded', { tag: '@any-theme' }, async ({ page }) => {
    const problems = await openGallery(page);
    const viewport = page.viewportSize();
    for (const id of ['field-live', 'form-name', 'form-columns-title-input']) {
        const field = page.locator(`.field[data-field]:has(> #${id})`);
        const toggle = field.locator('.field__help-toggle');
        const help = field.locator('.field__help');
        const text = (await help.textContent()).trim();
        const preview = page.getByRole('tooltip').filter({ hasText: text });
        const previewId = await page.locator('body > .tooltip').filter({ hasText: text }).getAttribute('id');
        await toggle.evaluate(button => button.scrollIntoView({ block: 'center' }));
        // The Column form specimen starts with its help expanded, which describes nothing extra and shows no preview.
        if (await toggle.getAttribute('aria-expanded') === 'true') {
            expect(await describedBy(toggle), id).not.toContain(previewId);
            await toggle.click();
            await page.mouse.move(0, 0);
        }
        await toggle.hover();
        await expect(preview, id).toBeVisible();
        const button = await toggle.boundingBox();
        const tip = await preview.boundingBox();
        const gap = tip.y - (button.y + button.height);
        expect(gap, `${id} gap below the button`).toBeGreaterThanOrEqual(3.5);
        expect(gap, `${id} gap below the button`).toBeLessThanOrEqual(4.5);
        expect(tip.x, `${id} inside the viewport`).toBeGreaterThanOrEqual(0);
        expect(tip.x + tip.width, `${id} inside the viewport`).toBeLessThanOrEqual(viewport.width);
        expect(tip.y + tip.height, `${id} inside the viewport`).toBeLessThanOrEqual(viewport.height);
        if (button.x + tip.width <= viewport.width) {
            expect(Math.abs(tip.x - button.x), `${id} aligned with the button start`).toBeLessThanOrEqual(1);
        }
        expect(await describedBy(toggle), id).toContain(previewId);
        await toggle.click();
        await expect(help, id).toBeVisible();
        expect(await describedBy(toggle), id).not.toContain(previewId);
        await toggle.click();
        await expect(help, id).toBeHidden();
        expect(await describedBy(toggle), id).toContain(previewId);
        await page.mouse.move(0, 0);
        await expect(preview, id).toBeHidden();
    }
    expect(problems).toEqual([]);
});

test.describe('on a touch screen', () => {
    test.use({ hasTouch: true, isMobile: true });

    test('tapping the help button toggles inline help and never shows the preview', { tag: '@any-theme' }, async ({ page }) => {
        const problems = await openGallery(page);
        for (const id of ['field-live', 'form-name', 'form-columns-title-input']) {
            const field = page.locator(`.field[data-field]:has(> #${id})`);
            const toggle = field.locator('.field__help-toggle');
            const help = field.locator('.field__help');
            const preview = page.locator('.tooltip:visible').filter({ hasText: (await help.textContent()).trim() });
            await toggle.evaluate(button => button.scrollIntoView({ block: 'center' }));
            const expanded = await toggle.getAttribute('aria-expanded') === 'true';
            for (const state of [!expanded, expanded]) {
                await toggle.tap();
                await expect(toggle, id).toHaveAttribute('aria-expanded', String(state));
                await (state ? expect(help, id).toBeVisible() : expect(help, id).toBeHidden());
                await expect(preview, id).toHaveCount(0);
            }
        }
        expect(problems).toEqual([]);
    });
});

test('the help toggle previews on keyboard focus, closes on Escape, and toggles inline help', async ({ page }) => {
    const problems = await openGallery(page);
    const field = page.locator('#field .field[data-field]').first();
    const toggle = field.getByRole('button', { name: /^Help for / });
    const help = field.locator('.field__help');
    const preview = page.getByRole('tooltip').filter({ hasText: (await help.textContent()).trim() });
    const control = field.locator('.field__control');
    expect(await describedBy(control)).toContain(await help.getAttribute('id'));
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(help).toBeHidden();
    expectRing(await ring(toggle), await tokenColor(page, '--color-focus'), 'help toggle');
    await expect(preview).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(preview).toBeHidden();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(help).toBeVisible();
    await expect(preview).toBeHidden();
    await page.keyboard.press('Space');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(help).toBeHidden();
    await expect(preview).toBeHidden();
    expect(problems).toEqual([]);
});

test('a live field announces its error on blur and clears it once fixed', { tag: '@any-theme' }, async ({ page }) => {
    const problems = await openGallery(page);
    const field = page.locator('#field .field[data-field]').first();
    const control = field.locator('.field__control');
    const counter = field.locator('.field__counter');
    await control.focus();
    await control.blur();
    await expect(control).toHaveAttribute('aria-invalid', 'true');
    const error = field.locator('.field__error');
    await expect(error).toBeVisible();
    const message = (await error.textContent()).trim();
    expect(message).not.toBe('');
    await expect(page.locator('[data-live-region="polite"]')).toHaveCount(1);
    await expect(page.locator('[data-live-region="polite"]')).toHaveText(message);
    await control.fill('Steps');
    await expect(counter).toHaveText(/^5 \/ \d+$/);
    await expect(control).not.toHaveAttribute('aria-invalid', 'true');
    await expect(error).toBeHidden();
    expect(problems).toEqual([]);
});

test('checkboxes and radios use the primary accent, show focus, and keep 44 px rows', async ({ page }) => {
    const problems = await openGallery(page);
    const primary = await tokenColor(page, '--color-primary');
    for (const selector of ['#checkbox .checkbox__control', '#radio .radio__control']) {
        const control = page.locator(`${selector}:enabled:not(.is-focus)`).first();
        expect((await styles(control, ['accent-color']))['accent-color'], selector).toBe(primary);
        expectRing(await ring(control), await tokenColor(page, '--color-focus'), selector);
        const { count, small } = await smallTargets(page, selector);
        expect(count, selector).toBeGreaterThanOrEqual(4);
        expect(small, selector).toEqual([]);
    }
    await expect(page.locator('#checkbox .checkbox__control:checked')).not.toHaveCount(0);
    expect(await page.locator('#checkbox .checkbox__control').evaluateAll((inputs) => inputs.some((input) => input.indeterminate))).toBe(true);
    await expect(page.locator('#checkbox .checkbox__control[aria-invalid="true"]')).not.toHaveCount(0);
    await expect(page.locator('#radio fieldset.field-group .radio__control:checked')).not.toHaveCount(0);
    const disabled = await tokenColor(page, '--color-text-disabled');
    for (const selector of ['#checkbox .checkbox:has(:disabled)', '#radio .radio:has(:disabled)']) {
        expect(await styles(page.locator(selector).first(), ['color', 'cursor']), selector).toEqual({ color: disabled, cursor: 'not-allowed' });
    }
    expect(problems).toEqual([]);
});

test('field groups are fieldsets with legends, and the field sections never overflow', { tag: '@any-theme' }, async ({ page }) => {
    await openGallery(page);
    const groups = page.locator('#field-group fieldset.field-group');
    expect(await groups.count()).toBeGreaterThanOrEqual(3);
    for (const group of await groups.all()) {
        await expect(group.locator(':scope > legend.field-group__legend')).toHaveText(/\S/);
    }
    await expect(page.locator('#field-group .field-group--row .field')).not.toHaveCount(0);
    for (const id of ['field', 'select', 'checkbox', 'radio', 'field-group', 'form', 'error-summary']) {
        const overflow = await page.locator(`#${id}`).evaluate((section) => section.scrollWidth - section.clientWidth);
        expect(overflow, id).toBeLessThanOrEqual(0);
    }
});

test('clicking submit from an empty required field still submits and then shows the error', { tag: '@any-theme' }, async ({ page }) => {
    const problems = await openGallery(page);
    const form = page.locator('#form form[data-form]');
    const name = form.locator('#form-name');
    const nameError = form.locator('#form-name-error');
    const save = form.getByRole('button', { name: 'Save' });
    const summary = form.locator('.error-summary');

    await save.scrollIntoViewIfNeeded();
    await name.focus();
    const box = await save.boundingBox();
    // Press near the top edge of Save; an immediate blur error pushes Save below this point and loses the click.
    await page.mouse.move(box.x + box.width / 2, box.y + 4);
    await page.mouse.down();
    await expect(nameError).toBeHidden();
    expect((await save.boundingBox()).y).toBe(box.y);
    await page.mouse.up();

    await expect(summary).toBeVisible();
    await expect(summary).toBeFocused();
    await expect(name).toHaveAttribute('aria-invalid', 'true');
    await expect(nameError).toBeVisible();
    expect(problems).toEqual([]);
});

for (const width of [390, 1440]) {
    test(`an error line outside a field wrapper starts with the control text at ${width} px`, { tag: ['@any-theme', '@any-width'] }, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await openGallery(page);
        const specimen = page.locator('#field-outside');
        await expect(specimen).toHaveCount(1);
        const starts = await specimen.evaluate((element) => {
            const control = element.querySelector('.field__control');
            const error = element.querySelector('.field__error');
            const text = [...error.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
            const range = document.createRange();
            range.selectNodeContents(text);
            const probe = document.createElement('span');
            probe.style.marginInlineStart = 'var(--field-text-inset)';
            element.append(probe);
            const token = parseFloat(getComputedStyle(probe).marginInlineStart);
            probe.remove();
            const style = getComputedStyle(control);
            return {
                control: control.getBoundingClientRect().left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft),
                error: range.getBoundingClientRect().left,
                token,
                controlInset: parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft)
            };
        });
        expect(Math.abs(starts.error - starts.control)).toBeLessThanOrEqual(1);
        expect(starts.controlInset).toBeCloseTo(starts.token, 1);
    });
}

test('field help text renders without a background in the hint color through --color-text-help', async ({ page }) => {
    const problems = await openGallery(page);
    const helpColor = await tokenColor(page, '--color-text-help');
    const mutedColor = await tokenColor(page, '--color-text-muted');
    expect(helpColor).toBe(mutedColor);

    const liveField = page.locator('#field .field[data-field]').first();
    await liveField.locator('.field__help-toggle').click();
    const liveHelp = liveField.locator('.field__help');
    await expect(liveHelp).toBeVisible();

    const columnHelp = page.locator('#form-columns-title-help');
    await expect(columnHelp).toBeVisible();

    for (const [label, locator] of [['stacked field', liveHelp], ['column form', columnHelp]]) {
        const computed = await styles(locator, ['background-color', 'color', 'border-top-left-radius', 'padding-top', 'padding-bottom']);
        expect(computed['background-color'], `${label} background`).toBe('rgba(0, 0, 0, 0)');
        expect(computed.color, `${label} color`).toBe(helpColor);
        expect(computed['border-top-left-radius'], `${label} border radius`).toBe('0px');
        expect(computed['padding-top'], `${label} top padding`).toBe('0px');
        expect(computed['padding-bottom'], `${label} bottom padding`).toBe('0px');
    }

    // Overriding --color-text-help changes help text color without changing hint color.
    const linkColor = await tokenColor(page, '--color-link');
    await page.evaluate(() => {
        document.documentElement.style.setProperty('--color-text-help', 'var(--color-link)');
    });
    expect((await styles(liveHelp, ['color'])).color).toBe(linkColor);
    expect((await styles(columnHelp, ['color'])).color).toBe(linkColor);
    expect((await styles(liveField.locator('.field__hint'), ['color'])).color).toBe(mutedColor);
    expect(problems).toEqual([]);
});
