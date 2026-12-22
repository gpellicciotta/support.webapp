// T0368 round 2 wireframe review probe. Run with cwd = task worktree.
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd()] }));
const path = require('node:path');
const fs = require('node:fs');

const shots = process.argv[2];
fs.mkdirSync(shots, { recursive: true });
const base = 'file://' + process.cwd() + '/docs/design/ui-wireframes.html';
const url = (theme, start) => base + '?theme=' + theme + '&start=' + start + '#list-and-map-editors';
const out = {};
const log = (key, value) => {
    out[key] = value;
    console.log(key, JSON.stringify(value));
};

async function geometry(page, scope) {
    return page.evaluate((scope) => {
        const root = document.querySelector(scope);
        const res = {};
        res.pageScroll = document.documentElement.scrollWidth;
        const frame = document.querySelector('.table__frame');
        res.tableFrame = { client: frame.clientWidth, scroll: frame.scrollWidth };
        // Elements spilling past their editor.
        res.spill = [...root.querySelectorAll(':is(.list-field, .map-field)')].flatMap(field => {
            const box = field.getBoundingClientRect();
            return [...field.querySelectorAll('*')].filter(n => n.getBoundingClientRect().right > box.right + 0.5 && n.getClientRects().length)
                .map(n => (n.className.baseVal ?? n.className) + ':' + Math.round(n.getBoundingClientRect().right - box.right));
        });
        // Map rows: stacked or not, and select text fit.
        res.rows = [...root.querySelectorAll('.map-field__row')].map(row => {
            const key = row.querySelector('.map-field__key, .map-field__key-text');
            const value = row.querySelector('.map-field__value');
            const k = key.getBoundingClientRect();
            const v = value.getBoundingClientRect();
            let fit = null;
            if (key.tagName === 'SELECT') {
                const probe = document.createElement('span');
                probe.style.font = getComputedStyle(key).font;
                probe.style.position = 'absolute';
                probe.style.whiteSpace = 'pre';
                probe.textContent = key.selectedOptions[0].textContent;
                document.body.append(probe);
                const st = getComputedStyle(key);
                fit = Math.round(key.clientWidth - parseFloat(st.paddingInlineStart) - parseFloat(st.paddingInlineEnd) - probe.getBoundingClientRect().width);
                probe.remove();
            }
            return { key: key.value ?? key.textContent, stacked: v.top >= k.bottom - 1, keyW: Math.round(k.width), valueW: Math.round(v.width), room: fit };
        });
        // Labels: width and whether a word breaks mid-word.
        res.labels = [...root.querySelectorAll('.field__label')].map(label => {
            const range = document.createRange();
            range.selectNodeContents(label);
            const lines = new Set([...range.getClientRects()].map(r => Math.round(r.top))).size;
            const words = label.textContent.split(' ').length;
            return { text: label.textContent, width: Math.round(label.getBoundingClientRect().width), lines, words, brokenWord: lines > words };
        });
        // Touch targets.
        res.smallTargets = [...root.querySelectorAll('button, select, input')].filter(n => n.getClientRects().length).map(n => {
            const r = n.getBoundingClientRect();
            return { name: n.getAttribute('aria-label') || n.textContent.trim(), w: Math.round(r.width), h: Math.round(r.height) };
        }).filter(t => t.w < 44 || t.h < 44);
        return res;
    }, scope);
}

(async () => {
    const browser = await chromium.launch();
    try {
        for (const width of [1280, 390, 320]) {
            for (const theme of ['light', 'dark']) {
                for (const start of ['filled', 'readonly', 'empty']) {
                    const page = await browser.newPage({ viewport: { width, height: 900 } });
                    const errors = [];
                    page.on('pageerror', e => errors.push(e.message));
                    page.on('requestfailed', r => errors.push('failed ' + r.url()));
                    page.on('console', m => { if (m.type() === 'error') { errors.push(m.text()); } });
                    await page.goto(url(theme, start));
                    const label = `${start}-${width}-${theme}`;
                    const g = await geometry(page, '#editors-form');
                    const t = await geometry(page, '.wireframe-table');
                    log(label + ' form', g);
                    log(label + ' table', { tableFrame: t.tableFrame, spill: t.spill, rows: t.rows });
                    log(label + ' errors', errors);
                    await page.screenshot({ path: path.join(shots, `${label}.png`), fullPage: true });
                    await page.close();
                }
            }
        }
        await browser.close();
    }
    catch (e) {
        console.error(e);
        await browser.close();
        process.exit(1);
    }
})();
