// Reviewer probe for the T0369 round 2 wireframe. Run: node probe.cjs <worktree>
const path = require('node:path');
const worktree = process.argv[2];
const { chromium } = require(require.resolve('playwright', { paths: [worktree] }));
const out = __dirname;
const url = (theme, q = '') => 'file://' + worktree + '/docs/design/ui-wireframes.html?theme=' + theme + q + '#actions-menu';
const r = x => Math.round(x * 10) / 10;
const box = (page, sel) => page.evaluate(s => { const b = document.querySelector(s).getBoundingClientRect(); return { top: b.top, bottom: b.bottom, left: b.left, right: b.right, w: b.width, h: b.height }; }, sel);
const active = page => page.evaluate(() => { const a = document.activeElement; return a === document.body ? 'BODY' : (a.getAttribute('aria-label') || a.textContent.trim().replace(/\s+/g, ' ')); });

async function openMeasure(page, trigger, menuId, how = 'click') {
    await page.evaluate(id => {
        window.ff = null;
        document.addEventListener('click', () => requestAnimationFrame(() => { const b = document.getElementById(id).getBoundingClientRect(); window.ff = { top: b.top, left: b.left }; }), { once: true, capture: true });
    }, menuId);
    if (how === 'click') { await page.click(trigger); }
    else { await page.focus(trigger); await page.keyboard.press(how); }
    await page.waitForTimeout(150);
    return page.evaluate(([t, id]) => {
        const m = document.getElementById(id).getBoundingClientRect();
        const b = document.querySelector(t).getBoundingClientRect();
        return { open: document.getElementById(id).matches(':popover-open'), m: { top: m.top, bottom: m.bottom, left: m.left, right: m.right, h: m.height }, b: { top: b.top, bottom: b.bottom, left: b.left, right: b.right }, vw: innerWidth, vh: innerHeight, ff: window.ff, scrollable: document.getElementById(id).scrollHeight > document.getElementById(id).clientHeight };
    }, [trigger, menuId]);
}

