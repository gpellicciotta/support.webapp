const { chromium } = require('/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/playwright');
const H = require('./helpers.cjs');
const OUT = process.argv[3];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 900 } });
  await p.addInitScript(H.inPage);
  await p.goto(`file://${process.argv[2]}/docs/design/ui-wireframes.html?theme=light#wf-steady-refresh`);
  await H.text200(p); await p.waitForTimeout(500);
  const S = '#wf-steady-refresh';
  await p.locator(`${S} [data-wf-steady-refresh-next="failed"]`).click();
  await p.locator(`${S} .wf-steady-refresh-tabs a`, { hasText: 'Agent Logs' }).click(); await p.waitForTimeout(500);
  const ban = p.locator(`${S} .wf-steady-refresh-view .banner`).first();
  await ban.scrollIntoViewIfNeeded();
  console.log(await ban.evaluate(e => JSON.stringify({ r: __rev.rect(e), text: __rev.rect(e.querySelector('.banner__text')), btn: __rev.rect(e.querySelector('button')), cs: getComputedStyle(e).flexWrap })));
  await p.locator(`${S} .wf-steady-refresh-app`).screenshot({ path: `${OUT}/text200-agent-logs-first-load-failed-390.png` });
  await b.close();
})();
