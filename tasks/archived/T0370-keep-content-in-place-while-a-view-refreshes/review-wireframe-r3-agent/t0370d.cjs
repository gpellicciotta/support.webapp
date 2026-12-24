const { chromium } = require('/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  await p.goto(`file://${process.argv[2]}/docs/design/ui-wireframes.html?theme=light#wf-steady-refresh`);
  await p.waitForTimeout(500);
  const S = '#wf-steady-refresh';
  const log = () => p.locator(`${S} > .wireframe-log`).textContent();
  // N4: dirty draft survives a changed refresh
  await p.locator('#wf-steady-refresh-note').fill('user draft');
  await p.locator('#wf-steady-refresh-note').focus();
  await p.locator(`${S} [data-wf-steady-refresh-next="entry"]`).click();
  await p.evaluate(s => document.querySelector(s + ' [data-wf-steady-refresh-run="refresh"]').click(), S);
  await p.waitForTimeout(600);
  console.log('N4 draft', await p.locator('#wf-steady-refresh-note').inputValue(), 'focus', await p.evaluate(() => document.activeElement.id));
  // N9: list at end stays at end
  await p.evaluate(() => { const l = document.querySelector('.wf-steady-refresh-entries'); l.scrollTop = l.scrollHeight; });
  await p.evaluate(s => document.querySelector(s + ' [data-wf-steady-refresh-run="refresh"]').click(), S);
  await p.waitForTimeout(600);
  console.log('N9 at end', await p.evaluate(() => { const l = document.querySelector('.wf-steady-refresh-entries'); return [l.scrollTop + l.clientHeight >= l.scrollHeight - 2, l.children.length]; }));
  // N1: Agent Logs, turn advances, View log of row 2 opens its own turn
  await p.locator(`${S} .wf-steady-refresh-tabs a`, { hasText: 'Agent Logs' }).click(); await p.waitForTimeout(400);
  await p.locator(`${S} [data-wf-steady-refresh-next="turn"]`).click();
  await p.evaluate(s => document.querySelector(s + ' [data-wf-steady-refresh-run="refresh"]').click(), S);
  await p.waitForTimeout(800);
  const rows = await p.locator(`${S} .wf-steady-refresh-runs li`).allTextContents();
  await p.locator(`${S} .wf-steady-refresh-runs li`).nth(1).locator('button').click();
  console.log('N1 rows', rows.map(r => r.slice(0, 22)), '->', await log());
  // N3: 401 then Add log keeps draft
  await p.locator(`${S} .wf-steady-refresh-tabs a`, { hasText: 'Execution Log' }).click(); await p.waitForTimeout(400);
  await p.locator(`${S} [data-wf-steady-refresh-next="unauthorized"]`).click();
  await p.evaluate(s => document.querySelector(s + ' [data-wf-steady-refresh-run="refresh"]').click(), S);
  await p.waitForTimeout(600);
  await p.locator('#wf-steady-refresh-note').fill('second draft');
  await p.locator(`${S} form.wf-steady-refresh-add button[type=submit]`).click(); await p.waitForTimeout(500);
  console.log('N3 draft', await p.locator('#wf-steady-refresh-note').inputValue(), '| error', await p.locator('#wf-steady-refresh-note-error').textContent(), '| retry buttons', await p.locator(`${S} [data-wf-steady-refresh-retry]`).count());
  // tab switch timing on slow server
  await b.close();
})();
