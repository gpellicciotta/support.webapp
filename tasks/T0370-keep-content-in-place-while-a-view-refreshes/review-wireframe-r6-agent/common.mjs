// Shared helpers for the T0370 round 6 review probes. Run with WT={{worktree}} node {{script}}.
import { pathToFileURL } from 'node:url';
export const WT = process.env.WT;
export const OUT = new URL('.', import.meta.url).pathname.replace(/\/$/, '');
const pw = await import(WT + '/node_modules/playwright/index.mjs');
export const chromium = pw.chromium;
export const devices = pw.devices;
const helpers = await import(WT + '/tests/e2e/gallery-helpers.js');
export const { TEXT_200, TEXT_SPACING, midWordBreaks, escapingText } = helpers;
export const PAGE = pathToFileURL(WT + '/docs/design/ui-wireframes.html').href;
export const S = '#wf-steady-refresh';
export const sleep = ms => new Promise(r => setTimeout(r, ms));

export function track(page) {
    const errors = [];
    page.on('console', m => { if (m.type() === 'error') { errors.push(m.text()); } });
    page.on('pageerror', e => errors.push(e.message));
    page.on('requestfailed', r => errors.push('failed ' + r.url()));
    return errors;
}
export async function addText(page, text) {
    if (text !== '100') { await page.addStyleTag({ content: TEXT_200 }); }
    if (text === '200sp') { await page.addStyleTag({ content: TEXT_SPACING }); }
}
export async function open(browser, { width, theme = 'light', query = '', text = '100', touch = false, height }) {
    const context = await browser.newContext({ viewport: { width, height: height ?? (width >= 1000 ? 900 : 844) }, colorScheme: theme, timezoneId: 'America/New_York', hasTouch: touch, isMobile: touch });
    const page = await context.newPage();
    const errors = track(page);
    await page.goto(`${PAGE}?theme=${theme}${query ? '&' + query : ''}#wf-steady-refresh`);
    await addText(page, text);
    await sleep(500);
    return { context, page, errors };
}
export const click = (page, sel) => page.evaluate(sel => document.querySelector(sel).click(), sel);
export const next = (page, o) => click(page, `${S} [data-wf-steady-refresh-next="${o}"]`);
export const refresh = async (page, wait = 600) => { await click(page, `${S} [data-wf-steady-refresh-run="refresh"]`); await sleep(wait); };

// Visible, unrelated element pairs whose boxes intersect by more than 1 px, clipped to scroll containers.
export function overlaps(page) {
    return page.locator(`${S} .wf-steady-refresh-app`).evaluate(root => {
        const sel = 'a, button, input, time, .badge, h3, h4, .banner__text, .field__error, .field__hint, .field__label, .checkbox__label, .empty-state__text, .empty-state__title, .loading__status, .wf-steady-refresh-reason, code, .wf-steady-refresh-bar-title, svg.icon, strong, .avatar, p';
        const nodes = [...root.querySelectorAll(sel)].filter(n => {
            if (n.closest('[popover]')) { return false; }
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
        const rects = nodes.map(n => { const c = clipOf(n); return [...n.getClientRects()].map(r => ({ left: Math.max(r.left, c.left), top: Math.max(r.top, c.top), right: Math.min(r.right, c.right), bottom: Math.min(r.bottom, c.bottom) })).filter(r => r.right - r.left > 1 && r.bottom - r.top > 1); });
        const name = n => n.localName + [...n.classList].map(c => '.' + c).join('') + (n.textContent.trim() ? ` "${n.textContent.trim().slice(0, 30)}"` : '');
        const out = [];
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const a = nodes[i]; const b = nodes[j];
                if (a.contains(b) || b.contains(a)) { continue; }
                for (const r of rects[i]) { for (const s of rects[j]) {
                    const w = Math.min(r.right, s.right) - Math.max(r.left, s.left);
                    const h = Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top);
                    if (w > 1 && h > 1) { out.push(`${name(a)} x ${name(b)}: ${Math.round(w)}x${Math.round(h)}`); }
                } }
            }
        }
        return [...new Set(out)];
    });
}
// Elements whose own content is clipped: scrollWidth beyond clientWidth on a non-scrolling box.
export function clippedBoxes(page) {
    return page.locator(`${S} .wf-steady-refresh-app`).evaluate(root => [...root.querySelectorAll('*')].filter(n => {
        if (n.closest('[popover]') || !n.getClientRects().length) { return false; }
        const st = getComputedStyle(n);
        const clips = st.overflowX === 'hidden' || st.overflowX === 'clip';
        return clips && n.scrollWidth > n.clientWidth + 1 && !n.matches('.visually-hidden, .visually-hidden *');
    }).map(n => `${n.localName}.${[...n.classList].join('.')} ${n.scrollWidth}>${n.clientWidth}`));
}
export async function layout(page) {
    const section = page.locator(S);
    const geometry = await page.evaluate(() => {
        const app = document.querySelector('#wf-steady-refresh .wf-steady-refresh-app').getBoundingClientRect();
        return { pageScroll: document.documentElement.scrollWidth - innerWidth, app: [Math.round(app.left), Math.round(app.right)], vw: innerWidth };
    });
    return { ...geometry, mid: await midWordBreaks(section), strict: await midWordBreaks(section, { allowWideWords: false }), escaping: await escapingText(section), overlaps: await overlaps(page), clipped: await clippedBoxes(page) };
}
