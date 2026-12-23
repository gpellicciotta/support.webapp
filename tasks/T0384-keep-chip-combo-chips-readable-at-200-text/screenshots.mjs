// Captures the gallery #chip-combo section and the #wf-chip-combo wireframe at 200% text, before (HEAD) and after (working tree).
// Usage: BEFORE_REF=main node screenshots.mjs {{worktree}} {{output-dir}}; BEFORE_REF defaults to HEAD.
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, relative } from 'node:path';
import { chromium } from 'playwright';

const [root, out] = process.argv.slice(2);
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png' };
let mode = 'after';
const problems = [];
const server = createServer(async (request, response) => {
    const path = join(root, decodeURIComponent(request.url.split('?')[0]));
    try {
        const body = mode === 'before'
            ? execFileSync('git', ['-C', root, 'show', `${process.env.BEFORE_REF ?? 'HEAD'}:${relative(root, path)}`], { stdio: ['ignore', 'pipe', 'ignore'] })
            : await readFile(path);
        response.writeHead(200, { 'Content-Type': TYPES[extname(path)] ?? 'application/octet-stream' }).end(body);
    }
    catch {
        response.writeHead(404).end();
    }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const shots = [
    ['gallery', '/src/demo/visual-style-gallery.html', '#chip-combo'],
    ['wireframe', '/docs/design/ui-wireframes.html', '#wf-chip-combo']
];
for (const phase of ['before', 'after']) {
    mode = phase;
    for (const [name, url, selector] of shots) {
        for (const width of [1280, 390, 320]) {
            for (const theme of ['light', 'dark']) {
                const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: theme });
                page.on('console', (message) => message.type() === 'error' && problems.push(`${phase} ${name} ${width} ${theme}: ${message.text()}`));
                page.on('pageerror', (error) => problems.push(`${phase} ${name} ${width} ${theme}: ${error.message}`));
                page.on('response', (r) => r.status() >= 400 && problems.push(`${phase} ${name} ${width} ${theme}: ${r.status()} ${r.url()}`));
                await page.goto(`${base}${url}`);
                await page.waitForLoadState('networkidle');
                await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
                await page.waitForTimeout(200);
                const section = page.locator(selector);
                await section.scrollIntoViewIfNeeded();
                if (name === 'gallery' && phase === 'after') {
                    const input = page.getByRole('combobox', { name: 'Needs' });
                    await input.click();
                    await input.pressSequentially('T0105');
                    await page.locator('[data-gallery-chip-combo="needs"] .chip-combo__message--refusal').waitFor();
                }
                const scroll = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
                await section.screenshot({ path: join(out, `${phase}-${name}-${width}-${theme}-text-200.png`) });
                console.log(`${phase} ${name} ${width} ${theme}: page scrolls ${Math.max(0, scroll)} px`);
                await page.close();
            }
        }
    }
}
await browser.close();
server.close();
console.log(problems.length ? problems.join('\n') : 'No console errors, page errors, or failed requests.');
