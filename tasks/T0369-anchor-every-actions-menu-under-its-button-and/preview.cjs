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
                const page = await browser.newPage({ viewport: { width, height: 720 }, acceptDownloads: true, timezoneId: 'Europe/Brussels' });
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

                // Sessions: as in the table screen, the Actions menu holds Refresh and Download CSV.
                m = await openMenu(page, actions);
                assertPlaced(m, { align: 'end' }, 'sessions actions');
                results.push({ width, theme, where: 'sessions actions', ...m });
                assert.deepEqual(await screen.locator('#wf-actions-menu-actions [role="menuitem"] > span:first-child').allInnerTexts(), ['Refresh', 'Download CSV']);
                await shot('sessions');
                const csv = page.waitForEvent('download');
                await screen.getByRole('menuitem', { name: 'Download CSV' }).click();
                assert.equal((await csv).suggestedFilename(), 'sessions.csv');
                await page.waitForFunction(() => !document.querySelector('.wf-actions-menu-toasts .toast'), null, { timeout: 15000 });

                // Sorting stays visible: header buttons at 1280, a Sort by select on cards below 48rem; newest first by default.
                const wide = width > 768;
                assert.equal(await screen.locator('.wf-actions-menu-table').isVisible(), wide);
                assert.equal(await screen.locator('.wf-actions-menu-cards').isVisible(), !wide);
                assert.equal(await screen.getByLabel('Sort by').isVisible(), !wide);
                const firstId = () => wide
                    ? screen.locator('.wf-actions-menu-rows tr:first-child td:nth-child(2)').innerText()
                    : screen.locator('.wf-actions-menu-card').first().innerText().then(text => text.split(' ')[0]);
                assert.equal(await firstId(), 's-0042');
                if (wide) {
                    await screen.getByRole('button', { name: 'Started', exact: true }).click();
                    assert.equal(await screen.locator('th[data-key="started"]').getAttribute('aria-sort'), 'ascending');
                }
                else {
                    await screen.getByLabel('Sort by').selectOption({ label: 'Started, oldest first' });
                }
                assert.equal(await firstId(), 's-0031');
                assert.equal(await screen.locator('.wf-actions-menu-sort-status').innerText(), 'Sorted by Started, oldest first.');
                await shot('sorted');
                // As in the table screen: a header goes first, other, then default; the select marks the default.
                if (wide) {
                    const session = screen.getByRole('button', { name: 'Session', exact: true });
                    const sorts = [];
                    for (let click = 0; click < 3; click += 1) {
                        await session.click();
                        sorts.push(await screen.locator('.wf-actions-menu-sort-status').innerText());
                    }
                    assert.deepEqual(sorts, ['Sorted by Session, A to Z.', 'Sorted by Session, Z to A.', 'Sorted by Started, newest first (default).']);
                }
                else {
                    await screen.getByLabel('Sort by').selectOption({ label: 'Started, newest first (default)' });
                    assert.equal(await screen.locator('.wf-actions-menu-sort-status').innerText(), 'Sorted by Started, newest first (default).');
                }
                assert.equal(await firstId(), 's-0042');
                // Back to oldest first, so s-0042 is the last row for the flip below.
                if (wide) {
                    await screen.getByRole('button', { name: 'Started', exact: true }).click();
                }
                else {
                    await screen.getByLabel('Sort by').selectOption({ label: 'Started, oldest first' });
                }
                assert.equal(await firstId(), 's-0031');

                // Times are local (Brussels, UTC+1) with the UTC instant in a tooltip on focus; Escape closes it.
                const time = screen.locator('time[datetime="2026-12-22T10:30:00.000Z"]').locator('visible=true').first();
                assert.equal(await time.innerText(), '2026-12-22 11:30');
                // The pointer rests away from every time, since hovering another time would show that one instead.
                await page.mouse.move(0, 0);
                await time.focus();
                const tipId = await time.getAttribute('aria-describedby');
                await page.waitForFunction(id => document.getElementById(id).matches(':popover-open'), tipId);
                assert.equal(await page.evaluate(id => document.getElementById(id).textContent, tipId), '2026-12-22 10:30 UTC');
                await page.keyboard.press('Escape');
                await page.waitForFunction(id => !document.getElementById(id).matches(':popover-open'), tipId);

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
                // Readers reach Raw by keyboard and hear why it is unavailable; it never gets checked.
                await radio('realm', 'reader').check();
                await radio('mode', 'formatted').focus();
                await page.keyboard.press('ArrowRight');
                await page.keyboard.press('ArrowRight');
                const raw = await page.evaluate(() => {
                    const node = document.activeElement;
                    const checked = document.querySelector('input[name="wf-actions-menu-mode"]:checked').value;
                    return { value: node.value, disabled: node.getAttribute('aria-disabled'), checked, described: node.getAttribute('aria-describedby') };
                });
                assert.equal(raw.value, 'raw');
                assert.equal(raw.disabled, 'true');
                assert.notEqual(raw.checked, 'raw');
                assert.ok(await page.evaluate(ids => ids.split(' ').some(id => document.getElementById(id).textContent === 'Raw: operators and humans only.'), raw.described),
                    'Raw itself is described by its reason');
                assert.equal(await screen.locator('.tooltip:popover-open').count(), 1, 'one tooltip at a time');
                await shot('raw-reader');
                await radio('realm', 'operator').check();
                // Mode and Live explain themselves in design system tooltips on hover and focus.
                await page.waitForFunction(() => !document.querySelector('.wf-actions-menu-toasts .toast'), null, { timeout: 15000 });
                await screen.locator('label.switch').hover();
                const liveTip = await screen.getByRole('switch', { name: 'Live' }).getAttribute('aria-describedby');
                await page.waitForFunction(id => document.getElementById(id).matches(':popover-open'), liveTip);
                assert.equal(await page.evaluate(id => document.getElementById(id).textContent, liveTip), 'Stream new lines and stay at the end');
                const tipFit = await page.evaluate(id => {
                    const node = document.getElementById(id);
                    const box = node.getBoundingClientRect();
                    return node.scrollWidth <= node.clientWidth && box.left >= 0 && box.right <= innerWidth;
                }, liveTip);
                assert.ok(tipFit, 'the Live tooltip shows its whole text inside the viewport');
                await shot('tooltip');
                await screen.getByRole('switch', { name: 'Live' }).check();
                await page.evaluate(() => document.querySelector('.wf-actions-menu-frame').scrollIntoView({ block: 'start' }));
                m = await openMenu(page, actions);
                assertPlaced(m, { align: 'end' }, 'log actions');
                results.push({ width, theme, where: 'log actions', ...m });
                assert.deepEqual(await screen.locator('#wf-actions-menu-actions [role="menuitem"] > span:first-child').allInnerTexts(),
                    ['Open task T0123', 'Load earlier', 'Load more', 'Download formatted', 'Download raw']);
                assert.match(await screen.getByRole('menuitem', { name: 'Load earlier' }).innerText(), /Turn off Live to page/);
                // The visible Live switch keeps its twin in the menu, checked as the switch is.
                assert.equal(await screen.getByRole('menuitemcheckbox', { name: 'Live' }).getAttribute('aria-checked'), 'true');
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

                // A failed download names the file and the reason in one sentence; at 100% text the file name and Try again keep one line.
                await radio('outcome', 'fail').check();
                await page.evaluate(() => document.querySelector('.wf-actions-menu-frame').scrollIntoView({ block: 'start' }));
                await openMenu(page, actions);
                await screen.getByRole('menuitem', { name: 'Download raw' }).click();
                const failed = screen.locator('.toast', { hasText: 'Could not download session-s-0042-raw.log: the server stopped responding.' });
                await failed.waitFor({ timeout: 15000 });
                const retry = failed.getByRole('button', { name: 'Try again' });
                const fit = await failed.evaluate(node => {
                    const button = node.querySelector('button');
                    const file = node.querySelector('.wf-actions-menu-file');
                    const box = node.getBoundingClientRect();
                    const buttonBox = button.getBoundingClientRect();
                    return {
                        buttonFits: button.scrollWidth <= button.clientWidth,
                        toastFits: node.scrollWidth <= node.clientWidth,
                        insideToast: buttonBox.right <= box.right && buttonBox.left >= box.left,
                        fileLines: new Set([...file.getClientRects()].filter(rect => rect.width > 0).map(rect => Math.round(rect.top))).size
                    };
                });
                assert.deepEqual(fit, { buttonFits: true, toastFits: true, insideToast: true, fileLines: 1 }, 'Try again and the file name fit');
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
                assert.deepEqual(await screen.locator('#wf-actions-menu-actions [role="group"]').evaluateAll(nodes => nodes.map(node => node.getAttribute('aria-label'))), ['Task', 'Execution log', 'Danger']);
                // Delete task sits last, alone in its Danger section after a separator.
                const lastItems = await screen.locator('#wf-actions-menu-actions').evaluate(menu => {
                    const items = [...menu.querySelectorAll('[role^="menuitem"]')];
                    const last = items.at(-1);
                    return { last: last.querySelector('span').textContent, before: last.closest('[role="group"]').previousElementSibling?.getAttribute('role') };
                });
                assert.deepEqual(lastItems, { last: 'Delete task', before: 'separator' });
                await shot('task');
                // The entry reads time, tag, text; an open tooltip under the pointer is left out.
                const entryText = await screen.locator('.wf-actions-menu-entries li').first().evaluate(node => [...node.childNodes]
                    .filter(child => !child.classList?.contains('tooltip')).map(child => child.textContent).join(' '));
                assert.match(entryText, /^11:32\s*Implement\s+Anchored the Actions menu\.$/);
                await closeMenu(page, m.id);
                // Readers see task changes disabled with their reason, including the Add log form.
                await radio('realm', 'reader').check();
                await page.evaluate(() => document.querySelector('.wf-actions-menu-frame').scrollIntoView({ block: 'start' }));
                m = await openMenu(page, actions);
                for (const name of ['Add to queue', 'Delete task']) {
                    const node = screen.getByRole('menuitem', { name, exact: true });
                    assert.equal(await node.getAttribute('aria-disabled'), 'true', name);
                    assert.match(await node.innerText(), /Read-only access/);
                }
                assert.ok(await screen.getByRole('button', { name: 'Add log' }).isDisabled());
                assert.ok(await screen.getByText('Read-only access: you cannot add log entries.').isVisible());
                await shot('task-reader');
                await closeMenu(page, m.id);
                await radio('realm', 'operator').check();
                await page.evaluate(() => document.querySelector('.wf-actions-menu-frame').scrollIntoView({ block: 'start' }));
                m = await openMenu(page, actions);
                const taskFile = page.waitForEvent('download');
                await screen.getByRole('menuitem', { name: 'Download formatted' }).click();
                assert.equal((await taskFile).suggestedFilename(), 'task-T0123-execution-log.txt');

                // Portal: the action bar shows the footer and Publish, the one reasoned visible action; the rest sit in the menu.
                await radio('place', 'portal').check();
                await page.evaluate(() => document.querySelector('.wf-actions-menu-frame').scrollIntoView({ block: 'start' }));
                const bar = screen.locator('.app__action-bar');
                assert.deepEqual(await bar.getByRole('button').allInnerTexts(), ['Publish']);
                // The bar's buttons sit at its end edge at every width.
                const endGap = await bar.evaluate(node => {
                    const style = getComputedStyle(node);
                    const button = node.querySelector('.button').getBoundingClientRect();
                    return node.getBoundingClientRect().right - parseFloat(style.paddingRight) - parseFloat(style.borderRightWidth) - button.right;
                });
                assert.ok(Math.abs(endGap) < 0.5, `Publish sits at the bar's end edge: ${endGap}`);
                await shot('portal');
                m = await openMenu(page, actions);
                assertPlaced(m, { align: 'end' }, 'portal actions');
                assert.deepEqual(await screen.locator('#wf-actions-menu-actions [role="menuitem"] > span:first-child').allInnerTexts(), ['Publish', 'Calendar', 'Archive', 'Download summary']);
                await shot('portal-actions');
                await closeMenu(page, m.id);
                await screen.getByRole('button', { name: 'Notes', exact: true }).click();
                assert.equal(await bar.getByRole('button').count(), 0, 'the Notes view shows the footer-only bar');
                await shot('portal-notes');
                await screen.getByRole('button', { name: 'Sample', exact: true }).click();
                await radio('place', 'task').check();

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
