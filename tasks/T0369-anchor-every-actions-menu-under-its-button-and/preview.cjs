// Checks the T0369 #wf-actions-menu wireframe at 1280, 390 and 320 px in light and dark.
// It opens every menu in every place, measures each against its button on the first frame and after settling,
// walks disabled items by keyboard, drives the download states, and saves screenshots beside this script.
// Run from the task worktree: node {{companion-dir}}/preview.cjs
const path = require('node:path');
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd(), path.resolve(__dirname, '../../..')] }));
const assert = require('node:assert/strict');

const shots = __dirname;
const pageUrl = theme => 'file://' + process.cwd() + '/docs/design/ui-wireframes.html?theme=' + theme + '#wf-actions-menu';
const GAP = 4;
const near = (a, b) => Math.abs(a - b) < 0.5;

/** Open a menu by clicking its trigger and return its box, its trigger's box, and its first painted frame. */
async function openMenu(page, trigger) {
    const id = await trigger.getAttribute('popovertarget');
    await page.evaluate(menuId => {
        window.firstFrame = null;
        document.addEventListener('click', () => requestAnimationFrame(() => {
            const r = document.getElementById(menuId).getBoundingClientRect();
            window.firstFrame = { top: r.top, left: r.left };
        }), { once: true });
    }, id);
    await trigger.click();
    await page.waitForFunction(menuId => document.getElementById(menuId).contains(document.activeElement) && window.firstFrame, id);
    return page.evaluate(menuId => {
        const box = node => {
            const r = node.getBoundingClientRect();
            return { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
        };
        const menu = document.getElementById(menuId);
        const trigger = document.querySelector(`[popovertarget="${menuId}"]`);
        return { id: menuId, menu: box(menu), button: box(trigger), first: window.firstFrame,
            expanded: trigger.getAttribute('aria-expanded'), view: { width: innerWidth, height: innerHeight } };
    }, id);
}

function assertPlaced(m, { align, side = 'below' }, label) {
    const where = JSON.stringify(m);
    if (side === 'below') {
        assert.ok(near(m.menu.top, m.button.bottom + GAP), `${label} 4 px below: ${where}`);
    }
    else {
        assert.ok(near(m.menu.bottom, m.button.top - GAP), `${label} 4 px above: ${where}`);
    }
    assert.ok(align === 'end' ? near(m.menu.right, m.button.right) : near(m.menu.left, m.button.left), `${label} ${align} aligned: ${where}`);
    assert.ok(m.menu.left >= GAP - 0.5 && m.menu.right <= m.view.width - GAP + 0.5, `${label} inside horizontally: ${where}`);
    assert.ok(m.menu.top >= GAP - 0.5 && m.menu.bottom <= m.view.height - GAP + 0.5, `${label} inside vertically: ${where}`);
    assert.ok(near(m.first.top, m.menu.top) && near(m.first.left, m.menu.left), `${label} first frame: ${where}`);
    assert.equal(m.expanded, 'true', `${label} expanded`);
}

async function closeMenu(page, id) {
    await page.keyboard.press('Escape');
    await page.waitForFunction(menuId => document.querySelector(`[popovertarget="${menuId}"]`).getAttribute('aria-expanded') === 'false', id);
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
                const screen = page.locator('#wf-actions-menu');
                const radio = (name, value) => screen.locator(`input[name="wf-actions-menu-${name}"][value="${value}"]`);
                const focused = () => page.evaluate(() => {
                    const node = document.activeElement;
                    const labelled = node.getAttribute('aria-labelledby');
                    return labelled ? document.getElementById(labelled).textContent : node.textContent.trim();
                });
                await page.goto(pageUrl(theme));
                assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme);
                assert.ok(await page.evaluate(() => document.documentElement.scrollWidth) <= width, 'no horizontal scroll');
                await page.evaluate(() => document.querySelector('.wf-actions-menu-frame').scrollIntoView({ block: 'start' }));
                const actions = screen.getByRole('button', { name: 'Actions', exact: true });

                // Top bar: the switcher aligns start edges, the Actions and account menus end edges, all 4 px below.
                let m = await openMenu(page, screen.locator('[popovertarget="wf-actions-menu-projects"]'));
                assertPlaced(m, { align: 'start' }, 'switcher');
                results.push({ width, theme, where: 'switcher', ...m });
                await shot('switcher');
                await closeMenu(page, m.id);
                m = await openMenu(page, screen.locator('[popovertarget="wf-actions-menu-account"]'));
                assertPlaced(m, { align: 'end' }, 'account');
                await closeMenu(page, m.id);

                // Sessions: the Actions menu holds the sort order, as a radio group, at every width.
                m = await openMenu(page, actions);
                assertPlaced(m, { align: 'end' }, 'sessions actions');
                results.push({ width, theme, where: 'sessions actions', ...m });
                await shot('sessions');
                assert.deepEqual(await screen.getByRole('menuitemradio').allInnerTexts(), ['Newest first', 'Oldest first', 'By task']);
                await screen.getByRole('menuitemradio', { name: 'Oldest first' }).click();
                assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Actions');
                const firstId = width > 640
                    ? await screen.locator('.wf-actions-menu-rows tr:first-child td:nth-child(2)').innerText()
                    : (await screen.locator('.wf-actions-menu-card').first().innerText()).split(' ')[0];
                assert.equal(firstId, 's-0031');
                assert.equal(await screen.locator('.wf-actions-menu-table').isVisible(), width > 640);
                assert.equal(await screen.locator('.wf-actions-menu-cards').isVisible(), width <= 640);

                // The last session's row menu flips above its button when the row sits at the window bottom.
                const lastButton = screen.getByRole('button', { name: 'Actions for session s-0042' }).locator('visible=true');
                await lastButton.evaluate(node => node.scrollIntoView({ block: 'end' }));
                m = await openMenu(page, lastButton);
                assertPlaced(m, { align: 'end', side: 'above' }, 'bottom row');
                results.push({ width, theme, where: 'bottom row', ...m });
                await shot('bottom');

                // Fast downloads save files named after their source.
                const rowDownload = page.waitForEvent('download');
                await screen.getByRole('menuitem', { name: 'Download raw' }).click();
                assert.equal((await rowDownload).suggestedFilename(), 'session-s-0042-raw.log');
                assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Actions for session s-0042');

                // Reader realm: Download raw stays in the menu, focusable, disabled, and described by its reason.
                await radio('realm', 'reader').check();
                await lastButton.evaluate(node => node.scrollIntoView({ block: 'center' }));
                m = await openMenu(page, lastButton);
                const order = [];
                for (let step = 0; step < 5; step += 1) {
                    order.push(await focused());
                    await page.keyboard.press('ArrowDown');
                }
                assert.deepEqual(order, ['Open log', 'Open task T0123', 'Download formatted', 'Download raw', 'Open log']);
                await page.keyboard.press('End');
                const blocked = await page.evaluate(() => {
                    const node = document.activeElement;
                    return { disabled: node.getAttribute('aria-disabled'), described: document.getElementById(node.getAttribute('aria-describedby'))?.textContent };
                });
                assert.deepEqual(blocked, { disabled: 'true', described: 'Operators and humans only' });
                const accessible = await screen.getByRole('menuitem', { name: 'Download raw', exact: true }).count();
                assert.equal(accessible, 1, 'the hint stays out of the accessible name');
                await page.keyboard.press('Enter');
                assert.ok(await page.evaluate(id => document.getElementById(id).matches(':popover-open'), m.id), 'a disabled item does not close the menu');
                await shot('reader');
                await page.keyboard.press('Tab');
                await page.waitForFunction(id => !document.getElementById(id).matches(':popover-open'), m.id);
                await radio('realm', 'operator').check();

                // Log page: the mode switch and Live stay visible; paging and downloads are in the Actions menu.
                await radio('place', 'log').check();
                await page.evaluate(() => document.querySelector('.wf-actions-menu-frame').scrollIntoView({ block: 'start' }));
                await screen.getByRole('switch', { name: 'Live' }).check();
                m = await openMenu(page, actions);
                assertPlaced(m, { align: 'end' }, 'log actions');
                results.push({ width, theme, where: 'log actions', ...m });
                assert.deepEqual(await screen.locator('#wf-actions-menu-actions [role="menuitem"] > span:first-child').allInnerTexts(),
                    ['Open task T0123', 'Load earlier', 'Load more', 'Download formatted', 'Download raw']);
                assert.match(await screen.getByRole('menuitem', { name: 'Load earlier' }).innerText(), /Turn off Live to page/);
                await shot('log');

                // A slow download outlasts the click's activation: progress, then a Save button in its own toast.
                await closeMenu(page, m.id);
                await radio('outcome', 'slow').check();
                await page.evaluate(() => document.querySelector('.wf-actions-menu-frame').scrollIntoView({ block: 'start' }));
                await openMenu(page, actions);
                await screen.getByRole('menuitem', { name: 'Download formatted' }).click();
                await screen.getByText(/Preparing session-s-0042-formatted\.txt, page \d of 7…/).waitFor();
                m = await openMenu(page, actions);
                assert.match(await screen.getByRole('menuitem', { name: 'Download formatted' }).innerText(), /Preparing the file…/);
                await screen.getByRole('menuitem', { name: 'Download raw' }).click();
                await screen.getByText(/Preparing session-s-0042-raw\.log/).waitFor();
                assert.equal(await screen.locator('.wf-actions-menu-toasts .toast', { hasText: 'Preparing' }).count(), 2, 'one toast per running download');
                // The page end reserves the toasts' height, so the last rows can scroll clear of them.
                await page.waitForFunction(() => parseFloat(getComputedStyle(document.querySelector('#wf-actions-menu')).paddingBlockEnd)
                    >= document.querySelector('.wf-actions-menu-toasts').offsetHeight);
                await shot('pending');
                const ready = screen.locator('.toast', { hasText: 'session-s-0042-formatted.txt is ready.' });
                await ready.waitFor({ timeout: 15000 });
                const saved = page.waitForEvent('download');
                await ready.getByRole('button', { name: 'Save' }).click();
                assert.equal((await saved).suggestedFilename(), 'session-s-0042-formatted.txt');
                await screen.getByText('Downloaded session-s-0042-formatted.txt.').waitFor();
                await screen.locator('.toast', { hasText: 'session-s-0042-raw.log is ready.' }).waitFor({ timeout: 15000 });

                // A failed download names the file and the reason in one sentence; Try again keeps one line and focus.
                await radio('outcome', 'fail').check();
                await page.evaluate(() => document.querySelector('.wf-actions-menu-frame').scrollIntoView({ block: 'start' }));
                await openMenu(page, actions);
                await screen.getByRole('menuitem', { name: 'Download raw' }).click();
                const failed = screen.locator('.toast', { hasText: 'Could not download session-s-0042-raw.log: the server stopped responding.' });
                await failed.waitFor({ timeout: 15000 });
                const retry = failed.getByRole('button', { name: 'Try again' });
                const line = await retry.evaluate(node => ({ wrap: getComputedStyle(node).whiteSpace, lines: Math.round(node.getBoundingClientRect().height / parseFloat(getComputedStyle(node).lineHeight)) }));
                assert.equal(line.wrap, 'nowrap');
                await shot('failed');
                await retry.focus();
                await page.keyboard.press('Enter');
                assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Actions');
                await screen.getByText(/Preparing session-s-0042-raw\.log/).waitFor();
                await failed.waitFor({ timeout: 15000 });

                // Task log tab: task actions and the Execution log's actions in labeled groups.
                await radio('outcome', 'fast').check();
                await radio('place', 'task').check();
                await page.evaluate(() => document.querySelector('.wf-actions-menu-frame').scrollIntoView({ block: 'start' }));
                m = await openMenu(page, actions);
                assertPlaced(m, { align: 'end' }, 'task actions');
                results.push({ width, theme, where: 'task actions', ...m });
                assert.deepEqual(await screen.locator('#wf-actions-menu-actions [role="group"]').evaluateAll(nodes => nodes.map(node => node.getAttribute('aria-label'))), ['Task', 'Execution log']);
                await shot('task');
                const taskFile = page.waitForEvent('download');
                await screen.getByRole('menuitem', { name: 'Download formatted' }).click();
                assert.equal((await taskFile).suggestedFilename(), 'task-T0123-execution-log.txt');

                // A short window: the menu scrolls inside the roomier side.
                await page.setViewportSize({ width, height: 150 });
                await page.evaluate(() => document.querySelector('.wf-actions-menu-frame').scrollIntoView({ block: 'start' }));
                m = await openMenu(page, actions);
                assert.ok(m.menu.top >= GAP - 0.5 && m.menu.bottom <= m.view.height - GAP + 0.5, `short window: ${JSON.stringify(m)}`);
                assert.ok(await page.evaluate(() => { const menu = document.getElementById('wf-actions-menu-actions'); return menu.scrollHeight > menu.clientHeight; }), 'short window scrolls');
                await closeMenu(page, m.id);
                assert.deepEqual(errors, []);
                console.log(width, theme, 'passed');
                await page.close();
            }
        }
        for (const r of results) {
            console.log(`${r.width} ${r.theme} ${r.where}: button ${r.button.top}-${r.button.bottom} x ${r.button.left}-${r.button.right}; `
                + `menu ${r.menu.top}-${r.menu.bottom} x ${r.menu.left}-${r.menu.right}; first frame ${r.first.top}`);
        }
    }
    finally {
        await browser.close();
    }
})().catch(error => {
    console.error(error);
    process.exit(1);
});
