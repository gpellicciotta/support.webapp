// Reviewer probe: menu item heights and Actions first frame at 320 px. Run: node items-probe.cjs <worktree>
const { chromium } = require(require.resolve('playwright', { paths: [process.argv[2]] }));
(async () => {
    const b = await chromium.launch();
    for (const width of [1280, 320]) {
        const p = await b.newPage({ viewport: { width, height: 700 } });
        await p.goto('file://' + process.argv[2] + '/docs/design/ui-wireframes.html#actions-menu');
        for (const [t, id] of [['.wf-switcher', 'wf-projects'], ['[aria-label="Actions"]', 'wf-actions']]) {
            await p.evaluate(id => { window.ff = null; document.addEventListener('click', () => requestAnimationFrame(() => { window.ff = document.getElementById(id).getBoundingClientRect().top; }), { once: true, capture: true }); }, id);
            await p.click(t); await p.waitForTimeout(100);
            console.log(width, id, await p.evaluate(id => ({ ffDiff: window.ff - document.getElementById(id).getBoundingClientRect().top, heights: [...document.querySelectorAll('#' + id + ' [role^="menuitem"]')].map(i => Math.round(i.getBoundingClientRect().height)) }), id));
            await p.keyboard.press('Escape');
        }
        console.log(width, 'switch label', await p.evaluate(() => { const r = document.querySelector('.switch').getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
        await p.close();
    }
    await b.close();
})();
