// Round 4 probe of #wf-steady-refresh: words, boxes, menus and times in every drawn state.
// Usage: node probe.mjs {{worktree}} [--shots]
import { pathToFileURL } from 'node:url';

const worktree = process.argv[2];
const shots = process.argv.includes('--shots');
const out = new URL('.', import.meta.url).pathname;
const { chromium } = await import(pathToFileURL(`${worktree}/node_modules/playwright/index.mjs`).href);
const { TEXT_200, TEXT_SPACING, escapingText, midWordBreaks } = await import(pathToFileURL(`${worktree}/tests/e2e/gallery-helpers.js`).href);
const page_ = pathToFileURL(`${worktree}/docs/design/ui-wireframes.html`).href;
const S = '#wf-steady-refresh';

const states = {
    log: { query: '' },
    'refresh-failed': { query: '', run: async page => {
        await page.click(`${S} [data-wf-steady-refresh-next="failed"]`);
        await page.click(`${S} [data-wf-steady-refresh-run="refresh"]`);
        await page.waitForSelector(`${S} [data-wf-steady-refresh-warning]`);
    } },
    'agent-logs': { query: '&tab=agent-logs' },
    'agent-logs-first-load-failed': { query: '', run: async page => {
        await page.click(`${S} [data-wf-steady-refresh-next="failed"]`);
        await page.locator(`${S} .wf-steady-refresh-tabs a`, { hasText: 'Agent Logs' }).click();
        await page.waitForSelector(`${S} .card .banner--danger`);
    } },
    'task-first-load-failed': { query: '&start=error', run: async page => {
        await page.waitForSelector(`${S} .banner--danger`);
    } },
    overview: { query: '&tab=overview' },
    readonly: { query: '&start=readonly' },
    'signed-out': { query: '', run: async page => {
        await page.click(`${S} [data-wf-steady-refresh-next="unauthorized"]`);
        await page.click(`${S} [data-wf-steady-refresh-run="refresh"]`);
        await page.waitForSelector(`${S} [data-wf-steady-refresh-notice]`);
    } },
    'sign-in-invalid': { query: '&route=sign-in', run: async page => {
        await page.fill('#wf-steady-refresh-token', 'wrong');
        await page.click(`${S} [data-wf-steady-refresh-signin] button[type=submit]`);
        await page.waitForSelector(`${S} [data-wf-steady-refresh-signin] .banner--danger`);
    } }
};
const menus = { projects: 'rate-limiter', actions: 'Actions', account: 'Account' };

const browser = await chromium.launch();
const report = [];
const widths = shots ? [1280, 390, 320] : [390, 320];
for (const width of widths) {
    for (const [textName, styles] of shots ? [['100', []], ['200', [TEXT_200]]] : [['200', [TEXT_200]], ['200-spacing', [TEXT_200, TEXT_SPACING]]]) {
        if (width === 1280 && textName !== '100') {
            continue;
        }
        for (const theme of shots ? ['light', 'dark'] : ['light']) {
            for (const [name, state] of Object.entries(states)) {
                const page = await browser.newPage({ viewport: { width, height: 900 }, timezoneId: 'America/New_York' });
                const errors = [];
                page.on('pageerror', error => errors.push(error.message));
                page.on('console', message => message.type() === 'error' && errors.push(message.text()));
                await page.goto(`${page_}?theme=${theme}${state.query}#wf-steady-refresh`);
                await page.waitForTimeout(500);
                await state.run?.(page);
                await page.waitForTimeout(300);
                for (const content of styles) {
                    await page.addStyleTag({ content });
                }
                const root = page.locator(S);
                const entry = { width, text: textName, theme, state: name, errors };
                if (!shots) {
                    entry.breaks = await midWordBreaks(root);
                    entry.escapes = await escapingText(root);
                    entry.pageScroll = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
                }
                if (name === 'log') {
                    entry.menus = {};
                    for (const [id, label] of Object.entries(menus)) {
                        const button = root.locator(`[popovertarget="wf-steady-refresh-${id}"]`);
                        await button.scrollIntoViewIfNeeded();
                        await button.click();
                        await page.waitForTimeout(100);
                        const box = await page.locator(`#wf-steady-refresh-${id}`).boundingBox();
                        const anchor = await button.boundingBox();
                        entry.menus[id] = { left: Math.round(box.x), right: Math.round(box.x + box.width), inside: box.x >= 4 - 0.5 && box.x + box.width <= width - 4 + 0.5, buttonLeft: Math.round(anchor.x), buttonRight: Math.round(anchor.x + anchor.width) };
                        if (!shots) {
                            entry.menus[id].breaks = await midWordBreaks(page.locator(`#wf-steady-refresh-${id}`));
                            entry.menus[id].escapes = await escapingText(page.locator(`#wf-steady-refresh-${id}`));
                        }
                        if (shots && id === 'actions' && theme === 'light') {
                            await page.screenshot({ path: `${out}actions-menu-open-${width}-${textName}-${theme}.png` });
                        }
                        await page.keyboard.press('Escape');
                    }
                    // The UTC tooltip of the first entry time, by focus.
                    const time = root.locator('.wf-steady-refresh-entries time').first();
                    await time.focus();
                    await page.waitForTimeout(100);
                    const tip = page.locator('#wf-steady-refresh-utc');
                    const tipBox = await tip.boundingBox();
                    entry.time = {
                        text: (await time.textContent()).trim(),
                        datetime: await time.getAttribute('datetime'),
                        tooltip: (await tip.textContent()).trim(),
                        tipInside: Boolean(tipBox) && tipBox.x >= 0 && tipBox.x + tipBox.width <= width,
                        size: await time.evaluate(node => [Math.round(node.getBoundingClientRect().width), Math.round(node.getBoundingClientRect().height)])
                    };
                    if (shots && theme === 'light') {
                        await page.screenshot({ path: `${out}utc-tooltip-${width}-${textName}-${theme}.png` });
                    }
                    await page.keyboard.press('Escape');
                    entry.time.closedByEscape = !(await tip.evaluate(node => node.matches(':popover-open')));
                }
                if (shots) {
                    await root.locator('.wf-steady-refresh-app').screenshot({ path: `${out}${name}-${width}-${textName}-${theme}.png` });
                }
                report.push(entry);
                await page.close();
            }
        }
    }
}
await browser.close();
const problems = report.filter(entry => entry.errors.length || entry.breaks?.length || entry.escapes?.length || entry.pageScroll > 0
    || Object.values(entry.menus || {}).some(menu => !menu.inside || menu.breaks?.length || menu.escapes?.length));
console.log(JSON.stringify(shots ? report.filter(entry => entry.menus).map(({ width, text, theme, menus: m, time }) => ({ width, text, theme, m, time })) : problems, null, 1));
console.log(`${report.length} runs, ${problems.length} with problems`);
