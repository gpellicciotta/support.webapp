// Browser tests of two mandatory layout rules, on the wireframes, the gallery, and the demos:
// Cancel comes before the main action with both at the end edge, and text at a search field starts where its text starts.
import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const WIREFRAMES = pathToFileURL(resolve('docs/design/ui-wireframes.html')).href;
const PAGES = [WIREFRAMES, '/demo/visual-style-gallery.html', '/demo/chat.html', '/demo/help-page.html', '/demo/shell-admin-console.html',
    '/demo/shell-list-editor.html', '/demo/shell-portal.html', '/demo/shell-single-screen.html', '/demo/shell-toolbar.html'];

/**
 * Open a page, collecting console, page, and request errors.
 * @param {import('@playwright/test').Page} page page to drive
 * @param {string} url page address
 * @returns {Promise<string[]>} live problem list
 */
async function open(page, url) {
    const problems = [];
    page.on('console', message => message.type() === 'error' && problems.push(`console: ${message.text()}`));
    page.on('pageerror', error => problems.push(`page: ${error.message}`));
    page.on('requestfailed', request => problems.push(`failed: ${request.url()}`));
    await page.goto(url, { waitUntil: 'networkidle' });
    return problems;
}

/**
 * List the button groups of the page that break the rule: a group holds a Cancel-like button and a main action.
 * Hidden groups count too, since the order and the alignment of a closed question or dialog are already set.
 * @param {import('@playwright/test').Page} page page to check
 * @returns {Promise<string[]>} one line per broken group
 */
function brokenActionGroups(page) {
    return page.evaluate(() => {
        const isButton = node => node.matches('button, a.button, input[type="submit"], input[type="reset"]');
        const isCancel = node => node.matches('[data-inline-confirm-answer="no"], [data-dialog-close="cancel"], [data-action="cancel"], [type="reset"]')
            || /^(cancel|keep|keep .+|no|discard changes)$/i.test(node.textContent.trim());
        const broken = [];
        for (const group of document.querySelectorAll('*')) {
            const buttons = [...group.children].filter(isButton);
            const cancels = buttons.filter(isCancel);
            const actions = buttons.filter(button => !isCancel(button) && !button.matches('.icon-button, [aria-pressed]'));
            // The wireframe's simulation controls sit outside the screens they drive.
            if (cancels.length === 0 || actions.length === 0 || group.closest('.wireframe-controls')) {
                continue;
            }
            const name = `${group.closest('section[id]')?.id ?? document.title} ${group.tagName.toLowerCase()}.${[...group.classList].join('.')} [${buttons.map(button => button.textContent.trim()).join(', ')}]`;
            if (buttons.indexOf(cancels.at(-1)) > buttons.indexOf(actions[0])) {
                broken.push(`${name}: Cancel comes after the main action`);
            }
            const style = getComputedStyle(group);
            const ended = /end$|^right$/.test(style.justifyContent) || ['end', 'right'].includes(style.textAlign)
                || getComputedStyle(buttons[0]).marginInlineStart === 'auto';
            const box = group.getBoundingClientRect();
            const last = buttons.at(-1).getBoundingClientRect();
            if (last.width > 0) {
                const edge = box.right - parseFloat(style.paddingRight) - parseFloat(style.borderRightWidth);
                if (Math.abs(edge - last.right) > 1) {
                    broken.push(`${name}: the last button ends ${Math.round(edge - last.right)} px before the end edge`);
                }
            }
            else if (!ended) {
                broken.push(`${name}: the buttons are not aligned to the end edge`);
            }
        }
        return broken;
    });
}

/**
 * List the lines at a search or filter field that do not start where the text inside the field starts.
 * A line is a described-by hint, help, status, or error line that shows directly above or below its field.
 * @param {import('@playwright/test').Page} page page to check
 * @returns {Promise<string[]>} one line per misaligned text
 */
