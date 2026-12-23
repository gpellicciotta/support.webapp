const { chromium } = require('/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/playwright');
const WT = process.argv[2];
(async () => {
  const b = await chromium.launch();
  for (const width of [1280, 390, 320]) for (const theme of ['light', 'dark']) {
    const p = await b.newPage({ viewport: { width, height: 800 } });
    const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('requestfailed', r => errs.push('fail ' + r.url()));
    await p.goto(`file://${WT}/docs/design/ui-wireframes.html?theme=${theme}`);
    await p.waitForTimeout(300);
    const r = await p.evaluate(() => {
      const ids = {}; for (const e of document.querySelectorAll('[id]')) ids[e.id] = (ids[e.id] || 0) + 1;
      const dup = Object.entries(ids).filter(([, n]) => n > 1);
      const secs = [...document.querySelectorAll('section.wireframe-screen')].map(s => s.id + ':' + (s.querySelector('.wireframe-placeholder') ? 'placeholder' : 'drawn'));
      const badIds = [...document.querySelectorAll('section.wireframe-screen [id]')].filter(e => !e.id.startsWith(e.closest('section.wireframe-screen').id)).map(e => e.id);
      const styles = [...document.querySelectorAll('style[data-screen]')].map(s => s.dataset.screen);
      return { dup, secs, badIds: badIds.slice(0, 10), styles, sw: document.documentElement.scrollWidth, vw: innerWidth, themeAll: document.documentElement.dataset.theme };
    });
    console.log(width, theme, JSON.stringify(r), 'errors', JSON.stringify(errs));
    await p.close();
  }
  await b.close();
})();
