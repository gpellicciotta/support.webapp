// Captures today's data loader in the admin console demo: a reload drops the content for the loading line,
// and a failed reload replaces it with the error banner. Pages load from the worktree through a routed origin,
// so no server process is needed. Run from the task worktree: node {{companion-dir}}/before.cjs
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd(), path.resolve(__dirname, '../../..')] }));

const ORIGIN = 'http://before.test';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png' };

(async () => {
    const browser = await chromium.launch();
    try {
        // The admin console demo targets desktop widths; its own browser test skips widths below 1024 px.
        for (const width of [1280]) {
            for (const theme of ['light', 'dark']) {
                const page = await browser.newPage({ viewport: { width, height: 800 }, colorScheme: theme });
                await page.route(`${ORIGIN}/**`, route => {
                    const file = path.join(process.cwd(), 'src', decodeURIComponent(new URL(route.request().url()).pathname));
                    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
                        return route.fulfill({ status: 404, body: '' });
                    }
                    return route.fulfill({ path: file, contentType: TYPES[path.extname(file)] ?? 'application/octet-stream' });
                });
                const errors = [];
                page.on('pageerror', e => errors.push(e.message));
                await page.goto(`${ORIGIN}/demo/shell-admin-console.html`);
                await page.evaluate(t => {
                    document.documentElement.dataset.theme = t;
                }, theme);
                const section = page.locator('[data-admin-loader-demo]');
                await section.locator('.list--facts').waitFor();
                await section.scrollIntoViewIfNeeded();
                await page.screenshot({ path: path.join(__dirname, `before-loaded-${width}-${theme}.png`) });

                // A reload that fails: sample every 100 ms and record what the view shows.
                await section.locator('[data-admin-load="fail-once"]').click();
                const seen = new Set();
                for (let at = 0; at < 10; at += 1) {
                    seen.add(await section.evaluate(node => {
                        const host = node.querySelector('[data-admin-status-host]');
                        return host.querySelector('[data-data-loader-status]') ? 'loading line'
                            : host.querySelector('[data-data-loader-error]') ? 'error banner, content gone'
                                : host.querySelector('.list--facts') ? 'content' : 'empty';
                    }));
                    await page.waitForTimeout(100);
                }
                await section.locator('[data-data-loader-error]').waitFor();
                await page.screenshot({ path: path.join(__dirname, `before-refresh-failed-${width}-${theme}.png`) });
                console.log(width, theme, 'samples after a failing reload:', [...seen].join(' -> '), errors.length ? errors : '');
                await page.close();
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
