// Round 7 targeted checks of #wf-table: R6-01 to R6-11 and Z5.
// Usage: node r7.mjs <worktree> <out-dir>
import { writeFileSync } from 'node:fs';
import { chromium, OUT, open, pageUrl } from './common.mjs';

const browser = await chromium.launch();
const out = {};
const act = page => page.evaluate(() => {
    const el = document.activeElement;
    const s = getComputedStyle(el);
    return `${el.localName}${el.id ? `#${el.id}` : ''}${s.boxShadow !== 'none' ? ' [glow]' : ''}`;
});
const menuItems = page => page.$$eval('#wf-table-actions > *', nodes => nodes.map(n => `${n.getAttribute('role')}:${n.textContent.trim().replace(/\s+/g, ' ')}${n.getAttribute('aria-disabled') ? ' (disabled)' : ''}`));

// R6-01: Retry by keyboard and by mouse.
for (const width of [1280, 390, 320]) {
    for (const how of ['Enter', 'Space', 'click']) {
        const errors = [];
        const { ctx, page } = await open(browser, { width, start: 'error', errors });
        const retry = page.locator('#wf-table-retry');
        await retry.scrollIntoViewIfNeeded();
        const statusBefore = await page.$eval('#wf-table-loading .loading__status', n => ({ text: n.textContent, hidden: Boolean(n.closest('[hidden]')) }));
        if (how === 'click') {
            await retry.click();
        }
        else {
            await retry.focus();
            await page.keyboard.press(how);
        }
        const t0 = { focus: await act(page), loading: await page.isVisible('#wf-table-loading'), toolbar: await page.isVisible('#wf-table .toolbar') };
        if (width === 390 && how === 'Enter') {
            await page.locator('#wf-table').screenshot({ path: `${OUT}/r6-01-loading-${width}.png` });
        }
        await page.waitForTimeout(450);
        const t1 = { focus: await act(page), loading: await page.isVisible('#wf-table-loading'), rows: await page.locator('#wf-table-body tr:visible').count(), count: await page.textContent('#wf-table-count') };
        if (width === 390 && how === 'Enter') {
            await page.locator('#wf-table').screenshot({ path: `${OUT}/r6-01-after-${width}.png` });
        }
        await page.keyboard.press('Tab');
        t1.nextTab = await act(page);
        out[`retry-${width}-${how}`] = { statusBefore, t0, t1, errors };
        await ctx.close();
    }
}

// R6-03: Actions menu contents in every start and filter state; Clear filters from the menu.
const states = [
    ['filled', ''], ['filled', '?q=fail'], ['filled', '?status=failed'], ['filled', '?q=zzz'],
    ['readonly', '?q=fail'], ['empty', ''], ['loading', '?q=fail'], ['error', '?q=fail']
];
for (const [start, query] of states) {
    const errors = [];
    const { ctx, page } = await open(browser, { width: 1280, start, hash: `#wf-table${query}`, errors });
    await page.click('#wf-table-screen-actions');
    out[`menu-${start}${query}`] = { items: await menuItems(page), toolbarClear: await page.isVisible('#wf-table-clear'), emptyClear: await page.isVisible('#wf-table-no-match-clear'), errors };
    if (start === 'filled' && query === '?q=fail') {
        await page.screenshot({ path: `${OUT}/r6-03-menu-filtered-1280.png` });
        await page.keyboard.press('Home');
        await page.keyboard.press('Enter');
        out.clearFromMenu = { focus: await act(page), q: await page.inputValue('#wf-table-filter'), hash: new URL(page.url()).hash, menuOpen: await page.locator('#wf-table-actions').evaluate(m => m.matches(':popover-open')) };
        await page.click('#wf-table-screen-actions');
        out.clearFromMenu.after = await menuItems(page);
    }
    if (start === 'filled' && query === '?q=zzz') {
        await page.screenshot({ path: `${OUT}/r6-03-menu-nomatch-1280.png` });
    }
    await ctx.close();
}

