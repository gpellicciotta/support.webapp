// Compares computed styles of each composed part in #wf-table with its gallery specimen.
// Usage: node compare.mjs <worktree> <out-dir> <gallery-url>
import { writeFileSync } from 'node:fs';
import { chromium, open } from './common.mjs';
const GALLERY = process.argv[4];
const PROPS = ['display', 'font-size', 'font-weight', 'line-height', 'color', 'background-color', 'background-image', 'border-top-width', 'border-top-color', 'border-top-left-radius', 'padding-top', 'padding-left', 'padding-right', 'gap', 'align-items', 'min-height', 'height', 'min-width', 'width', 'box-shadow', 'text-decoration-line', 'white-space', 'overflow-wrap', 'appearance', 'position', 'max-width', 'flex-wrap', 'justify-content', 'text-align', 'letter-spacing'];
// [part, gallery selector, wireframe selector]
const PAIRS = [
    ['toolbar', '#toolbar .toolbar', '#wf-table .toolbar'],
    ['field', '#toolbar .toolbar .field', '#wf-table .toolbar .field'],
    ['field label', '#toolbar .field__label', '#wf-table .toolbar .field__label'],
    ['search input', '#toolbar input.field__control', '#wf-table-filter'],
    ['select', '#select select.field__control:not([multiple]):not(:disabled)', '#wf-table-status'],
    ['toolbar button', '#toolbar .toolbar .button--secondary', '#wf-table-clear'],
    ['table frame', '#table .table__frame', '#wf-table .table__frame'],
    ['table', '#table .table__frame .table', '#wf-table .table'],
    ['caption', '#table .table__frame .table__caption', '#wf-table .table__caption'],
    ['header cell', '#table .table__frame thead th', '#wf-table thead th:last-child'],
    ['body cell', '#table .table__frame tbody td', '#wf-table tbody td:nth-child(5)'],
    ['row header', '#table .table__frame tbody th', '#wf-table tbody th'],
    ['numeric cell', '#table .table__frame tbody td.table__numeric', '#wf-table tbody td.table__numeric'],
    ['badge', '#badge .badge', '#wf-table .badge:not([class*="--"])'],
    ['badge success', '#badge .badge--success', '#wf-table .badge--success'],
    ['badge danger', '#badge .badge--danger', '#wf-table .badge--danger'],
    ['badge warning', '#badge .badge--warning', '#wf-table .badge--warning'],
    ['icon button', '#icon-button .icon-button:not(.is-hover, .is-focus, .is-active, :disabled)', '#wf-table tbody .icon-button'],
    ['top-bar icon button', '#account-menu .icon-button, #tooltip .icon-button', '#wf-table-screen-actions'],
    ['account button', '#account-menu .account-menu__button', '#wf-table .account-menu__button'],
    ['avatar', '#account-menu .avatar', '#wf-table .avatar'],
    ['view title', '#view-header .view-header__title', '#wf-table .view-header__title'],
    ['empty title', '#empty-state .empty-state__title', '#wf-table-no-match .empty-state__title'],
    ['empty text', '#empty-state .empty-state__text', '#wf-table-no-match .empty-state__text'],
    ['empty state', '#empty-state .empty-state', '#wf-table-no-match'],
    ['pager', '#pager .pager', '#wf-table-pager'],
    ['pager text', '#pager .pager__text', '#wf-table-pager-text'],
    ['pager buttons', '#pager .pager__buttons', '#wf-table .pager__buttons'],
    ['pager button', '#pager .pager__buttons .button', '#wf-table .pager__buttons .button'],
    ['link', '#table a[href], #list a[href], #page a[href]', '#wf-table tbody th a'],
    ['menu', '#menu .menu', '#wf-table-actions'],
    ['menu item', '#menu .menu__item:not(.is-focus, .is-hover)', '#wf-table-actions .menu__item'],
    ['menu hint', '#menu .menu__hint', '#wf-table-actions .menu__hint'],
    ['menu separator', '#menu .menu__separator', '#wf-table-actions .menu__separator'],
    ['tooltip', '#tooltip .tooltip:not(.tooltip--label)', '#wf-table .tooltip'],
    ['help field', '#field .field:has(> .field__help-toggle)', '#wf-table .toolbar .field:has(> .field__help-toggle)'],
    ['help toggle', '#field .field__help-toggle', '#wf-table-filter-help-toggle'],
    ['help toggle icon', '#field .field__help-toggle .icon', '#wf-table-filter-help-toggle .icon'],
    ['help label', '#field .field:has(> .field__help-toggle) > .field__label', '#wf-table .toolbar .field:has(> .field__help-toggle) > .field__label'],
    ['help text', '#form .field__help:not([hidden])', '#wf-table-filter-help'],
    ['loading status', '#loading .loading__status', '#wf-table-loading .loading__status']
];
const collect = (page, pairs, side) => page.evaluate(([pairs, side, props]) => {
    const out = {};
    for (const pair of pairs) {
        const el = document.querySelector(pair[side]);
        if (!el) {
            out[pair[0]] = null;
            continue;
        }
        const s = getComputedStyle(el);
        out[pair[0]] = Object.fromEntries(props.map(p => [p, s.getPropertyValue(p)]));
        out[pair[0]]._box = `${Math.round(el.getBoundingClientRect().width)}x${Math.round(el.getBoundingClientRect().height)}`;
    }
    return out;
}, [pairs, side, PROPS]);
const browser = await chromium.launch();
const result = {};
for (const width of [1280, 390]) {
    for (const theme of ['light', 'dark']) {
        const g = await (await browser.newContext({ viewport: { width, height: 900 } })).newPage();
        await g.goto(`${GALLERY}?theme=${theme}`, { waitUntil: 'networkidle' });
        await g.evaluate(t => { document.documentElement.dataset.theme = t; }, theme);
        const themeSel = await g.$('#theme, [name="theme"], select[data-theme-switch]');
        if (themeSel) {
            await themeSel.selectOption(theme).catch(() => {});
        }
        // Gallery menus and tooltips: open their specimens if they are popovers.
        await g.evaluate(() => {
            for (const p of document.querySelectorAll('#menu [popover], #tooltip [popover]')) {
                try { p.showPopover(); } catch {}
            }
        });
        const gal = await collect(g, PAIRS, 1);
        const { ctx, page } = await open(browser, { width, theme, height: 900 });
        // Open the screen menu with no match so its hint exists; then the no-match state and pager for the rest.
        await page.locator('#wf-table-filter').fill('zzz');
        await page.locator('#wf-table-screen-actions').click();
        const wf1 = await collect(page, PAIRS, 2);
        await page.keyboard.press('Escape');
        await page.locator('#wf-table-filter').fill('fail');
        await page.locator('#wf-table-body time').first().hover();
        await page.waitForTimeout(100);
        const wf2 = await collect(page, PAIRS, 2);
        await page.locator('#wf-table-filter').fill('');
        await page.click('#wf-table-filter-help-toggle');
        await page.selectOption('#wf-table-paging', 'client');
        const wf3 = await collect(page, PAIRS, 2);
        const wf = {};
        for (const [k] of PAIRS) {
            wf[k] = wf1[k] ?? wf2[k] ?? wf3[k];
            if (['tooltip', 'toolbar button'].includes(k)) {
                wf[k] = wf2[k];
            }
            if (k.startsWith('pager')) {
                wf[k] = wf3[k];
            }
        }
        const diffs = {};
        for (const [k] of PAIRS) {
            if (!gal[k] || !wf[k]) {
                diffs[k] = `missing gallery=${Boolean(gal[k])} wireframe=${Boolean(wf[k])}`;
                continue;
            }
            const d = PROPS.filter(p => gal[k][p] !== wf[k][p] && !['width', 'height'].includes(p)).map(p => `${p}: ${gal[k][p]} → ${wf[k][p]}`);
            diffs[k] = { box: `${gal[k]._box} → ${wf[k]._box}`, d };
        }
        result[`${width}-${theme}`] = diffs;
        await ctx.close();
        await g.context().close();
    }
}
await browser.close();
writeFileSync(`${process.argv[3]}/compare.json`, JSON.stringify(result, null, 1));
for (const [k, v] of Object.entries(result)) {
    console.log(`==== ${k}`);
    for (const [part, d] of Object.entries(v)) {
        console.log(`  ${part}: ${typeof d === 'string' ? d : `${d.box} ${d.d.join(' | ')}`}`);
    }
}
