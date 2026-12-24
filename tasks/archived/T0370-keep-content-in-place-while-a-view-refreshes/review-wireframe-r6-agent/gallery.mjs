// Compares computed styles of the screen's composed parts with their gallery specimens, light and dark.
// The gallery is served by scripts/serve.mjs; pass its origin in GALLERY, such as http://127.0.0.1:53325.
import { chromium, open, S, sleep, next, refresh, click, OUT } from './common.mjs';
const browser = await chromium.launch();
const PROPS = ['color', 'backgroundColor', 'borderTopColor', 'borderTopWidth', 'borderRadius', 'fontSize', 'fontWeight', 'lineHeight', 'paddingTop', 'paddingLeft', 'minHeight', 'opacity', 'cursor', 'boxShadow', 'gap', 'width', 'height'];
const read = (page, sel) => page.evaluate(([sel, props]) => { const n = document.querySelector(sel); if (!n) { return null; } const s = getComputedStyle(n); return Object.fromEntries(props.map(p => [p, s[p]])); }, [sel, PROPS]);
const PAIRS = [
    // name, gallery selector, wireframe query, wireframe action, wireframe selector, ignore
    ['button aria-disabled', '#button li.state:has(.state__label) button.button[aria-disabled="true"]:not(.is-hover)', 'start=filled', null, `${S} .wf-steady-refresh-add button[type=submit]`, ['width', 'height']],
    ['menu disabled item', '#file-download .menu__item[aria-disabled="true"]', 'start=readonly', async p => { await p.click(`${S} [popovertarget="wf-steady-refresh-actions"]`); await sleep(150); await p.mouse.move(1, 1); await p.evaluate(() => document.activeElement.blur()); }, '#wf-steady-refresh-actions [data-key="note"]', ['width', 'height', 'boxShadow']],
    ['menu__label disabled', '#file-download .menu__item[aria-disabled="true"] .menu__label', 'start=readonly', async p => { await p.click(`${S} [popovertarget="wf-steady-refresh-actions"]`); await sleep(150); }, '#wf-steady-refresh-actions [data-key="note"] .menu__label', ['width', 'height']],
    ['menu__hint', '#file-download .menu__item[aria-disabled="true"] .menu__hint', 'start=readonly', async p => { await p.click(`${S} [popovertarget="wf-steady-refresh-actions"]`); await sleep(150); }, '#wf-steady-refresh-actions [data-key="note"] .menu__hint', ['width', 'height']],
    ['account button', '#account-menu .account-menu__button', 'start=filled', null, `${S} .account-menu__button`, []],
    ['avatar initials', '#account-menu .account-menu__button .avatar', 'start=filled', null, `${S} .account-menu__button .avatar`, []],
    ['icon button', '#icon-button button.icon-button:not(.is-hover):not(.is-focus):not(.is-active):not([aria-pressed]):not(:disabled)', 'start=filled', null, `${S} [popovertarget="wf-steady-refresh-actions"]`, ['width']],
    ['warning banner', '#banner .banner--warning', 'start=filled', async p => { await next(p, 'failed'); await refresh(p); }, `${S} [data-wf-steady-refresh-warning]`, ['width', 'height', 'paddingTop', 'paddingLeft']],
    ['danger banner', '#banner .banner--danger', 'start=error', null, `${S} .banner--danger`, ['width', 'height', 'paddingTop', 'paddingLeft']],
    ['field error', '#field .field__error', 'start=filled', async p => { await next(p, 'unauthorized'); await refresh(p); await p.fill('#wf-steady-refresh-note', 'x'); await click(p, `${S} .wf-steady-refresh-add button[type=submit]`); await sleep(500); }, '#wf-steady-refresh-note-error', ['width', 'height']],
    ['invalid checkbox', '#checkbox input[aria-invalid="true"]', 'start=filled&tab=overview', async p => { await next(p, 'unauthorized'); await refresh(p); await click(p, `${S} .wf-steady-refresh-steps li:nth-child(3) input`); await sleep(500); await p.evaluate(() => document.activeElement.blur()); }, `${S} .wf-steady-refresh-steps li:nth-child(3) input`, []],
    ['tooltip', '#tooltip .tooltip:not(.tooltip--label)', 'start=filled', async p => { await p.focus(`${S} .wf-steady-refresh-entries time`); await sleep(150); }, `${S} .wf-steady-refresh-entries .tooltip`, ['width', 'height']],
    ['tooltip--label', '#tooltip .tooltip--label', 'start=filled', async p => { await p.hover(`${S} [popovertarget="wf-steady-refresh-actions"]`); await sleep(150); }, '#wf-steady-refresh-label', ['width', 'height']],
    ['empty state', '#empty-state .empty-state', 'start=empty', null, `${S} .empty-state`, ['width', 'height']],
    ['empty title', '#empty-state .empty-state__title', 'start=empty', null, `${S} .empty-state__title`, ['width', 'height']],
    ['loading status', '#loading .loading__status', 'start=loading', async p => { await p.reload(); await sleep(700); }, `${S} .loading__status`, ['width', 'height']],
    ['badge success', '#badge .badge--success', 'start=filled', null, `${S} .badge--success`, ['width', 'height']]
];
const rows = [];
for (const theme of ['light', 'dark']) {
    const g = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: theme });
    const gp = await g.newPage();
    await gp.goto(`${process.env.GALLERY}/demo/visual-style-gallery.html?theme=${theme}`);
    await gp.evaluate(t => { document.documentElement.dataset.theme = t; }, theme);
    await sleep(600);
    // Open the gallery tooltips so their computed styles are live.
    for (const [name, gsel, query, act, wsel, ignore] of PAIRS) {
        const gs = await read(gp, gsel);
        const { context, page } = await open(browser, { width: 1280, theme, query });
        if (act) { await act(page); }
        const ws = await read(page, wsel);
        const diff = gs && ws ? PROPS.filter(p => !ignore.includes(p) && gs[p] !== ws[p]).map(p => `${p}: gallery ${gs[p]} | screen ${ws[p]}`) : [`missing: gallery ${Boolean(gs)} screen ${Boolean(ws)}`];
        rows.push({ theme, name, diff });
        await context.close();
    }
    await g.close();
}
await browser.close();
for (const r of rows) { console.log(r.theme, r.name, r.diff.length ? JSON.stringify(r.diff) : 'match'); }
