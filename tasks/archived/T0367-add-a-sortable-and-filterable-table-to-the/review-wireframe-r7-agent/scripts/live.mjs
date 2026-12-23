// Live-region text before and after Retry: does any status change its text while visible?
// Usage: node live.mjs <worktree> <out-dir>
import { chromium, open } from './common.mjs';
const browser = await chromium.launch();
const { ctx, page } = await open(browser, { width: 390, start: 'error' });
await page.evaluate(() => {
    window.liveLog = [];
    const obs = new MutationObserver(records => {
        for (const r of records) {
            const node = r.target.nodeType === 3 ? r.target.parentElement : r.target;
            const live = node.closest('[role="status"], [aria-live], [role="alert"]');
            if (live && live.closest('#wf-table')) {
                window.liveLog.push({ t: Math.round(performance.now()), id: live.id || live.className, type: r.type, attr: r.attributeName, text: live.textContent.trim().slice(0, 50), hiddenAncestor: Boolean(live.closest('[hidden]')) });
            }
            if (r.type === 'attributes' && r.attributeName === 'hidden') {
                const inner = node.querySelectorAll('[role="status"], [aria-live]');
                for (const l of inner) {
                    window.liveLog.push({ t: Math.round(performance.now()), id: l.id || l.className, type: 'container-hidden', hidden: node.hidden, text: l.textContent.trim().slice(0, 50) });
                }
            }
        }
    });
    obs.observe(document.querySelector('#wf-table'), { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });
});
const before = await page.evaluate(() => [...document.querySelectorAll('#wf-table [role="status"]')].map(n => ({ id: n.id || n.className, text: n.textContent.trim().slice(0, 50), hidden: Boolean(n.closest('[hidden]')) })));
await page.locator('#wf-table-retry').focus();
await page.keyboard.press('Enter');
await page.waitForTimeout(600);
console.log(JSON.stringify({ before, log: await page.evaluate(() => window.liveLog) }, null, 1));
await ctx.close();
await browser.close();
