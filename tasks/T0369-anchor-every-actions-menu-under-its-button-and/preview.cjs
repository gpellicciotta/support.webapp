// Checks the T0369 Actions menu wireframe at 1280, 390 and 320 px in light and dark, top and bottom of the page.
// It opens every menu, measures it against its button on the first frame and after settling,
// drives the download states, and saves screenshots beside this script.
// Run from the task worktree: node {{companion-dir}}/preview.cjs
const path = require('node:path');
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd(), path.resolve(__dirname, '../../..')] }));
const assert = require('node:assert/strict');

const shots = __dirname;
const pageUrl = (theme, query = '') => 'file://' + process.cwd() + '/docs/design/ui-wireframes.html?theme=' + theme + query + '#actions-menu';
const GAP = 4;
const near = (a, b) => Math.abs(a - b) < 0.5;

/** Record the menu's box on the first animation frame after the next click on its trigger. */
async function watchFirstFrame(page, id) {
    await page.evaluate(menuId => {
        window.firstFrame = null;
        document.addEventListener('click', () => requestAnimationFrame(() => {
            const r = document.getElementById(menuId).getBoundingClientRect();
            window.firstFrame = { top: r.top, left: r.left, right: r.right, bottom: r.bottom };
        }), { once: true });
    }, id);
}

/** Measure an open menu against its button and the viewport, after the menu has focus. */
async function measure(page, id) {
    await page.waitForFunction(menuId => document.getElementById(menuId).contains(document.activeElement), id);
    await page.waitForFunction(() => window.firstFrame !== null);
    return page.evaluate(menuId => {
        const menu = document.getElementById(menuId);
        const trigger = document.querySelector(`[popovertarget="${menuId}"]`);
        const m = menu.getBoundingClientRect();
        const b = trigger.getBoundingClientRect();
        return {
            open: menu.matches(':popover-open'), expanded: trigger.getAttribute('aria-expanded'),
            menu: { top: m.top, bottom: m.bottom, left: m.left, right: m.right },
            button: { top: b.top, bottom: b.bottom, left: b.left, right: b.right },
            view: { width: innerWidth, height: innerHeight }, first: window.firstFrame
        };
    }, id);
}

/** Assert a menu sits fully inside the viewport, at least 4 px from each edge. */
function assertInside(m, label) {
    assert.ok(m.menu.left >= GAP - 0.5 && m.menu.right <= m.view.width - GAP + 0.5, `${label} inside horizontally: ${JSON.stringify(m)}`);
    assert.ok(m.menu.top >= GAP - 0.5 && m.menu.bottom <= m.view.height - GAP + 0.5, `${label} inside vertically: ${JSON.stringify(m)}`);
}

