const { chromium } = require('/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  await p.goto(`file://${process.argv[2]}/docs/design/ui-wireframes.html?theme=light#wf-actions-menu`);
  const S = '#wf-actions-menu';
  await p.locator(`${S} input[name="wf-actions-menu-realm"][value="reader"]`).check();
  await p.locator(`${S} input[name="wf-actions-menu-place"][value="log"]`).check();
  await p.locator(`${S} input[name="wf-actions-menu-mode"][value="conversation"]`).focus();
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(100);
  console.log(await p.evaluate(s => ({ focused: document.activeElement.value, checked: document.querySelector(s + ' input[name="wf-actions-menu-mode"]:checked').value, desc: document.activeElement.getAttribute('aria-describedby') && document.activeElement.getAttribute('aria-describedby').split(' ').map(id => document.getElementById(id)?.textContent).join(' | '), log: document.querySelector(s + ' .wf-actions-menu-log li')?.textContent.slice(0, 40) }), S));
  await b.close();
})();
