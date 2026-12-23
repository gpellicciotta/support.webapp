// Captures the running portal shell demo beside the #wf-actions-menu wireframe's Portal place,
// each with its Actions menu open, at 1280, 390 and 320 px in light and dark, and checks the menu placement.
// It serves the worktree through Playwright routing, so no server process runs.
// Run from the task worktree: node {{companion-dir}}/side-by-side.cjs
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd(), path.resolve(__dirname, '../../..')] }));

const ORIGIN = 'http://t0369.test';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };

/** Map a request path to a worktree file: /docs and /src stay, everything else lives under src. */
function fileOf(url) {
    const pathname = decodeURIComponent(new URL(url).pathname);
    return path.join(process.cwd(), /^\/(docs|src)\//.test(pathname) ? pathname : path.join('src', pathname));
}

/** Open a menu by clicking its trigger, and measure it and its trigger once it settles. */
async function openMenu(page, triggerSelector, menuSelector) {
    await page.locator(triggerSelector).click();
    await page.waitForFunction(selector => document.querySelector(selector).contains(document.activeElement), menuSelector);
    await page.waitForTimeout(200);
    return page.evaluate(([triggerSelector, menuSelector]) => {
        const box = node => node.getBoundingClientRect().toJSON();
        return { button: box(document.querySelector(triggerSelector)), menu: box(document.querySelector(menuSelector)), width: innerWidth, height: innerHeight,
            items: [...document.querySelectorAll(`${menuSelector} [role^="menuitem"]`)].map(item => item.querySelector('span').textContent) };
    }, [triggerSelector, menuSelector]);
}

function assertEndPlaced(m, label) {
    assert.ok(Math.abs(m.menu.top - (m.button.bottom + 4)) < 0.5, `${label}: 4 px below ${JSON.stringify(m)}`);
    assert.ok(Math.abs(m.menu.right - m.button.right) < 0.5, `${label}: end aligned ${JSON.stringify(m)}`);
    assert.ok(m.menu.left >= 3.5 && m.menu.right <= m.width - 3.5 && m.menu.bottom <= m.height - 3.5, `${label}: inside ${JSON.stringify(m)}`);
}

(async () => {
    const browser = await chromium.launch();
    try {
        for (const width of [1280, 390, 320]) {
            for (const theme of ['light', 'dark']) {
                const context = await browser.newContext({ viewport: { width, height: 720 }, colorScheme: theme, acceptDownloads: true });
                await context.route(`${ORIGIN}/**`, route => {
                    const file = fileOf(route.request().url());
                    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
                        return route.fulfill({ status: 404, body: 'not found' });
                    }
                    return route.fulfill({ path: file, contentType: TYPES[path.extname(file)] ?? 'application/octet-stream' });
                });
                const page = await context.newPage();
                const errors = [];
                page.on('pageerror', error => errors.push(error.message));

                await page.goto(`${ORIGIN}/docs/design/ui-wireframes.html?theme=${theme}#wf-actions-menu`, { waitUntil: 'networkidle' });
                await page.locator('input[name="wf-actions-menu-place"][value="portal"]').check();
                await page.evaluate(() => document.querySelector('.wf-actions-menu-frame').scrollIntoView({ block: 'start' }));
                const wire = await openMenu(page, '[popovertarget="wf-actions-menu-actions"]', '#wf-actions-menu-actions');
                assertEndPlaced(wire, `wireframe ${width} ${theme}`);
                const wireShot = await page.screenshot();

                await page.goto(`${ORIGIN}/demo/shell-portal.html`, { waitUntil: 'networkidle' });
                await page.evaluate(value => {
                    document.querySelector(`input[name="theme"][value="${value}"]`).click();
                }, theme);
                await page.locator('#sample-view [data-view-retry]').evaluate(button => button.click());
                await page.waitForSelector('#sample-view[data-view-state="ready"]');
                await page.evaluate(() => scrollTo(0, 0));
                const app = await openMenu(page, '[popovertarget="screen-actions"]', '#screen-actions');
                assertEndPlaced(app, `app ${width} ${theme}`);
                assert.deepEqual(app.items, wire.items, `${width} ${theme}: the same menu items`);
                const tipOpen = await page.evaluate(() => [...document.querySelectorAll('.tooltip--label')].some(node => !node.hidden));
                assert.equal(tipOpen, false, `${width} ${theme}: no label tooltip behind open menu`);
                const bar = await page.evaluate(() => [...document.querySelectorAll('.app__action-bar > *')].map(node => node.textContent.trim()));
                assert.deepEqual(bar, ['Placeholder footer of a sample portal.', 'Publish'], `${width} ${theme}: footer and Publish`);
                const appShot = await page.screenshot();
                assert.deepEqual(errors, [], `${width} ${theme}: page errors`);

                const pair = await context.newPage();
                await pair.setViewportSize({ width: width * 2 + 48, height: 800 });
                await pair.setContent(`<body style="margin:0;padding:16px;font:14px system-ui;background:#888;display:flex;gap:16px">
                    <figure style="margin:0"><figcaption>Wireframe, Portal place, ${width} px, ${theme}</figcaption><img src="data:image/png;base64,${wireShot.toString('base64')}"></figure>
                    <figure style="margin:0"><figcaption>Running shell-portal.html, ${width} px, ${theme}</figcaption><img src="data:image/png;base64,${appShot.toString('base64')}"></figure></body>`);
                await pair.screenshot({ path: path.join(__dirname, `phase-2-portal-${width}-${theme}.png`), fullPage: true });
                console.log(width, theme, 'items', app.items.join(' | '), '; menu', Math.round(app.menu.top), Math.round(app.menu.right), 'button', Math.round(app.button.bottom), Math.round(app.button.right));
                await context.close();
            }
        }
    }
    finally {
        await browser.close();
    }
})().catch(error => {
    console.error(error);
    process.exit(1);
});
