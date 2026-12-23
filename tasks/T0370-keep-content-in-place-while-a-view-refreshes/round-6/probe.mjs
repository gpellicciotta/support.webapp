// Round 6 probe of #wf-steady-refresh: strict layout matrix, overlays, and one check per round 5 finding (R5-01 to R5-09).
// Usage: node probe.mjs {{worktree}} [--shots]
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';

const worktree = process.argv[2];
const shots = process.argv.includes('--shots');
const out = new URL('.', import.meta.url).pathname;
const { chromium } = await import(pathToFileURL(`${worktree}/node_modules/playwright/index.mjs`).href);
const { TEXT_200, TEXT_SPACING, escapingText, midWordBreaks, smallTargets } = await import(pathToFileURL(`${worktree}/tests/e2e/gallery-helpers.js`).href);
const pageUrl = pathToFileURL(`${worktree}/docs/design/ui-wireframes.html`).href;
const S = '#wf-steady-refresh';

const signOut = async page => {
    await page.click(`${S} [data-wf-steady-refresh-next="unauthorized"]`);
    await page.click(`${S} [data-wf-steady-refresh-run="refresh"]`);
    await page.waitForSelector(`${S} [data-wf-steady-refresh-notice]`);
};
const firstLoad401 = async page => {
    await page.click(`${S} [data-wf-steady-refresh-next="unauthorized"]`);
    await page.click(`${S} [data-wf-steady-refresh-run="refresh"]`);
    await page.waitForSelector(`${S} [data-wf-steady-refresh-notice]`);
    await page.evaluate(() => {
        // Trigger a fresh task load while signed out by reloading after signing out in a fresh state.
    });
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
    'log-nested-failed': { query: '', run: async page => {
        await page.fill('#wf-steady-refresh-note', 'Checked the limiter under load.');
        await page.click(`${S} [data-wf-steady-refresh-next="failed"]`);
        await page.click(`${S} .wf-steady-refresh-add button[type=submit]`);
        await page.waitForSelector(`${S} .card [data-wf-steady-refresh-warning]`);
    } },
    'task-first-load-failed': { query: '&start=error', run: page => page.waitForSelector(`${S} .banner--danger`) },
    'first-load-401': { query: '&start=loading', wait: 50, run: async page => {
        await page.click(`${S} [data-wf-steady-refresh-next="unauthorized"]`);
        await page.click(`${S} [data-wf-steady-refresh-run="refresh"]`);
        await page.waitForSelector(`${S} [data-wf-steady-refresh-notice]`);
        await page.waitForSelector(`${S} .empty-state`);
    } },
    loading: { query: '&start=loading', wait: 500 },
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
    'step-401-error': { query: '&tab=overview', run: async page => {
        await signOut(page);
        await page.click(`${S} .wf-steady-refresh-steps li:nth-child(3) .checkbox`);
        await page.waitForSelector('#wf-steady-refresh-steps-error:not([hidden])');
    } },
    'sign-in': { query: '&route=sign-in' },
    'sign-in-invalid': { query: '&route=sign-in', run: async page => {
        await page.fill('#wf-steady-refresh-token', 'wrong');
        await page.click(`${S} [data-wf-steady-refresh-signin] button[type=submit]`);
        await page.waitForSelector('#wf-steady-refresh-token-error:not([hidden])');
    } }
};
const menus = { projects: 'rate-limiter', actions: 'Actions', account: 'Alex North' };

