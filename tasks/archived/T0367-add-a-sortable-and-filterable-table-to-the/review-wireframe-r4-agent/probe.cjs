const { chromium } = require('/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/playwright');
const H = require('./helpers.cjs');
const [WT, sectionId, width, mode] = [process.argv[2], process.argv[3], Number(process.argv[4]), process.argv[5]];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width, height: 640 } });
  await p.addInitScript(H.inPage);
  await p.goto(`file://${WT}/docs/design/ui-wireframes.html?theme=light#${sectionId}`);
  if (mode === 'text200') await H.text200(p); else if (mode === 'spacing') await p.addStyleTag({ content: H.spacingCss });
  await p.waitForTimeout(200);
  console.log(await p.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const out = [...document.querySelectorAll('body *')].filter(e => __rev.visible(e) && !e.closest('[popover]:not(:popover-open)')).filter(e => e.getBoundingClientRect().right > vw + 0.5).map(e => { const s = e.closest('section.wireframe-screen'); return (s ? s.id : 'chrome') + ' ' + __rev.name(e) + ' ' + Math.round(e.getBoundingClientRect().right); });
    return JSON.stringify({ sw: document.documentElement.scrollWidth, vw, out: out.slice(0, 15) }, null, 1);
  }));
  await b.close();
})();