(async () => {
    const browser = await chromium.launch();
    const log = [];
    const say = (...a) => { const line = a.join(' '); log.push(line); console.log(line); };
    for (const width of [1280, 390, 320]) {
        for (const theme of ['light', 'dark']) {
            const tag = `${width} ${theme}`;
            const page = await browser.newPage({ viewport: { width, height: 700 }, acceptDownloads: true });
            const errors = [];
            page.on('pageerror', e => errors.push('pageerror ' + e.message));
            page.on('requestfailed', q => errors.push('failed ' + q.url()));
            page.on('console', m => { if (m.type() === 'error') { errors.push('console ' + m.text()); } });
            await page.goto(url(theme, '&outcome=fast'));
            say(tag, 'scrollWidth', await page.evaluate(() => document.documentElement.scrollWidth));

            // Targets: switcher, Actions, row buttons, menu items, pager buttons, toast action.
            const targets = await page.evaluate(() => [...document.querySelectorAll('#actions-menu button, #actions-menu input, #actions-menu label.segmented__option, #actions-menu .switch')].filter(n => n.getClientRects().length).map(n => { const b = n.getBoundingClientRect(); return { n: (n.getAttribute('aria-label') || n.textContent.trim()).slice(0, 20), w: Math.round(b.width), h: Math.round(b.height) }; }).filter(t => t.w < 44 || t.h < 44));
            say(tag, 'small targets', JSON.stringify(targets.filter((t, i, a) => a.findIndex(x => x.n === t.n) === i).slice(0, 8)));

            // Switcher: start-aligned, 4 px below.
            let s = await openMeasure(page, '.wf-switcher', 'wf-projects');
            say(tag, 'switcher', JSON.stringify({ gap: r(s.m.top - s.b.bottom), startDiff: r(s.m.left - s.b.left), ff: s.ff && r(s.ff.top - s.m.top) }));
            // Click the trigger again: does it close or reopen?
            await page.click('.wf-switcher');
            await page.waitForTimeout(100);
            say(tag, 'switcher re-click open?', await page.evaluate(() => document.getElementById('wf-projects').matches(':popover-open')));
            if (width === 390) { await page.screenshot({ path: path.join(out, `switcher-${width}-${theme}.png`) }); }
            await page.keyboard.press('Escape');

            // Actions by keyboard.
            s = await openMeasure(page, '[aria-label="Actions"]', 'wf-actions', 'Enter');
            say(tag, 'actions', JSON.stringify({ open: s.open, gap: r(s.m.top - s.b.bottom), endDiff: r(s.m.right - s.b.right), inside: s.m.left >= 4 && s.m.right <= s.vw - 4 }));
            const seq = [await active(page)];
            for (const k of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'End', 'Home', 'd', 'd', 'c']) { await page.keyboard.press(k); seq.push(k + '>' + await active(page)); }
            say(tag, 'keys', seq.join(' | '));
            await page.keyboard.press('Tab');
            say(tag, 'Tab in menu: open?', await page.evaluate(() => document.getElementById('wf-actions').matches(':popover-open')), 'focus', await active(page));
            await page.keyboard.press('Escape');
            await page.evaluate(() => document.getElementById('wf-actions').matches(':popover-open') && document.getElementById('wf-actions').hidePopover());

            // Fast download: file name, toast, focus after.
            await page.click('[aria-label="Actions"]');
            const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 3000 }).catch(() => null), page.click('#wf-actions [data-wf-download="formatted"]')]);
            await page.waitForTimeout(100);
            say(tag, 'fast download', dl && dl.suggestedFilename(), 'toast:', await page.locator('#wf-toasts').innerText(), 'focus:', await active(page));

            // Row menu download for session 3: which file name?
            await page.evaluate(() => document.querySelector('[popovertarget="wf-run-3"]').scrollIntoView({ block: 'center' }));
            await page.click('[popovertarget="wf-run-3"]');
            const [dl3] = await Promise.all([page.waitForEvent('download', { timeout: 3000 }).catch(() => null), page.click('#wf-run-3 [data-wf-download="raw"]')]);
            say(tag, 'session 3 raw file', dl3 && dl3.suggestedFilename());

            // Slow download, then reopen menu while pending; start a second download.
            await page.selectOption('#wireframe-outcome', 'slow');
            await page.evaluate(() => scrollTo(0, 0));
            await page.click('[aria-label="Actions"]');
            await page.click('#wf-actions [data-wf-download="raw"]');
            await page.waitForTimeout(600);
            const toast1 = await page.locator('#wf-toasts').innerText();
            await page.click('[aria-label="Actions"]');
            await page.waitForTimeout(100);
            const rawItem = await page.evaluate(() => { const i = document.querySelector('#wf-actions [data-wf-download="raw"]'); return { text: i.textContent.trim().replace(/\s+/g, ' '), ariaDisabled: i.getAttribute('aria-disabled'), h: Math.round(i.getBoundingClientRect().height) }; });
            const rowRaw = await page.evaluate(() => document.querySelector('#wf-run-5 [data-wf-download="raw"]').getAttribute('aria-disabled'));
            if (width !== 1280) { await page.screenshot({ path: path.join(out, `pending-menu-${width}-${theme}.png`) }); }
            await page.click('#wf-actions [data-wf-download="formatted"]');
            await page.waitForTimeout(300);
            const toast2 = await page.locator('#wf-toasts').innerText();
            say(tag, 'pending', JSON.stringify({ toast1, rawItem, rowRawDisabledToo: rowRaw, toastAfterSecond: toast2 }));
            await page.waitForTimeout(2500);

            // Failed download, Try again, focus.
            await page.selectOption('#wireframe-outcome', 'fail');
            await page.click('[aria-label="Actions"]');
            await page.click('#wf-actions [data-wf-download="formatted"]');
            await page.waitForTimeout(1400);
            const failText = await page.locator('#wf-toasts').innerText();
            const toastBox = await box(page, '#wf-toasts .toast');
            const tryBox = await box(page, '#wf-toasts button');
            const toastRole = await page.evaluate(() => document.querySelector('#wf-toasts .toast').getAttribute('role'));
            // Does the toast cover the pager or a row button after scrolling to the bottom?
            await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
            const covered = await page.evaluate(() => { const t = document.querySelector('#wf-toasts .toast').getBoundingClientRect(); return [...document.querySelectorAll('.wf-runs button, .pager button')].filter(b => { const x = b.getBoundingClientRect(); return x.bottom > t.top && x.top < t.bottom && x.right > t.left && x.left < t.right; }).map(b => b.getAttribute('aria-label') || b.textContent.trim()); });
            await page.screenshot({ path: path.join(out, `failed-bottom-${width}-${theme}.png`) });
            await page.focus('#wf-toasts button');
            await page.keyboard.press('Enter');
            await page.waitForTimeout(100);
            say(tag, 'failed', JSON.stringify({ failText, toastRole, toast: { h: r(toastBox.h), w: r(toastBox.w) }, tryAgain: { w: r(tryBox.w), h: r(tryBox.h) }, coveredAtBottom: covered }), 'focus after Try again:', await active(page));
            await page.waitForTimeout(2200);

            // Reader realm: disabled item reachable by keyboard?
            await page.evaluate(() => scrollTo(0, 0));
            await page.selectOption('#wireframe-realm', 'reader');
            await page.focus('[aria-label="Actions"]');
            await page.keyboard.press('Enter');
            await page.waitForTimeout(100);
            const reached = [await active(page)];
            for (let i = 0; i < 4; i++) { await page.keyboard.press('ArrowDown'); reached.push(await active(page)); }
            const raw = await page.evaluate(() => { const i = document.querySelector('#wf-actions [data-wf-download="raw"]'); const h = i.querySelector('.menu__hint'); const cs = getComputedStyle(i); return { name: i.textContent.trim().replace(/\s+/g, ' '), describedby: i.getAttribute('aria-describedby'), color: cs.color, cursor: cs.cursor, hint: h && getComputedStyle(h).color, rawRadioDisabled: document.querySelector('[data-wf-raw-view]').disabled }; });
            await page.hover('#wf-actions [data-wf-download="raw"]', { timeout: 3000 }).catch(e => say(tag, 'hover failed', e.message.split('\n')[0]));
            const hoverBg = await page.evaluate(() => getComputedStyle(document.querySelector('#wf-actions [data-wf-download="raw"]')).backgroundColor);
            if (width !== 390) { await page.screenshot({ path: path.join(out, `reader-${width}-${theme}.png`) }); }
            say(tag, 'reader', 'arrow sequence:', reached.join(' > '), JSON.stringify({ ...raw, hoverBg }));
            await page.keyboard.press('Escape');

            // Bottom row menu.
            await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
            s = await openMeasure(page, '[popovertarget="wf-run-1"]', 'wf-run-1');
            say(tag, 'row 1 bottom', JSON.stringify({ above: s.m.bottom <= s.b.top, gap: r(s.b.top - s.m.bottom), endDiff: r(s.m.right - s.b.right), ff: s.ff && r(s.ff.top - s.m.top) }));
            await page.keyboard.press('Escape');

            // RTL: switcher and Actions mirror?
            await page.evaluate(() => { document.documentElement.dir = 'rtl'; scrollTo(0, 0); });
            s = await openMeasure(page, '.wf-switcher', 'wf-projects');
            const rs = { startDiff: r(s.m.right - s.b.right) };
            await page.keyboard.press('Escape');
            s = await openMeasure(page, '[aria-label="Actions"]', 'wf-actions');
            say(tag, 'rtl', JSON.stringify({ switcherRightDiff: rs.startDiff, actionsLeftDiff: r(s.m.left - s.b.left), inside: s.m.left >= 4 }));
            if (width === 320) { await page.screenshot({ path: path.join(out, `rtl-actions-${width}-${theme}.png`) }); }
            await page.keyboard.press('Escape');
            say(tag, 'errors', JSON.stringify(errors));
            await page.close();
        }
    }
    // Short windows.
    for (const h of [150, 260]) {
        const page = await browser.newPage({ viewport: { width: 390, height: h } });
        await page.goto(url('light'));
        const s = await openMeasure(page, '[aria-label="Actions"]', 'wf-actions');
        say(h + 'px tall', JSON.stringify({ top: r(s.m.top), bottom: r(s.m.bottom), h: r(s.m.h), vh: s.vh, scrollable: s.scrollable, gap: r(s.m.top - s.b.bottom) }));
        await page.screenshot({ path: path.join(out, `short-${h}-light.png`) });
        await page.close();
    }
    await browser.close();
    require('node:fs').writeFileSync(path.join(out, 'probe-output.txt'), log.join('\n') + '\n');
})();
