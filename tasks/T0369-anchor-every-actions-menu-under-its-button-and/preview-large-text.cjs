// Checks the T0369 #wf-actions-menu wireframe with 200% text at 1280, 390 and 320 px, and with WCAG text spacing at 390 and 320 px.
// In every place it asserts that words wrap only between words, that menus, toasts and tooltips stay 4 px inside the viewport,
// that the switcher keeps its name and a full target, that the Add log form does not overlap, and that the action bar is drawn.
// It also asserts that time tooltips follow scroll and stay open while the pointer moves onto them.
// Run from the task worktree: node {{companion-dir}}/preview-large-text.cjs
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd(), path.resolve(__dirname, '../../..')] }));
const assert = require('node:assert/strict');

const shots = __dirname;
const pageUrl = theme => 'file://' + process.cwd() + '/docs/design/ui-wireframes.html?theme=' + theme + '#wf-actions-menu';
const GAP = 4;
const TEXT_200 = 'html { font-size: 200% !important; }';
const SPACING = '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-block-end: 2em !important; }';

/**
 * List words that wrap across lines where no wrap is needed, under root and in its open popovers.
 * Mirrors T0382's midWordBreaks helper, with one stricter rule: a token that fits on its line never splits,
 * so identifiers such as s-0042 and words such as read-only stay whole.
 * A token wider than its line may break only when it looks like a path or ID, or when the line is at least half the viewport.
 */
