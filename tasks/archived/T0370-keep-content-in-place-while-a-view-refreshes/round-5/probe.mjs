// Round 5 probe of #wf-steady-refresh: words, boxes, menus and times in every drawn state, plus one check per round 4 finding.
// Usage: node probe.mjs {{worktree}} [--shots]
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';

const worktree = process.argv[2];
const shots = process.argv.includes('--shots');
const out = new URL('.', import.meta.url).pathname;
const { chromium } = await import(pathToFileURL(`${worktree}/node_modules/playwright/index.mjs`).href);
const { TEXT_200, TEXT_SPACING, escapingText, midWordBreaks, smallTargets } = await import(pathToFileURL(`${worktree}/tests/e2e/gallery-helpers.js`).href);
const page_ = pathToFileURL(`${worktree}/docs/design/ui-wireframes.html`).href;
const S = '#wf-steady-refresh';

const signOut = async page => {
    await page.click(`${S} [data-wf-steady-refresh-next="unauthorized"]`);
    await page.click(`${S} [data-wf-steady-refresh-run="refresh"]`);
    await page.waitForSelector(`${S} [data-wf-steady-refresh-notice]`);
};
const states = {
    log: { query: '' },
    'refresh-failed': { query: '', run: async page => {
        await page.click(`${S} [data-wf-steady-refresh-next="failed"]`);
        await page.click(`${S} [data-wf-steady-refresh-run="refresh"]`);
        await page.waitForSelector(`${S} [data-wf-steady-refresh-warning]`);
    } },
    'agent-logs': { query: '&tab=agent-logs' },
    'agent-logs-first-load-failed': { query: '', run: async page => {
        await page.click(`${S} [data-wf-steady-refresh-next="failed"]`);
        await page.locator(`${S} .wf-steady-refresh-tabs a`, { hasText: 'Agent Logs' }).click();
        await page.waitForSelector(`${S} .card .banner--danger`);
    } },
    'task-first-load-failed': { query: '&start=error', run: page => page.waitForSelector(`${S} .banner--danger`) },
    loading: { query: '&start=loading', wait: 400 },
    empty: { query: '&start=empty' },
    'empty-agent-logs': { query: '&start=empty&tab=agent-logs' },
    overview: { query: '&tab=overview' },
    readonly: { query: '&start=readonly' },
    'readonly-overview': { query: '&start=readonly&tab=overview' },
    'signed-out': { query: '', run: signOut },
    'add-log-401-error': { query: '', run: async page => {
        await signOut(page);
        await page.fill('#wf-steady-refresh-note', 'Draft kept after a 401');
        await page.click(`${S} .wf-steady-refresh-add button[type=submit]`);
        await page.waitForSelector('#wf-steady-refresh-note-error:not([hidden])');
    } },
    'sign-in': { query: '&route=sign-in' },
    'sign-in-invalid': { query: '&route=sign-in', run: async page => {
        await page.fill('#wf-steady-refresh-token', 'wrong');
        await page.click(`${S} [data-wf-steady-refresh-signin] button[type=submit]`);
        await page.waitForSelector('#wf-steady-refresh-token-error:not([hidden])');
    } }
};
const menus = { projects: 'rate-limiter', actions: 'Actions', account: 'Alex North' };

