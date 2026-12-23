const { chromium } = require('/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  const errs = [];
  p.on('pageerror', e => errs.push('pageerror ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); });
  p.on('requestfailed', r => errs.push('failed ' + r.url()));
  await p.goto('file://' + process.argv[2] + '/review.html');
  await p.waitForTimeout(800);
  await p.evaluate(async () => { for (const img of document.images) { img.loading = 'eager'; } });
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await p.waitForTimeout(1500);
  const r = await p.evaluate(() => ({ entries: document.querySelectorAll('.entry').length, imgs: document.images.length, broken: [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.getAttribute('src')).slice(0, 10), frames: [...document.querySelectorAll('iframe')].map(f => f.src.split('/').slice(-3).join('/')) }));
  console.log(JSON.stringify(r), errs.slice(0, 10));
  await b.close();
})();