function midWordBreaks(page, selector) {
    return page.evaluate(rootSelector => {
        const element = document.querySelector(rootSelector);
        const hidden = node => {
            for (let current = node; current && current !== element.parentElement; current = current.parentElement) {
                const box = current.getBoundingClientRect();
                if (box.width <= 1 || box.height <= 1) {
                    return true;
                }
            }
            return false;
        };
        const blockOf = node => {
            let current = node;
            while (current.parentElement && ['inline', 'contents'].includes(getComputedStyle(current).display)) {
                current = current.parentElement;
            }
            return current;
        };
        const contentWidth = node => {
            const style = getComputedStyle(node);
            return node.getBoundingClientRect().width - ['borderLeftWidth', 'borderRightWidth', 'paddingLeft', 'paddingRight']
                .reduce((sum, property) => sum + Number.parseFloat(style[property]), 0);
        };
        const measure = (text, start, length) => {
            const range = document.createRange();
            range.setStart(text, start);
            range.setEnd(text, start + length);
            const rects = [...range.getClientRects()].filter(rect => rect.width > 0).sort((first, second) => first.top - second.top);
            return {
                lines: rects.filter((rect, index) => index === 0 || rect.top - rects[index - 1].top > rects[index - 1].height / 2).length,
                width: rects.reduce((sum, rect) => sum + rect.width, 0)
            };
        };
        const broken = [];
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        for (let text = walker.nextNode(); text; text = walker.nextNode()) {
            const parent = text.parentElement;
            if (!parent || parent.closest('script, style, template, noscript, option, svg') || hidden(parent)) {
                continue;
            }
            const line = contentWidth(blockOf(parent));
            for (const token of text.data.matchAll(/\S+/gu)) {
                const whole = measure(text, token.index, token[0].length);
                if (whole.lines < 2) {
                    continue;
                }
                const pathLike = /[./_@:\\#?=&\d]/u.test(token[0]);
                if (whole.width > line - 1 && (pathLike || line >= innerWidth / 2)) {
                    continue;
                }
                broken.push({
                    word: token[0],
                    element: `${parent.localName}${[...parent.classList].map(name => `.${name}`).join('')}`,
                    text: parent.textContent.trim().replace(/\s+/gu, ' ').slice(0, 60),
                    size: `${Math.round(whole.width)} px token on a ${Math.round(line)} px line`
                });
            }
        }
        return broken;
    }, selector);
}

/** Return the boxes of the open popovers under the screen that leave the viewport's 4 px margin. */
function popoversOutside(page) {
    return page.evaluate(gap => [...document.querySelectorAll('#wf-actions-menu :popover-open, #wf-actions-menu .toast')].flatMap(node => {
        const r = node.getBoundingClientRect();
        const inside = r.left >= gap - 0.5 && r.right <= innerWidth - gap + 0.5 && r.top >= -0.5 && r.bottom <= innerHeight + 0.5;
        const fits = node.scrollWidth <= node.clientWidth + 0.5;
        return inside && fits ? [] : [{ node: node.id || node.className, left: r.left, right: r.right, top: r.top, bottom: r.bottom,
            scrollWidth: node.scrollWidth, clientWidth: node.clientWidth, view: innerWidth }];
    }), GAP);
}

/** Open a menu from its trigger and return the menu and trigger boxes. */
async function openMenu(page, trigger) {
    const id = await trigger.getAttribute('popovertarget');
    await trigger.click();
    await page.waitForFunction(menuId => document.getElementById(menuId).contains(document.activeElement), id);
    return page.evaluate(menuId => {
        const box = node => node.getBoundingClientRect().toJSON();
        return { id: menuId, menu: box(document.getElementById(menuId)), button: box(document.querySelector(`[popovertarget="${menuId}"]`)), view: innerWidth };
    }, id);
}

async function closeMenu(page, id) {
    await page.keyboard.press('Escape');
    await page.waitForFunction(menuId => !document.getElementById(menuId).matches(':popover-open'), id);
}

/** Assert a menu opens 4 px below its button, end-aligned unless the viewport clamps it, and 4 px inside the viewport. */
function assertMenu(m, label) {
    const where = JSON.stringify(m);
    assert.ok(Math.abs(m.menu.top - (m.button.bottom + GAP)) < 0.5 || Math.abs(m.menu.bottom - (m.button.top - GAP)) < 0.5, `${label} 4 px from its button: ${where}`);
    assert.ok(m.menu.left >= GAP - 0.5 && m.menu.right <= m.view - GAP + 0.5, `${label} 4 px inside: ${where}`);
    assert.ok(Math.abs(m.menu.right - m.button.right) < 0.5 || Math.abs(m.menu.left - GAP) < 0.5, `${label} end-aligned or clamped: ${where}`);
}

let escapingText;

(async () => {
    ({ escapingText } = await import(pathToFileURL(path.resolve('tests/e2e/gallery-helpers.js')).href));
    const browser = await chromium.launch();
    const report = [];
    const failures = [];
    const check = (label, fn) => {
        try {
            fn();
        }
        catch (error) {
            failures.push(`${label}: ${error.message}`);
        }
    };
    try {
        const runs = [
            ...[1280, 390, 320].map(width => ({ width, mode: 'text200', css: TEXT_200 })),
            ...[390, 320].map(width => ({ width, mode: 'spacing', css: SPACING }))
        ];
        for (const { width, mode, css } of runs) {
            const page = await browser.newPage({ viewport: { width, height: 800 }, timezoneId: 'Europe/Brussels' });
            const errors = [];
            page.on('pageerror', e => errors.push(e.message));
            page.on('console', msg => { if (msg.type() === 'error') { errors.push(msg.text()); } });
            const label = where => `${width} ${mode} ${where}`;
            const shot = name => page.screenshot({ path: path.join(shots, `wireframe-${mode}-${name}-${width}.png`) });
            const screen = page.locator('#wf-actions-menu');
            const radio = (name, value) => screen.locator(`input[name="wf-actions-menu-${name}"][value="${value}"]`);
            const top = () => page.evaluate(() => document.querySelector('.wf-actions-menu-frame').scrollIntoView({ block: 'start' }));
            const breaks = async where => {
                const found = await midWordBreaks(page, '#wf-actions-menu');
                check(label(`${where} breaks`), () => assert.deepEqual(found, []));
                // T0382's probe: no text escapes its box, in the screen and its open popovers.
                const escaped = await escapingText(screen);
                check(label(`${where} escapes`), () => assert.deepEqual(escaped, []));
            };
            await page.goto(pageUrl('light'));
            await page.addStyleTag({ content: css });
            await top();
            const actions = screen.getByRole('button', { name: 'Actions', exact: true });

            // Top bar: the switcher keeps its name and a full target.
            const switcher = await page.evaluate(() => {
                const button = document.querySelector('[popovertarget="wf-actions-menu-projects"]');
                const name = button.querySelector('.wf-actions-menu-project');
                const target = parseFloat(getComputedStyle(button).minBlockSize);
                return { button: button.getBoundingClientRect().width, name: name.getBoundingClientRect().width, nameText: name.scrollWidth, target };
            });
            check(label('switcher'), () => {
                assert.ok(switcher.name >= switcher.nameText - 0.5, `name shown whole: ${JSON.stringify(switcher)}`);
                assert.ok(switcher.button >= switcher.target - 0.5, `button at least one target wide: ${JSON.stringify(switcher)}`);
            });
            let m = await openMenu(page, screen.locator('[popovertarget="wf-actions-menu-projects"]'));
            check(label('switcher menu'), () => assert.deepEqual(m.menu.left >= GAP - 0.5 && m.menu.right <= width - GAP + 0.5, true, JSON.stringify(m)));
            await breaks('switcher menu');
            await shot('switcher');
            await closeMenu(page, m.id);

            for (const place of ['sessions', 'log', 'task', 'portal']) {
                if (!(await radio('place', place).count())) {
                    failures.push(label(`${place}: no such place`));
                    continue;
                }
                await radio('place', place).check();
                await top();
                await breaks(place);
                // Nothing in the screen reaches past the viewport, except inside a scroller such as the tab list.
                const overflow = await page.evaluate(() => [...document.querySelectorAll('#wf-actions-menu *')].filter(node => {
                    const r = node.getBoundingClientRect();
                    if (r.width === 0 || r.right <= innerWidth + 0.5) {
                        return false;
                    }
                    for (let up = node.parentElement; up && up.id !== 'wf-actions-menu'; up = up.parentElement) {
                        if (['auto', 'scroll', 'hidden'].includes(getComputedStyle(up).overflowX)) {
                            return false;
                        }
                    }
                    return true;
                }).map(node => `${node.localName}.${node.className} ${Math.round(node.getBoundingClientRect().right)}`));
                check(label(`${place} overflow`), () => assert.deepEqual(overflow, []));
                await shot(place);
                m = await openMenu(page, actions);
                check(label(`${place} actions`), () => assertMenu(m, place));
                const outside = await popoversOutside(page);
                check(label(`${place} actions inside`), () => assert.deepEqual(outside, []));
                await breaks(`${place} actions`);
                report.push({ width, mode, where: `${place} actions`, menu: m.menu, button: m.button });
                await shot(`${place}-actions`);
                await closeMenu(page, m.id);
            }

            // The task tab's Add log form never overlaps its field and button.
            await radio('place', 'task').check();
            const overlap = await page.evaluate(() => {
                const input = document.querySelector('#wf-actions-menu-log-text').getBoundingClientRect();
                const button = document.querySelector('.wf-actions-menu-add-log > .button').getBoundingClientRect();
                return input.right > button.left + 0.5 && input.bottom > button.top + 0.5 && button.bottom > input.top + 0.5;
            });
            check(label('add log overlap'), () => assert.equal(overlap, false));

            // The portal place draws the action bar: one reasoned visible action as a button, a footer, the rest in the menu.
            const portal = await radio('place', 'portal').count() > 0;
            if (!portal) {
                failures.push(label('action bar: not drawn'));
            }
            else {
            await radio('place', 'portal').check();
            await top();
            const bar = screen.locator('.app__action-bar');
            assert.deepEqual(await bar.getByRole('button').allInnerTexts(), ['Publish'], label('bar buttons'));
            assert.ok(await bar.getByText('Placeholder footer of a sample portal.').isVisible(), label('bar footer'));
            m = await openMenu(page, actions);
            const menuItems = await screen.locator('#wf-actions-menu-actions [role="menuitem"] > span:first-child').allInnerTexts();
            assert.deepEqual(menuItems, ['Publish', 'Calendar', 'Download summary', 'Archive'], label('portal menu'));
            assert.equal(await screen.getByRole('menuitem', { name: 'Archive', exact: true }).getAttribute('aria-disabled'), 'true');
            await closeMenu(page, m.id);
            await screen.getByRole('button', { name: 'Notes', exact: true }).click();
            assert.equal(await bar.getByRole('button').count(), 0, label('notes bar has no buttons'));
            assert.ok(await bar.getByText('Placeholder footer of a sample portal.').isVisible(), label('notes footer'));
            await shot('portal-notes');
            m = await openMenu(page, actions);
            assert.deepEqual(await screen.locator('#wf-actions-menu-actions [role="menuitem"] > span:first-child').allInnerTexts(), ['Archive notes'], label('notes menu'));
            await closeMenu(page, m.id);
            }

            // Sessions: each card's date and time stay whole, and the Sort by select shows its option without clipping.
            await radio('place', 'sessions').check();
            await top();
            const sessions = await page.evaluate(() => {
                const lines = node => new Set([...node.getClientRects()].filter(rect => rect.width > 0).map(rect => Math.round(rect.top))).size;
                // Every date or time token in a card, measured on its text, whatever elements wrap it.
                const parts = [...document.querySelectorAll('.wf-actions-menu-cards time')].filter(node => node.getClientRects().length).flatMap(time => {
                    const walker = document.createTreeWalker(time, NodeFilter.SHOW_TEXT);
                    const ranges = [];
                    for (let text = walker.nextNode(); text; text = walker.nextNode()) {
                        for (const token of text.data.matchAll(/\S+/gu)) {
                            const range = document.createRange();
                            range.setStart(text, token.index);
                            range.setEnd(text, token.index + token[0].length);
                            ranges.push(Object.assign(range, { textContent: token[0] }));
                        }
                    }
                    return ranges;
                });
                // The chosen option either fits the select's content box on one line, or the select grows to wrap it.
                const select = document.querySelector('#wf-actions-menu-sort-by');
                let select_ = null;
                if (select.getClientRects().length) {
                    const style = getComputedStyle(select);
                    const probe = document.createElement('span');
                    probe.style.cssText = `position: absolute; white-space: nowrap; font: ${style.font}; letter-spacing: ${style.letterSpacing}; word-spacing: ${style.wordSpacing}`;
                    probe.textContent = select.selectedOptions[0].textContent;
                    document.body.append(probe);
                    const need = probe.getBoundingClientRect().width;
                    probe.remove();
                    const room = select.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
                    const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2;
                    const contentHeight = select.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
                    select_ = { need, room, lines: Math.round(contentHeight / lineHeight), wrapped: need <= room + 0.5 || contentHeight >= lineHeight * Math.ceil(need / room) - 1 };
                }
                return { split: [...new Set(parts.filter(node => lines(node) > 1).map(node => node.textContent))], select: select_ };
            });
            check(label('dates whole'), () => assert.deepEqual(sessions.split, []));
            check(label('sort select fits'), () => assert.ok(!sessions.select || sessions.select.wrapped, JSON.stringify(sessions.select)));
            await shot('sessions');

            // Sessions: the row menu flips or drops inside the viewport; a time tooltip follows scroll and is hoverable.
            await radio('place', 'sessions').check();
            await top();
            const rowButton = screen.getByRole('button', { name: 'Actions for session s-0041' }).locator('visible=true');
            await rowButton.evaluate(node => node.scrollIntoView({ block: 'center' }));
            m = await openMenu(page, rowButton);
            check(label('row menu'), () => assertMenu(m, 'row menu'));
            const rowOutside = await popoversOutside(page);
            check(label('row menu popovers'), () => assert.deepEqual(rowOutside, []));
            await breaks('row menu');
            await shot('row-menu');
            await closeMenu(page, m.id);

            const time = screen.locator('time[datetime="2026-12-22T10:00:00.000Z"]').locator('visible=true').first();
            await time.evaluate(node => node.scrollIntoView({ block: 'center' }));
            await time.focus();
            const tipId = (await time.getAttribute('aria-describedby')).split(' ').at(-1);
            await page.waitForFunction(id => document.getElementById(id).matches(':popover-open'), tipId);
            const tipBox = () => page.evaluate(id => document.getElementById(id).getBoundingClientRect().toJSON(), tipId);
            const timeBox = () => time.evaluate(node => node.getBoundingClientRect().toJSON());
            const before = { tip: await tipBox(), time: await timeBox() };
            await page.evaluate(() => scrollBy(0, 60));
            await page.waitForTimeout(100);
            const after = { tip: await tipBox(), time: await timeBox() };
            check(label('tooltip follows scroll'), () => assert.ok(Math.abs((after.tip.top - after.time.top) - (before.tip.top - before.time.top)) < 1, JSON.stringify({ before, after })));
            // Move from the time onto its tooltip: it stays open, as WCAG 1.4.13 asks.
            await page.evaluate(() => document.activeElement.blur());
            await time.hover();
            await page.waitForFunction(id => document.getElementById(id).matches(':popover-open'), tipId);
            const box = await tipBox();
            await page.mouse.move(box.left + box.width / 2, box.top + box.height / 2, { steps: 4 });
            await page.waitForTimeout(400);
            const stillOpen = await page.evaluate(id => document.getElementById(id).matches(':popover-open'), tipId);
            check(label('tooltip hoverable'), () => assert.equal(stillOpen, true));
            const tipOutside = await popoversOutside(page);
            check(label('tooltip inside'), () => assert.deepEqual(tipOutside, []));
            await breaks('tooltip');
            await shot('tooltip');
            await page.mouse.move(0, 0);

            // A failed download's toast keeps its text, file name and Try again inside the viewport.
            await radio('outcome', 'fail').check();
            await radio('place', 'log').check();
            await top();
            await openMenu(page, actions);
            await screen.getByRole('menuitem', { name: 'Download raw' }).click();
            const failed = screen.locator('.toast', { hasText: 'Could not download' });
            await failed.waitFor({ timeout: 15000 });
            const toastOutside = await popoversOutside(page);
            check(label('toast inside'), () => assert.deepEqual(toastOutside, []));
            const fit = await failed.evaluate(node => {
                const button = node.querySelector('button').getBoundingClientRect();
                const box = node.getBoundingClientRect();
                return { inside: button.left >= box.left - 0.5 && button.right <= box.right + 0.5, buttonFits: node.querySelector('button').scrollWidth <= node.querySelector('button').clientWidth };
            });
            check(label('toast button'), () => assert.deepEqual(fit, { inside: true, buttonFits: true }));
            await breaks('toast');
            await shot('failed');
            check(label('errors'), () => assert.deepEqual(errors, []));
            console.log(label('done'));
            await page.close();
        }
        for (const r of report) {
            console.log(`${r.width} ${r.mode} ${r.where}: button x ${r.button.left.toFixed(1)}-${r.button.right.toFixed(1)}, bottom ${r.button.bottom.toFixed(1)}; `
                + `menu x ${r.menu.left.toFixed(1)}-${r.menu.right.toFixed(1)}, top ${r.menu.top.toFixed(1)}`);
        }
    }
    finally {
        await browser.close();
    }
    if (failures.length) {
        console.error(failures.join('\n'));
        process.exit(1);
    }
    console.log('all large-text checks passed');
})().catch(error => {
    console.error(error);
    process.exit(1);
});
