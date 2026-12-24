const { chromium } = require('/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 320, height: 900 } });
  await p.goto(`file://${process.argv[2]}/docs/design/ui-wireframes.html?theme=light#wf-steady-refresh`);
  await p.waitForTimeout(500);
  console.log(await p.evaluate(() => { const l = document.querySelector('.wf-steady-refresh-entries'); const lr = l.getBoundingClientRect(); return JSON.stringify({ list: [lr.top, lr.bottom], sh: l.scrollHeight, ch: l.clientHeight, st: l.scrollTop, times: [...l.querySelectorAll('time')].map(t => { const r = t.getBoundingClientRect(); return [t.textContent, Math.round(r.top), Math.round(r.bottom)]; }), input: (() => { const r = document.querySelector('#wf-steady-refresh-note').getBoundingClientRect(); return [r.top, r.bottom]; })() }); }));
  await b.close();
})();
