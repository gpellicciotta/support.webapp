// Round 9 probe of #wf-steady-refresh: strict layout matrix, overlays, and checks for R8-02, R7-01, and R6-01 to R6-08 regressions.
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
        await page.waitForSelector('#wf-steady-refresh-steps-error');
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

// Dedicated checks for R8-02, R7-01, and R6-01 to R6-08 regressions.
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

{
    // R8-02 + R6-05: loop without max-turns reads Turn 3 through Turn 12 consistently (never /max), 0 duplicate ids or keys.
    const page = await open('&tab=agent-logs');
    const badges = [await page.locator(`${S} [data-wf-steady-refresh-turn]`).textContent()];
    await page.click(`${S} [data-wf-steady-refresh-next="turn"]`);
    for (let i = 0; i < 9; i += 1) {
        await page.click(`${S} [data-wf-steady-refresh-run="refresh"]`);
        await page.waitForTimeout(350);
        badges.push(await page.locator(`${S} [data-wf-steady-refresh-turn]`).textContent());
    }
    if (shots) {
        await page.locator(`${S} .wf-steady-refresh-app`).screenshot({ path: `${out}special-turn-badge-after-9-1280.png` });
    }
    const expected = Array.from({ length: 10 }, (_, i) => `Turn ${i + 3}`);
    checks['R8-02'] = await page.evaluate(([seen, want]) => {
        const ids = [...document.querySelectorAll('[id]')].map(n => n.id);
        const dupIds = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
        const keys = [...document.querySelectorAll('#wf-steady-refresh .wf-steady-refresh-runs > li')].map(n => n.getAttribute('data-key'));
        const dupKeys = [...new Set(keys.filter((k, i) => keys.indexOf(k) !== i))];
        return {
            runCount: keys.length,
            badges: seen,
            matchesPlanUnlimited: JSON.stringify(seen) === JSON.stringify(want),
            dupIds,
            dupKeys
        };
    }, [badges, expected]);
    await page.close();
}
{
    // R7-01: Add log and Sign in sit on the end edge; submit reasons live inside their .field aligned with input text start.
    const measureFieldHint = (page, inputSel, hintSel, btnSel, containerSel) => page.evaluate(([iSel, hSel, bSel, cSel]) => {
        const input = document.querySelector(iSel);
        const hint = document.querySelector(hSel);
        const btn = document.querySelector(bSel);
        const container = document.querySelector(cSel);
        const ib = input.getBoundingClientRect();
        const is = getComputedStyle(input);
        const inputTextLeft = ib.left + Number.parseFloat(is.borderLeftWidth) + Number.parseFloat(is.paddingLeft);
        const hb = hint.getBoundingClientRect();
        const hs = getComputedStyle(hint);
        const hintStart = hb.left + Number.parseFloat(hs.paddingLeft);
        const bb = btn.getBoundingClientRect();
        const cb = container.getBoundingClientRect();
        const cs = getComputedStyle(container);
        const contentRight = cb.right - Number.parseFloat(cs.borderRightWidth) - Number.parseFloat(cs.paddingRight);
        return {
            inputTextLeft: Math.round(inputTextLeft),
            hintStart: Math.round(hintStart),
            hintDelta: Number((hintStart - inputTextLeft).toFixed(1)),
            hintInField: hint.parentElement === input.closest('.field'),
            buttonDescribedBy: btn.getAttribute('aria-describedby'),
            buttonDisabled: btn.getAttribute('aria-disabled'),
            endGap: Number((contentRight - bb.right).toFixed(1)),
            besideInput: Math.abs(bb.top - ib.top) <= 1,
            topDelta: Number((bb.top - ib.top).toFixed(1)),
            inFormActions: btn.parentElement.classList.contains('form__actions')
        };
    }, [inputSel, hintSel, btnSel, containerSel]);

    const r = {};
    for (const [label, width, styles] of [
        ['1280', 1280, []],
        ['390', 390, []],
        ['320', 320, []],
        ['320-200', 320, [TEXT_200]]
    ]) {
        const p1 = await open('', { width, styles });
        r[`addLog-${label}`] = await measureFieldHint(p1, '#wf-steady-refresh-note', '#wf-steady-refresh-note-submit-hint', `${S} .wf-steady-refresh-add button[type=submit]`, `${S} .wf-steady-refresh-add`);
        if (shots && label === '1280') {
            await p1.locator(`${S} .wf-steady-refresh-app`).screenshot({ path: `${out}special-add-log-end-edge-1280.png` });
        }
        await p1.close();

        const p2 = await open('&route=sign-in', { width, styles });
        r[`signIn-${label}`] = await measureFieldHint(p2, '#wf-steady-refresh-token', '#wf-steady-refresh-token-submit-hint', `${S} [data-wf-steady-refresh-signin] button[type=submit]`, `${S} [data-wf-steady-refresh-signin]`);
        if (shots && label === '1280') {
            await p2.locator(`${S} .wf-steady-refresh-app`).screenshot({ path: `${out}special-sign-in-end-edge-1280.png` });
        }
        await p2.close();
    }

    const pRo = await open('&start=readonly', { width: 1280 });
    r['addLog-readonly-1280'] = await measureFieldHint(pRo, '#wf-steady-refresh-note', '#wf-steady-refresh-note-reason', `${S} .wf-steady-refresh-add button[type=submit]`, `${S} .wf-steady-refresh-add`);
    await pRo.close();

    // Step error alignment still holds (delta: 0 at 1280 and 320 px).
    for (const width of [1280, 320]) {
        const p3 = await open('&tab=overview', { width });
        await signOut(p3);
        await p3.click(`${S} .wf-steady-refresh-steps li:nth-child(3) .checkbox`);
        await p3.waitForSelector('#wf-steady-refresh-steps-error');
        r[`stepError-${width}`] = await p3.evaluate(() => {
            const ctrl = document.querySelector('#wf-steady-refresh .wf-steady-refresh-steps li:nth-child(3) label.checkbox');
            const label = ctrl.querySelector('.checkbox__label');
            const msg = document.querySelector('#wf-steady-refresh-steps-error');
            const range = document.createRange();
            range.selectNodeContents(label.firstChild);
            const textLeft = range.getBoundingClientRect().left;
            const msgBox = msg.getBoundingClientRect();
            const msgStart = msgBox.left + Number.parseFloat(getComputedStyle(msg).paddingLeft);
            return {
                controlTextLeft: Math.round(textLeft),
                messageStart: Math.round(msgStart),
                delta: Number((msgStart - textLeft).toFixed(1)),
                adjacentToControl: ctrl.nextElementSibling === msg
            };
        });
        if (shots && width === 1280) {
            await p3.locator(`${S} .wf-steady-refresh-app`).screenshot({ path: `${out}special-step-401-aligned-1280.png` });
        }
        await p3.close();
    }
    checks['R7-01'] = r;
}
{
    // R6-01: Add log 401, step save 401, and sign-in Invalid token all announce via shared polite live region; no late role="alert".
    const r = {};
    const p1 = await open();
    await signOut(p1);
    await p1.waitForTimeout(100);
    await p1.evaluate(() => {
        window.__live = [];
        const live = document.querySelector('#wf-steady-refresh .wf-steady-refresh-live');
        new MutationObserver(() => {
            if (live.textContent.trim()) {
                window.__live.push(live.textContent.trim());
            }
        }).observe(live, { childList: true, subtree: true, characterData: true });
    });
    await p1.fill('#wf-steady-refresh-note', 'draft');
    await p1.focus('#wf-steady-refresh-note');
    await p1.keyboard.press('Enter');
    await p1.waitForTimeout(400);
    r.addLog = {
        liveAnnouncements: await p1.evaluate(() => window.__live),
        errorRole: await p1.locator('#wf-steady-refresh-note-error').getAttribute('role')
    };
    await p1.close();

    const p2 = await open('&tab=overview');
    await signOut(p2);
    await p2.waitForTimeout(100);
    await p2.evaluate(() => {
        window.__live = [];
        const live = document.querySelector('#wf-steady-refresh .wf-steady-refresh-live');
        new MutationObserver(() => {
            if (live.textContent.trim()) {
                window.__live.push(live.textContent.trim());
            }
        }).observe(live, { childList: true, subtree: true, characterData: true });
    });
    await p2.click(`${S} .wf-steady-refresh-steps li:nth-child(3) .checkbox`);
    await p2.waitForTimeout(400);
    r.stepError = {
        liveAnnouncements: await p2.evaluate(() => window.__live),
        errorRole: await p2.locator('#wf-steady-refresh-steps-error').getAttribute('role')
    };
    await p2.close();

    const p3 = await open('&route=sign-in');
    const roleBefore = await p3.locator('#wf-steady-refresh-token-error').getAttribute('role');
    await p3.evaluate(() => {
        window.__live = [];
        const live = document.querySelector('#wf-steady-refresh .wf-steady-refresh-live');
        new MutationObserver(() => {
            if (live.textContent.trim()) {
                window.__live.push(live.textContent.trim());
            }
        }).observe(live, { childList: true, subtree: true, characterData: true });
    });
    await p3.fill('#wf-steady-refresh-token', 'wrong');
    await p3.focus('#wf-steady-refresh-token');
    await p3.keyboard.press('Enter');
    await p3.waitForTimeout(400);
    const roleAfter = await p3.locator('#wf-steady-refresh-token-error').getAttribute('role');
    await p3.keyboard.press('Enter');
    await p3.waitForTimeout(400);
    r.signIn = {
        roleBefore,
        roleAfter,
        liveAnnouncements: await p3.evaluate(() => window.__live),
        focusId: await p3.evaluate(() => document.activeElement.id)
    };
    await p3.close();
    checks['R6-01'] = r;
}
{
    // R6-03: Focus inside open Actions menu moves to view immediately and then heading on reopen (never BODY).
    const page = await open();
    await page.focus(`${S} [popovertarget="wf-steady-refresh-actions"]`);
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(50);
    const before = await page.evaluate(() => document.activeElement.textContent.trim());
    await page.evaluate(() => document.querySelector('#wf-steady-refresh [data-wf-steady-refresh-run="reopen"]').click());
    await page.waitForTimeout(20);
    const at20 = await page.evaluate(() => `${document.activeElement.tagName}.${document.activeElement.className}`);
    await page.waitForTimeout(600);
    const at620 = await page.evaluate(() => `${document.activeElement.tagName}#${document.activeElement.id}`);
    checks['R6-03'] = { before, at20, at620 };
    await page.close();
}
{
    // R6-04: Replaced view's late first load is cancelled and never writes into the new view.
    const page = await open('&speed=slow', { wait: 500 });
    await page.click(`${S} [data-wf-steady-refresh-run="reopen"]`);
    await page.waitForTimeout(1150);
    const mid = await page.evaluate(() => ({
        headingCount: document.querySelectorAll('#wf-steady-refresh h3').length,
        actionsHidden: document.querySelector('#wf-steady-refresh [popovertarget="wf-steady-refresh-actions"]').hidden,
        panelChildCount: document.querySelector('#wf-steady-refresh .wf-steady-refresh-view > div:last-child').childElementCount,
        status: [...document.querySelectorAll('#wf-steady-refresh .loading__status')].map(n => n.textContent)
    }));
    await page.waitForTimeout(700);
    const settled = await page.evaluate(() => ({
        headingCount: document.querySelectorAll('#wf-steady-refresh h3').length,
        actionsHidden: document.querySelector('#wf-steady-refresh [popovertarget="wf-steady-refresh-actions"]').hidden,
        status: [...document.querySelectorAll('#wf-steady-refresh .loading__status')].map(n => n.textContent)
    }));
    checks['R6-04'] = { mid, settled };
    await page.close();
}
{
    // R6-06: First-load 401 empty state wording stays accurate after Dismiss.
    const page = await open('&start=loading', { wait: 50 });
    await page.click(`${S} [data-wf-steady-refresh-next="unauthorized"]`);
    await page.click(`${S} [data-wf-steady-refresh-run="refresh"]`);
    await page.waitForSelector(`${S} .empty-state`);
    await page.focus(`${S} [data-wf-steady-refresh-notice] .icon-button`);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    checks['R6-06'] = await page.evaluate(() => ({
        noticeCount: document.querySelectorAll('#wf-steady-refresh [data-wf-steady-refresh-notice]').length,
        title: document.querySelector('#wf-steady-refresh .empty-state__title').textContent,
        text: document.querySelector('#wf-steady-refresh .empty-state__text').textContent,
        activeClass: document.activeElement.className
    }));
    if (shots) {
        await page.locator(`${S} .wf-steady-refresh-app`).screenshot({ path: `${out}special-first-load-401-dismissed.png` });
    }
    await page.close();
}
{
    // R6-07: Nested Retry focuses panel list/card; outer Retry still focuses h3 task heading.
    const p1 = await open();
    await p1.fill('#wf-steady-refresh-note', 'Checked limiter');
    await p1.click(`${S} [data-wf-steady-refresh-next="failed"]`);
    await p1.click(`${S} .wf-steady-refresh-add button[type=submit]`);
    await p1.waitForSelector(`${S} .card [data-wf-steady-refresh-warning] button`);
    await p1.click(`${S} [data-wf-steady-refresh-next="same"]`);
    await p1.focus(`${S} .card [data-wf-steady-refresh-warning] button`);
    await p1.keyboard.press('Enter');
    await p1.waitForTimeout(400);
    const logRetryFocus = await p1.evaluate(() => `${document.activeElement.tagName}.${document.activeElement.className}`);
    await p1.close();

    const p2 = await open();
    await p2.click(`${S} [data-wf-steady-refresh-next="failed"]`);
    await p2.locator(`${S} .wf-steady-refresh-tabs a`, { hasText: 'Agent Logs' }).click();
    await p2.waitForSelector(`${S} .card .banner--danger button`);
    await p2.click(`${S} [data-wf-steady-refresh-next="same"]`);
    await p2.focus(`${S} .card .banner--danger button`);
    await p2.keyboard.press('Enter');
    await p2.waitForTimeout(400);
    const agentRetryFocus = await p2.evaluate(() => `${document.activeElement.tagName}.${document.activeElement.className}[${document.activeElement.getAttribute('aria-label')}]`);
    await p2.close();

    const p3 = await open('&start=error');
    await p3.waitForSelector(`${S} .banner--danger button`);
    await p3.click(`${S} [data-wf-steady-refresh-next="same"]`);
    await p3.focus(`${S} .banner--danger button`);
    await p3.keyboard.press('Enter');
    await p3.waitForTimeout(400);
    const outerRetryFocus = await p3.evaluate(() => `${document.activeElement.tagName}#${document.activeElement.id}`);
    await p3.close();

    checks['R6-07'] = { logRetryFocus, agentRetryFocus, outerRetryFocus };
}
{
    // R6-08: All 4 .loading__status lines have aria-atomic="true".
    const p1 = await open();
    await p1.locator(`${S} .wf-steady-refresh-tabs a`, { hasText: 'Agent Logs' }).click();
    await p1.waitForTimeout(300);
    const taskStatuses = await p1.evaluate(() => [...document.querySelectorAll('#wf-steady-refresh .loading__status')].map(n => ({
        role: n.getAttribute('role'),
        live: n.getAttribute('aria-live'),
        atomic: n.getAttribute('aria-atomic')
    })));
    await p1.close();
    const p2 = await open('&route=sign-in');
    const signInStatuses = await p2.evaluate(() => [...document.querySelectorAll('#wf-steady-refresh .loading__status')].map(n => ({
        role: n.getAttribute('role'),
        live: n.getAttribute('aria-live'),
        atomic: n.getAttribute('aria-atomic')
    })));
    await p2.close();
    checks['R6-08'] = { taskStatuses, signInStatuses };
}
{
    // Glyphs still match src/looks/neutral/icons.svg.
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
