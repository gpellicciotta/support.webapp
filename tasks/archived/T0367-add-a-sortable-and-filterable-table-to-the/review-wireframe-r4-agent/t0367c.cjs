const { chromium } = require('/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/playwright');
(async () => {
  const b = await chromium.launch();
  for (const wt of process.argv.slice(2)) {
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  await p.goto(`file://${wt}/docs/design/ui-wireframes.html?theme=light#wf-table`);
  const btn = p.locator('#wf-table-screen-actions');
  const open = () => p.evaluate(() => document.querySelector('#wf-table-screen-actions + .menu').matches(':popover-open'));
  await btn.click(); await p.waitForTimeout(100); const a = await open();
  await btn.click(); await p.waitForTimeout(100); const c = await open();
  await btn.click(); await p.waitForTimeout(400); const d = await open();
  console.log('after click1', a, 'click2', c, 'click3', d);
  }
  await b.close();
})();
