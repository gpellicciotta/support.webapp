const { chromium } = require('/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 320, height: 640 } });
  await p.goto(`file://${process.argv[2]}/docs/design/ui-wireframes.html?theme=light#wf-actions-menu`);
  await p.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  await p.waitForTimeout(300);
  const s = p.locator('#wf-actions-menu-sort-by');
  await s.scrollIntoViewIfNeeded();
  await p.locator('#wf-actions-menu .wf-actions-menu-sort').screenshot({ path: 'text200-sort-select-320-light.png' });
  // Toast colon line start, 320 at 200%: the line holding ":".
  await b.close();
})();
