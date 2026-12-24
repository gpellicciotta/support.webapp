// Round 5 review: card switch sweep, long help wrap, banner focus, and review page keys.
// Usage: node probe-sweep.cjs <page-url> <review-url> <out-dir>
const { chromium } = require(require.resolve('playwright', { paths: [process.env.PW_ROOT] }));
const path = require('node:path');
const [url, reviewUrl, outDir] = process.argv.slice(2);
const SPACING = '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-block-end: 2em !important; }';
(async () => {
    const b = await chromium.launch();
    for (const spacing of [false, true]) {
        const rows = [];
        for (let w = 560; w <= 1100; w += 20) {
            const p = await b.newPage({ viewport: { width: w, height: 800 } });
            await p.goto(url + '?theme=light&start=filled#wf-list-map');
            await p.waitForSelector('#wf-list-map-pickers-needs');
            if (spacing) {
                await p.addStyleTag({ content: SPACING });
            }
            await p.waitForTimeout(150);
            const r = await p.evaluate(() => {
                const f = document.querySelector('.wf-list-map-table');
                const cards = f.classList.contains('wf-list-map-table--cards');
                const ctx = [...f.querySelectorAll('td[data-label="Context"]')].map(td => getComputedStyle(td, '::before').content);
                return { frame: f.clientWidth, scroll: f.scrollWidth - f.clientWidth, cards, ctxCaption: cards ? ctx[0] : '-', page: document.documentElement.scrollWidth - innerWidth };
            });
            rows.push(w + ':' + (r.cards ? 'cards' : 'table') + ' f' + r.frame + ' s' + r.scroll + (r.page ? ' PAGE' + r.page : '') + (r.cards ? ' ' + r.ctxCaption : ''));
            await p.close();
        }
        console.log((spacing ? 'spacing ' : 'plain ') + rows.join(' | '));
    }
    // Long help row at 1280.
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    await p.goto(url + '?theme=light&start=filled#wf-list-map');
    await p.waitForSelector('#wf-list-map-pickers-needs');
    await p.evaluate(() => {
        const row = document.querySelector('.wf-list-map-help-row td');
        row.textContent = 'Long help. '.repeat(30);
        row.parentElement.hidden = false;
    });
    console.log('long help frame scroll', await p.evaluate(() => { const f = document.querySelector('.wf-list-map-table'); return f.scrollWidth - f.clientWidth; }), 'white-space', await p.evaluate(() => getComputedStyle(document.querySelector('.wf-list-map-help-row td')).whiteSpace));
    // Banner focus for a server error without a row.
    await p.click('#wf-list-map-server-banner');
    await p.waitForTimeout(100);
    console.log('banner focus:', await p.evaluate(() => document.activeElement.id), 'text:', await p.locator('#wf-list-map-form-banner').innerText());
    await p.click('#wf-list-map-server-error');
    await p.waitForTimeout(100);
    console.log('row error focus:', await p.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.id));
    await p.close();
    // Review page.
    const r = await b.newPage({ viewport: { width: 1440, height: 900 } });
    const errs = [];
    r.on('pageerror', e => errs.push(e.message));
    r.on('requestfailed', q => errs.push('failed ' + q.url() + ' ' + q.failure()?.errorText));
    r.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await r.goto(reviewUrl);
    await r.waitForTimeout(1500);
    await r.keyboard.press('j');
    await r.keyboard.press('2');
    await r.reload();
    await r.waitForTimeout(800);
    console.log('review: R2 after reload', await r.locator('#R2 select').inputValue(), 'entries', await r.locator('.entry').count());
    const href = await r.locator('#export').getAttribute('href');
    console.log('export:', decodeURIComponent(href.split(',')[1]).split('\n').slice(0, 4).join(' / '));
    for (const w of ['390', '320', '1280']) {
        await r.selectOption('#width', w);
        await r.waitForTimeout(800);
        const geo = await r.evaluate(() => [...document.querySelectorAll('.pane')].map(p => Math.round(p.getBoundingClientRect().left) + '-' + Math.round(p.getBoundingClientRect().right)));
        console.log('review width', w, geo.join(' '), 'page scroll', await r.evaluate(() => document.documentElement.scrollWidth - innerWidth));
    }
    await r.screenshot({ path: path.join(outDir, 'review-page-1440.png') });
    console.log('review errors', JSON.stringify(errs));
    await r.evaluate(() => localStorage.removeItem('T0368-review-r5'));
    await b.close();
})();
