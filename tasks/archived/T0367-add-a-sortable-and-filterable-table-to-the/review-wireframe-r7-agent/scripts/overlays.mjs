// Round 7 overlays: opens every menu, tooltip, and select picker of #wf-table and measures it against its control.
// Usage: node overlays.mjs <worktree> <out-dir>
import { writeFileSync } from 'node:fs';
import { chromium, H, OUT, open } from './common.mjs';

const browser = await chromium.launch();
const report = [];

// Measures an open overlay against its trigger, the viewport, and its own text.
async function measure(page, trigger, overlay) {
    return page.evaluate(([t, o]) => {
        const tr = t.getBoundingClientRect();
        const or = o.getBoundingClientRect();
        const round = r => ({ l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom) });
        const gapBelow = Math.round(or.top - tr.bottom);
        const gapAbove = Math.round(tr.top - or.bottom);
        const inside = or.left >= -0.5 && or.top >= -0.5 && or.right <= innerWidth + 0.5 && or.bottom <= innerHeight + 0.5;
        // Text that leaves the overlay or a menu item sideways.
        const escaping = [];
        for (const node of o.querySelectorAll('*')) {
            const r = node.getBoundingClientRect();
            if (r.width && (r.right > or.right + 0.5 || r.left < or.left - 0.5)) {
                escaping.push(`${node.localName}.${node.className} ${Math.round(r.left)}-${Math.round(r.right)}`);
            }
        }
        const s = getComputedStyle(o);
        const clipped = o.scrollWidth > o.clientWidth + 1 && s.overflowX !== 'visible' ? `${o.scrollWidth}>${o.clientWidth}` : '';
        // Endpoint alignment: end edges for end-aligned menus.
        return {
            trigger: round(tr), overlay: round(or), gapBelow, gapAbove, inside,
            endDelta: Math.round(or.right - tr.right), startDelta: Math.round(or.left - tr.left),
            escaping, clipped, scroll: o.dataset.scroll !== undefined, vw: innerWidth, vh: innerHeight,
            text: o.textContent.replace(/\s+/g, ' ').trim().slice(0, 80)
        };
    }, [await trigger.elementHandle(), await overlay.elementHandle()]);
}

