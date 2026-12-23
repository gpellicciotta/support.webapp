// Round 7 extras: label tooltips, download toasts, the sticky header, and Retry.
// Usage: node extras.mjs <worktree> <out-dir>
import { writeFileSync } from 'node:fs';
import { chromium, OUT, open } from './common.mjs';
const browser = await chromium.launch();
const out = {};
const rect = (page, sel) => page.locator(sel).first().evaluate(n => {
    const r = n.getBoundingClientRect();
    return { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom), cx: Math.round(r.left + r.width / 2) };
});
for (const width of [1280, 390, 320]) {
    for (const mode of ['100', '200', '200s']) {
        const errors = [];
        const { ctx, page } = await open(browser, { width, mode, errors });
        const tag = `${width}-${mode}`;
        const entry = { errors };
        // Label tooltips by mouse hover on each icon-only control.
        for (const [key, sel] of [['screen', '#wf-table-screen-actions'], ['account', '[popovertarget="wf-table-account"]'], ['row', '#wf-table-body .icon-button']]) {
            const control = page.locator(sel).first();
            await control.scrollIntoViewIfNeeded();
            await control.hover();
            await page.waitForTimeout(150);
            const tip = page.locator('#wf-table .tooltip--label');
            const shown = await tip.evaluate(n => !n.hidden && n.matches(':popover-open'));
            entry[key] = { shown, text: await tip.textContent(), control: await rect(page, sel), tip: shown ? await rect(page, '#wf-table .tooltip--label') : null,
                role: await tip.getAttribute('role'), title: await control.getAttribute('title'),
                white: await tip.evaluate(n => getComputedStyle(n).whiteSpace), overflow: await tip.evaluate(n => n.scrollWidth > n.clientWidth + 1) };
            if (width === 1280 && mode === '100' || width === 320 && mode === '200s') {
                await page.screenshot({ path: `${OUT}/label-${key}-${tag}.png` });
            }
            await page.mouse.move(1, 1);
            await page.waitForTimeout(100);
        }
        // Keyboard focus shows the label tooltip too.
        await page.locator('#wf-table-filter').focus();
        await page.keyboard.press('Shift+Tab');
        entry.focusLabel = await page.locator('#wf-table .tooltip--label').evaluate(n => ({ shown: !n.hidden, text: n.textContent }));
        await page.keyboard.press('Escape');
        // Download CSV in each paging mode: toast text, placement, busy item.
        for (const paging of ['all', 'server']) {
            await page.selectOption('#wf-table-paging', paging);
            const button = page.locator('#wf-table-screen-actions');
            await button.scrollIntoViewIfNeeded();
            const dl = page.waitForEvent('download', { timeout: 5000 }).catch(() => null);
            await button.click();
            await page.locator('#wf-table-actions .menu__item').first().click();
            await page.waitForTimeout(paging === 'server' ? 300 : 20);
            const progress = await page.locator('#wf-table .toast').last().textContent().catch(() => null);
            let busy = null;
            if (paging === 'server') {
                await button.click();
                busy = await page.locator('#wf-table-actions .menu__item').first().evaluate(n => ({ disabled: n.getAttribute('aria-disabled'), hint: n.querySelector('.menu__hint')?.textContent }));
                if (width === 1280 && mode === '100') {
                    await page.screenshot({ path: `${OUT}/toast-busy-${tag}.png` });
                }
                await page.keyboard.press('Escape');
            }
            const file = await dl;
            await page.waitForTimeout(paging === 'server' ? 900 : 100);
            const toast = page.locator('#wf-table .toast').last();
            const geo = await page.evaluate(() => {
                const region = document.querySelector('#wf-table .wf-table-toasts');
                const t = [...region.querySelectorAll('.toast')].at(-1);
                const r = t.getBoundingClientRect();
                const rr = region.getBoundingClientRect();
                const esc = [...t.querySelectorAll('*')].filter(n => { const b = n.getBoundingClientRect(); return b.width && (b.right > r.right + 0.5 || b.left < r.left - 0.5); }).length;
                return { toast: [Math.round(r.left), Math.round(r.right), Math.round(r.top), Math.round(r.bottom)], region: [Math.round(rr.left), Math.round(rr.right)], inside: r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && r.top >= 0, esc, label: region.getAttribute('aria-label'), count: region.children.length, vh: innerHeight };
            });
            entry[`download-${paging}`] = { progress, busy, final: await toast.textContent(), file: file ? file.suggestedFilename() : null, ...geo };
            if (width === 1280 && mode === '100' || width === 320) {
                await page.screenshot({ path: `${OUT}/toast-${paging}-${tag}.png` });
            }
        }
        out[tag] = entry;
        await ctx.close();
    }
}
// Sticky header at 1280: scroll the page so the header sticks, then open the last row menu and a tooltip under it.
{
    const { ctx, page } = await open(browser, { width: 1280, height: 700 });
    await page.locator('#wf-table-body tr').nth(5).evaluate(n => n.scrollIntoView({ block: 'start' }));
    await page.waitForTimeout(100);
    out.sticky = await page.evaluate(() => {
        const th = document.querySelector('#wf-table thead th');
        const r = th.getBoundingClientRect();
        return { thTop: Math.round(r.top), bg: getComputedStyle(th).backgroundColor };
    });
    await page.screenshot({ path: `${OUT}/sticky-1280-light.png` });
    const btn = page.locator('#wf-table-body tr').nth(5).locator('.icon-button');
    await btn.click();
    await page.screenshot({ path: `${OUT}/sticky-menu-1280-light.png` });
    out.stickyMenu = await page.evaluate(() => { const m = document.querySelector('#wf-table .menu:popover-open'); const r = m.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom)]; });
    await ctx.close();
}
// Error start state: Retry by keyboard restores the toolbar and rows.
{
    const { ctx, page } = await open(browser, { width: 390, start: 'error' });
    await page.locator('#wf-table-retry').focus();
    await page.keyboard.press('Enter');
    out.retry = { rows: await page.locator('#wf-table-body tr').count(), toolbar: await page.locator('#wf-table .toolbar').isVisible(), focus: await page.evaluate(() => `${document.activeElement.localName}#${document.activeElement.id}`) };
    await ctx.close();
}
await browser.close();
writeFileSync(`${OUT}/extras.json`, JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 0).replaceAll('},"', '},\n"'));
