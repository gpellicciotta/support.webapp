const { chromium } = require('/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/playwright');
const H = require('./helpers.cjs');
(async () => {
  const b = await chromium.launch();
  for (const [w, m] of [[320, 'text200'], [390, 'text200'], [320, 'none'], [320, 'spacing']]) {
    const p = await b.newPage({ viewport: { width: w, height: 640 } });
    await p.addInitScript(H.inPage);
    await p.goto(`file://${process.argv[2]}/docs/design/ui-wireframes.html?theme=light#wf-actions-menu`);
    if (m === 'text200') await H.text200(p); else if (m === 'spacing') await p.addStyleTag({ content: H.spacingCss });
    await p.waitForTimeout(150);
    console.log(w, m, JSON.stringify(await p.evaluate(() => { const s = document.querySelector('.wf-actions-menu-project'); const btn = s.closest('button'); return { span: __rev.rect(s), sw: s.scrollWidth, cw: s.clientWidth, btn: __rev.rect(btn), bar: __rev.rect(document.querySelector('.wf-actions-menu-bar')) }; })));
    await p.locator('.wf-actions-menu-bar').screenshot({ path: `/mnt/dev-volume/Dev-Projects/support.webapp/.plan/tasks/T0369-anchor-every-actions-menu-under-its-button-and/review-wireframe-r4-agent/topbar-${m}-${w}.png` });
    await p.close();
  }
  await b.close();
})();
