// Checks the T0369 Actions menu wireframe at 1280, 390 and 320 px in light and dark, top and bottom of the page.
// It opens every menu, measures it against its button, and saves screenshots beside this script.
// Run from the task worktree: node {{companion-dir}}/preview.cjs
const path = require('node:path');
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd(), path.resolve(__dirname, '../../..')] }));
const assert = require('node:assert/strict');

const shots = __dirname;
const pageUrl = theme => 'file://' + process.cwd() + '/docs/design/ui-wireframes.html?theme=' + theme + '#actions-menu';
const GAP = 4;

/** Measure an open menu against its button and the viewport. */
async function measure(page, button) {
    const menuId = await button.getAttribute('popovertarget');
    await page.waitForFunction(id => document.getElementById(id).contains(document.activeElement), menuId);
    return page.evaluate(([id, label]) => {
        const menu = document.getElementById(id);
        const trigger = document.querySelector(`[popovertarget="${id}"][aria-label="${label}"]`);
        const m = menu.getBoundingClientRect();
        const b = trigger.getBoundingClientRect();
        return {
            open: menu.matches(':popover-open'), expanded: trigger.getAttribute('aria-expanded'),
            menu: { top: m.top, bottom: m.bottom, left: m.left, right: m.right },
            button: { top: b.top, bottom: b.bottom, left: b.left, right: b.right },
            view: { width: innerWidth, height: innerHeight }, scrollWidth: document.documentElement.scrollWidth,
            focused: document.activeElement.closest('[role="menu"]') === menu
        };
    }, [menuId, await button.getAttribute('aria-label')]);
}

(async () => {
    const browser = await chromium.launch();
    const results = [];
    try {
        for (const width of [1280, 390, 320]) {
            for (const theme of ['light', 'dark']) {
                const page = await browser.newPage({ viewport: { width, height: 720 }, acceptDownloads: true });
                const errors = [];
                page.on('pageerror', e => errors.push(e.message));
                page.on('requestfailed', r => errors.push('failed ' + r.url()));
                page.on('console', m => { if (m.type() === 'error') { errors.push(m.text()); } });
                await page.goto(pageUrl(theme));
                assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme);
                assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);

                // Top of the page: the top-bar Actions menu opens below its button, end edges aligned.
                const top = page.getByRole('button', { name: 'Actions', exact: true });
                await top.click();
                let m = await measure(page, top);
                assert.ok(m.open && m.expanded === 'true' && m.focused, 'top menu open and focused');
                assert.ok(Math.abs(m.menu.top - (m.button.bottom + GAP)) < 0.5, `top menu 4 px below: ${JSON.stringify(m)}`);
                assert.ok(Math.abs(m.menu.right - m.button.right) < 0.5 || m.menu.right <= m.view.width - GAP + 0.5, 'end aligned');
                assert.ok(m.menu.left >= GAP - 0.5 && m.menu.right <= m.view.width - GAP + 0.5, 'inside the viewport');
                results.push({ width, theme, where: 'top', ...m });
                await page.screenshot({ path: path.join(shots, `wireframe-top-${width}-${theme}.png`) });

                // Download formatted and Download raw save named files.
                const formatted = page.waitForEvent('download');
                await page.getByRole('menuitem', { name: 'Download formatted' }).click();
                assert.equal((await formatted).suggestedFilename(), 'run-12.txt');
                await top.click();
                const raw = page.waitForEvent('download');
                await page.getByRole('menuitem', { name: 'Download raw' }).click();
                assert.equal((await raw).suggestedFilename(), 'run-12.log');
                assert.ok(await page.getByText('Downloaded run-12.log.').isVisible());

                // Bottom of the page: the last row's menu flips above its button and stays inside the viewport.
                await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
                const last = page.getByRole('button', { name: 'Actions for run 1', exact: true });
                await last.click();
                m = await measure(page, last);
                assert.ok(m.open && m.focused, 'bottom menu open and focused');
                assert.ok(Math.abs(m.menu.bottom - (m.button.top - GAP)) < 0.5, `bottom menu 4 px above: ${JSON.stringify(m)}`);
                assert.ok(Math.abs(m.menu.right - m.button.right) < 0.5, 'bottom menu end aligned');
                assert.ok(m.menu.top >= GAP - 0.5 && m.menu.left >= GAP - 0.5, 'inside the viewport');
                results.push({ width, theme, where: 'bottom', ...m });
                await page.screenshot({ path: path.join(shots, `wireframe-bottom-${width}-${theme}.png`) });
                await page.keyboard.press('Escape');
                await page.waitForFunction(() => document.querySelector('[aria-label="Actions for run 1"]').getAttribute('aria-expanded') === 'false');

                // A short window that fits the menu on neither side: it scrolls inside the roomier side.
                await page.setViewportSize({ width, height: 150 });
                await page.evaluate(() => scrollTo(0, 0));
                await top.click();
                m = await measure(page, top);
                assert.ok(m.menu.top >= GAP - 0.5 && m.menu.bottom <= m.view.height - GAP + 0.5, `short window: ${JSON.stringify(m)}`);
                await page.keyboard.press('Escape');
                assert.deepEqual(errors, []);
                console.log(width, theme, 'passed');
                await page.close();
            }
        }
        for (const r of results) {
            console.log(`${r.width} ${r.theme} ${r.where}: button bottom ${r.button.bottom} top ${r.button.top} right ${r.button.right}; `
                + `menu top ${r.menu.top} bottom ${r.menu.bottom} left ${r.menu.left} right ${r.menu.right}`);
        }
    }
    finally {
        await browser.close();
    }
})().catch(error => {
    console.error(error);
    process.exit(1);
});
