// Browser tests of two mandatory layout rules, on the wireframes, the gallery, and the demos:
// Cancel comes before the main action with both at the end edge, and text at a search field starts where its text starts.
import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const WIREFRAMES = pathToFileURL(resolve('docs/design/ui-wireframes.html')).href;
const PAGES = [WIREFRAMES, '/demo/visual-style-gallery.html', '/demo/chat.html', '/demo/help-page.html', '/demo/shell-admin-console.html',
    '/demo/shell-list-editor.html', '/demo/shell-portal.html', '/demo/shell-single-screen.html', '/demo/shell-toolbar.html'];

// Containers that hold the buttons of a panel, form, dialog, card, or in-place question.
const ACTIONS = '[class$="__actions"], [class*="__actions "], [class$="-actions"], [class*="-actions "], .inline-confirm, .app__action-group';
// Not panel buttons: an empty state centers its actions, a row keeps its own actions, and the demos' trigger rows are specimens.
const EXEMPT = '.empty-state__actions, .row__actions, .toast-demo-actions, .chat__app-actions, [class*="wf-"][class*="-actions"]';
// A search or filter field of any type: by its type or role, or by a name, label, or placeholder that says so.
const SEARCH_FIELDS = 'input:not([type="checkbox"], [type="radio"], [type="hidden"]), select, textarea, [role="searchbox"], [role="combobox"]';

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
    await page.goto(url, { waitUntil: 'load' });
    return problems;
}

/**
 * List the button groups of the page that break the rule: a group holds a Cancel-like button and a main action.
 * Hidden groups count too, since the order and the alignment of a closed question or dialog are already set.
 * @param {import('@playwright/test').Page} page page to check
 * @returns {Promise<string[]>} one line per broken group
 */
