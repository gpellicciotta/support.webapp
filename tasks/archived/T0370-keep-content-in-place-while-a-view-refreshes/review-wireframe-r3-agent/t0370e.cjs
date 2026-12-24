const { chromium } = require('/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  await p.goto(`file://${process.argv[2]}/docs/design/ui-wireframes.html?theme=light#wf-steady-refresh`);
  await p.waitForTimeout(500);
  const S = '#wf-steady-refresh';
  await p.locator('#wf-steady-refresh-note').fill('user draft');
  await p.evaluate(s => { document.querySelector(s + ' [data-wf-steady-refresh-next="entry"]').click(); document.querySelector('#wf-steady-refresh-note').focus(); document.querySelector('#wf-steady-refresh-note').setSelectionRange(2, 5); document.querySelector(s + ' [data-wf-steady-refresh-run="refresh"]').click(); }, S);
  await p.waitForTimeout(700);
  console.log(await p.evaluate(() => { const i = document.querySelector('#wf-steady-refresh-note'); return { v: i.value, focus: document.activeElement === i, sel: [i.selectionStart, i.selectionEnd], entries: document.querySelectorAll('.wf-steady-refresh-entries li').length }; }));
  await b.close();
})();