function misalignedSearchText(page) {
    return page.evaluate(() => {
        const broken = [];
        for (const input of document.querySelectorAll('input[type="search"], [role="searchbox"]')) {
            const box = input.getBoundingClientRect();
            if (box.width === 0) {
                continue;
            }
            const style = getComputedStyle(input);
            const start = box.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft);
            const lines = (input.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean).map(id => document.getElementById(id)).filter(Boolean);
            for (const line of lines) {
                const range = document.createRange();
                range.selectNodeContents(line);
                const first = [...range.getClientRects()].filter(rect => rect.width > 0)[0];
                // Only a line stacked above or below the field counts, not one beside it.
                if (!first || (first.top < box.bottom && first.bottom > box.top)) {
                    continue;
                }
                if (Math.abs(first.left - start) > 1) {
                    broken.push(`${input.id || input.className}: "${line.textContent.trim().slice(0, 30)}" starts ${Math.round(first.left - start)} px from the field text`);
                }
            }
        }
        return broken;
    });
}

for (const url of PAGES) {
    const name = url.split('/').at(-1);
    test(`puts Cancel before the main action, both at the end edge, on ${name}`, async ({ page }) => {
        const problems = await open(page, url);
        expect(await brokenActionGroups(page)).toEqual([]);
        expect(problems).toEqual([]);
    });

    test(`starts the text at a search field where the field text starts on ${name}`, async ({ page }) => {
        const problems = await open(page, url);
        // Opens every closed help line of a search field, and types so that status lines show.
        for (const toggle of await page.locator('.field:has(input[type="search"]) .field__help-toggle[aria-expanded="false"]:visible').all()) {
            await toggle.click();
        }
        expect(await misalignedSearchText(page)).toEqual([]);
        for (const field of await page.locator('input[type="search"]:visible').all()) {
            await field.fill('a');
        }
        await page.waitForTimeout(900);
        expect(await misalignedSearchText(page)).toEqual([]);
        expect(problems).toEqual([]);
    });
}

test('opens the chat search and the inline question, and checks both rules on what shows', async ({ page }) => {
    const problems = await open(page, '/demo/chat.html');
    const chat = page.locator('.chat');
    await chat.locator('.chat__new').click();
    await expect(chat.locator('.chat__confirm')).toBeVisible();
    expect(await brokenActionGroups(page)).toEqual([]);
    await chat.locator('.chat__confirm [data-inline-confirm-answer="no"]').click();
    await chat.locator('.chat__search-button').click();
    await chat.locator('.chat__search-input').fill('balance');
    await expect(chat.locator('.chat__search-status')).toHaveText('61 messages found');
    expect(await misalignedSearchText(page)).toEqual([]);
    expect(problems).toEqual([]);
});

test('opens the gallery\'s inline confirmation, and finds Keep before Delete at the end edge', async ({ page }) => {
    const problems = await open(page, '/demo/visual-style-gallery.html');
    const row = page.locator('#inline-confirm [data-inline-confirm-row]');
    await row.locator('[data-inline-confirm-trigger]').click();
    const buttons = row.locator('.inline-confirm button');
    await expect(buttons).toHaveText(['Keep note', 'Delete forever']);
    expect(await brokenActionGroups(page)).toEqual([]);
    expect(problems).toEqual([]);
});

for (const name of ['shell-single-screen.html', 'shell-list-editor.html', 'shell-toolbar.html', 'shell-portal.html']) {
    test(`keeps the action bar's buttons at its end edge on ${name}`, async ({ page }) => {
        const problems = await open(page, `/demo/${name}`);
        const gaps = await page.locator('.app__action-bar').evaluate((bar) => {
            const buttons = [...bar.querySelectorAll('button')].filter(button => button.getBoundingClientRect().width > 0);
            if (buttons.length === 0) {
                return [];
            }
            const style = getComputedStyle(bar);
            const edge = bar.getBoundingClientRect().right - parseFloat(style.paddingRight);
            return [Math.round(edge - Math.max(...buttons.map(button => button.getBoundingClientRect().right)))];
        });
        expect(gaps.every(gap => Math.abs(gap) <= 1), `gap to the end edge: ${gaps}`).toBe(true);
        expect(problems).toEqual([]);
    });
}