const browser = await chromium.launch();
const report = [];
const widths = shots ? [1280, 390, 320] : [1280, 390, 320];
for (const width of widths) {
    const texts = shots ? [['100', []], ['200', [TEXT_200]]] : [['100', []], ['200', [TEXT_200]], ['200-spacing', [TEXT_200, TEXT_SPACING]]];
    for (const [textName, styles] of texts) {
        if (width === 1280 && textName !== '100') {
            continue;
        }
        for (const theme of shots ? ['light', 'dark'] : ['light']) {
            for (const [name, state] of Object.entries(states)) {
                const page = await browser.newPage({ viewport: { width, height: 900 }, timezoneId: 'America/New_York' });
                const errors = [];
                page.on('pageerror', error => errors.push(error.message));
                page.on('console', message => message.type() === 'error' && errors.push(message.text()));
                await page.goto(`${page_}?theme=${theme}${state.query}#wf-steady-refresh`);
                await page.waitForTimeout(state.wait ?? 500);
                await state.run?.(page);
                if (!state.wait) {
                    await page.waitForTimeout(300);
                }
                for (const content of styles) {
                    await page.addStyleTag({ content });
                }
                const root = page.locator(S);
                const entry = { width, text: textName, theme, state: name, errors };
                if (!shots) {
                    entry.breaks = await midWordBreaks(root, { allowWideWords: process.env.STRICT ? false : true });
                    entry.escapes = await escapingText(root);
                    entry.pageScroll = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
                    entry.small = width < 1280 ? await smallTargets(page, `${S} .wf-steady-refresh-app :is(a[href], button:not(.menu__item), input, time[tabindex])`) : [];
                }
                if (name === 'log') {
                    entry.menus = {};
                    for (const [id] of Object.entries(menus)) {
                        const button = root.locator(`[popovertarget="wf-steady-refresh-${id}"]`);
                        await button.scrollIntoViewIfNeeded();
                        await button.click();
                        await page.waitForTimeout(100);
                        const menu = page.locator(`#wf-steady-refresh-${id}`);
                        const box = await menu.boundingBox();
                        const anchor = await button.boundingBox();
                        entry.menus[id] = { left: Math.round(box.x), right: Math.round(box.x + box.width), top: Math.round(box.y), inside: box.x >= 4 - 0.5 && box.x + box.width <= width - 4 + 0.5, buttonLeft: Math.round(anchor.x), buttonRight: Math.round(anchor.x + anchor.width), buttonBottom: Math.round(anchor.y + anchor.height), items: await menu.locator('[role^="menuitem"]').count() };
                        if (!shots) {
                            entry.menus[id].breaks = await midWordBreaks(menu);
                            entry.menus[id].escapes = await escapingText(menu);
                        }
                        if (shots && theme === 'light') {
                            await page.screenshot({ path: `${out}menu-${id}-${width}-${textName}-${theme}.png` });
                        }
                        await page.keyboard.press('Escape');
                    }
                    const time = root.locator('.wf-steady-refresh-entries time').first();
                    await time.focus();
                    await page.waitForTimeout(100);
                    const tip = page.locator('#wf-steady-refresh-utc');
                    const tipBox = await tip.boundingBox();
                    entry.time = {
                        text: (await time.textContent()).trim(),
                        tooltip: (await tip.textContent()).trim(),
                        tipInside: Boolean(tipBox) && tipBox.x >= 0 && tipBox.x + tipBox.width <= width,
                        size: await time.evaluate(node => [Math.round(node.getBoundingClientRect().width), Math.round(node.getBoundingClientRect().height)])
                    };
                    if (shots && theme === 'light') {
                        await page.screenshot({ path: `${out}utc-tooltip-${width}-${textName}-${theme}.png` });
                    }
                    await page.keyboard.press('Escape');
                    entry.time.closedByEscape = !(await tip.evaluate(node => node.matches(':popover-open')));
                }
                if (shots) {
                    await root.locator('.wf-steady-refresh-app').screenshot({ path: `${out}${name}-${width}-${textName}-${theme}.png` });
                }
                report.push(entry);
                await page.close();
            }
        }
    }
}

// One check per round 4 finding, at 1280 px unless the finding names another width.
const checks = {};
async function open(query = '', { width = 1280, styles = [] } = {}) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, timezoneId: 'America/New_York' });
    page.errors = [];
    page.on('pageerror', error => page.errors.push(error.message));
    page.on('console', message => message.type() === 'error' && page.errors.push(message.text()));
    await page.goto(`${page_}?theme=light${query}#wf-steady-refresh`);
    await page.waitForTimeout(500);
    for (const content of styles) {
        await page.addStyleTag({ content });
    }
    return page;
}
async function descriptions(page) {
    const cdp = await page.context().newCDPSession(page);
    const { nodes } = await cdp.send('Accessibility.getFullAXTree');
    return nodes.filter(node => node.role?.value === 'time').map(node => node.description?.value ?? '');
}

