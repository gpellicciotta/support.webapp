const { chromium } = require('/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/playwright');
const H = require('./helpers.cjs');
const fs = require('fs');
const WT = process.argv[2];
const OUT = process.argv[3];
const TZ = process.argv[4] || 'America/New_York';
fs.mkdirSync(OUT, { recursive: true });
const report = { tz: TZ, runs: [] };
const url = (theme, extra = '') => `file://${WT}/docs/design/ui-wireframes.html?theme=${theme}${extra}#wf-table`;
(async () => {
  const browser = await chromium.launch();
  const errors = [];
  async function newPage(width, height = 844, opts = {}) {
    const ctx = await browser.newContext({ viewport: { width, height }, timezoneId: TZ, ...opts });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(`${width}: pageerror ${e.message}`));
    page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`${width}: console ${m.type()} ${m.text()}`); });
    page.on('requestfailed', r => errors.push(`${width}: failed ${r.url()}`));
    await page.addInitScript(H.inPage);
    return { ctx, page };
  }
  const shot = (page, name, el) => (el ? el.screenshot({ path: `${OUT}/${name}.png` }) : page.screenshot({ path: `${OUT}/${name}.png` }));
  for (const width of [1280, 390, 360, 320]) {
    for (const theme of ['light', 'dark']) {
      const { ctx, page } = await newPage(width);
      await page.goto(url(theme));
      await page.waitForTimeout(150);
      const sec = page.locator('#wf-table');
      const run = { width, theme };
      run.scroll = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      run.cards = await page.evaluate(() => document.querySelector('#wf-table .table-view').classList.contains('table-view--cards'));
      run.breaks = await page.evaluate(() => __rev.wordBreaks(document.querySelector('#wf-table')));
      run.overlaps = await page.evaluate(() => __rev.overlaps(document.querySelector('#wf-table')));
      run.small = await page.evaluate(() => __rev.smallTargets(document.querySelector('#wf-table')));
      run.outside = await page.evaluate(() => __rev.outside(document.querySelector('#wf-table')));
      run.firstStarted = await page.evaluate(() => { const t = document.querySelector('#wf-table time'); return t && { text: t.textContent, dt: t.dateTime, rect: __rev.rect(t) }; });
      await shot(page, `default-${width}-${theme}`, sec);
      // Screen menu
      const btn = page.locator('#wf-table-screen-actions');
      await btn.scrollIntoViewIfNeeded();
      await btn.click();
      await page.waitForTimeout(50);
      run.screenMenu = await page.evaluate(() => { const b = document.querySelector('#wf-table-screen-actions'); const m = document.getElementById(b.getAttribute('aria-controls')); return { open: m.matches(':popover-open'), btn: __rev.rect(b), menu: __rev.rect(m), focus: document.activeElement.textContent, items: [...m.querySelectorAll('[role=menuitem]')].map(i => ({ t: i.textContent, h: Math.round(i.getBoundingClientRect().height), c: __rev.contrast(i) })), vh: innerHeight, vw: innerWidth }; });
      await shot(page, `screen-menu-${width}-${theme}`);
      // keyboard
      const keys = [];
      for (const k of ['ArrowDown', 'ArrowDown', 'Home', 'End', 'ArrowUp']) { await page.keyboard.press(k); keys.push(await page.evaluate(() => document.activeElement.textContent)); }
      await page.keyboard.press('Escape');
      keys.push('esc->' + await page.evaluate(() => document.activeElement.id + ' expanded=' + document.activeElement.getAttribute('aria-expanded')));
      run.menuKeys = keys;
      // Scroll with menu open
      await btn.click();
      await page.mouse.wheel(0, 150);
      await page.waitForTimeout(150);
      run.screenMenuScrolled = await page.evaluate(() => { const b = document.querySelector('#wf-table-screen-actions'); const m = document.getElementById(b.getAttribute('aria-controls')); return { open: m.matches(':popover-open'), btn: __rev.rect(b), menu: __rev.rect(m) }; });
      await page.keyboard.press('Escape');
      // Last row menu near viewport bottom
      const lastBtn = page.locator('#wf-table tbody tr:last-child td:last-child > .icon-button');
      await lastBtn.evaluate(b => { const r = b.getBoundingClientRect(); scrollBy(0, r.bottom - innerHeight + 10); });
      await page.waitForTimeout(50);
      await lastBtn.click();
      await page.waitForTimeout(50);
      run.lastRowMenu = await page.evaluate(() => { const b = document.querySelector('#wf-table tbody tr:last-child td:last-child > .icon-button'); const m = document.getElementById(b.getAttribute('aria-controls')); return { open: m.matches(':popover-open'), btn: __rev.rect(b), menu: __rev.rect(m), vh: innerHeight, items: [...m.children].map(i => i.getAttribute('role') + ':' + i.textContent), dangerContrast: (() => { const d = m.querySelector('.menu__item--danger'); return d && __rev.contrast(d); })() }; });
      await shot(page, `row-menu-bottom-${width}-${theme}`);
      await page.mouse.wheel(0, -120);
      await page.waitForTimeout(150);
      run.lastRowMenuScrolled = await page.evaluate(() => { const b = document.querySelector('#wf-table tbody tr:last-child td:last-child > .icon-button'); const m = document.getElementById(b.getAttribute('aria-controls')); return { open: m.matches(':popover-open'), btn: __rev.rect(b), menu: __rev.rect(m) }; });
      await page.keyboard.press('Escape');
      // Tooltip by hover and focus
      await page.evaluate(() => scrollTo(0, 0));
      const time = page.locator('#wf-table tbody time').first();
      await time.scrollIntoViewIfNeeded();
      await time.hover();
      await page.waitForTimeout(100);
      run.tipHover = await page.evaluate(() => { const t = document.querySelector('#wf-table tbody time'); const tip = document.getElementById(t.getAttribute('aria-describedby')); return { open: tip.matches(':popover-open'), text: tip.textContent, time: __rev.rect(t), tip: __rev.rect(tip), c: __rev.contrast(tip), timeC: __rev.contrast(t), vw: innerWidth }; });
      await shot(page, `tooltip-hover-${width}-${theme}`);
      // move to tooltip itself (hoverable)
      const tipBox = await page.evaluate(() => { const t = document.querySelector('#wf-table tbody time'); const r = document.getElementById(t.getAttribute('aria-describedby')).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
      await page.mouse.move(tipBox.x, tipBox.y, { steps: 3 });
      await page.waitForTimeout(250);
      run.tipHoverable = await page.evaluate(() => { const t = document.querySelector('#wf-table tbody time'); return document.getElementById(t.getAttribute('aria-describedby')).matches(':popover-open'); });
      await page.mouse.move(2, 2);
      await page.waitForTimeout(250);
      await time.focus();
      await page.waitForTimeout(50);
      run.tipFocus = await page.evaluate(() => { const t = document.querySelector('#wf-table tbody time'); const tip = document.getElementById(t.getAttribute('aria-describedby')); return tip.matches(':popover-open'); });
      await page.keyboard.press('Escape');
      run.tipEsc = await page.evaluate(() => { const t = document.querySelector('#wf-table tbody time'); return !document.getElementById(t.getAttribute('aria-describedby')).matches(':popover-open') && document.activeElement === t; });
      // tab stops in table
      run.tabStops = await page.evaluate(() => __rev.controls(document.querySelector('#wf-table .table-view')).length);
      run.timeTabStops = await page.evaluate(() => [...document.querySelectorAll('#wf-table tbody time[tabindex="0"]')].length);
      // Contrast checks
      run.contrast = await page.evaluate(() => { const q = s => document.querySelector(s); const r = {}; r.count = __rev.contrast(q('#wf-table-count')); r.badges = [...document.querySelectorAll('#wf-table .badge')].slice(0, 4).map(b => b.textContent + ':' + __rev.contrast(b)); const th = q('#wf-table th[aria-sort] .table__sort'); if (th) { r.sortActive = getComputedStyle(th, '::after').color; } r.cardLabel = (() => { const td = q('#wf-table td[data-label]'); return td && getComputedStyle(td, '::before').color + ' on ' + __rev.bg(td); })(); return r; });
      // Sort by select at phone widths
      if (run.cards) {
        run.sortOptions = await page.evaluate(() => [...document.querySelectorAll('#wf-table-sort option')].map(o => o.textContent));
        await page.selectOption('#wf-table-sort', '-size');
        run.sortedFirst = await page.evaluate(() => document.querySelector('#wf-table tbody tr th').textContent + ' / ' + document.querySelector('#wf-table-sort-status').textContent);
        await page.selectOption('#wf-table-sort', '');
      }
      else {
        await page.locator('#wf-table thead button', { hasText: 'Log size' }).press('Enter');
        run.sortedFirst = await page.evaluate(() => document.querySelector('#wf-table tbody tr th').textContent + ' / ' + document.querySelector('#wf-table-sort-status').textContent + ' / ' + location.hash);
        await page.locator('#wf-table thead button', { hasText: 'Started' }).press('Enter');
        await page.locator('#wf-table thead button', { hasText: 'Started' }).press('Enter');
        run.startedToggle = await page.evaluate(() => document.querySelector('#wf-table th[aria-sort]').textContent + ':' + document.querySelector('#wf-table th[aria-sort]').getAttribute('aria-sort') + ' ' + location.hash);
      }
      report.runs.push(run);
      await ctx.close();
    }
  }
  // 200% text and text spacing at 390 and 320 (and 1280 for 200%)
  for (const width of [390, 320, 1280]) {
    for (const mode of ['text200', 'spacing']) {
      if (width === 1280 && mode === 'spacing') continue;
      const { ctx, page } = await newPage(width, width === 320 ? 640 : 844);
      await page.goto(url('light'));
      if (mode === 'text200') await H.text200(page); else await page.addStyleTag({ content: H.spacingCss });
      await page.waitForTimeout(200);
      const sec = page.locator('#wf-table');
      const run = { width, mode };
      run.scroll = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      run.breaks = await page.evaluate(() => __rev.wordBreaks(document.querySelector('#wf-table')));
      run.overlaps = await page.evaluate(() => __rev.overlaps(document.querySelector('#wf-table')));
      run.outside = await page.evaluate(() => __rev.outside(document.querySelector('#wf-table')));
      run.clipped = await page.evaluate(() => __rev.clipped(document.querySelector('#wf-table')));
      run.title = await page.evaluate(() => __rev.rect(document.querySelector('#wf-table .view-header__title')));
      await shot(page, `${mode}-${width}`, sec);
      // tooltip at this zoom
      const time = page.locator('#wf-table tbody time').first();
      await time.focus();
      await page.waitForTimeout(80);
      run.tip = await page.evaluate(() => { const t = document.querySelector('#wf-table tbody time'); const tip = document.getElementById(t.getAttribute('aria-describedby')); return { r: __rev.rect(tip), sw: tip.scrollWidth, cw: tip.clientWidth, vw: innerWidth }; });
      await shot(page, `${mode}-${width}-tooltip`);
      await page.keyboard.press('Escape');
      // menus at this zoom
      const lastBtn = page.locator('#wf-table tbody tr:last-child td:last-child > .icon-button');
      await lastBtn.scrollIntoViewIfNeeded();
      await lastBtn.click();
      run.rowMenu = await page.evaluate(() => { const b = document.querySelector('#wf-table tbody tr:last-child td:last-child > .icon-button'); const m = document.getElementById(b.getAttribute('aria-controls')); return { btn: __rev.rect(b), menu: __rev.rect(m), vw: innerWidth, vh: innerHeight, sw: m.scrollWidth, cw: m.clientWidth }; });
      await shot(page, `${mode}-${width}-row-menu`);
      report.runs.push(run);
      await ctx.close();
    }
  }
  // Start states and read-only
  for (const start of ['empty', 'loading', 'error', 'readonly']) {
    for (const width of [1280, 320]) {
      const { ctx, page } = await newPage(width);
      await page.goto(url('dark', `&start=${start}`));
      await page.waitForTimeout(100);
      const run = { start, width };
      run.scroll = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      run.breaks = await page.evaluate(() => __rev.wordBreaks(document.querySelector('#wf-table')));
      run.screenMenuVisible = await page.locator('#wf-table-screen-actions').isVisible();
      if (start === 'readonly') {
        const b = page.locator('#wf-table tbody tr:first-child td:last-child > .icon-button');
        await b.click();
        run.roItems = await page.evaluate(() => { const b = document.querySelector('#wf-table tbody tr:first-child td:last-child > .icon-button'); return [...document.getElementById(b.getAttribute('aria-controls')).children].map(c => c.textContent); });
        await page.keyboard.press('Escape');
        await page.locator('#wf-table-screen-actions').click();
        run.roScreenItems = await page.evaluate(() => { const b = document.querySelector('#wf-table-screen-actions'); return [...document.getElementById(b.getAttribute('aria-controls')).children].map(c => c.textContent); });
      }
      await page.locator('#wf-table').screenshot({ path: `${OUT}/start-${start}-${width}-dark.png` });
      report.runs.push(run);
      await ctx.close();
    }
  }
  // Touch: tap a Started time on a phone
  {
    const { ctx, page } = await newPage(390, 844, { hasTouch: true, isMobile: true });
    await page.goto(url('light'));
    const time = page.locator('#wf-table tbody time').first();
    await time.scrollIntoViewIfNeeded();
    await time.tap();
    await page.waitForTimeout(400);
    report.touch = await page.evaluate(() => { const t = document.querySelector('#wf-table tbody time'); const tip = document.getElementById(t.getAttribute('aria-describedby')); return { open: tip.matches(':popover-open'), focused: document.activeElement === t, timeRect: __rev.rect(t) }; });
    await page.screenshot({ path: `${OUT}/touch-tap-time-390.png` });
    // Tap elsewhere closes?
    await page.tap('#wf-table-title');
    await page.waitForTimeout(300);
    report.touchClose = await page.evaluate(() => { const t = document.querySelector('#wf-table tbody time'); return document.getElementById(t.getAttribute('aria-describedby')).matches(':popover-open'); });
    await ctx.close();
  }
  // Pager: client pages, disabled reasons
  {
    const { ctx, page } = await newPage(320, 640);
    await page.goto(url('light'));
    await page.selectOption('#wf-table-paging', 'client');
    report.pager = await page.evaluate(() => [...document.querySelectorAll('#wf-table [data-page]')].map(b => ({ t: b.textContent, disabled: b.disabled, title: b.title, desc: b.getAttribute('aria-describedby'), r: __rev.rect(b) })));
    await page.locator('#wf-table-pager').screenshot({ path: `${OUT}/pager-client-320.png` });
    await page.selectOption('#wf-table-paging', 'server');
    await page.locator('#wf-table [data-page="next"]').click();
    report.serverLog = await page.locator('#wf-table .wireframe-log').textContent();
    await ctx.close();
  }
  report.errors = errors;
  fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 1));
  await browser.close();
  console.log('done', errors.length);
})().catch(e => { console.error(e); process.exit(1); });