// R6-04: label tooltips centered under icon buttons and the account button.
for (const [width, mode] of [[1280, '100'], [390, '100'], [320, '200s']]) {
    const errors = [];
    const { ctx, page } = await open(browser, { width, mode, errors });
    const res = {};
    for (const [key, sel] of [['screen', '#wf-table-screen-actions'], ['account', '[popovertarget="wf-table-account"]'], ['row', '#wf-table-body [aria-haspopup="menu"] >> nth=0'], ['help', '#wf-table-filter-help-toggle']]) {
        const btn = page.locator(sel);
        await btn.scrollIntoViewIfNeeded();
        await page.mouse.move(0, 0);
        await page.waitForTimeout(200);
        await btn.hover();
        await page.waitForTimeout(200);
        res[key] = await page.evaluate(s => {
            const b = document.querySelector(s.replace(' >> nth=0', '')).getBoundingClientRect();
            const tips = [...document.querySelectorAll('#wf-table .tooltip')].filter(t => t.matches(':popover-open'));
            return tips.map(t => {
                const r = t.getBoundingClientRect();
                return { cls: t.className, role: t.getAttribute('role'), text: t.textContent.trim(), centerDelta: Math.round((r.left + r.width / 2) - (b.left + b.width / 2)), startDelta: Math.round(r.left - b.left), gap: Math.round(r.top - b.bottom), gapAbove: Math.round(b.top - r.bottom), inside: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, box: `${Math.round(r.left)}-${Math.round(r.right)}`, scrollW: t.scrollWidth, clientW: t.clientWidth };
            });
        }, sel);
        if (width === 1280 || width === 320) {
            await page.screenshot({ path: `${OUT}/r6-04-label-${key}-${width}-${mode}.png` });
        }
    }
    out[`label-${width}-${mode}`] = { res, errors };
    await ctx.close();
}

// R6-05 and Q6: Started text on the row's line, its 44 px target, and target overlap with the next row.
for (const [width, cards] of [[767, '40rem'], [700, '40rem'], [1280, '48rem'], [390, '48rem']]) {
    const errors = [];
    const { ctx, page } = await open(browser, { width, errors });
    await page.selectOption('#wf-table-cards', cards);
    await page.waitForTimeout(150);
    out[`started-${width}-${cards}`] = await page.evaluate(() => {
        const rows = [...document.querySelectorAll('#wf-table-body tr')].slice(0, 3);
        const cardsMode = document.querySelector('#wf-table .table-view').classList.contains('table-view--cards');
        const textBottom = el => {
            const r = document.createRange();
            r.selectNodeContents(el);
            const rects = [...r.getClientRects()].filter(x => x.width > 0);
            return Math.round(rects[0]?.bottom ?? 0);
        };
        return {
            cardsMode,
            rows: rows.map((tr, i) => {
                const link = tr.querySelector('th a');
                const time = tr.querySelector('time');
                const status = tr.querySelector('.badge') ?? tr.querySelectorAll('td')[0];
                const tb = time.getBoundingClientRect();
                const next = rows[i + 1]?.querySelector('time')?.getBoundingClientRect();
                const nextLink = rows[i + 1]?.querySelector('th a')?.getBoundingClientRect();
                return {
                    linkText: textBottom(link), timeText: textBottom(time.querySelector('span') ?? time),
                    timeBox: `${Math.round(tb.width)}x${Math.round(tb.height)}`, timeTop: Math.round(tb.top), timeBottom: Math.round(tb.bottom),
                    row: `${Math.round(tr.getBoundingClientRect().top)}-${Math.round(tr.getBoundingClientRect().bottom)}`,
                    overlapNextTime: next ? Math.round(tb.bottom - next.top) : null,
                    linkBox: `${Math.round(link.getBoundingClientRect().top)}-${Math.round(link.getBoundingClientRect().bottom)}`,
                    overlapNextLink: nextLink ? Math.round(link.getBoundingClientRect().bottom - nextLink.top) : null
                };
            })
        };
    });
    if (width === 767) {
        await page.locator('#wf-table-frame').screenshot({ path: `${OUT}/r6-05-started-767-40rem.png` });
    }
    await ctx.close();
}

