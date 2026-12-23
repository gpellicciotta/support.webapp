const { chromium } = require('/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/playwright');
const H = require('./helpers.cjs');
const fs = require('fs');
const WT = process.argv[2], OUT = process.argv[3], TZ = 'America/New_York';
fs.mkdirSync(OUT, { recursive: true });
const S = '#wf-steady-refresh';
const report = { runs: [] };
(async () => {
  const browser = await chromium.launch();
  const errors = [];
  async function newPage(width, height = 844) {
    const ctx = await browser.newContext({ viewport: { width, height }, timezoneId: TZ });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(`${width}: pageerror ${e.message}`));
    page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`${width}: console ${m.type()} ${m.text()}`); });
    page.on('requestfailed', r => errors.push(`${width}: failed ${r.url()}`));
    await page.addInitScript(H.inPage);
    return { ctx, page };
  }
  const go = async (page, theme, q = '') => { await page.goto(`file://${WT}/docs/design/ui-wireframes.html?theme=${theme}${q}#wf-steady-refresh`); await page.waitForTimeout(500); };
  const probe = page => page.evaluate(s => { const r = document.querySelector(s); return { scroll: document.documentElement.scrollWidth - innerWidth, breaks: __rev.wordBreaks(r), overlaps: __rev.overlaps(r), small: __rev.smallTargets(r.querySelector('.wf-steady-refresh-app')), outside: __rev.outside(r), clipped: __rev.clipped(r) }; }, S);
  const menu = async (page, label) => {
    const b = page.locator(`${S} .wf-steady-refresh-bar [aria-label="${label}"], ${S} .wf-steady-refresh-bar button:has-text("${label}")`).first();
    await b.click(); await page.waitForTimeout(80);
    return page.evaluate(([s, l]) => { const b = [...document.querySelectorAll(s + ' [data-wf-steady-refresh-menu-button]')].find(x => x.getAttribute('aria-label') === l || x.textContent.includes(l)); const m = document.getElementById(b.getAttribute('popovertarget')); return { open: m.matches(':popover-open'), exp: b.getAttribute('aria-expanded'), btn: __rev.rect(b), menu: __rev.rect(m), focus: document.activeElement.textContent.trim(), vw: innerWidth }; }, [S, label]);
  };
  const click = (page, sel) => page.locator(`${S} ${sel}`).click();
  for (const width of [1280, 390, 360, 320]) for (const theme of ['light', 'dark']) {
    const { ctx, page } = await newPage(width);
    await go(page, theme);
    const run = { width, theme };
    run.log = await probe(page);
    run.times = await page.evaluate(s => [...document.querySelectorAll(s + ' time')].slice(0, 3).map(t => ({ text: t.textContent, dt: t.dateTime, desc: t.getAttribute('aria-describedby'), title: t.title })), S);
    await page.locator(S).screenshot({ path: `${OUT}/log-${width}-${theme}.png` });
    // menus
    for (const l of ['rate-limiter', 'View actions', 'Account']) {
      run['menu-' + l] = await menu(page, l);
      await page.screenshot({ path: `${OUT}/menu-${l.replace(/ /g, '-')}-${width}-${theme}.png` });
      const keys = [];
      for (const k of ['ArrowDown', 'End', 'Home', 'ArrowUp']) { await page.keyboard.press(k); keys.push(await page.evaluate(() => document.activeElement.textContent.trim().slice(0, 25))); }
      await page.keyboard.press('Escape'); await page.waitForTimeout(80);
      keys.push('esc->' + await page.evaluate(() => (document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.trim()) + ' exp=' + document.activeElement.getAttribute('aria-expanded')));
      run['keys-' + l] = keys;
    }
    // menu open through refresh
    await page.locator(`${S} [data-wf-steady-refresh-next="turn"]`).click();
    await page.locator(`${S} button[aria-label="View actions"]`).click(); await page.waitForTimeout(60);
    await page.keyboard.press('ArrowDown');
    const before = await page.evaluate(() => document.activeElement.textContent);
    await page.evaluate(s => document.querySelector(s + ' [data-wf-steady-refresh-run="refresh"]').click(), S);
    await page.waitForTimeout(600);
    run.menuThroughRefresh = await page.evaluate(([s, b]) => { const m = document.querySelector(s + ' #wf-steady-refresh-actions'); return { open: m.matches(':popover-open'), before: b, focus: document.activeElement.textContent, items: [...m.children].map(c => c.textContent) }; }, [S, before]);
    await page.keyboard.press('Escape');
    // failed refresh
    await page.locator(`${S} [data-wf-steady-refresh-next="failed"]`).click();
    await click(page, '[data-wf-steady-refresh-run="refresh"]'); await page.waitForTimeout(500);
    run.failed = await probe(page);
    run.failedBanner = await page.evaluate(s => { const b = document.querySelector(s + ' [data-wf-steady-refresh-warning]'); return b && { text: b.textContent, c: __rev.contrast(b.querySelector('.banner__text')), r: __rev.rect(b), btn: __rev.rect(b.querySelector('button')) }; }, S);
    await page.locator(S).screenshot({ path: `${OUT}/refresh-failed-${width}-${theme}.png` });
    // tabs
    await page.locator(`${S} .wf-steady-refresh-tabs a`, { hasText: 'Agent Logs' }).click(); await page.waitForTimeout(400);
    run.agent = await probe(page);
    await page.locator(S).screenshot({ path: `${OUT}/agent-logs-${width}-${theme}.png` });
    await page.locator(`${S} .wf-steady-refresh-tabs a`, { hasText: 'Overview' }).click(); await page.waitForTimeout(200);
    run.overview = await probe(page);
    // 401
    await page.locator(`${S} [data-wf-steady-refresh-next="unauthorized"]`).click();
    await click(page, '[data-wf-steady-refresh-run="refresh"]'); await page.waitForTimeout(500);
    run.signedOut = await probe(page);
    run.signedOutState = await page.evaluate(s => ({ warnings: document.querySelectorAll(s + ' [data-wf-steady-refresh-warning]').length, notice: !!document.querySelector(s + ' [data-wf-steady-refresh-notice]'), req: document.querySelector(s).dataset.requests }), S);
    await page.locator(S).screenshot({ path: `${OUT}/signed-out-${width}-${theme}.png` });
    await page.locator(`${S} [data-wf-steady-refresh-notice] a`).click(); await page.waitForTimeout(200);
    await page.locator(`${S} #wf-steady-refresh-token`).fill('wrong');
    await page.locator(`${S} [data-wf-steady-refresh-signin] button[type=submit]`).click(); await page.waitForTimeout(500);
    run.signIn = await probe(page);
    await page.locator(S).screenshot({ path: `${OUT}/sign-in-invalid-${width}-${theme}.png` });
    report.runs.push(run);
    await ctx.close();
  }
  for (const width of [390, 320]) for (const mode of ['text200', 'spacing']) {
    const { ctx, page } = await newPage(width, 700);
    await go(page, 'light');
    if (mode === 'text200') await H.text200(page); else await page.addStyleTag({ content: H.spacingCss });
    await page.waitForTimeout(200);
    const run = { width, mode };
    run.log = await probe(page);
    await page.locator(S).screenshot({ path: `${OUT}/${mode}-log-${width}.png` });
    run.actions = await menu(page, 'View actions');
    await page.screenshot({ path: `${OUT}/${mode}-actions-${width}.png` });
    await page.keyboard.press('Escape');
    await page.locator(`${S} [data-wf-steady-refresh-next="failed"]`).click();
    await click(page, '[data-wf-steady-refresh-run="refresh"]'); await page.waitForTimeout(500);
    run.failed = await probe(page);
    await page.locator(S).screenshot({ path: `${OUT}/${mode}-refresh-failed-${width}.png` });
    await page.locator(`${S} .wf-steady-refresh-tabs a`, { hasText: 'Agent Logs' }).click(); await page.waitForTimeout(400);
    run.agent = await probe(page);
    await page.locator(`${S} [data-wf-steady-refresh-next="unauthorized"]`).click();
    await click(page, '[data-wf-steady-refresh-run="refresh"]'); await page.waitForTimeout(500);
    run.signedOut = await probe(page);
    await page.locator(S).screenshot({ path: `${OUT}/${mode}-signed-out-${width}.png` });
    report.runs.push(run);
    await ctx.close();
  }
  for (const start of ['empty', 'loading', 'error', 'readonly']) {
    const { ctx, page } = await newPage(390);
    await go(page, 'dark', `&start=${start}`);
    await page.waitForTimeout(start === 'loading' ? 600 : 300);
    const run = { start };
    run.probe = await probe(page);
    run.text = (await page.locator(`${S} .wf-steady-refresh-view`).innerText()).slice(0, 300);
    run.disabled = await page.evaluate(s => [...document.querySelectorAll(s + ' .wf-steady-refresh-app :disabled')].map(e => __rev.name(e) + ' desc=' + e.getAttribute('aria-describedby') + ' title=' + e.title), S);
    if (start === 'readonly') {
      await page.locator(`${S} .wf-steady-refresh-tabs a`, { hasText: 'Overview' }).click(); await page.waitForTimeout(300);
      run.disabled = await page.evaluate(s => [...document.querySelectorAll(s + ' .wf-steady-refresh-app :disabled')].map(e => __rev.name(e) + ' desc=' + e.getAttribute('aria-describedby') + ' title=' + e.title), S);
      run.roText = (await page.locator(`${S} .wf-steady-refresh-view`).innerText()).slice(0, 300);
    }
    await page.locator(S).screenshot({ path: `${OUT}/start-${start}-390-dark.png` });
    report.runs.push(run);
    await ctx.close();
  }
  // Polling after 401
  {
    const { ctx, page } = await newPage(1280);
    await go(page, 'light');
    await page.locator(`${S} [data-wf-steady-refresh-next="unauthorized"]`).click();
    await click(page, '[data-wf-steady-refresh-run="refresh"]'); await page.waitForTimeout(400);
    const r1 = await page.evaluate(s => document.querySelector(s).dataset.requests, S);
    await page.locator(`${S} #wf-steady-refresh-poll`).check(); await page.waitForTimeout(5000);
    const r2 = await page.evaluate(s => document.querySelector(s).dataset.requests, S);
    report.poll401 = { r1, r2 };
    await ctx.close();
  }
  report.errors = errors;
  fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 1));
  await browser.close();
  console.log('done', errors.length);
})().catch(e => { console.error(e); process.exit(1); });