function brokenActionGroups(page) {
    return page.evaluate(({ ACTIONS, EXEMPT }) => {
        const isButton = node => node.matches('button, a.button, input[type="submit"], input[type="reset"]');
        const isCancel = node => node.matches('[data-inline-confirm-answer="no"], [data-dialog-close="cancel"], [data-action="cancel"], [type="reset"]')
            || /^(cancel|keep|keep .+|no|discard changes)$/i.test(node.textContent.trim());
        const broken = [];
        for (const group of document.querySelectorAll('*')) {
            const buttons = [...group.children].filter(isButton);
            const cancels = buttons.filter(isCancel);
            const actions = buttons.filter(button => !isCancel(button) && !button.matches('.icon-button, [aria-pressed]'));
            // A named actions container counts with any text button, also a single one; other groups need Cancel and a main action.
            const named = group.matches(ACTIONS) && !group.matches(EXEMPT) && buttons.some(button => !button.matches('.icon-button'));
            // The wireframe's simulation controls sit outside the screens they drive.
            if ((!named && (cancels.length === 0 || actions.length === 0)) || group.closest('.wireframe-controls')) {
                continue;
            }
            const name = `${group.closest('section[id]')?.id ?? document.title} ${group.tagName.toLowerCase()}.${[...group.classList].join('.')} [${buttons.map(button => button.textContent.trim()).join(', ')}]`;
            if (cancels.length > 0 && actions.length > 0 && buttons.indexOf(cancels.at(-1)) > buttons.indexOf(actions[0])) {
                broken.push(`${name}: Cancel comes after the main action`);
            }
            const style = getComputedStyle(group);
            const ended = /end$|^right$/.test(style.justifyContent) || ['end', 'right'].includes(style.textAlign)
                || getComputedStyle(buttons[0]).marginInlineStart === 'auto';
            const box = group.getBoundingClientRect();
            // The rightmost visible button counts, also one inside a nested slot such as an in-place question's trigger.
            const shown = [...group.querySelectorAll('button, a.button')].map(button => button.getBoundingClientRect()).filter(rect => rect.width > 0);
            const last = shown.reduce((most, rect) => (rect.right > most.right ? rect : most), { right: -Infinity, width: 0 });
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
    }, { ACTIONS, EXEMPT });
}

/**
 * List the lines at a search or filter field that do not start where the text inside the field starts.
 * A line is a described-by hint, help, status, or error line that shows directly above or below its field.
 * @param {import('@playwright/test').Page} page page to check
 * @returns {Promise<string[]>} one line per misaligned text
 */
function misalignedSearchText(page) {
    return page.evaluate((fields) => {
        const broken = [];
        const says = text => /\b(search|filter)/i.test(text ?? '');
        for (const input of document.querySelectorAll(fields)) {
            const label = input.labels?.[0]?.textContent ?? document.getElementById(input.getAttribute('aria-labelledby') ?? '')?.textContent;
            const isSearch = input.type === 'search' || input.getAttribute('role') === 'searchbox'
                || [input.id, input.name, input.getAttribute('aria-label'), input.placeholder, label].some(says);
            const box = input.getBoundingClientRect();
            if (!isSearch || box.width === 0) {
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
    }, SEARCH_FIELDS);
}

for (const url of PAGES) {
    const name = url.split('/').at(-1);
    test(`puts Cancel before the main action, both at the end edge, on ${name}`, { tag: '@any-theme' }, async ({ page }) => {
        const problems = await open(page, url);
        expect(await brokenActionGroups(page)).toEqual([]);
        expect(problems).toEqual([]);
    });

    test(`starts the text at a search field where the field text starts on ${name}`, { tag: '@any-theme' }, async ({ page }) => {
        const problems = await open(page, url);
        // Opens every closed help line of a search field, and types so that status lines show.
        for (const toggle of await page.locator('.field:has(input[type="search"], [id*="filter"], [id*="search"]) .field__help-toggle[aria-expanded="false"]:visible').all()) {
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

test('opens the chat search and the inline question, and checks both rules on what shows', { tag: '@any-theme' }, async ({ page }) => {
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

test('opens the gallery\'s inline confirmation, and finds Keep before Delete at the end edge', { tag: '@any-theme' }, async ({ page }) => {
    const problems = await open(page, '/demo/visual-style-gallery.html');
    const row = page.locator('#inline-confirm [data-inline-confirm-row]');
    await row.locator('[data-inline-confirm-trigger]').click();
    const buttons = row.locator('.inline-confirm button');
    await expect(buttons).toHaveText(['Keep note', 'Delete forever']);
    expect(await brokenActionGroups(page)).toEqual([]);
    expect(problems).toEqual([]);
});

for (const name of ['shell-single-screen.html', 'shell-list-editor.html', 'shell-toolbar.html', 'shell-portal.html']) {
    test(`keeps the action bar's buttons at its end edge on ${name}`, { tag: '@any-theme' }, async ({ page }) => {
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

test('checks the wireframe screens that only their controls show: the chat question, answer box, and search', { tag: '@any-theme' }, async ({ page }) => {
    const problems = await open(page, WIREFRAMES);
    const chat = page.locator('#wf-chat .chat');
    await chat.scrollIntoViewIfNeeded();
    await page.locator('#wf-chat-new').click();
    await expect(page.locator('#wf-chat-confirm')).toBeVisible();
    expect(await brokenActionGroups(page)).toEqual([]);
    await page.locator('#wf-chat-confirm [data-inline-confirm-answer="no"]').click();

    await page.locator('#wf-chat-questions-button').click();
    await chat.getByRole('button', { name: 'Answer' }).first().click();
    await expect(chat.locator('.chat__answer-actions').first()).toBeVisible();
    expect(await brokenActionGroups(page)).toEqual([]);
    await page.locator('#wf-chat-back').click();

    await page.locator('#wf-chat-search-button').click();
    const status = page.locator('#wf-chat-search-status');
    for (const [query, text] of [['', /Type at least/], ['balance', /messages found/], ['zebra', 'No messages found']]) {
        await page.locator('#wf-chat-search-input').fill(query);
        await expect(status).toHaveText(text);
        expect(await misalignedSearchText(page), query).toEqual([]);
    }
    expect(problems).toEqual([]);
});

test('checks the wireframe table\'s filter with its help open and a filter typed', { tag: '@any-theme' }, async ({ page }) => {
    const problems = await open(page, WIREFRAMES);
    const filter = page.locator('#wf-table-filter');
    await filter.scrollIntoViewIfNeeded();
    for (const toggle of await page.locator('#wf-table .field__help-toggle[aria-expanded="false"]:visible').all()) {
        await toggle.click();
    }
    await filter.fill('run');
    await page.waitForTimeout(600);
    expect(await misalignedSearchText(page)).toEqual([]);
    expect(problems).toEqual([]);
});

// The checks themselves: each must report a planted break, so a passing page means something.
test('reports a planted single button at the start edge, a planted filter select, and a planted status line', { tag: '@any-theme' }, async ({ page }) => {
    await open(page, '/demo/visual-style-gallery.html');
    await page.evaluate(() => {
        const host = document.querySelector('main');
        host.insertAdjacentHTML('afterbegin', `
            <div class="card"><div class="card__actions" style="justify-content: flex-start" data-planted><button class="button" type="button">Open</button></div></div>
            <div data-planted><label for="planted-filter">Filter by status</label>
                <select id="planted-filter" class="field__control" aria-describedby="planted-note"><option>All</option></select>
                <p id="planted-note" style="margin: 0; padding: 0">3 of 9 shown</p></div>`);
    });
    expect(await brokenActionGroups(page)).toEqual([expect.stringContaining('card__actions [Open]')]);
    expect(await misalignedSearchText(page)).toEqual([expect.stringContaining('planted-filter: "3 of 9 shown"')]);
});