function overlaps(page) {
    return page.locator(`${S} .wf-steady-refresh-app`).evaluate(root => {
        const sel = 'a, button, input, time, .badge, h3, h4, .banner__text, .field__error, .field__hint, .field__label, .checkbox__label, .empty-state__text, .empty-state__title, .loading__status, .wf-steady-refresh-reason, code, .wf-steady-refresh-bar-title, svg.icon, strong';
        const nodes = [...root.querySelectorAll(sel)].filter(n => {
            if (n.closest('[popover]')) {
                return false;
            }
            const b = n.getBoundingClientRect();
            return b.width > 1 && b.height > 1 && getComputedStyle(n).visibility !== 'hidden';
        });
        const clipOf = n => {
            let c = { left: -1e9, top: -1e9, right: 1e9, bottom: 1e9 };
            for (let p = n.parentElement; p && p !== document.body; p = p.parentElement) {
                const st = getComputedStyle(p);
                if (st.overflowX !== 'visible' || st.overflowY !== 'visible') {
                    const b = p.getBoundingClientRect();
                    c = { left: Math.max(c.left, b.left), top: Math.max(c.top, b.top), right: Math.min(c.right, b.right), bottom: Math.min(c.bottom, b.bottom) };
                }
            }
            return c;
        };
        const rects = nodes.map(n => {
            const c = clipOf(n);
            return [...n.getClientRects()].map(r => ({ left: Math.max(r.left, c.left), top: Math.max(r.top, c.top), right: Math.min(r.right, c.right), bottom: Math.min(r.bottom, c.bottom) }))
                .filter(r => r.right - r.left > 1 && r.bottom - r.top > 1);
        });
        const name = n => n.localName + [...n.classList].map(c => '.' + c).join('') + (n.textContent.trim() ? ` "${n.textContent.trim().slice(0, 30)}"` : '');
        const found = [];
        for (let i = 0; i < nodes.length; i += 1) {
            for (let j = i + 1; j < nodes.length; j += 1) {
                const a = nodes[i], b = nodes[j];
                if (a.contains(b) || b.contains(a)) {
                    continue;
                }
                for (const r of rects[i]) {
                    for (const s of rects[j]) {
                        const w = Math.min(r.right, s.right) - Math.max(r.left, s.left);
                        const h = Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top);
                        if (w > 1 && h > 1) {
                            found.push(`${name(a)} x ${name(b)}: ${Math.round(w)}x${Math.round(h)}`);
                        }
                    }
                }
            }
        }
        return [...new Set(found)];
    });
}

const browser = await chromium.launch();
const report = [];
const jobs = [];
for (const width of [1280, 390, 320]) {
    const texts = shots ? [['100', []], ['200', [TEXT_200]]] : [['100', []], ['200', [TEXT_200]], ['200-spacing', [TEXT_200, TEXT_SPACING]]];
    for (const [textName, styles] of texts) {
        if (width === 1280 && textName !== '100') {
            continue;
        }
        for (const theme of shots ? ['light', 'dark'] : ['light']) {
            for (const [name, state] of Object.entries(states)) {
                jobs.push({ width, textName, styles, theme, name, state });
            }
        }
    }
}
async function runJob({ width, textName, styles, theme, name, state }) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, timezoneId: 'America/New_York' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => message.type() === 'error' && errors.push(message.text()));
    await page.goto(`${pageUrl}?theme=${theme}${state.query}#wf-steady-refresh`);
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
        entry.overlaps = await overlaps(page);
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
                entry.menus[id].breaks = await midWordBreaks(menu, { allowWideWords: process.env.STRICT ? false : true });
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
        const tipId = await time.getAttribute('aria-describedby');
        const tip = page.locator(`#${tipId}`);
        const tipBox = await tip.boundingBox();
        entry.time = {
            text: (await time.textContent()).trim(),
            tooltip: (await tip.textContent()).trim(),
            tipInside: Boolean(tipBox) && tipBox.x >= 4 - 0.5 && tipBox.x + tipBox.width <= width - 4 + 0.5,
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
const queue = [...jobs];
await Promise.all(Array.from({ length: 4 }, async () => {
    while (queue.length) {
        await runJob(queue.shift());
    }
}));

// Dedicated checks for every Round 5 finding (R5-01 to R5-09).
const checks = {};
async function open(query = '', { width = 1280, styles = [], wait = 500 } = {}) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, timezoneId: 'America/New_York' });
    page.errors = [];
    page.on('pageerror', error => page.errors.push(error.message));
    page.on('console', message => message.type() === 'error' && page.errors.push(message.text()));
    await page.goto(`${pageUrl}?theme=light${query}#wf-steady-refresh`);
    if (wait) {
        await page.waitForTimeout(wait);
    }
    for (const content of styles) {
        await page.addStyleTag({ content });
    }
    return page;
}
async function axByRole(page, role) {
    const cdp = await page.context().newCDPSession(page);
    const { nodes } = await cdp.send('Accessibility.getFullAXTree');
    return nodes.filter(node => node.role?.value === role).map(node => ({ name: node.name?.value ?? '', description: node.description?.value ?? '' }));
}

