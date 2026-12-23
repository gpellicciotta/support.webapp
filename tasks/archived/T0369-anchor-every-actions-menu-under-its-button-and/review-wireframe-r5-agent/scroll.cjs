const { chromium } = require('/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/playwright');
(async () => {
  const b = await chromium.launch();
  for (const wt of process.argv.slice(2)) {
    const p = await b.newPage({ viewport: { width: 320, height: 640 } });
    await p.goto(`file://${wt}/docs/design/ui-wireframes.html?theme=light`);
    await p.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await p.waitForTimeout(300);
    const r = await p.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const over = [...document.querySelectorAll('body *')].filter(e => { const s = getComputedStyle(e); if (s.display === 'none' || e.closest('[popover]:not(:popover-open)')) return false; const r = e.getBoundingClientRect(); return r.width && r.right > vw + 0.5; });
      // Keep the outermost offenders only, skipping those inside a scroll container.
      const top = over.filter(e => !over.includes(e.parentElement)).filter(e => { let a = e.parentElement; while (a && a !== document.body) { const o = getComputedStyle(a).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden' || o === 'clip') return false; a = a.parentElement; } return true; });
      return { scroll: document.documentElement.scrollWidth - vw, top: top.slice(0, 10).map(e => `${e.tagName.toLowerCase()}#${e.id}.${String(e.className).split(' ').join('.')} in ${e.closest('section')?.id || 'chrome'} right=${Math.round(e.getBoundingClientRect().right)} text="${e.textContent.trim().slice(0, 40)}"`) };
    });
    console.log(wt.split('/').pop(), JSON.stringify(r, null, 1));
    await p.close();
  }
  await b.close();
})();
