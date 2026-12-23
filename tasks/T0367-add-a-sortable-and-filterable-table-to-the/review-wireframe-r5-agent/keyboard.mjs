// Keyboard walk of #wf-table: Tab order, focus indication, and each control by keys.
// Usage: node keyboard.mjs <worktree> <out-dir>
import { writeFileSync } from 'node:fs';
import { chromium, OUT, open } from './common.mjs';
const browser = await chromium.launch();
const out = {};
const describe = () => {
    const el = document.activeElement;
    const s = getComputedStyle(el);
    const name = el.getAttribute('aria-label') || el.labels?.[0]?.textContent.trim() || el.textContent.trim().replace(/\s+/g, ' ').slice(0, 30);
    const ring = s.boxShadow !== 'none' || (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2 && !s.outlineColor.includes('0, 0, 0, 0') && s.outlineColor !== 'transparent');
    return { tag: `${el.localName}${el.id ? `#${el.id}` : ''}`, name, inScreen: Boolean(el.closest('#wf-table')), ring, shadow: s.boxShadow.slice(0, 40) };
};
for (const width of [1280, 390]) {
    const errors = [];
    const { ctx, page } = await open(browser, { width, errors });
    await page.locator('#wf-table-paging').focus();
    const seq = [await page.evaluate(describe)];
    for (let i = 0; i < 60; i++) {
        await page.keyboard.press('Tab');
        const d = await page.evaluate(describe);
        if (!d.inScreen) {
            seq.push(d);
            break;
        }
        seq.push(d);
    }
    out[`tab-${width}`] = seq;
    // Shift+Tab back from the filter reaches the account button.
    await page.locator('#wf-table-filter').focus();
    await page.keyboard.press('Shift+Tab');
    out[`shiftTab-${width}`] = await page.evaluate(describe);
    // Filter by typing, Escape in a search field clears it.
    await page.locator('#wf-table-filter').fill('');
    await page.locator('#wf-table-filter').focus();
    await page.keyboard.type('fail');
    out[`filter-${width}`] = { count: await page.locator('#wf-table-count').textContent(), clearVisible: await page.locator('#wf-table-clear').isVisible(), hash: new URL(page.url()).hash };
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    out[`afterFilterTabs-${width}`] = await page.evaluate(describe);
    // Clear filters by keyboard returns focus to the filter.
    await page.locator('#wf-table-clear').focus();
    await page.keyboard.press('Enter');
    out[`clear-${width}`] = { focus: await page.evaluate(describe), count: await page.locator('#wf-table-count').textContent(), clearHidden: await page.locator('#wf-table-clear').isHidden() };
    // Status by keyboard.
    await page.locator('#wf-table-status').focus();
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(100);
    out[`statusArrow-${width}`] = { value: await page.locator('#wf-table-status').inputValue(), open: await page.locator('#wf-table-status').evaluate(s => s.matches(':open')) };
    await page.keyboard.press('Escape');
    if (width === 1280) {
        // Header sort by Enter and Space.
        const sizeBtn = page.locator('#wf-table-head button', { hasText: 'Log size' });
        await sizeBtn.focus();
        await page.keyboard.press('Enter');
        const a = await page.locator('#wf-table-sort-status').textContent();
        await page.keyboard.press('Space');
        const b = await page.locator('#wf-table-sort-status').textContent();
        await page.keyboard.press('Enter');
        const c = await page.locator('#wf-table-sort-status').textContent();
        out.headerSort = [a, b, c, await sizeBtn.evaluate(b => document.activeElement === b)];
    }
    else {
        const sel = page.locator('#wf-table-sort');
        await sel.focus();
        await page.keyboard.press('Enter');
        await page.waitForTimeout(100);
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');
        await page.waitForTimeout(100);
        out.sortSelectKeys = { value: await sel.inputValue(), status: await page.locator('#wf-table-sort-status').textContent(), focus: await page.evaluate(describe) };
    }
    // Row menu by keyboard: Enter opens on first item, End, type-ahead, Escape returns focus.
    const rowBtn = page.locator('#wf-table-body [aria-haspopup="menu"]').first();
    await rowBtn.focus();
    await page.keyboard.press('Enter');
    const m1 = await page.evaluate(describe);
    await page.keyboard.press('End');
    const m2 = await page.evaluate(describe);
    await page.keyboard.press('o');
    const m3 = await page.evaluate(describe);
    await page.keyboard.press('Escape');
    const m4 = await page.evaluate(describe);
    await page.keyboard.press('ArrowUp');
    const m5 = await page.evaluate(describe);
    await page.keyboard.press('Tab');
    const m6 = await page.evaluate(describe);
    const openMenus = await page.locator('#wf-table .menu:popover-open').count();
    out[`rowMenu-${width}`] = { m1, m2, m3, m4, m5, m6, openMenus };
    // Screen menu: Space opens, disabled Download CSV when nothing matches, Enter on it does nothing.
    await page.locator('#wf-table-filter').fill('zzz');
    const scr = page.locator('#wf-table-screen-actions');
    await scr.focus();
    await page.keyboard.press('Space');
    const s1 = await page.evaluate(describe);
    await page.keyboard.press('d');
    const s2 = await page.evaluate(describe);
    const hint = await page.locator('#wf-table-actions .menu__hint').textContent().catch(() => null);
    await page.keyboard.press('Enter');
    const stillOpen = await page.locator('#wf-table-actions').evaluate(m => m.matches(':popover-open'));
    await page.keyboard.press('Escape');
    out[`screenMenu-${width}`] = { s1, s2, hint, stillOpen, focus: await page.evaluate(describe) };
    await page.screenshot({ path: `${OUT}/kb-end-${width}.png` });
    out[`errors-${width}`] = errors;
    await ctx.close();
}
await browser.close();
writeFileSync(`${OUT}/keyboard.json`, JSON.stringify(out, null, 1));
for (const [k, v] of Object.entries(out)) {
    if (k.startsWith('tab-')) {
        console.log(k, v.length, 'stops');
        console.log(v.map(d => `${d.tag}|${d.name}|${d.ring ? 'ring' : 'NORING'}`).join('\n  '));
    }
    else {
        console.log(k, JSON.stringify(v));
    }
}
