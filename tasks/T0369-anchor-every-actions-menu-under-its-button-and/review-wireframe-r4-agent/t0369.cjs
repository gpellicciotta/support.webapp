const { chromium } = require('/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/playwright');
const H = require('./helpers.cjs');
const fs = require('fs');
const WT = process.argv[2], OUT = process.argv[3], TZ = 'America/New_York';
fs.mkdirSync(OUT, { recursive: true });
const report = { tz: TZ, runs: [] };
const S = '#wf-actions-menu';
(async () => {
  const browser = await chromium.launch();
  const errors = [];
  async function newPage(width, height = 844, opts = {}) {
    const ctx = await browser.newContext({ viewport: { width, height }, timezoneId: TZ, acceptDownloads: true, ...opts });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(`${width}: pageerror ${e.message}`));
    page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`${width}: console ${m.type()} ${m.text()}`); });
    page.on('requestfailed', r => errors.push(`${width}: failed ${r.url()}`));
    await page.addInitScript(H.inPage);
    return { ctx, page };
  }
  const go = async (page, theme) => { await page.goto(`file://${WT}/docs/design/ui-wireframes.html?theme=${theme}#wf-actions-menu`); await page.waitForTimeout(150); };
  const radio = (page, name, value) => page.locator(`${S} input[name="wf-actions-menu-${name}"][value="${value}"]`).check();
  const menuState = (page, btnSel) => page.evaluate(sel => { const b = document.querySelector(sel); const m = document.getElementById(b.getAttribute('popovertarget')); return { open: m.matches(':popover-open'), exp: b.getAttribute('aria-expanded'), btn: __rev.rect(b), menu: __rev.rect(m), vw: innerWidth, vh: innerHeight, sw: m.scrollWidth, cw: m.clientWidth, focus: document.activeElement.textContent.trim().slice(0, 40), items: [...m.querySelectorAll('[role^=menuitem]')].map(i => ({ t: i.textContent.trim(), dis: i.getAttribute('aria-disabled'), desc: i.getAttribute('aria-describedby') && document.getElementById(i.getAttribute('aria-describedby')).textContent, h: Math.round(i.getBoundingClientRect().height), hintC: i.querySelector('.menu__hint') ? __rev.contrast(i.querySelector('.menu__hint')) : null, labelC: __rev.contrast(i) })) }; }, btnSel);
  for (const width of [1280, 390, 360, 320]) for (const theme of ['light', 'dark']) {
    const { ctx, page } = await newPage(width);
    await go(page, theme);
    const run = { width, theme };
    const sec = page.locator(S);
    const place = async name => { await radio(page, 'place', name); await page.waitForTimeout(80); };
    for (const pl of ['sessions', 'log', 'task']) {
      await place(pl);
      run[pl] = {
        scroll: await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
        breaks: await page.evaluate(s => __rev.wordBreaks(document.querySelector(s)), S),
        overlaps: await page.evaluate(s => __rev.overlaps(document.querySelector(s)), S),
        small: await page.evaluate(s => __rev.smallTargets(document.querySelector(s + ' .wf-actions-menu-frame')), S),
        outside: await page.evaluate(s => __rev.outside(document.querySelector(s)), S)
      };
      await sec.screenshot({ path: `${OUT}/${pl}-${width}-${theme}.png` });
      // Actions menu
      const ab = `${S} [popovertarget="wf-actions-menu-actions"]`;
      await page.locator(ab).click(); await page.waitForTimeout(80);
      run[pl].actions = await menuState(page, ab);
      await page.screenshot({ path: `${OUT}/actions-${pl}-${width}-${theme}.png` });
      const keys = [];
      for (const k of ['ArrowDown', 'End', 'Home', 'ArrowUp']) { await page.keyboard.press(k); keys.push(await page.evaluate(() => document.activeElement.textContent.trim().slice(0, 25))); }
      await page.keyboard.press('Escape'); await page.waitForTimeout(50);
      keys.push('esc->' + await page.evaluate(() => (document.activeElement.getAttribute('aria-label') || '') + ' exp=' + document.activeElement.getAttribute('aria-expanded')));
      run[pl].keys = keys;
    }
    // Reader realm
    await radio(page, 'realm', 'reader');
    for (const pl of ['log', 'task']) {
      await place(pl);
      const ab = `${S} [popovertarget="wf-actions-menu-actions"]`;
      await page.locator(ab).click(); await page.waitForTimeout(80);
      run['reader-' + pl] = await menuState(page, ab);
      // Activate a disabled item: should do nothing
      const before = await page.locator(`${S} .wireframe-log`).textContent();
      await page.keyboard.press('End'); await page.keyboard.press('Enter'); await page.waitForTimeout(60);
      run['reader-' + pl].afterEnterOnLast = { open: (await menuState(page, ab)).open, log: await page.locator(`${S} .wireframe-log`).textContent(), before };
      await page.keyboard.press('Escape');
    }
    await radio(page, 'realm', 'operator');
    // Row menus: first and bottom row
    await place('sessions');
    const rowSel = width >= 800 ? `${S} .wf-actions-menu-table tbody tr` : `${S} .wf-actions-menu-cards > li`;
    const lastBtnSel = `${rowSel}:last-child button.icon-button`;
    await page.locator(lastBtnSel).evaluate(b => { const r = b.getBoundingClientRect(); scrollBy(0, r.bottom - innerHeight + 6); });
    await page.waitForTimeout(80);
    await page.locator(lastBtnSel).click(); await page.waitForTimeout(80);
    run.bottomRow = await menuState(page, lastBtnSel);
    await page.screenshot({ path: `${OUT}/bottom-row-${width}-${theme}.png` });
    await page.mouse.move(width / 2, 300); await page.mouse.wheel(0, -150); await page.waitForTimeout(200);
    run.bottomRowScrolled = await menuState(page, lastBtnSel);
    await page.keyboard.press('Escape');
    // Switcher and account
    await page.evaluate(() => scrollTo(0, 0));
    for (const [nm, sel] of [['switcher', `${S} .wf-actions-menu-switcher`], ['account', `${S} .account-menu__button`]]) {
      await page.locator(sel).scrollIntoViewIfNeeded(); await page.locator(sel).click(); await page.waitForTimeout(80);
      run[nm] = await menuState(page, sel);
      await page.keyboard.press('Escape'); await page.waitForTimeout(50);
    }
    // Toggle click on ⋯
    const ab = `${S} [popovertarget="wf-actions-menu-actions"]`;
    await page.locator(ab).click(); await page.waitForTimeout(80); await page.locator(ab).click(); await page.waitForTimeout(80);
    run.toggleClickClosed = !(await menuState(page, ab)).open;
    // Time tooltip
    const tsel = width >= 800 ? `${S} .wf-actions-menu-table time` : `${S} .wf-actions-menu-cards time`;
    const time = page.locator(tsel).first();
    await time.scrollIntoViewIfNeeded(); await time.hover(); await page.waitForTimeout(80);
    run.tip = await page.evaluate(sel => { const t = document.querySelector(sel); const id = t.getAttribute('aria-describedby'); const tip = id && document.getElementById(id); return tip ? { text: t.textContent, tip: tip.textContent, open: tip.matches(':popover-open'), t: __rev.rect(t), r: __rev.rect(tip), sw: tip.scrollWidth, cw: tip.clientWidth, c: __rev.contrast(tip) } : 'no tooltip'; }, tsel);
    await page.screenshot({ path: `${OUT}/tooltip-${width}-${theme}.png` });
    const tb = await page.evaluate(sel => { const t = document.querySelector(sel); const r = document.getElementById(t.getAttribute('aria-describedby')).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, tsel);
    await page.mouse.move(tb.x, tb.y, { steps: 4 }); await page.waitForTimeout(200);
    run.tipHoverable = await page.evaluate(sel => document.getElementById(document.querySelector(sel).getAttribute('aria-describedby')).matches(':popover-open'), tsel);
    await page.mouse.move(1, 1); await page.waitForTimeout(100);
    await time.focus(); await page.waitForTimeout(60);
    await page.mouse.wheel(0, 120); await page.waitForTimeout(200);
    run.tipScrolled = await page.evaluate(sel => { const t = document.querySelector(sel); const tip = document.getElementById(t.getAttribute('aria-describedby')); return { open: tip.matches(':popover-open'), t: __rev.rect(t), r: __rev.rect(tip) }; }, tsel);
    await page.keyboard.press('Escape');
    run.timeTabStops = await page.evaluate(s => [...document.querySelectorAll(s + ' time[tabindex="0"]')].filter(__rev.visible).length, S);
    // Sort
    if (width < 800) {
      run.sortOptions = await page.evaluate(s => [...document.querySelectorAll(s + ' #wf-actions-menu-sort-by option')].map(o => o.textContent), S);
      run.sortVisible = await page.locator(`${S} #wf-actions-menu-sort-by`).isVisible();
    }
    else {
      const sb = page.locator(`${S} .wf-actions-menu-sort-button`, { hasText: 'Session' });
      const seq = [];
      for (let i = 0; i < 3; i++) { await sb.click(); seq.push(await page.evaluate(s => { const th = document.querySelector(s + ' th[aria-sort]'); return th.textContent + ':' + th.getAttribute('aria-sort'); }, S)); }
      run.sortSeq = seq;
    }
    // Log mode tooltips and Raw for readers
    await place('log');
    const live = page.locator(`${S} .wf-actions-menu-live`);
    await live.focus(); await page.waitForTimeout(60);
    run.liveTip = await page.evaluate(s => { const l = document.querySelector(s + ' .wf-actions-menu-live'); const ids = (l.getAttribute('aria-describedby') || '').split(' '); const tip = document.getElementById(ids.at(-1)); return tip && { open: tip.matches(':popover-open'), r: __rev.rect(tip), lbl: __rev.rect(l.closest('label')), text: tip.textContent }; }, S);
    await page.keyboard.press('Escape');
    // Downloads: fail at this width
    await radio(page, 'outcome', 'fail');
    await page.locator(ab).click(); await page.waitForTimeout(60);
    await page.getByRole('menuitem', { name: 'Download raw' }).click();
    await page.waitForSelector(`${S} .wf-actions-menu-toasts .toast button`, { timeout: 8000 }).catch(() => {});
    run.failToast = await page.evaluate(s => { const t = document.querySelector(s + ' .wf-actions-menu-toasts .toast'); if (!t) return 'no toast'; const btn = t.querySelector('button'); if (!btn) return 'no button: ' + t.textContent; const file = t.querySelector('.wf-actions-menu-file'); return { toast: __rev.rect(t), sw: t.scrollWidth, cw: t.clientWidth, btn: __rev.rect(btn), btnSw: btn.scrollWidth, btnCw: btn.clientWidth, fileLines: [...new Set([...file.getClientRects()].map(r => Math.round(r.top)))].length, text: t.textContent }; }, S);
    await page.screenshot({ path: `${OUT}/failed-${width}-${theme}.png` });
    report.runs.push(run);
    await ctx.close();
  }
  for (const width of [390, 320, 1280]) for (const mode of ['text200', 'spacing']) {
    if (width === 1280 && mode === 'spacing') continue;
    const { ctx, page } = await newPage(width, width === 320 ? 640 : 844);
    await go(page, 'light');
    if (mode === 'text200') await H.text200(page); else await page.addStyleTag({ content: H.spacingCss });
    await page.waitForTimeout(200);
    const run = { width, mode };
    for (const pl of ['sessions', 'log', 'task']) {
      await radio(page, 'place', pl); await page.waitForTimeout(80);
      run[pl] = {
        scroll: await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
        breaks: await page.evaluate(s => __rev.wordBreaks(document.querySelector(s)), S),
        overlaps: await page.evaluate(s => __rev.overlaps(document.querySelector(s)), S),
        outside: await page.evaluate(s => __rev.outside(document.querySelector(s)), S),
        clipped: await page.evaluate(s => __rev.clipped(document.querySelector(s)), S)
      };
      await page.locator(S).screenshot({ path: `${OUT}/${mode}-${pl}-${width}.png` });
      const ab = `${S} [popovertarget="wf-actions-menu-actions"]`;
      await page.locator(ab).scrollIntoViewIfNeeded(); await page.locator(ab).click(); await page.waitForTimeout(80);
      run[pl].actions = await menuState(page, ab);
      await page.screenshot({ path: `${OUT}/${mode}-actions-${pl}-${width}.png` });
      await page.keyboard.press('Escape');
    }
    await radio(page, 'place', 'sessions'); await page.waitForTimeout(80);
    const rowSel = width >= 1600 ? 'x' : (await page.locator(`${S} .wf-actions-menu-cards`).isVisible() ? `${S} .wf-actions-menu-cards > li` : `${S} .wf-actions-menu-table tbody tr`);
    const b1 = `${rowSel}:first-child button.icon-button`;
    await page.locator(b1).scrollIntoViewIfNeeded(); await page.locator(b1).click(); await page.waitForTimeout(80);
    run.rowMenu = await menuState(page, b1);
    await page.screenshot({ path: `${OUT}/${mode}-row-menu-${width}.png` });
    await page.keyboard.press('Escape');
    const time = page.locator(`${rowSel}:first-child time`);
    await time.focus(); await page.waitForTimeout(60);
    run.tip = await page.evaluate(sel => { const t = document.querySelector(sel); const tip = document.getElementById(t.getAttribute('aria-describedby')); return { r: __rev.rect(tip), sw: tip.scrollWidth, cw: tip.clientWidth, vw: innerWidth, lines: Math.round(tip.getBoundingClientRect().height) }; }, `${rowSel}:first-child time`);
    await page.screenshot({ path: `${OUT}/${mode}-tooltip-${width}.png` });
    report.runs.push(run);
    await ctx.close();
  }
  report.errors = errors;
  fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 1));
  await browser.close();
  console.log('done', errors.length);
})().catch(e => { console.error(e); process.exit(1); });
