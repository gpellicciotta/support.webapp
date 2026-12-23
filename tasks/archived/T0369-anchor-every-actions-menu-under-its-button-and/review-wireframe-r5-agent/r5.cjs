// Round 5 agent review of #wf-actions-menu: every place, menu, tooltip and toast at each width and text mode.
const { chromium } = require('/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/playwright');
const H = require('./helpers.cjs');
const fs = require('fs');
const WT = process.argv[2], OUT = process.argv[3], TZ = 'America/New_York';
const ONLY = process.argv[4] || 'all';
fs.mkdirSync(OUT, { recursive: true });
const report = { tz: TZ, runs: [] };
const S = '#wf-actions-menu';
const AB = `${S} [popovertarget="wf-actions-menu-actions"]`;
(async () => {
  const browser = await chromium.launch();
  const errors = [], warnings = [];
  async function newPage(width, height = 844, opts = {}) {
    const ctx = await browser.newContext({ viewport: { width, height }, timezoneId: TZ, acceptDownloads: true, ...opts });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(`${width}: pageerror ${e.message}`));
    page.on('console', m => { if (m.type() === 'error') errors.push(`${width}: console error ${m.text()}`); if (m.type() === 'warning') warnings.push(`${width}: ${m.text()}`); });
    page.on('requestfailed', r => errors.push(`${width}: failed ${r.url()}`));
    page.on('response', r => { if (r.status() >= 400) errors.push(`${width}: http ${r.status()} ${r.url()}`); });
    await page.addInitScript(H.inPage);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    return { ctx, page };
  }
  const go = async (page, theme) => { await page.goto(`file://${WT}/docs/design/ui-wireframes.html?theme=${theme}#wf-actions-menu`); await page.waitForTimeout(200); };
  const radio = (page, name, value) => page.locator(`${S} input[name="wf-actions-menu-${name}"][value="${value}"]`).check();
  const place = async (page, name) => {
    if (name === 'portal-notes') { await radio(page, 'place', 'portal'); await page.locator(`${S} [data-view="notes"]`).click(); }
    else { await radio(page, 'place', name); if (name === 'portal') { await page.locator(`${S} [data-view="sample"]`).click(); } }
    await page.waitForTimeout(80);
  };
  const menuState = (page, btnSel) => page.evaluate(sel => {
    const b = document.querySelector(sel); const m = document.getElementById(b.getAttribute('popovertarget'));
    const vw = document.documentElement.clientWidth;
    return { open: m.matches(':popover-open'), exp: b.getAttribute('aria-expanded'), btn: __rev.rect(b), menu: __rev.rect(m), vw, vh: innerHeight, sw: m.scrollWidth, cw: m.clientWidth,
      breaks: __rev.wordBreaks(m),
      items: [...m.querySelectorAll('[role^=menuitem]')].map(i => ({ t: i.textContent.trim(), dis: i.getAttribute('aria-disabled'), desc: i.getAttribute('aria-describedby') && document.getElementById(i.getAttribute('aria-describedby'))?.textContent, name: i.getAttribute('aria-labelledby') && document.getElementById(i.getAttribute('aria-labelledby'))?.textContent, h: Math.round(i.getBoundingClientRect().height), sw: i.scrollWidth, cw: i.clientWidth, hintC: i.querySelector('.menu__hint') ? __rev.contrast(i.querySelector('.menu__hint')) : null, labelC: __rev.contrast(i) })) };
  }, btnSel);
  const layout = page => page.evaluate(s => {
    const sec = document.querySelector(s);
    return { scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth, breaks: __rev.wordBreaks(sec), overlaps: __rev.overlaps(sec), small: __rev.smallTargets(sec.querySelector('.wf-actions-menu-frame')), outside: __rev.outside(sec), clipped: __rev.clipped(sec) };
  }, S);
  async function openActions(page) { await page.locator(AB).scrollIntoViewIfNeeded(); await page.locator(AB).click(); await page.waitForTimeout(100); }
  async function failToast(page, menuItem = 'Download raw', placeName = 'log') {
    await place(page, placeName); await radio(page, 'outcome', 'fail');
    await openActions(page);
    await page.getByRole('menuitem', { name: menuItem }).click();
    await page.waitForSelector(`${S} .wf-actions-menu-toasts .toast button`, { timeout: 9000 }).catch(() => {});
    const r = await page.evaluate(s => { const t = document.querySelector(s + ' .wf-actions-menu-toasts .toast'); if (!t) return 'no toast'; const btn = t.querySelector('button'); if (!btn) return 'no button: ' + t.textContent; const file = t.querySelector('.wf-actions-menu-file'); return { vw: document.documentElement.clientWidth, vh: innerHeight, toast: __rev.rect(t), sw: t.scrollWidth, cw: t.clientWidth, btn: __rev.rect(btn), btnSw: btn.scrollWidth, btnCw: btn.clientWidth, fileLines: [...new Set([...file.getClientRects()].filter(x => x.width > 1).map(x => Math.round(x.top)))].length, text: t.textContent, breaks: __rev.wordBreaks(t), actionBtn: __rev.rect(document.querySelector(s + ' [popovertarget="wf-actions-menu-actions"]')) }; }, S);
    await radio(page, 'outcome', 'fast');
    return r;
  }
  if (ONLY === 'all' || ONLY === 'plain') for (const width of [1280, 390, 360, 320]) for (const theme of ['light', 'dark']) {
    const { ctx, page } = await newPage(width);
    await go(page, theme);
    const run = { mode: 'plain', width, theme };
    for (const pl of ['sessions', 'log', 'task', 'portal', 'portal-notes']) {
      await place(page, pl);
      run[pl] = await layout(page);
      await page.locator(S).screenshot({ path: `${OUT}/${pl}-${width}-${theme}.png` });
      await openActions(page);
      run[pl].actions = await menuState(page, AB);
      await page.screenshot({ path: `${OUT}/actions-${pl}-${width}-${theme}.png` });
      const keys = [];
      for (const k of ['ArrowDown', 'End', 'Home', 'ArrowUp']) { await page.keyboard.press(k); keys.push(k + '>' + await page.evaluate(() => document.activeElement.querySelector('span')?.textContent || document.activeElement.textContent.trim().slice(0, 25))); }
      // Type-ahead: the first letter of the second item's label.
      const second = run[pl].actions.items[1]?.name;
      if (second) { await page.keyboard.press('Home'); await page.keyboard.press(second[0].toLowerCase()); keys.push('type ' + second[0] + '>' + await page.evaluate(() => document.activeElement.querySelector('span')?.textContent)); }
      await page.keyboard.press('Escape'); await page.waitForTimeout(50);
      keys.push('esc>' + await page.evaluate(() => (document.activeElement.getAttribute('aria-label') || '') + ' exp=' + document.activeElement.getAttribute('aria-expanded')));
      run[pl].keys = keys;
    }
    await place(page, 'portal');
    run.portalBar = await page.evaluate(s => { const bar = document.querySelector(s + ' .app__action-bar'); return { hidden: bar.hidden, buttons: [...bar.querySelectorAll('button')].map(b => ({ t: b.textContent, r: __rev.rect(b) })), bar: __rev.rect(bar), footer: __rev.rect(bar.querySelector('.wf-actions-menu-footer')), registered: [...document.querySelectorAll(s + ' .wf-actions-menu-registered li')].map(l => l.textContent) }; }, S);
    // Reader realm
    await radio(page, 'realm', 'reader');
    for (const pl of ['log', 'task']) {
      await place(page, pl);
      await openActions(page);
      run['reader-' + pl] = await menuState(page, AB);
      const before = await page.locator(`${S} .wireframe-log`).textContent();
      // Focus the first disabled item and press Enter and Space: nothing should happen, the menu stays open.
      const idx = run['reader-' + pl].items.findIndex(i => i.dis === 'true');
      await page.keyboard.press('Home'); for (let i = 0; i < idx; i++) await page.keyboard.press('ArrowDown');
      const focused = await page.evaluate(() => document.activeElement.textContent.trim());
      await page.keyboard.press('Enter'); await page.keyboard.press(' '); await page.waitForTimeout(60);
      run['reader-' + pl].disabledActivate = { focused, open: (await menuState(page, AB)).open, log: await page.locator(`${S} .wireframe-log`).textContent(), before };
      await page.keyboard.press('Escape');
      await page.locator(S).screenshot({ path: `${OUT}/reader-${pl}-${width}-${theme}.png` });
    }
    await place(page, 'log');
    run.rawReader = await page.evaluate(s => { const r = document.querySelector(s + ' .wf-actions-menu-raw'); return { described: (r.getAttribute('aria-describedby') || '').split(' ').map(id => document.getElementById(id)?.textContent) }; }, S);
    await radio(page, 'realm', 'operator');
    // Row menus: first and bottom row
    await place(page, 'sessions');
    const cards = await page.locator(`${S} .wf-actions-menu-cards`).isVisible();
    const rowSel = cards ? `${S} .wf-actions-menu-cards > li` : `${S} .wf-actions-menu-table tbody tr`;
    run.cards = cards;
    const firstBtn = `${rowSel}:first-child button.icon-button`;
    await page.locator(firstBtn).scrollIntoViewIfNeeded(); await page.locator(firstBtn).click(); await page.waitForTimeout(80);
    run.firstRow = await menuState(page, firstBtn);
    await page.keyboard.press('Escape');
    const lastBtn = `${rowSel}:last-child button.icon-button`;
    await page.locator(lastBtn).evaluate(b => { const r = b.getBoundingClientRect(); scrollBy(0, r.bottom - innerHeight + 6); });
    await page.waitForTimeout(80);
    await page.locator(lastBtn).click(); await page.waitForTimeout(80);
    run.bottomRow = await menuState(page, lastBtn);
    await page.screenshot({ path: `${OUT}/bottom-row-${width}-${theme}.png` });
    await page.mouse.move(width / 2, 300); await page.mouse.wheel(0, -150); await page.waitForTimeout(200);
    run.bottomRowScrolled = await menuState(page, lastBtn);
    await page.keyboard.press('Escape');
    await page.evaluate(() => scrollTo(0, 0));
    for (const [nm, sel] of [['switcher', `${S} .wf-actions-menu-switcher`], ['account', `${S} .account-menu__button`]]) {
      await page.locator(sel).scrollIntoViewIfNeeded(); await page.locator(sel).click(); await page.waitForTimeout(80);
      run[nm] = await menuState(page, sel);
      await page.screenshot({ path: `${OUT}/${nm}-${width}-${theme}.png` });
      await page.keyboard.press('Escape'); await page.waitForTimeout(50);
    }
    await openActions(page); await page.locator(AB).click(); await page.waitForTimeout(80);
    run.toggleClickClosed = !(await menuState(page, AB)).open;
    // Time tooltips
    const tsel = `${rowSel}:nth-child(2) time`;
    const time = page.locator(tsel);
    await time.scrollIntoViewIfNeeded(); await time.hover(); await page.waitForTimeout(80);
    const tipInfo = sel => page.evaluate(sel => { const t = document.querySelector(sel); const id = (t.getAttribute('aria-describedby') || '').split(' ').at(-1); const tip = document.getElementById(id); return tip ? { text: t.textContent, tip: tip.textContent, open: tip.matches(':popover-open'), t: __rev.rect(t), r: __rev.rect(tip), sw: tip.scrollWidth, cw: tip.clientWidth, c: __rev.contrast(tip), vw: document.documentElement.clientWidth, openCount: [...document.querySelectorAll('#wf-actions-menu .tooltip')].filter(x => x.matches(':popover-open')).length } : 'no tooltip'; }, sel);
    run.tip = await tipInfo(tsel);
    await page.screenshot({ path: `${OUT}/tooltip-${width}-${theme}.png` });
    const tb = run.tip.r;
    await page.mouse.move(tb.l + tb.w / 2, tb.t + tb.h / 2, { steps: 4 }); await page.waitForTimeout(250);
    run.tipHoverable = (await tipInfo(tsel)).open;
    await page.mouse.move(1, 1); await page.waitForTimeout(250);
    run.tipClosedAfterLeave = !(await tipInfo(tsel)).open;
    await time.focus(); await page.waitForTimeout(60);
    // Hover another time while this one has focus: one tooltip at a time.
    const other = `${rowSel}:nth-child(3) time`;
    await page.locator(other).hover(); await page.waitForTimeout(80);
    run.tipOneAtATime = { focusedOpen: (await tipInfo(tsel)).open, hoveredOpen: (await tipInfo(other)).open, openCount: (await tipInfo(other)).openCount };
    await page.mouse.move(1, 1); await page.waitForTimeout(300);
    run.tipAfterHoverAway = { focusedOpen: (await tipInfo(tsel)).open, openCount: (await tipInfo(tsel)).openCount, active: await page.evaluate(() => document.activeElement.tagName + ' ' + document.activeElement.textContent) };
    await time.blur(); await time.focus(); await page.waitForTimeout(60);
    const t0 = await tipInfo(tsel);
    await page.mouse.wheel(0, 120); await page.waitForTimeout(250);
    const t1 = await tipInfo(tsel);
    run.tipScroll = { before: { t: t0.t.t, r: t0.r.t }, after: { t: t1.t.t, r: t1.r.t, open: t1.open } };
    await page.keyboard.press('Escape'); await page.waitForTimeout(50);
    run.tipEscape = !(await tipInfo(tsel)).open;
    run.timeTargets = await page.evaluate(s => [...document.querySelectorAll(s + ' time[tabindex="0"]')].filter(__rev.visible).map(t => { const r = t.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }).filter(([w, h]) => w < 44 || h < 44).slice(0, 5), S);
    run.timeTabStops = await page.evaluate(s => [...document.querySelectorAll(s + ' time[tabindex="0"]')].filter(__rev.visible).length, S);
    // Sort
    if (cards) {
      run.sortOptions = await page.evaluate(s => [...document.querySelectorAll(s + ' #wf-actions-menu-sort-by option')].map(o => o.textContent), S);
      const sel = page.locator(`${S} #wf-actions-menu-sort-by`);
      run.sortBox = await sel.evaluate(e => ({ r: __rev.rect(e), sw: e.scrollWidth, cw: e.clientWidth }));
      await sel.selectOption({ index: 2 }); await page.waitForTimeout(60);
      run.sortStatus = await page.locator(`${S} .wf-actions-menu-sort-status`).textContent();
      await sel.selectOption({ index: 0 });
    }
    else {
      const sb = page.locator(`${S} .wf-actions-menu-sort-button`, { hasText: 'Session' });
      const seq = [];
      for (let i = 0; i < 3; i++) { await sb.click(); seq.push(await page.evaluate(s => { const th = document.querySelector(s + ' th[aria-sort]'); return th.textContent + ':' + th.getAttribute('aria-sort'); }, S)); }
      run.sortSeq = seq;
    }
    // Live tooltip on focus
    await place(page, 'log');
    await page.locator(`${S} .wf-actions-menu-live`).focus(); await page.waitForTimeout(60);
    run.liveTip = await page.evaluate(s => { const l = document.querySelector(s + ' .wf-actions-menu-live'); const ids = (l.getAttribute('aria-describedby') || '').split(' '); const tip = document.getElementById(ids.at(-1)); return tip && { open: tip.matches(':popover-open'), r: __rev.rect(tip), lbl: __rev.rect(l.closest('label')), text: tip.textContent }; }, S);
    await page.keyboard.press('Escape');
    // Failure toast
    run.failToast = await failToast(page);
    await page.screenshot({ path: `${OUT}/failed-${width}-${theme}.png` });
    report.runs.push(run);
    await ctx.close();
  }
  if (ONLY === 'all' || ONLY === 'large') for (const width of [1280, 390, 320]) for (const mode of ['text200', 'spacing']) for (const theme of ['light', 'dark']) {
    if (width === 1280 && mode === 'spacing') continue;
    if (theme === 'dark' && !(width === 320 && mode === 'text200')) continue;
    const { ctx, page } = await newPage(width, width === 320 ? 640 : 844);
    await go(page, theme);
    if (mode === 'text200') await H.text200(page); else await page.addStyleTag({ content: H.spacingCss });
    await page.waitForTimeout(200);
    const run = { mode, width, theme };
    for (const pl of ['sessions', 'log', 'task', 'portal', 'portal-notes']) {
      await place(page, pl);
      run[pl] = await layout(page);
      await page.locator(S).screenshot({ path: `${OUT}/${mode}-${pl}-${width}-${theme}.png` });
      await openActions(page);
      run[pl].actions = await menuState(page, AB);
      await page.screenshot({ path: `${OUT}/${mode}-actions-${pl}-${width}-${theme}.png` });
      await page.keyboard.press('Escape');
    }
    await place(page, 'portal');
    run.portalBar = await page.evaluate(s => { const bar = document.querySelector(s + ' .app__action-bar'); return { buttons: [...bar.querySelectorAll('button')].map(b => ({ t: b.textContent, r: __rev.rect(b), sw: b.scrollWidth, cw: b.clientWidth })), bar: __rev.rect(bar), footer: __rev.rect(bar.querySelector('.wf-actions-menu-footer')) }; }, S);
    await place(page, 'sessions');
    const cards = await page.locator(`${S} .wf-actions-menu-cards`).isVisible();
    const rowSel = cards ? `${S} .wf-actions-menu-cards > li` : `${S} .wf-actions-menu-table tbody tr`;
    const b1 = `${rowSel}:first-child button.icon-button`;
    await page.locator(b1).scrollIntoViewIfNeeded(); await page.locator(b1).click(); await page.waitForTimeout(80);
    run.rowMenu = await menuState(page, b1);
    await page.screenshot({ path: `${OUT}/${mode}-row-menu-${width}-${theme}.png` });
    await page.keyboard.press('Escape');
    await page.evaluate(() => scrollTo(0, 0));
    const sw = `${S} .wf-actions-menu-switcher`;
    await page.locator(sw).scrollIntoViewIfNeeded(); await page.locator(sw).click(); await page.waitForTimeout(80);
    run.switcher = await menuState(page, sw);
    run.switcherName = await page.evaluate(s => __rev.rect(document.querySelector(s + ' .wf-actions-menu-project')), S);
    await page.screenshot({ path: `${OUT}/${mode}-switcher-${width}-${theme}.png` });
    await page.keyboard.press('Escape');
    const ac = `${S} .account-menu__button`;
    await page.locator(ac).click(); await page.waitForTimeout(80);
    run.account = await menuState(page, ac);
    await page.keyboard.press('Escape');
    if (cards) {
      run.sortBox = await page.locator(`${S} #wf-actions-menu-sort-by`).evaluate(e => ({ r: __rev.rect(e), sw: e.scrollWidth, cw: e.clientWidth, text: e.selectedOptions[0].textContent }));
    }
    const time = page.locator(`${rowSel}:first-child time`);
    await time.scrollIntoViewIfNeeded(); await time.focus(); await page.waitForTimeout(80);
    run.tip = await page.evaluate(sel => { const t = document.querySelector(sel); const tip = document.getElementById((t.getAttribute('aria-describedby') || '').split(' ').at(-1)); return { open: tip.matches(':popover-open'), t: __rev.rect(t), r: __rev.rect(tip), sw: tip.scrollWidth, cw: tip.clientWidth, vw: document.documentElement.clientWidth, breaks: __rev.wordBreaks(tip) }; }, `${rowSel}:first-child time`);
    await page.screenshot({ path: `${OUT}/${mode}-tooltip-${width}-${theme}.png` });
    await page.keyboard.press('Escape');
    run.failToast = await failToast(page);
    await page.screenshot({ path: `${OUT}/${mode}-failed-${width}-${theme}.png` });
    report.runs.push(run);
    await ctx.close();
  }
  if (ONLY === 'all' || ONLY === 'slow') for (const [width, mode] of [[390, 'plain'], [320, 'text200']]) {
    const { ctx, page } = await newPage(width, 640);
    await go(page, 'light');
    if (mode === 'text200') await H.text200(page);
    await page.waitForTimeout(150);
    const run = { mode: 'slow-' + mode, width };
    await place(page, 'log'); await radio(page, 'outcome', 'slow');
    await openActions(page);
    await page.getByRole('menuitem', { name: 'Download formatted' }).click();
    await page.waitForTimeout(1200);
    await openActions(page);
    run.pendingMenu = await menuState(page, AB);
    await page.screenshot({ path: `${OUT}/slow-pending-${mode}-${width}.png` });
    await page.keyboard.press('Escape');
    await page.waitForSelector(`${S} .wf-actions-menu-toasts .toast button`, { timeout: 12000 }).catch(() => {});
    run.readyToast = await page.evaluate(s => { const t = document.querySelector(s + ' .wf-actions-menu-toasts .toast'); return t && { r: __rev.rect(t), sw: t.scrollWidth, cw: t.clientWidth, text: t.textContent, vw: document.documentElement.clientWidth }; }, S);
    await page.screenshot({ path: `${OUT}/slow-ready-${mode}-${width}.png` });
    const dl = page.waitForEvent('download', { timeout: 3000 }).catch(() => null);
    await page.locator(`${S} .wf-actions-menu-toasts .toast button`).click();
    const d = await dl;
    run.saved = d ? d.suggestedFilename() : 'no download';
    run.focusAfterSave = await page.evaluate(() => document.activeElement.getAttribute('aria-label'));
    report.runs.push(run);
    await ctx.close();
  }
  report.errors = errors; report.warnings = [...new Set(warnings)];
  fs.writeFileSync(`${OUT}/report-${ONLY}.json`, JSON.stringify(report, null, 1));
  await browser.close();
  console.log('done errors', errors.length, 'warnings', report.warnings.length);
})().catch(e => { console.error(e); process.exit(1); });
