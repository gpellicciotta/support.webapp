const { chromium } = require('/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/playwright');
const WT = process.argv[2];
(async () => {
  const b = await chromium.launch();
  for (const [w, big] of [[320, true], [390, true], [320, false]]) {
    const p = await b.newPage({ viewport: { width: w, height: 640 } });
    await p.goto(`file://${WT}/docs/design/ui-wireframes.html?theme=light#wf-actions-menu`);
    if (big) await p.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await p.waitForTimeout(300);
    const r = await p.evaluate(() => {
      const t = document.querySelector('#wf-actions-menu .wf-actions-menu-cards time');
      const line = t.closest('div');
      const probe = document.createElement('span'); probe.style.whiteSpace = 'nowrap'; probe.style.font = getComputedStyle(t).font; probe.textContent = '2026-12-22'; line.append(probe);
      const dateW = probe.getBoundingClientRect().width; probe.remove();
      const cs = getComputedStyle(t);
      return { lineW: Math.round(line.clientWidth), dateW: Math.round(dateW), timeDisplay: cs.display, timeW: Math.round(t.getBoundingClientRect().width), whiteSpace: cs.whiteSpace, text: t.textContent };
    });
    console.log(w, big ? '200%' : '100%', JSON.stringify(r));
    await p.close();
  }
  await b.close();
})();