{
    // R5-01: Actions hides when empty, moves focus to view if focused, separates Download, uses .menu__label + .menu__hint.
    const r = {};
    for (const [name, query, wait] of [['error', '&start=error', 600], ['loading', '&start=loading', 100], ['filled', '', 600], ['sign-in', '&route=sign-in', 300]]) {
        const page = await open(query, { wait });
        const btn = page.locator('[popovertarget="wf-steady-refresh-actions"]');
        r[name] = { hidden: await btn.evaluate(n => n.hidden), disabled: await btn.evaluate(n => n.disabled) };
        await page.close();
    }
    const focusPage = await open();
    await focusPage.focus('[popovertarget="wf-steady-refresh-actions"]');
    await focusPage.evaluate(() => document.querySelector('[data-wf-steady-refresh-run="reopen"]').click());
    r.focusAfterReopen = await focusPage.evaluate(() => `${document.activeElement.tagName}.${document.activeElement.className}`);
    await focusPage.close();

    const ro = await open('&start=readonly');
    await ro.click('[popovertarget="wf-steady-refresh-actions"]');
    await ro.waitForTimeout(100);
    r.structure = await ro.locator('#wf-steady-refresh-actions').evaluate(menu => [...menu.children].map(c => ({
        role: c.getAttribute('role'),
        key: c.getAttribute('data-key'),
        label: c.querySelector('.menu__label')?.textContent ?? null,
        hint: c.querySelector('.menu__hint')?.textContent ?? null,
        ariaDisabled: c.getAttribute('aria-disabled'),
        labelledBy: c.getAttribute('aria-labelledby'),
        describedBy: c.getAttribute('aria-describedby')
    })));
    r.axMenuItems = (await axByRole(ro, 'menuitem')).filter(item => ['Copy link', 'Add a note', 'Download formatted'].includes(item.name));
    if (shots) {
        await ro.screenshot({ path: `${out}special-actions-readonly-r6.png` });
    }
    await ro.close();
    checks['R5-01'] = r;
}
{
    // R5-02: Focus never drops to BODY on refresh Retry, first-load Retry, or keyboard sign-in.
    const r = {};
    const p1 = await open();
    await p1.click(`${S} [data-wf-steady-refresh-next="failed"]`);
    await p1.click(`${S} [data-wf-steady-refresh-run="refresh"]`);
    await p1.waitForSelector(`${S} [data-wf-steady-refresh-warning] button`);
    await p1.focus(`${S} [data-wf-steady-refresh-warning] button`);
    await p1.keyboard.press('Enter');
    await p1.waitForTimeout(60);
    r.refreshRetryMid = await p1.evaluate(() => ({ tag: document.activeElement.tagName, retry: document.activeElement.hasAttribute('data-wf-steady-refresh-retry'), ariaDisabled: document.activeElement.getAttribute('aria-disabled') }));
    await p1.waitForTimeout(300);
    r.refreshRetryAfter = await p1.evaluate(() => ({ tag: document.activeElement.tagName, retry: document.activeElement.hasAttribute('data-wf-steady-refresh-retry'), ariaDisabled: document.activeElement.getAttribute('aria-disabled') }));
    await p1.close();

    const p2 = await open('&start=error');
    await p2.waitForSelector(`${S} .banner--danger button`);
    await p2.click(`${S} [data-wf-steady-refresh-next="failed"]`);
    await p2.focus(`${S} .banner--danger button`);
    await p2.keyboard.press('Enter');
    await p2.waitForTimeout(60);
    r.firstRetryMid = await p2.evaluate(() => ({ tag: document.activeElement.tagName, retry: document.activeElement.hasAttribute('data-wf-steady-refresh-retry'), ariaDisabled: document.activeElement.getAttribute('aria-disabled'), bannerCount: document.querySelectorAll('#wf-steady-refresh .banner--danger').length }));
    await p2.waitForTimeout(300);
    r.firstRetryAfter = await p2.evaluate(() => ({ tag: document.activeElement.tagName, retry: document.activeElement.hasAttribute('data-wf-steady-refresh-retry'), ariaDisabled: document.activeElement.getAttribute('aria-disabled') }));
    await p2.click(`${S} [data-wf-steady-refresh-next="same"]`);
    await p2.focus(`${S} .banner--danger button`);
    await p2.keyboard.press('Enter');
    await p2.waitForTimeout(400);
    r.firstRetrySuccessFocus = await p2.evaluate(() => `${document.activeElement.tagName}#${document.activeElement.id}`);
    await p2.close();

    const p3 = await open('&route=sign-in');
    await p3.fill('#wf-steady-refresh-token', 'good-token');
    await p3.focus(`${S} [data-wf-steady-refresh-signin] button[type=submit]`);
    await p3.keyboard.press('Enter');
    await p3.waitForTimeout(200);
    r.signInMidFocus = await p3.evaluate(() => `${document.activeElement.tagName}.${document.activeElement.className}#${document.activeElement.id}`);
    await p3.waitForTimeout(400);
    r.signInLoadedFocus = await p3.evaluate(() => `${document.activeElement.tagName}#${document.activeElement.id}`);
    await p3.close();
    checks['R5-02'] = r;
}
{
    // R5-03 (Human Decision): Add log and Sign in stay disabled with aria-disabled + stated reason, focusable, 0 requests when empty.
    const r = {};
    const p1 = await open();
    const addBtn = p1.locator(`${S} .wf-steady-refresh-add button[type=submit]`);
    await addBtn.focus();
    const reqBefore = Number(await p1.locator(S).getAttribute('data-requests'));
    await p1.keyboard.press('Enter');
    await p1.waitForTimeout(100);
    r.addLogEmpty = {
        focused: await addBtn.evaluate(n => n === document.activeElement),
        nativeDisabled: await addBtn.evaluate(n => n.disabled),
        ariaDisabled: await addBtn.getAttribute('aria-disabled'),
        describedBy: await addBtn.getAttribute('aria-describedby'),
        reasonText: await p1.locator('#wf-steady-refresh-note-submit-hint').textContent(),
        requestsDelta: Number(await p1.locator(S).getAttribute('data-requests')) - reqBefore
    };
    await p1.fill('#wf-steady-refresh-note', 'Real note');
    r.addLogFilled = { ariaDisabled: await addBtn.getAttribute('aria-disabled'), reasonHidden: await p1.locator('#wf-steady-refresh-note-submit-hint').evaluate(n => n.hidden) };
    await p1.close();

    const p2 = await open('&route=sign-in', { width: 320, styles: [TEXT_200, TEXT_SPACING] });
    const signBtn = p2.locator(`${S} [data-wf-steady-refresh-signin] button[type=submit]`);
    await signBtn.focus();
    const sReqBefore = Number(await p2.locator(S).getAttribute('data-requests'));
    await p2.keyboard.press('Enter');
    await p2.waitForTimeout(100);
    r.signInEmpty = {
        focused: await signBtn.evaluate(n => n === document.activeElement),
        nativeDisabled: await signBtn.evaluate(n => n.disabled),
        ariaDisabled: await signBtn.getAttribute('aria-disabled'),
        describedBy: await signBtn.getAttribute('aria-describedby'),
        reasonText: await p2.locator('#wf-steady-refresh-token-submit-hint').textContent(),
        requestsDelta: Number(await p2.locator(S).getAttribute('data-requests')) - sReqBefore,
        pageScroll320: await p2.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    };
    if (shots) {
        await p2.locator(`${S} .wf-steady-refresh-app`).screenshot({ path: `${out}special-sign-in-empty-320-200-spacing.png` });
    }
    await p2.fill('#wf-steady-refresh-token', 'abc');
    r.signInFilled = { ariaDisabled: await signBtn.getAttribute('aria-disabled'), reasonHidden: await p2.locator('#wf-steady-refresh-token-submit-hint').evaluate(n => n.hidden) };
    await p2.close();
    checks['R5-03'] = r;
}
{
    // R5-04: Loading and verifying status lines mount empty before requests, then update text without replacing node.
    const p1 = await browser.newPage({ viewport: { width: 1280, height: 900 }, timezoneId: 'America/New_York' });
    await p1.addInitScript(() => {
        window.__statusInserts = [];
        const observer = new MutationObserver(records => {
            for (const rec of records) {
                for (const node of rec.addedNodes) {
                    if (node.nodeType === 1) {
                        const hits = node.matches?.('.loading__status') ? [node] : [...(node.querySelectorAll?.('.loading__status') || [])];
                        for (const hit of hits) {
                            window.__statusInserts.push({ textOnInsert: hit.textContent, role: hit.getAttribute('role') });
                        }
                    }
                }
            }
        });
        observer.observe(document, { childList: true, subtree: true });
    });
    await p1.goto(`${pageUrl}?theme=light&start=loading#wf-steady-refresh`);
    await p1.waitForTimeout(150);
    const at150 = await p1.locator(`${S} [data-wf-steady-refresh-loading]`).first().textContent();
    await p1.waitForTimeout(350);
    const at500 = await p1.locator(`${S} [data-wf-steady-refresh-loading]`).first().textContent();
    const taskInserts = await p1.evaluate(() => window.__statusInserts);
    await p1.close();

    const p2 = await open('&route=sign-in&speed=slow');
    await p2.evaluate(() => {
        window.__signInInserts = [];
        const observer = new MutationObserver(records => {
            for (const rec of records) {
                for (const node of rec.addedNodes) {
                    if (node.nodeType === 1 && (node.matches?.('.loading__status') || node.querySelector?.('.loading__status'))) {
                        window.__signInInserts.push(node.textContent);
                    }
                }
            }
        });
        observer.observe(document.querySelector('#wf-steady-refresh'), { childList: true, subtree: true });
    });
    const statusBefore = await p2.locator(`${S} [data-wf-steady-refresh-signin-status]`).evaluate(n => ({ connected: n.isConnected, text: n.textContent }));
    await p2.fill('#wf-steady-refresh-token', 'wrong');
    await p2.click(`${S} [data-wf-steady-refresh-signin] button[type=submit]`);
    await p2.waitForTimeout(450);
    const statusDuring = await p2.locator(`${S} [data-wf-steady-refresh-signin-status]`).textContent();
    const signInInserts = await p2.evaluate(() => window.__signInInserts);
    await p2.close();
    checks['R5-04'] = { at150, at500, taskInserts, statusBefore, statusDuring, signInInserts };
}
{
    // R5-05: Actions, Account, and Dismiss keep `title`, drop it while label tooltip is open, restore it on close.
    const page = await open();
    const actionsBtn = page.locator('[popovertarget="wf-steady-refresh-actions"]');
    const accountBtn = page.locator('[popovertarget="wf-steady-refresh-account"]');
    const initial = { actionsTitle: await actionsBtn.getAttribute('title'), accountTitle: await accountBtn.getAttribute('title') };
    await actionsBtn.hover();
    await page.waitForTimeout(100);
    const duringHover = {
        actionsTitle: await actionsBtn.getAttribute('title'),
        labelOpen: await page.locator('#wf-steady-refresh-label').evaluate(n => n.matches(':popover-open')),
        labelText: await page.locator('#wf-steady-refresh-label').textContent()
    };
    await page.mouse.move(5, 5);
    await page.waitForTimeout(100);
    const afterLeave = { actionsTitle: await actionsBtn.getAttribute('title'), labelOpen: await page.locator('#wf-steady-refresh-label').evaluate(n => n.matches(':popover-open')) };
    await signOut(page);
    const signedOutAccountTitle = await accountBtn.getAttribute('title');
    const dismissTitle = await page.locator(`${S} [data-wf-steady-refresh-notice] .icon-button`).getAttribute('title');
    checks['R5-05'] = { initial, duringHover, afterLeave, signedOutAccountTitle, dismissTitle };
    await page.close();
}
{
    // R5-06: Per-time tooltips with permanent unique aria-describedby (matching T0369); Escape and scroll close; patch keeps open.
    const page = await open();
    const times = page.locator(`${S} .wf-steady-refresh-entries time`);
    const ids = await times.evaluateAll(list => list.map(t => t.getAttribute('aria-describedby')));
    const axBefore = await axByRole(page, 'time');
    await times.nth(0).focus();
    const tip0 = page.locator(`#${ids[0]}`);
    const open0 = await tip0.evaluate(n => n.matches(':popover-open'));
    await page.keyboard.press('Escape');
    const closed0 = !(await tip0.evaluate(n => n.matches(':popover-open')));
    const axAfterEscape = await axByRole(page, 'time');
    await times.nth(1).focus();
    const tip1 = page.locator(`#${ids[1]}`);
    await page.click(`${S} [data-wf-steady-refresh-next="entry"]`);
    await times.nth(1).focus();
    await page.evaluate(() => document.querySelector('[data-wf-steady-refresh-run="refresh"]').click());
    await page.waitForTimeout(600);
    const openAfterPatch = await tip1.evaluate(n => n.matches(':popover-open'));
    // Scroll out of view closes tooltip (R4-04 preserved).
    for (let i = 0; i < 4; i += 1) {
        await page.click(`${S} [data-wf-steady-refresh-next="entry"]`);
        await page.click(`${S} [data-wf-steady-refresh-run="refresh"]`);
        await page.waitForTimeout(350);
    }
    const list = page.locator(`${S} .wf-steady-refresh-entries`);
    await list.evaluate(n => { n.scrollTop = 0; });
    await times.nth(0).focus();
    await page.waitForTimeout(100);
    const openBeforeScroll = await tip0.evaluate(n => n.matches(':popover-open'));
    await list.evaluate(n => { n.scrollTop = n.scrollHeight; });
    await page.waitForTimeout(150);
    const openAfterScroll = await tip0.evaluate(n => n.matches(':popover-open'));
    if (shots) {
        await page.screenshot({ path: `${out}special-tooltip-scrolled-out.png` });
    }
    checks['R5-06'] = { uniqueIds: new Set(ids).size === ids.length && ids.every(Boolean), axBeforeCount: axBefore.filter(t => t.description.endsWith('UTC')).length, open0, closed0, axAfterEscapeCount: axAfterEscape.filter(t => t.description.endsWith('UTC')).length, openAfterPatch, openBeforeScroll, openAfterScroll };
    await page.close();
}
{
    // R5-07: Step save error marks checkbox aria-invalid and aria-describedby pointing to error line.
    const page = await open('&tab=overview');
    await signOut(page);
    const box = page.locator(`${S} .wf-steady-refresh-steps input`).nth(2);
    await box.check();
    await page.waitForSelector('#wf-steady-refresh-steps-error:not([hidden])');
    checks['R5-07'] = await box.evaluate(node => ({
        checked: node.checked,
        invalid: node.getAttribute('aria-invalid'),
        describedBy: node.getAttribute('aria-describedby'),
        errorText: document.getElementById(node.getAttribute('aria-describedby'))?.textContent ?? null
    }));
    if (shots) {
        await page.locator(`${S} .wf-steady-refresh-app`).screenshot({ path: `${out}special-step-401-error.png` });
    }
    await page.close();
}
{
    // R5-08: Overview at 320 px with 200% text + spacing has 0 mid-word breaks and 0 escapes.
    const page = await open('&start=readonly&tab=overview', { width: 320, styles: [TEXT_200, TEXT_SPACING] });
    await page.waitForTimeout(200);
    const steps = page.locator(`${S} .wf-steady-refresh-steps`);
    checks['R5-08'] = {
        listWidth: Math.round((await steps.boundingBox()).width),
        breaks: (await midWordBreaks(steps, { allowWideWords: false })).length,
        escapes: (await escapingText(steps)).length
    };
    if (shots) {
        await page.locator(`${S} .wf-steady-refresh-app`).screenshot({ path: `${out}special-overview-320-200-spacing.png` });
    }
    await page.close();
}
{
    // R5-09: First-load 401 places empty state in panel area under tabs, non-repetitive; Download notes T0369 ownership.
    const p1 = await open('&start=loading', { wait: 50 });
    await p1.click(`${S} [data-wf-steady-refresh-next="unauthorized"]`);
    await p1.click(`${S} [data-wf-steady-refresh-run="refresh"]`);
    await p1.waitForSelector(`${S} .empty-state`);
    const layout401 = await p1.locator(S).evaluate(root => {
        const tabs = root.querySelector('.wf-steady-refresh-tabs').getBoundingClientRect();
        const empty = root.querySelector('.empty-state').getBoundingClientRect();
        return {
            emptyUnderTabs: empty.top >= tabs.bottom - 1,
            title: root.querySelector('.empty-state__title').textContent,
            text: root.querySelector('.empty-state__text').textContent,
            notice: root.querySelector('[data-wf-steady-refresh-notice] .banner__text').textContent
        };
    });
    if (shots) {
        await p1.locator(`${S} .wf-steady-refresh-app`).screenshot({ path: `${out}special-first-load-401.png` });
    }
    await p1.close();

    const p2 = await open();
    await p2.click('[popovertarget="wf-steady-refresh-actions"]');
    await p2.click('#wf-steady-refresh-actions [data-key="download"]');
    const downloadLog = await p2.locator(`${S} .wireframe-log`).textContent();
    await p2.close();
    checks['R5-09'] = { ...layout401, downloadLog };
}
{
    // Glyphs match src/looks/neutral/icons.svg.
    const sprite = readFileSync(`${worktree}/src/looks/neutral/icons.svg`, 'utf8');
    const page = await open();
    const drawn = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('symbol[id^="wf-steady-refresh-icon-"]')].map(node => [node.id.replace('wf-steady-refresh-icon-', ''), node.innerHTML])));
    const shape = text => (text.match(/<(circle|path)[^>]*>/g) || []).map(tag => tag.replace(/\s*\/?>$/, '').replace(/\s+/g, ' ')).join('|');
    checks.glyphs = Object.fromEntries(Object.entries(drawn).map(([name, inner]) => {
        const match = sprite.match(new RegExp(`<symbol id="icon-${name}"[^>]*>([\\s\\S]*?)</symbol>`));
        return [name, Boolean(match) && shape(match[1]) === shape(inner)];
    }));
    await page.close();
}

await browser.close();

const problems = report.filter(entry => entry.errors.length || entry.breaks?.length || entry.escapes?.length || entry.overlaps?.length || entry.pageScroll > 0 || entry.small?.length
    || Object.values(entry.menus || {}).some(menu => !menu.inside || menu.breaks?.length || menu.escapes?.length));
if (shots) {
    console.log(JSON.stringify(report.filter(entry => entry.menus).map(({ width, text, theme, menus: m, time }) => ({ width, text, theme, m, time }))));
}
else {
    console.log(JSON.stringify(problems, null, 1));
    console.log(JSON.stringify(checks, null, 1));
}
console.log(`${report.length} runs, ${problems.length} with problems`);
