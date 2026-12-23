// Targeted gallery checks for the table, menu items, badges, and tooltips.
import { chromium, open } from './common.mjs';
const GALLERY = process.argv[4];
const browser = await chromium.launch();
const g = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
await g.goto(GALLERY, { waitUntil: 'networkidle' });
const gal = await g.evaluate(() => {
    const st = (el, ps) => el ? Object.fromEntries(ps.map(p => [p, getComputedStyle(el).getPropertyValue(p)])) : null;
    const tables = [...document.querySelectorAll('#table table')].map(t => ({
        cls: t.className, frame: t.parentElement.className,
        th: st(t.querySelector('thead th'), ['padding-top', 'padding-left', 'background-color', 'font-weight', 'font-size', 'color', 'border-bottom-width', 'border-bottom-color']),
        td: st(t.querySelector('tbody td'), ['padding-top', 'padding-left', 'font-size', 'border-bottom-color']),
        rowTh: st(t.querySelector('tbody th'), ['font-weight']),
        link: st(t.querySelector('tbody a'), ['font-weight', 'text-decoration-line', 'color'])
    }));
    const items = [...document.querySelectorAll('#menu .menu__item')].slice(0, 4).map(i => ({ text: i.textContent.trim().slice(0, 20), cls: i.className, fw: getComputedStyle(i).fontWeight }));
    const badges = [...document.querySelectorAll('#badge .badge')].map(b => ({ cls: b.className, parent: getComputedStyle(b.parentElement).display, d: getComputedStyle(b).display }));
    const sortable = document.querySelectorAll('[aria-sort], .table__sort').length;
    return { tables, items, badges, sortable };
});
console.log(JSON.stringify(gal, null, 1));
const { ctx, page } = await open(browser, { width: 1280 });
const wf = await page.evaluate(() => {
    const st = (el, ps) => el ? Object.fromEntries(ps.map(p => [p, getComputedStyle(el).getPropertyValue(p)])) : null;
    const t = document.querySelector('#wf-table .table');
    return {
        th: st(t.querySelector('thead th:last-child'), ['padding-top', 'padding-left', 'background-color', 'font-weight', 'font-size', 'color', 'border-bottom-width', 'border-bottom-color']),
        td: st(t.querySelector('tbody td:nth-child(5)'), ['padding-top', 'padding-left', 'font-size', 'border-bottom-color']),
        link: st(t.querySelector('tbody a'), ['font-weight', 'text-decoration-line', 'color']),
        tipWhiteSpace: getComputedStyle(document.querySelector('#wf-table .tooltip')).whiteSpace,
        tipParent: document.querySelector('#wf-table .tooltip').parentElement.className
    };
});
console.log(JSON.stringify(wf, null, 1));
await browser.close();