for (const width of [1280, 390, 320]) {
    for (const theme of ['light', 'dark']) {
        for (const mode of ['100', '200', '200s']) {
            const errors = [];
            const height = width === 1280 ? 900 : 844;
            const { ctx, page } = await open(browser, { width, height, theme, mode, errors });
            const tag = `${width}-${theme}-${mode}`;
            const shot = name => page.screenshot({ path: `${OUT}/ov-${name}-${tag}.png` });
            const entry = { tag, errors };
            // Screen Actions menu in the top bar.
            const screenBtn = page.locator('#wf-table-screen-actions');
            await screenBtn.scrollIntoViewIfNeeded();
            await screenBtn.click();
            entry.screenMenu = await measure(page, screenBtn, page.locator('#wf-table-actions'));
            entry.screenMenuFocus = await page.evaluate(() => document.activeElement.textContent.trim());
            entry.screenMenuMid = await H.midWordBreaks(page.locator('#wf-table-actions'));
            await shot('screen-menu');
            await page.keyboard.press('Escape');
            // Account menu.
            const accBtn = page.locator('[popovertarget="wf-table-account"]');
            await accBtn.click();
            entry.accountMenu = await measure(page, accBtn, page.locator('#wf-table-account'));
            await shot('account-menu');
            await page.keyboard.press('Escape');
            // First row menu.
            const rowBtns = page.locator('#wf-table-body [aria-haspopup="menu"]');
            const first = rowBtns.first();
            await first.scrollIntoViewIfNeeded();
            await first.click();
            const firstMenu = page.locator(`#${await first.getAttribute('popovertarget')}`);
            entry.firstRowMenu = await measure(page, first, firstMenu);
            entry.firstRowMid = await H.midWordBreaks(firstMenu);
            await shot('row-menu-first');
            await page.keyboard.press('Escape');
            // Last row menu, with its button near the viewport bottom.
            const last = rowBtns.last();
            await last.evaluate(b => {
                const r = b.getBoundingClientRect();
                scrollBy(0, r.bottom - innerHeight + 8);
            });
            await last.click();
            const lastMenu = page.locator(`#${await last.getAttribute('popovertarget')}`);
            entry.lastRowMenu = await measure(page, last, lastMenu);
            await shot('row-menu-last');
            // Scroll by 120 px with the menu open: it should travel with its button.
            await page.mouse.wheel(0, -120);
            await page.waitForTimeout(150);
            entry.lastRowMenuScrolled = await measure(page, last, lastMenu);
            await page.keyboard.press('Escape');
            // Tooltip by hover on the first Started time, and by focus on the last.
            const times = page.locator('#wf-table-body time');
            const t1 = times.first();
            await t1.scrollIntoViewIfNeeded();
            await t1.hover();
            await page.waitForTimeout(120);
            const tip1 = page.locator(`#${(await t1.getAttribute('aria-describedby')).split(' ').at(-1)}`);
            entry.tipHover = await measure(page, t1, tip1);
            entry.tipHoverOpen = await tip1.evaluate(n => n.matches(':popover-open'));
            await shot('tooltip-hover');
            await page.mouse.move(0, 0);
            await page.waitForTimeout(250);
            const t2 = times.last();
            await t2.focus();
            await t2.scrollIntoViewIfNeeded();
            await page.waitForTimeout(120);
            const tip2 = page.locator(`#${(await t2.getAttribute('aria-describedby')).split(' ').at(-1)}`);
            entry.tipFocus = await measure(page, t2, tip2);
            // Hovering another time while one is focused: only one tooltip stays open.
            await t1.hover();
            await page.waitForTimeout(120);
            entry.openTips = await page.locator('#wf-table .tooltip:popover-open').count();
            await shot('tooltip-focus');
            await page.keyboard.press('Escape');
            entry.tipAfterEscape = await page.locator('#wf-table .tooltip:popover-open').count();
            entry.focusAfterEscape = await page.evaluate(() => document.activeElement.localName);
            // Select pickers: Status, and Sort by when in cards.
            for (const id of ['wf-table-status', 'wf-table-sort']) {
                const sel = page.locator(`#${id}`);
                if (!(await sel.isVisible())) {
                    continue;
                }
                await sel.scrollIntoViewIfNeeded();
                const info = await sel.evaluate(s => ({ appearance: getComputedStyle(s).appearance, bg: getComputedStyle(s).backgroundImage.slice(0, 60), w: Math.round(s.getBoundingClientRect().width), h: Math.round(s.getBoundingClientRect().height) }));
                await sel.click();
                await page.waitForTimeout(150);
                info.open = await sel.evaluate(s => { try { return s.matches(':open'); } catch { return 'n/a'; } });
                entry[id] = info;
                await shot(`picker-${id.replace('wf-table-', '')}`);
                await page.keyboard.press('Escape');
            }
            report.push(entry);
            await ctx.close();
        }
    }
}
await browser.close();
writeFileSync(`${OUT}/overlays.json`, JSON.stringify(report, null, 1));
const brief = m => m ? `${m.inside ? 'in' : 'OUT'} below=${m.gapBelow} above=${m.gapAbove} end=${m.endDelta} start=${m.startDelta} box=${m.overlay.l}-${m.overlay.r}x${m.overlay.t}-${m.overlay.b} esc=${m.escaping.length}${m.clipped ? ` clip=${m.clipped}` : ''}${m.scroll ? ' scroll' : ''}` : '-';
for (const e of report) {
    console.log(`== ${e.tag} errors=${e.errors.length}`);
    for (const k of ['screenMenu', 'accountMenu', 'firstRowMenu', 'lastRowMenu', 'lastRowMenuScrolled', 'tipHover', 'tipFocus']) {
        console.log(`  ${k.padEnd(20)} ${brief(e[k])}`);
    }
    console.log(`  tips open=${e.openTips} afterEsc=${e.tipAfterEscape} focus=${e.focusAfterEscape} screenFocus=${e.screenMenuFocus} mid=${e.screenMenuMid.length + e.firstRowMid.length}`);
    console.log(`  status=${JSON.stringify(e['wf-table-status'])} sort=${JSON.stringify(e['wf-table-sort'])}`);
}
