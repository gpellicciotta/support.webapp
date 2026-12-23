const { chromium } = require('/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/playwright');
const H = require('./helpers.cjs');
const OUT = process.argv[3];
(async () => {
  const b = await chromium.launch();
  for (const [w, m] of [[1280, ''], [390, ''], [320, ''], [320, 'text200'], [390, 'spacing']]) for (const theme of ['light', 'dark']) {
    if (m && theme === 'dark') continue;
    const ctx = await b.newContext({ viewport: { width: w, height: 700 }, acceptDownloads: true });
    const p = await ctx.newPage();
    await p.addInitScript(H.inPage);
    await p.goto(`file://${process.argv[2]}/docs/design/ui-wireframes.html?theme=${theme}#wf-actions-menu`);
    if (m === 'text200') await H.text200(p); else if (m === 'spacing') await p.addStyleTag({ content: H.spacingCss });
    const S = '#wf-actions-menu';
    await p.locator(`${S} input[name="wf-actions-menu-outcome"][value="fail"]`).check();
    await p.locator(`${S} input[name="wf-actions-menu-place"][value="log"]`).check();
    await p.locator(`${S} [popovertarget="wf-actions-menu-actions"]`).click();
    await p.getByRole('menuitem', { name: 'Download raw' }).click();
    await p.waitForTimeout(1000);
    const pend = await p.evaluate(s => { const t = document.querySelector(s + ' .toast'); return { text: t.textContent, r: __rev.rect(t) }; }, S);
    // reopen menu during pending
    await p.locator(`${S} [popovertarget="wf-actions-menu-actions"]`).click(); await p.waitForTimeout(60);
    const pendItem = await p.evaluate(() => [...document.querySelectorAll('#wf-actions-menu-actions [role=menuitem]')].map(i => i.textContent + '|' + i.getAttribute('aria-disabled')).join('; '));
    await p.keyboard.press('Escape');
    await p.waitForSelector(`${S} .toast button`, { timeout: 9000 });
    const r = await p.evaluate(s => { const t = document.querySelector(s + ' .toast:has(button)'); const btn = t.querySelector('button'); const file = t.querySelector('.wf-actions-menu-file'); const reg = document.querySelector(s + ' .wf-actions-menu-toasts'); return { toast: __rev.rect(t), sw: t.scrollWidth, cw: t.clientWidth, btn: __rev.rect(btn), btnSw: btn.scrollWidth, btnCw: btn.clientWidth, fileLines: [...new Set([...file.getClientRects()].map(x => Math.round(x.top)))].length, file: __rev.rect(file), text: t.textContent, breaks: __rev.wordBreaks(t), region: __rev.rect(reg), vw: innerWidth }; }, S);
    await p.screenshot({ path: `${OUT}/failed-toast-${m || 'plain'}-${w}-${theme}.png` });
    await p.locator(`${S} .toast button`).click();
    await p.waitForTimeout(100);
    const focusAfter = await p.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent);
    console.log(w, m, theme, JSON.stringify({ pend, pendItem, ...r, focusAfter }));
    await ctx.close();
  }
  await b.close();
})();
