// Compares computed styles of composed parts in #wf-steady-refresh with their gallery specimens.
import { chromium, open, OUT, sleep } from './common.mjs';
const browser = await chromium.launch();
const PROPS = ['borderRadius', 'borderTopWidth', 'borderTopColor', 'paddingTop', 'paddingLeft', 'fontSize', 'fontWeight', 'color', 'backgroundColor', 'width', 'height', 'gap', 'boxShadow', 'alignItems', 'minWidth'];
const grab = (page, sel, scope) => page.evaluate(([sel, scope, PROPS]) => {
    const root = scope ? document.querySelector(scope) : document;
    const n = root.querySelector(sel);
    if (!n) return null;
    const st = getComputedStyle(n);
    return Object.fromEntries(PROPS.map(p => [p, st[p]]));
}, [sel, scope, PROPS]);
const out = {};
for (const theme of ['light', 'dark']) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: theme });
    const g = await ctx.newPage();
    await g.goto('http://127.0.0.1:4391/demo/visual-style-gallery.html'); await sleep(800);
    await g.evaluate(t => { document.documentElement.dataset.theme = t; }, theme); await sleep(200);
    const { context, page } = await open(browser, { width: 1280, theme, query: 'start=filled' });
    // Bring up a warning banner and a field error and the notice.
    await page.click('#wf-steady-refresh [data-wf-steady-refresh-next="unauthorized"]');
    await page.click('#wf-steady-refresh [data-wf-steady-refresh-run="refresh"]'); await sleep(600);
    await page.fill('#wf-steady-refresh-note', 'x'); await page.click('#wf-steady-refresh .wf-steady-refresh-add button[type=submit]'); await sleep(500);
    const pairs = [
        ['account button', '#account-menu .account-menu__button:not(.is-hover):not(.is-focus)', '#wf-steady-refresh .account-menu__button'],
        ['avatar initials', '#account-menu .avatar--initials', '#wf-steady-refresh .avatar--initials'],
        ['icon-button', '.icon-button:not(.is-hover):not(.is-focus):not(.is-active):not(:disabled)', '#wf-steady-refresh .wf-steady-refresh-bar .icon-button'],
        ['warning banner', '#banner .banner--warning', '#wf-steady-refresh [data-wf-steady-refresh-notice]'],
        ['banner text', '#banner .banner--warning .banner__text', '#wf-steady-refresh [data-wf-steady-refresh-notice] .banner__text'],
        ['banner icon', '#banner .banner--warning > .icon', '#wf-steady-refresh [data-wf-steady-refresh-notice] > .icon'],
        ['field error', '#field .field__error:not([hidden])', '#wf-steady-refresh-note-error'],
        ['invalid input', '#field .field__control[aria-invalid="true"]', '#wf-steady-refresh-note'],
        ['badge', '#badge .badge:not([class*="--"])', '#wf-steady-refresh .badge:not([class*="--"])'],
        ['badge success', '#badge .badge--success', '#wf-steady-refresh .badge--success'],
        ['primary button', '#button .button:not([class*="--"]):not(.is-hover):not(.is-focus):not(.is-active):not(:disabled)', '#wf-steady-refresh [data-wf-steady-refresh-notice] a.button'],
    ];
    for (const [name, gs, ws] of pairs) {
        const a = await grab(g, gs), b = await grab(page, ws);
        if (!a || !b) { (out[name] ??= {})[theme] = { missing: !a ? 'gallery' : 'wireframe' }; continue; }
        const diff = Object.fromEntries(PROPS.filter(p => a[p] !== b[p] && !['width', 'height'].includes(p)).map(p => [p, `${a[p]} | ${b[p]}`]));
        (out[name] ??= {})[theme] = diff;
    }
    if (theme === 'light') {
        await g.locator('#account-menu').screenshot({ path: `${OUT}/gallery-account-menu-light.png` });
        await g.locator('#banner').screenshot({ path: `${OUT}/gallery-banner-light.png` });
        await page.locator('#wf-steady-refresh .wf-steady-refresh-app').screenshot({ path: `${OUT}/wireframe-signed-out-add-log-error-1280-light.png` });
    }
    await context.close(); await ctx.close();
}
await browser.close();
console.log(JSON.stringify(out, null, 1));