/** Assert the first painted frame already showed the menu where it settled. */
function assertFirstFrame(m, label) {
    assert.ok(m.first && near(m.first.top, m.menu.top) && near(m.first.left, m.menu.left), `${label} first frame: ${JSON.stringify(m)}`);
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
                page.on('console', msg => { if (msg.type() === 'error') { errors.push(msg.text()); } });
                const shot = name => page.screenshot({ path: path.join(shots, `wireframe-${name}-${width}-${theme}.png`) });
                await page.goto(pageUrl(theme, '&outcome=fast'));
                assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme);
                assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);

                // Top of the page: the Actions menu opens 4 px below its icon button, end edges aligned.
                const actions = page.getByRole('button', { name: 'Actions', exact: true });
                await watchFirstFrame(page, 'wf-actions');
                await actions.click();
                let m = await measure(page, 'wf-actions');
                assert.ok(m.open && m.expanded === 'true', 'actions menu open');
                assert.ok(near(m.menu.top, m.button.bottom + GAP), `actions 4 px below: ${JSON.stringify(m)}`);
                assert.ok(near(m.menu.right, m.button.right), `actions end aligned: ${JSON.stringify(m)}`);
                assertInside(m, 'actions');
                assertFirstFrame(m, 'actions');
                results.push({ width, theme, where: 'actions, top', ...m });
                await shot('top');

                // Keyboard: End, Home, and type-ahead move among enabled items.
                const focusedText = () => page.evaluate(() => document.activeElement.textContent.trim());
                await page.keyboard.press('End');
                assert.equal(await focusedText(), 'Download raw');
                await page.keyboard.press('Home');
                assert.equal(await focusedText(), 'Copy link');
                await page.keyboard.press('d');
                assert.equal(await focusedText(), 'Download formatted');
                await page.keyboard.press('Escape');
                await page.waitForFunction(() => document.querySelector('[popovertarget="wf-actions"]').getAttribute('aria-expanded') === 'false');

                // The project switcher is a text trigger, so its menu aligns start edges.
                const switcher = page.locator('[popovertarget="wf-projects"]');
                await watchFirstFrame(page, 'wf-projects');
                await switcher.click();
                m = await measure(page, 'wf-projects');
                assert.ok(near(m.menu.top, m.button.bottom + GAP), `switcher 4 px below: ${JSON.stringify(m)}`);
                assert.ok(near(m.menu.left, m.button.left), `switcher start aligned: ${JSON.stringify(m)}`);
                assertInside(m, 'switcher');
                assertFirstFrame(m, 'switcher');
                results.push({ width, theme, where: 'switcher, top', ...m });
                await shot('switcher');
                await page.getByRole('menuitemradio', { name: 'plan' }).click();
                assert.equal(await switcher.innerText(), 'plan');

                // Fast downloads save files named when the action runs.
                await actions.click();
                const formatted = page.waitForEvent('download');
                await page.getByRole('menuitem', { name: 'Download formatted' }).click();
                assert.equal((await formatted).suggestedFilename(), 'session-T0123-formatted.txt');
                await actions.click();
                const raw = page.waitForEvent('download');
                await page.getByRole('menuitem', { name: 'Download raw' }).click();
                assert.equal((await raw).suggestedFilename(), 'session-T0123-raw.log');
                await page.getByText('Downloaded session-T0123-raw.log.').waitFor();

                // A slow download shows progress, disables its item with a reason, then confirms.
                await page.selectOption('#wireframe-outcome', 'slow');
                await actions.click();
                const slow = page.waitForEvent('download');
                await page.getByRole('menuitem', { name: 'Download raw' }).click();
                await page.getByText(/Preparing session-T0123-raw\.log… page \d of 7/).waitFor();
                await actions.click();
                const busy = page.getByRole('menuitem', { name: /Download raw/ });
                assert.equal(await busy.getAttribute('aria-disabled'), 'true');
                assert.match(await busy.innerText(), /Preparing the file…/);
                await shot('pending');
                await page.keyboard.press('Escape');
                assert.equal((await slow).suggestedFilename(), 'session-T0123-raw.log');
                await page.getByText('Downloaded session-T0123-raw.log.').waitFor();
                assert.equal(await page.locator('#wf-actions [data-wf-download="raw"]').getAttribute('aria-disabled'), null);

                // A failed download says why and offers Try again.
                await page.selectOption('#wireframe-outcome', 'fail');
                await actions.click();
                await page.getByRole('menuitem', { name: 'Download formatted' }).click();
                await page.getByText('Could not download session-T0123-formatted.txt. The server stopped responding.').waitFor();
                assert.ok(await page.getByRole('button', { name: 'Try again' }).isVisible());
                await shot('failed');
                // The failure toast expires after eight seconds, like the library's toasts, uncovering the rows below it.
                await page.getByText(/Could not download/).waitFor({ state: 'detached', timeout: 10000 });

                // A reader cannot download raw: the item stays, disabled, with its reason.
                await page.selectOption('#wireframe-realm', 'reader');
                await actions.click();
                const blocked = page.getByRole('menuitem', { name: /Download raw/ });
                assert.equal(await blocked.getAttribute('aria-disabled'), 'true');
                assert.match(await blocked.innerText(), /Operators and humans only/);
                await page.keyboard.press('End');
                assert.equal(await focusedText(), 'Download formatted');
                await shot('reader');
                await page.keyboard.press('Escape');
                assert.ok(await page.getByRole('radio', { name: 'Raw' }).isDisabled());

                // Bottom of the page: the last row's menu flips above its button and stays inside the viewport.
                await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
                const last = page.getByRole('button', { name: 'Actions for session 1', exact: true });
                await watchFirstFrame(page, 'wf-run-1');
                await last.click();
                m = await measure(page, 'wf-run-1');
                assert.ok(near(m.menu.bottom, m.button.top - GAP), `bottom menu 4 px above: ${JSON.stringify(m)}`);
                assert.ok(near(m.menu.right, m.button.right), `bottom menu end aligned: ${JSON.stringify(m)}`);
                assertInside(m, 'bottom');
                assertFirstFrame(m, 'bottom');
                results.push({ width, theme, where: 'row, bottom', ...m });
                await shot('bottom');
                await page.keyboard.press('Escape');
                await page.waitForFunction(() => document.querySelector('[popovertarget="wf-run-1"]').getAttribute('aria-expanded') === 'false');

                // A short window that fits the menu on neither side: it scrolls inside the roomier side.
                await page.setViewportSize({ width, height: 150 });
                await page.evaluate(() => scrollTo(0, 0));
                await actions.click();
                m = await measure(page, 'wf-actions');
                assertInside(m, 'short window');
                assert.ok(await page.evaluate(() => document.getElementById('wf-actions').scrollHeight > document.getElementById('wf-actions').clientHeight), 'short window scrolls');
                await page.keyboard.press('Escape');
                assert.deepEqual(errors, []);
                console.log(width, theme, 'passed');
                await page.close();
            }
        }
        for (const r of results) {
            console.log(`${r.width} ${r.theme} ${r.where}: button top ${r.button.top} bottom ${r.button.bottom} left ${r.button.left} right ${r.button.right}; `
                + `menu top ${r.menu.top} bottom ${r.menu.bottom} left ${r.menu.left} right ${r.menu.right}; first frame top ${r.first.top}`);
        }
    }
    finally {
        await browser.close();
    }
})().catch(error => {
    console.error(error);
    process.exit(1);
});