// R6-06: identifier columns in table mode, at widths that keep the table.
for (const [width, cards, mode] of [[820, '40rem', '100'], [900, '40rem', '100'], [1024, '48rem', '100'], [1280, '48rem', '200'], [1440, '40rem', '200'], [767, '40rem', '100']]) {
    const errors = [];
    const { ctx, page } = await open(browser, { width, mode, errors });
    await page.selectOption('#wf-table-cards', cards);
    await page.waitForTimeout(150);
    out[`ident-${width}-${cards}-${mode}`] = await page.evaluate(() => {
        const cardsMode = document.querySelector('#wf-table .table-view').classList.contains('table-view--cards');
        const wrapped = [...document.querySelectorAll('#wf-table-body th a')].filter(a => {
            const r = document.createRange();
            r.selectNodeContents(a);
            return new Set([...r.getClientRects()].filter(x => x.width > 0).map(x => Math.round(x.top))).size > 1;
        }).map(a => a.textContent);
        return { cardsMode, wrapped };
    });
    await ctx.close();
}

// R6-07 and Z3: toast region name and toast geometry at 320 px with 200% text and spacing, all-rows and server paging.
for (const [width, mode, paging] of [[1280, '100', 'all'], [320, '200s', 'all'], [320, '200s', 'server'], [390, '200', 'server']]) {
    const errors = [];
    const { ctx, page } = await open(browser, { width, mode, errors });
    await page.selectOption('#wf-table-paging', paging);
    await page.click('#wf-table-screen-actions');
    await page.locator('#wf-table-actions [role="menuitem"]', { hasText: 'Download CSV' }).click();
    await page.waitForTimeout(paging === 'server' ? 300 : 100);
    const geo = () => page.evaluate(() => {
        const region = document.querySelector('.wf-table-toasts');
        const rr = region.getBoundingClientRect();
        return {
            label: region.getAttribute('aria-label'),
            region: `${Math.round(rr.left)}-${Math.round(rr.right)}x${Math.round(rr.top)}-${Math.round(rr.bottom)}`,
            toasts: [...region.querySelectorAll('.toast')].map(t => {
                const r = t.getBoundingClientRect();
                const text = t.querySelector('.toast__text');
                const kids = [...t.querySelectorAll('*')].map(k => k.getBoundingClientRect()).filter(k => k.width > 0);
                const maxRight = Math.max(...kids.map(k => k.right));
                return { text: t.textContent.trim().replace(/\s+/g, ' '), box: `${Math.round(r.left)}-${Math.round(r.right)}`, contentRight: Math.round(maxRight), escapesToast: maxRight > r.right + 0.5, inView: r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && r.top >= 0, textScroll: text ? `${text.scrollWidth}/${text.clientWidth}` : '' };
            })
        };
    });
    const first = await geo();
    await page.screenshot({ path: `${OUT}/toast-${paging}-${width}-${mode}-progress.png` });
    await page.waitForTimeout(paging === 'server' ? 1200 : 300);
    const done = await geo();
    await page.screenshot({ path: `${OUT}/toast-${paging}-${width}-${mode}-done.png` });
    out[`toast-${paging}-${width}-${mode}`] = { first, done, errors };
    await ctx.close();
}

// R6-10: client pager range stays whole.
for (const [width, mode] of [[320, '200s'], [320, '200'], [390, '200s']]) {
    const errors = [];
    const { ctx, page } = await open(browser, { width, mode, errors });
    await page.selectOption('#wf-table-paging', 'client');
    await page.waitForTimeout(100);
    out[`pager-${width}-${mode}`] = await page.evaluate(() => {
        const range = document.querySelector('#wf-table .wf-table-range');
        const r = document.createRange();
        r.selectNodeContents(range);
        return { text: document.querySelector('#wf-table-pager-text').textContent, rangeLines: new Set([...r.getClientRects()].map(x => Math.round(x.top))).size, ws: getComputedStyle(range).whiteSpace };
    });
    await ctx.close();
}