{
    // R4-01: the sign-in card fits 320 px with 200% text and text spacing, before and after an invalid token.
    const page = await open('&route=sign-in', { width: 320, styles: [TEXT_200, TEXT_SPACING] });
    const submit = page.locator(`${S} [data-wf-steady-refresh-signin] button[type=submit]`);
    const before = { submitDisabled: await submit.isDisabled(), pageScroll: await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) };
    await page.fill('#wf-steady-refresh-token', 'wrong');
    await submit.click();
    await page.waitForSelector('#wf-steady-refresh-token-error:not([hidden])');
    const card = await page.locator(`${S} [data-wf-steady-refresh-signin]`).boundingBox();
    checks['R4-01'] = { ...before, afterInvalidPageScroll: await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), card: [Math.round(card.x), Math.round(card.x + card.width)], breaks: (await midWordBreaks(page.locator(S))).length, errors: page.errors };
    await page.close();
}
{
    // R4-02: only the time showing the tooltip is described, and nothing is described once it closes.
    const page = await open();
    const times = page.locator(`${S} .wf-steady-refresh-entries time`);
    const before = await descriptions(page);
    await times.nth(0).focus();
    const first = await descriptions(page);
    await page.keyboard.press('Escape');
    const closed = await descriptions(page);
    await times.nth(1).focus();
    const second = await descriptions(page);
    await page.click(`${S} [data-wf-steady-refresh-next="entry"]`);
    await times.nth(1).focus();
    await page.evaluate(() => document.querySelector('[data-wf-steady-refresh-run="refresh"]').click());
    await page.waitForTimeout(600);
    const afterPatch = await descriptions(page);
    checks['R4-02'] = { before, first, closed, second, afterPatch, errors: page.errors };
    await page.close();
}
{
    // R4-03: Actions is disabled while the view has no actions and hidden on sign-in; the sign-in bar shows no project or account.
    const result = {};
    for (const [name, query, wait] of [['error', '&start=error', 600], ['loading', '&start=loading', 0], ['filled', '', 600], ['sign-in', '&route=sign-in', 300]]) {
        const page = await open(query);
        await page.waitForTimeout(wait);
        const bar = page.locator(`${S} .wf-steady-refresh-bar`);
        result[name] = await bar.evaluate(node => ({
            title: node.querySelector('.wf-steady-refresh-bar-title').textContent,
            visible: [...node.querySelectorAll('button')].filter(button => button.getClientRects().length).map(button => `${button.getAttribute('aria-label') ?? button.textContent.trim()}${button.disabled ? ' (disabled)' : ''}`)
        }));
        await page.close();
    }
    const retry = await open('&start=error');
    await retry.waitForSelector(`${S} .banner--danger`);
    await retry.click(`${S} .banner--danger button`);
    await retry.waitForTimeout(500);
    result.afterRetry = await retry.locator('[popovertarget="wf-steady-refresh-actions"]').isDisabled();
    checks['R4-03'] = result;
    await retry.close();
}
{
    // R4-04: a time scrolled out of its list closes its tooltip.
    const page = await open();
    for (let index = 0; index < 4; index += 1) {
        await page.click(`${S} [data-wf-steady-refresh-next="entry"]`);
        await page.click(`${S} [data-wf-steady-refresh-run="refresh"]`);
        await page.waitForTimeout(400);
    }
    const list = page.locator(`${S} .wf-steady-refresh-entries`);
    await list.evaluate(node => {
        node.scrollTop = 0;
    });
    const time = list.locator('time').first();
    await time.focus();
    await page.waitForTimeout(100);
    const tip = page.locator('#wf-steady-refresh-utc');
    const openBefore = await tip.evaluate(node => node.matches(':popover-open'));
    await list.evaluate(node => {
        node.scrollTop = node.scrollHeight;
    });
    await page.waitForTimeout(150);
    checks['R4-04'] = { openBefore, openAfterScroll: await tip.evaluate(node => node.matches(':popover-open')), focusStays: await time.evaluate(node => node === document.activeElement), errors: page.errors };
    if (shots) {
        await page.screenshot({ path: `${out}special-tooltip-scrolled-out.png` });
    }
    await page.close();
}
{
    // R4-05 and R4-11: inline glyphs match the neutral sprite exactly.
    const sprite = readFileSync(`${worktree}/src/looks/neutral/icons.svg`, 'utf8');
    const page = await open();
    const drawn = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('symbol[id^="wf-steady-refresh-icon-"]')].map(node => [node.id.replace('wf-steady-refresh-icon-', ''), node.innerHTML])));
    const shape = text => (text.match(/<(circle|path)[^>]*>/g) || []).map(tag => tag.replace(/\s*\/?>$/, '').replace(/\s+/g, ' ')).join('|');
    checks['R4-05/R4-11 glyphs'] = Object.fromEntries(Object.entries(drawn).map(([name, inner]) => {
        const match = sprite.match(new RegExp(`<symbol id="icon-${name}"[^>]*>([\\s\\S]*?)</symbol>`));
        return [name, Boolean(match) && shape(match[1]) === shape(inner)];
    }));
    await page.close();
}
{
    // R4-06: the account trigger is the gallery's round account button with an avatar, and its panel has a name line.
    const page = await open();
    const button = page.locator('[popovertarget="wf-steady-refresh-account"]');
    const signedIn = await button.evaluate(node => ({ classes: node.className, radius: getComputedStyle(node).borderRadius, face: node.firstElementChild?.className, initials: node.textContent.trim(), name: node.getAttribute('aria-label'), wrapped: node.parentElement.classList.contains('account-menu') }));
    await button.click();
    const panel = await page.locator('#wf-steady-refresh-account').evaluate(node => ({ classes: node.className, name: node.querySelector('.account-menu__name')?.textContent, items: [...node.querySelectorAll('[role^="menuitem"]')].map(item => item.textContent.trim()) }));
    if (shots) {
        await page.screenshot({ path: `${out}special-account-signed-in.png` });
    }
    await page.keyboard.press('Escape');
    await signOut(page);
    const signedOut = await button.evaluate(node => ({ face: node.firstElementChild?.className, icon: Boolean(node.querySelector('use[href$="icon-user"]')), name: node.getAttribute('aria-label') }));
    await button.click();
    const signedOutItems = await page.locator('#wf-steady-refresh-account [role^="menuitem"]').allTextContents();
    if (shots) {
        await page.screenshot({ path: `${out}special-account-signed-out.png` });
    }
    checks['R4-06'] = { signedIn, panel, signedOut, signedOutItems, errors: page.errors };
    await page.close();
}
{
    // R4-07: icon-only controls carry no title and show a label tooltip on hover and keyboard focus.
    const page = await open();
    const label = page.locator('#wf-steady-refresh-label');
    const result = { titles: await page.locator(`${S} .wf-steady-refresh-app [title]`).count() };
    await page.hover('[popovertarget="wf-steady-refresh-actions"]');
    await page.waitForTimeout(100);
    const hoverBox = await label.boundingBox();
    const actionsBox = await page.locator('[popovertarget="wf-steady-refresh-actions"]').boundingBox();
    result.hover = { open: await label.evaluate(node => node.matches(':popover-open')), text: await label.textContent(), classes: await label.getAttribute('class'), below: hoverBox && Math.round(hoverBox.y - (actionsBox.y + actionsBox.height)) };
    if (shots) {
        await page.screenshot({ path: `${out}special-label-tooltip-hover.png` });
    }
    await page.mouse.move(5, 5);
    await page.waitForTimeout(50);
    result.closedOnLeave = !(await label.evaluate(node => node.matches(':popover-open')));
    await page.focus('[popovertarget="wf-steady-refresh-actions"]');
    await page.keyboard.press('Tab');
    await page.waitForTimeout(100);
    result.focus = { open: await label.evaluate(node => node.matches(':popover-open')), text: await label.textContent() };
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    result.closedWhenMenuOpens = !(await label.evaluate(node => node.matches(':popover-open')));
    await page.keyboard.press('Escape');
    await signOut(page);
    await page.focus(`${S} [data-wf-steady-refresh-notice] a`);
    await page.keyboard.press('Tab');
    await page.waitForTimeout(100);
    result.dismiss = { open: await label.evaluate(node => node.matches(':popover-open')), text: await label.textContent() };
    result.errors = page.errors;
    checks['R4-07'] = result;
    await page.close();
}
{
    // R4-08: field errors set aria-invalid and lead with the alert icon; typing clears them.
    const page = await open();
    const note = page.locator('#wf-steady-refresh-note');
    const add = page.locator(`${S} .wf-steady-refresh-add button[type=submit]`);
    const result = { addDisabledWhenEmpty: await add.isDisabled() };
    await signOut(page);
    await note.fill('Draft kept after a 401');
    await add.click();
    await page.waitForSelector('#wf-steady-refresh-note-error:not([hidden])');
    result.note = await note.evaluate(node => ({ invalid: node.getAttribute('aria-invalid'), border: getComputedStyle(node).borderColor, draft: node.value, icon: Boolean(document.querySelector('#wf-steady-refresh-note-error > svg use[href$="icon-alert"]')), text: document.querySelector('#wf-steady-refresh-note-error').textContent }));
    if (shots) {
        await page.locator(`${S} .wf-steady-refresh-app`).screenshot({ path: `${out}special-add-log-401-error.png` });
    }
    await note.press('End');
    await note.type('!');
    result.clearedOnInput = await note.evaluate(node => !node.hasAttribute('aria-invalid') && document.querySelector('#wf-steady-refresh-note-error').hidden);
    await page.close();
    const overview = await open('&tab=overview');
    await signOut(overview);
    await overview.locator(`${S} .wf-steady-refresh-steps input`).nth(2).check();
    await overview.waitForSelector(`${S} .card > .field__error:not([hidden])`);
    result.step = await overview.locator(`${S} .card > .field__error`).evaluate(node => ({ icon: Boolean(node.querySelector('use[href$="icon-alert"]')), text: node.textContent }));
    result.stepReverted = !(await overview.locator(`${S} .wf-steady-refresh-steps input`).nth(2).isChecked());
    const signIn = await open('&route=sign-in');
    await signIn.fill('#wf-steady-refresh-token', 'wrong');
    await signIn.click(`${S} [data-wf-steady-refresh-signin] button[type=submit]`);
    await signIn.waitForSelector('#wf-steady-refresh-token-error:not([hidden])');
    result.token = await signIn.locator('#wf-steady-refresh-token').evaluate(node => ({ invalid: node.getAttribute('aria-invalid'), focused: node === document.activeElement, icon: Boolean(document.querySelector('#wf-steady-refresh-token-error use[href$="icon-alert"]')), text: document.querySelector('#wf-steady-refresh-token-error').textContent }));
    result.errors = [...overview.errors, ...signIn.errors];
    checks['R4-08'] = result;
    await overview.close();
    await signIn.close();
}
{
    // R4-09: Overview checkboxes stack at 320 px with 200% text and text spacing, keeping words whole.
    const page = await open('&start=readonly&tab=overview', { width: 320, styles: [TEXT_200, TEXT_SPACING] });
    await page.waitForTimeout(200);
    const steps = page.locator(`${S} .wf-steady-refresh-steps`);
    checks['R4-09'] = {
        container: await steps.evaluate(node => getComputedStyle(node).containerType),
        columns: await steps.locator('.checkbox').first().evaluate(node => getComputedStyle(node).gridTemplateColumns),
        breaks: await midWordBreaks(steps)
    };
    if (shots) {
        await page.locator(`${S} .wf-steady-refresh-app`).screenshot({ path: `${out}special-overview-320-200-spacing.png` });
    }
    await page.close();
}
{
    // R4-10: dismissing the notice by keyboard moves focus to the view heading.
    const page = await open();
    await signOut(page);
    await page.focus(`${S} [data-wf-steady-refresh-notice] .icon-button`);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    checks['R4-10'] = { focus: await page.evaluate(() => `${document.activeElement.tagName}#${document.activeElement.id}`), notice: await page.locator(`${S} [data-wf-steady-refresh-notice]`).count(), errors: page.errors };
    await page.close();
}
{
    // R4-11: catalog empty states and no button--primary.
    const page = await open('&start=empty');
    await page.waitForTimeout(200);
    const empty = await page.locator(`${S} .empty-state`).first().evaluate(node => ({ tag: node.tagName, title: node.querySelector('.empty-state__title')?.textContent, text: node.querySelector('.empty-state__text')?.textContent, icon: Boolean(node.querySelector('svg.icon--lg')) }));
    const signIn = await open('&route=sign-in');
    checks['R4-11'] = { empty, primaryClasses: (await page.locator(`${S} .button--primary`).count()) + (await signIn.locator(`${S} .button--primary`).count()) };
    await page.close();
    await signIn.close();
}
await browser.close();

const problems = report.filter(entry => entry.errors.length || entry.breaks?.length || entry.escapes?.length || entry.pageScroll > 0 || entry.small?.length
    || Object.values(entry.menus || {}).some(menu => !menu.inside || menu.breaks?.length || menu.escapes?.length));
if (shots) {
    console.log(JSON.stringify(report.filter(entry => entry.menus).map(({ width, text, theme, menus: m, time }) => ({ width, text, theme, m, time }))));
}
else {
    console.log(JSON.stringify(problems, null, 1));
    console.log(JSON.stringify(checks, null, 1));
}
console.log(`${report.length} runs, ${problems.length} with problems`);
