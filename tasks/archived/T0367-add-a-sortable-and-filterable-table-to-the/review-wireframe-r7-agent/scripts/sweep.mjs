// Round 7 sweep: every width, theme, start state, and text mode of #wf-table, with geometry and repo probes.
// Usage: node sweep.mjs <worktree> <out-dir>
import { writeFileSync } from 'node:fs';
import { chromium, H, OUT, open, geometry, pageScroll } from './common.mjs';

const browser = await chromium.launch();
const report = [];
const runs = [];
for (const width of [1280, 390, 320]) {
    for (const theme of ['light', 'dark']) {
        for (const start of ['filled', 'empty', 'loading', 'error', 'readonly']) {
            for (const mode of ['100', '200', '200s']) {
                runs.push({ width, theme, start, mode });
            }
        }
    }
}
// Screen-control variants: paging modes and card thresholds, plus in-between widths around the card switch.
for (const width of [1280, 390, 320]) {
    for (const paging of ['client', 'server']) {
        for (const mode of ['100', '200', '200s']) {
            runs.push({ width, theme: 'light', start: 'filled', mode, paging });
        }
    }
}
for (const width of [640, 700, 767, 769, 820, 900, 1024, 1100, 1440]) {
    for (const cards of ['40rem', '48rem', '64rem']) {
        runs.push({ width, theme: 'light', start: 'filled', mode: '100', cards });
    }
}
// Round 7: the expanded filter help and an active filter, at every width, theme and text mode.
for (const width of [1280, 390, 320]) {
    for (const theme of ['light', 'dark']) {
        for (const mode of ['100', '200', '200s']) {
            runs.push({ width, theme, start: 'filled', mode, help: true });
            runs.push({ width, theme, start: 'filled', mode, filter: 'fail' });
        }
    }
}
for (const width of [1440]) {
    for (const cards of ['40rem']) {
        for (const mode of ['200', '200s']) {
            runs.push({ width, theme: 'light', start: 'filled', mode, cards });
        }
    }
}
for (const run of runs) {
    const errors = [];
    const { ctx, page } = await open(browser, { ...run, errors });
    if (run.paging) {
        await page.selectOption('#wf-table-paging', run.paging);
    }
    if (run.cards) {
        await page.selectOption('#wf-table-cards', run.cards);
    }
    if (run.help) {
        await page.click('#wf-table-filter-help-toggle');
    }
    if (run.filter) {
        await page.fill('#wf-table-filter', run.filter);
    }
    await page.waitForTimeout(80);
    const screen = page.locator('#wf-table');
    const geo = await geometry(screen);
    const mid = await H.midWordBreaks(screen);
    const escaping = await H.escapingText(screen);
    const scroll = await pageScroll(page);
    const layout = await page.evaluate(() => {
        const view = document.querySelector('#wf-table .table-view');
        const table = document.querySelector('#wf-table .table');
        const frame = document.querySelector('#wf-table .wf-table-frame');
        return { cards: view.classList.contains('table-view--cards'), table: Math.round(table.getBoundingClientRect().width), tableScroll: table.scrollWidth, frame: Math.round(frame.getBoundingClientRect().width), frameScroll: frame.scrollWidth, frameClient: frame.clientWidth };
    });
    const tag = `${run.start}-${run.width}-${run.theme}-${run.mode}${run.paging ? `-${run.paging}` : ''}${run.cards ? `-cards${run.cards}` : ''}${run.help ? '-help' : ''}${run.filter ? `-q${run.filter}` : ''}`;
    const shoot = run.mode === '100' || run.width === 320 || run.paging || (run.width === 390 && run.start === 'filled');
    if (shoot && !run.cards) {
        await screen.screenshot({ path: `${OUT}/sweep-${tag}.png` });
    }
    if (run.cards && (layout.frameScroll > layout.frameClient + 1 || layout.tableScroll > layout.table + 1)) {
        await screen.screenshot({ path: `${OUT}/sweep-${tag}.png` });
    }
    report.push({ tag, ...run, layout, scroll, mid, escaping, ...geo, errors });
    await ctx.close();
}
await browser.close();
writeFileSync(`${OUT}/sweep.json`, JSON.stringify(report, null, 1));
for (const r of report) {
    const selects = r.clipped.filter(c => c.select && (c.need > c.have + 1 || (c.whiteSpace !== 'normal' && c.textWidth > c.inner - (['auto', 'menulist'].includes(c.appearance) ? 20 : 0) + 1)));
    const boxes = r.clipped.filter(c => !c.select);
    const bad = r.scroll.over || r.mid.length || r.escaping.length || r.overlaps.length || r.outside.length || selects.length || boxes.length || r.errors.length;
    console.log(`${bad ? 'FAIL' : 'ok  '} ${r.tag} cards=${r.layout.cards} table=${r.layout.table}/${r.layout.tableScroll} frame=${r.layout.frameClient}/${r.layout.frameScroll} scroll=${r.scroll.over} mid=${r.mid.length} esc=${r.escaping.length} ovl=${r.overlaps.length} out=${r.outside.length} selClip=${selects.length} boxClip=${boxes.length} splits=${r.splits.length} small=${r.small.length} err=${r.errors.length}`);
}
