const { chromium } = require('/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/playwright');
const H = require('./helpers.cjs');
const WT = process.argv[2];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  await p.addInitScript(H.inPage);
  await p.goto(`file://${WT}/docs/design/ui-wireframes.html?theme=light#wf-table`);
  const btn = p.locator('#wf-table-screen-actions');
  const st = () => p.evaluate(() => { const b = document.querySelector('#wf-table-screen-actions'); const m = document.getElementById(b.getAttribute('aria-controls')); return { open: m.matches(':popover-open'), exp: b.getAttribute('aria-expanded'), btn: __rev.rect(b), menu: __rev.rect(m) }; });
  await btn.click(); await p.waitForTimeout(100);
  console.log('open', JSON.stringify(await st()));
  await p.mouse.move(600, 600); await p.mouse.wheel(0, 200); await p.waitForTimeout(300);
  console.log('scrolled', JSON.stringify(await st()));
  await p.setViewportSize({ width: 900, height: 900 }); await p.waitForTimeout(200);
  console.log('resized', JSON.stringify(await st()));
  await p.keyboard.press('Escape'); await p.waitForTimeout(100);
  console.log('esc', JSON.stringify(await st()), await p.evaluate(() => document.activeElement.id));
  // Immediate re-click after Escape
  await btn.click(); await p.waitForTimeout(50);
  console.log('reclick<300ms', JSON.stringify((await st()).open));
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  // Click the button while open: should close
  await btn.click(); await p.waitForTimeout(50); await btn.click(); await p.waitForTimeout(50);
  console.log('toggle-click', JSON.stringify((await st()).open));
  // Enter / Space open
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  await btn.focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(50);
  console.log('enter', (await st()).open, await p.evaluate(() => document.activeElement.textContent));
  await p.keyboard.press('Tab'); await p.waitForTimeout(50);
  console.log('tab closes', (await st()).open, await p.evaluate(() => document.activeElement.outerHTML.slice(0, 80)));
  // Tab order across row: time tab stops
  await p.locator('#wf-table tbody tr:first-child th a').focus();
  const order = [];
  for (let i = 0; i < 4; i++) { await p.keyboard.press('Tab'); order.push(await p.evaluate(() => document.activeElement.tagName + ' ' + (document.activeElement.getAttribute('aria-label') || document.activeElement.textContent).slice(0, 30))); }
  console.log('taborder', order);
  // Accessible description of time
  const snap = await p.locator('#wf-table tbody tr:first-child time').evaluate(t => ({ role: t.getAttribute('role'), desc: document.getElementById(t.getAttribute('aria-describedby')).textContent }));
  console.log('time', JSON.stringify(snap));
  // Two tooltips at once? hover one, focus another
  await p.locator('#wf-table tbody tr:nth-child(2) time').focus();
  await p.locator('#wf-table tbody tr:nth-child(4) time').hover(); await p.waitForTimeout(100);
  console.log('open tooltips', await p.evaluate(() => document.querySelectorAll('#wf-table .tooltip:popover-open').length));
  // Tooltip follows on scroll?
  await p.locator('#wf-table tbody tr:nth-child(2) time').focus(); await p.waitForTimeout(50);
  await p.mouse.move(10, 10); await p.waitForTimeout(250);
  await p.mouse.wheel(0, 100); await p.waitForTimeout(200);
  console.log('tooltip scroll', JSON.stringify(await p.evaluate(() => { const t = document.querySelector('#wf-table tbody tr:nth-child(2) time'); const tip = document.getElementById(t.getAttribute('aria-describedby')); return { t: __rev.rect(t), tip: __rev.rect(tip), open: tip.matches(':popover-open') }; })));
  // CSV check
  const [dl] = await Promise.all([p.waitForEvent('download'), (async () => { await btn.click(); await p.waitForTimeout(50); await p.getByRole('menuitem', { name: 'Download CSV' }).click(); })()]);
  const fs = require('fs'); const path = await dl.path(); console.log('csv', fs.readFileSync(path, 'utf8').split('\r\n').slice(0, 3));
  // Sort header sequence for non-default column: Session
  await p.evaluate(() => scrollTo(0, 0));
  const s = p.locator('#wf-table thead button', { hasText: 'Session' });
  const seq = [];
  for (let i = 0; i < 3; i++) { await s.click(); seq.push(await p.evaluate(() => { const th = document.querySelector('#wf-table th[aria-sort]'); return th.textContent + ':' + th.getAttribute('aria-sort'); })); }
  console.log('session seq', seq);
  // Header focus ring box-shadow contrast etc skip; check sticky header with table
  await b.close();
})();