// R6-11: filter help toggle: hover-only preview, inline toggle, ARIA, control shift, and placement.
for (const [width, mode, theme] of [[1280, '100', 'light'], [1280, '100', 'dark'], [390, '100', 'light'], [320, '200s', 'light'], [390, '200', 'dark']]) {
    const errors = [];
    const { ctx, page } = await open(browser, { width, mode, theme, errors });
    const toggle = page.locator('#wf-table-filter-help-toggle');
    await toggle.scrollIntoViewIfNeeded();
    const boxes = () => page.evaluate(() => Object.fromEntries(['#wf-table-filter', '#wf-table-status', '#wf-table-sort', '#wf-table-count', '#wf-table-filter-help-toggle', '#wf-table .toolbar .field__label'].map(s => {
        const el = document.querySelector(s);
        const r = el.getBoundingClientRect();
        return [s, r.width ? `${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)}` : 'hidden'];
    })));
    const before = await boxes();
    const aria0 = await page.evaluate(() => ({ toggleDesc: document.querySelector('#wf-table-filter-help-toggle').getAttribute('aria-describedby'), inputDesc: document.querySelector('#wf-table-filter').getAttribute('aria-describedby') }));
    // Keyboard focus must not show the preview; the label tooltip shows only for icon buttons.
    await page.locator('#wf-table-filter').focus();
    await page.keyboard.press('Shift+Tab');
    await page.waitForTimeout(150);
    const focusTips = await page.$$eval('#wf-table .tooltip', ts => ts.filter(t => t.matches(':popover-open')).map(t => t.textContent.trim()));
    const focusName = await act(page);
    // Hover preview.
    await page.mouse.move(0, 0);
    await toggle.hover();
    await page.waitForTimeout(200);
    const preview = await page.evaluate(() => {
        const p = document.querySelector('#wf-table-filter-help-preview');
        const b = document.querySelector('#wf-table-filter-help-toggle').getBoundingClientRect();
        const r = p.getBoundingClientRect();
        return { open: p.matches(':popover-open'), gap: Math.round(r.top - b.bottom), startDelta: Math.round(r.left - b.left), box: `${Math.round(r.left)}-${Math.round(r.right)}x${Math.round(r.top)}-${Math.round(r.bottom)}`, inside: r.left >= 0 && r.right <= innerWidth, vw: innerWidth };
    });
    await page.screenshot({ path: `${OUT}/r6-11-preview-${width}-${mode}-${theme}.png` });
    // Toggle by keyboard.
    await toggle.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    const after = await boxes();
    const aria1 = await page.evaluate(() => ({ expanded: document.querySelector('#wf-table-filter-help-toggle').getAttribute('aria-expanded'), toggleDesc: document.querySelector('#wf-table-filter-help-toggle').getAttribute('aria-describedby'), helpHidden: document.querySelector('#wf-table-filter-help').hidden }));
    const helpBox = await page.evaluate(() => {
        const h = document.querySelector('#wf-table-filter-help');
        const f = document.querySelector('#wf-table-filter');
        const hr = h.getBoundingClientRect();
        const fr = f.getBoundingClientRect();
        const s = getComputedStyle(h);
        const r = document.createRange();
        r.selectNodeContents(h);
        const textLeft = Math.min(...[...r.getClientRects()].map(x => x.left));
        const fs = getComputedStyle(f);
        return { help: `${Math.round(hr.left)}-${Math.round(hr.right)}`, field: `${Math.round(fr.left)}-${Math.round(fr.right)}`, textLeft: Math.round(textLeft), controlTextLeft: Math.round(fr.left + parseFloat(fs.paddingLeft) + parseFloat(fs.borderLeftWidth)), color: s.color, fontSize: s.fontSize };
    });
    await page.locator('#wf-table .toolbar').screenshot({ path: `${OUT}/r6-11-expanded-${width}-${mode}-${theme}.png` });
    out[`help-${width}-${mode}-${theme}`] = { before, after, aria0, aria1, focusTips, focusName, preview, helpBox, errors };
    await ctx.close();
}

// Filter by status select: Clear filters toolbar and menu twin.
{
    const errors = [];
    const { ctx, page } = await open(browser, { width: 390, errors });
    await page.selectOption('#wf-table-status', 'failed');
    await page.click('#wf-table-screen-actions');
    out.menu390status = { items: await menuItems(page), toolbarClear: await page.isVisible('#wf-table-clear') };
    await page.screenshot({ path: `${OUT}/r6-03-menu-status-390.png` });
    await ctx.close();
}

await browser.close();
writeFileSync(`${OUT}/r7.json`, JSON.stringify(out, null, 1));
for (const [k, v] of Object.entries(out)) {
    console.log(k, JSON.stringify(v));
}
void pageUrl;
