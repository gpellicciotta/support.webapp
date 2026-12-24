// Round 5 review probe of #wf-list-map: layout, targets, contrast, overflow, mid-word breaks and text spacing.
// Usage: node probe.cjs <page-url> <out-dir>
const { chromium } = require(require.resolve('playwright', { paths: [process.env.PW_ROOT] }));
const fs = require('node:fs');
const path = require('node:path');

const [pageFile, outDir] = process.argv.slice(2);

const SPACING = '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-block-end: 2em !important; }';

async function measure(page) {
    return page.evaluate(() => {
        const root = document.querySelector('#wf-list-map');
        const vw = document.documentElement.clientWidth;
        const out = { pageScroll: document.documentElement.scrollWidth - vw };
        const frame = root.querySelector('.wf-list-map-table');
        out.frameScroll = frame.scrollWidth - frame.clientWidth;
        const fr = frame.getBoundingClientRect();
        // Controls outside the table frame or the viewport.
        const controls = [...root.querySelectorAll('button, select, input:not([type=hidden]), [tabindex="0"]')].filter(n => n.getClientRects().length);
        out.outside = controls.filter(n => {
            const r = n.getBoundingClientRect();
            const inFrame = !frame.contains(n) || (r.left >= fr.left - 0.5 && r.right <= fr.right + 0.5);
            return r.left < -0.5 || r.right > vw + 0.5 || !inFrame;
        }).map(n => (n.getAttribute('aria-label') || n.id || n.textContent.trim()).slice(0, 40));
        out.small = controls.filter(n => !n.closest('.wireframe-controls') && n !== frame).filter(n => {
            const r = n.getBoundingClientRect();
            return r.width < 43.5 || r.height < 43.5;
        }).map(n => (n.getAttribute('aria-label') || n.id || n.tagName) + ' ' + Math.round(n.getBoundingClientRect().width) + 'x' + Math.round(n.getBoundingClientRect().height));
        // Text clipped by its own box.
        out.clipped = [...root.querySelectorAll('span, p, code, li, td, th, label, h3, button')].filter(n => n.getClientRects().length).filter(n => {
            const s = getComputedStyle(n);
            return (s.overflowX !== 'visible' || s.overflow === 'hidden') && n.scrollWidth > n.clientWidth + 1 && n.tagName !== 'TABLE';
        }).map(n => n.tagName + '.' + n.className + ' ' + n.textContent.trim().slice(0, 30));
        // Mid-word breaks: a line break between two letters or digits.
        const breaks = [];
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const range = document.createRange();
        for (let t = walker.nextNode(); t; t = walker.nextNode()) {
            const text = t.textContent;
            if (text.trim().length < 2 || !t.parentElement.getClientRects().length || t.parentElement.closest('pre, script, style, option, svg')) {
                continue;
            }
            let lastTop = null;
            for (let i = 0; i < text.length; i++) {
                range.setStart(t, i);
                range.setEnd(t, i + 1);
                const r = range.getClientRects()[0];
                if (!r) {
                    continue;
                }
                if (lastTop !== null && r.top > lastTop + 2 && /[\p{L}\p{N}]/u.test(text[i]) && /[\p{L}\p{N}]/u.test(text[i - 1] || '')) {
                    breaks.push(t.parentElement.className + ': ' + text.slice(Math.max(0, i - 12), i) + '|' + text.slice(i, i + 12));
                }
                lastTop = r.top;
            }
        }
        out.midWord = [...new Set(breaks)];
        // Overlap of siblings inside card rows, map rows and list rows.
        const hit = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
        const groups = [...root.querySelectorAll('#wf-list-map-table-body > tr > td, .map-field__row, .list-field__item, .list-field__add, .field')]
            .map(g => [...g.children].filter(n => n.getClientRects().length && !n.matches('datalist, input[type=hidden]')));
        out.overlap = groups.flatMap(parts => parts.flatMap((p, i) => parts.slice(i + 1).filter(o => hit(p.getBoundingClientRect(), o.getBoundingClientRect()))
            .map(o => p.className + ' / ' + o.className)));
        // Card cells: card rows that overlap each other.
        const cards = [...root.querySelectorAll('#wf-list-map-table-body > tr:not([hidden])')];
        out.cardOverlap = cards.flatMap((c, i) => cards.slice(i + 1).filter(o => hit(c.getBoundingClientRect(), o.getBoundingClientRect())).map(o => c.id + '/' + o.id));
        // Narrow map rows: remove must end above the next row's top.
        out.removeOutsideRow = [...root.querySelectorAll('.map-field__row + .map-field__row')].map(next => {
            const prev = next.previousElementSibling;
            const rm = prev.querySelector('.icon-button');
            return rm && rm.getBoundingClientRect().bottom > next.getBoundingClientRect().top + 0.5 ? prev.textContent.slice(0, 20) : null;
        }).filter(Boolean);
        out.tableMode = frame.querySelector('thead').getBoundingClientRect().height <= 1 ? 'cards' : 'table';
        return out;
    });
}

// WCAG contrast of every visible text node against its painted ground.
async function contrast(page) {
    return page.evaluate(() => {
        const parse = c => {
            const m = c.match(/rgba?\(([^)]+)\)/);
            if (!m) {
                return null;
            }
            const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
            return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
        };
        const lum = ({ r, g, b }) => {
            const f = v => {
                v /= 255;
                return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
            };
            return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
        };
        const ratio = (a, b) => {
            const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
            return (x + 0.05) / (y + 0.05);
        };
        const ground = n => {
            for (let e = n; e; e = e.parentElement) {
                const c = parse(getComputedStyle(e).backgroundColor);
                if (c && c.a > 0.5) {
                    return c;
                }
            }
            return parse(getComputedStyle(document.body).backgroundColor) || { r: 255, g: 255, b: 255 };
        };
        const res = [];
        const root = document.querySelector('#wf-list-map');
        for (const n of root.querySelectorAll('*')) {
            if (!n.getClientRects().length || n.closest('.wireframe-controls, svg, pre')) {
                continue;
            }
            const own = [...n.childNodes].some(c => c.nodeType === 3 && c.textContent.trim());
            const isField = n.matches('input:not([type=hidden]), select');
            if (!own && !isField) {
                continue;
            }
            const s = getComputedStyle(n);
            const fg = parse(s.color);
            const bg = ground(n);
            const r = ratio(fg, bg);
            const big = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && Number(s.fontWeight) >= 700);
            const need = big ? 3 : 4.5;
            res.push({ what: n.tagName + '.' + (n.className || '') + ' "' + (n.textContent || n.value || '').trim().slice(0, 24) + '"', ratio: Math.round(r * 100) / 100, need, fg: s.color, bg: 'rgb(' + bg.r + ',' + bg.g + ',' + bg.b + ')' });
            if (n.matches('input[placeholder]') && !n.value) {
                const ps = getComputedStyle(n, '::placeholder');
                res.push({ what: 'placeholder ' + n.placeholder.slice(0, 20), ratio: Math.round(ratio(parse(ps.color), bg) * 100) / 100, need: 4.5, fg: ps.color, bg: 'rgb(' + bg.r + ',' + bg.g + ',' + bg.b + ')' });
            }
        }
        // Icons: remove and help glyphs against their row ground and hover ground.
        for (const b of root.querySelectorAll('.icon-button, .field__help-toggle')) {
            if (!b.getClientRects().length) {
                continue;
            }
            const svg = b.querySelector('svg');
            const s = getComputedStyle(svg);
            const stroke = parse(s.stroke) || parse(s.color);
            const bg = ground(b);
            res.push({ what: 'icon ' + b.getAttribute('aria-label'), ratio: Math.round(ratio(stroke, bg) * 100) / 100, need: 3, fg: s.stroke, bg: 'rgb(' + bg.r + ',' + bg.g + ',' + bg.b + ')' });
        }
        return res;
    });
}


// Round 5: pickers and zoom. Usage: node probe.cjs <base-url-or-file-url> <out-dir>
const ZOOM = 'html { font-size: 200% !important; }';
(async () => {
    const browser = await chromium.launch();
    const report = {};
    const base = pageFile;
    try {
        const runs = [];
        for (const width of [1280, 390, 320]) {
            for (const theme of ['light', 'dark']) {
                for (const start of ['filled', 'empty', 'readonly', 'loading', 'error']) {
                    runs.push({ width, theme, start });
                }
                runs.push({ width, theme, start: 'filled', spacing: true });
            }
        }
        for (const width of [390, 320]) {
            for (const theme of ['light', 'dark']) {
                runs.push({ width, theme, start: 'filled', zoom: true });
            }
        }
        for (const { width, theme, start, spacing, zoom } of runs) {
            const page = await browser.newPage({ viewport: { width, height: 900 } });
            const errors = [];
            page.on('pageerror', e => errors.push('pageerror ' + e.message));
            page.on('requestfailed', r => errors.push('failed ' + r.url() + ' ' + r.failure()?.errorText));
            page.on('response', r => r.status() >= 400 && errors.push(r.status() + ' ' + r.url()));
            page.on('console', m => {
                if (m.type() === 'error' || m.type() === 'warning') {
                    errors.push(m.type() + ' ' + m.text());
                }
            });
            await page.emulateMedia({ reducedMotion: 'reduce' });
            await page.goto(base + '?theme=' + theme + '&start=' + start + '#wf-list-map');
            await page.waitForTimeout(400);
            if (spacing) {
                await page.addStyleTag({ content: SPACING });
            }
            if (zoom) {
                await page.addStyleTag({ content: ZOOM });
            }
            await page.$$eval('#wf-list-map .field__help-toggle, #wf-list-map-table-body .icon-button[aria-controls]', bs => bs.forEach(b => b.click()));
            await page.waitForTimeout(100);
            const key = width + ' ' + theme + ' ' + start + (spacing ? ' spacing' : '') + (zoom ? ' zoom200' : '');
            const m = await measure(page);
            m.errors = errors;
            if (!spacing && !zoom) {
                const c = await contrast(page);
                m.lowContrast = c.filter(x => x.ratio < x.need);
            }
            report[key] = m;
            const name = start + '-' + width + '-' + theme + (spacing ? '-spacing' : '') + (zoom ? '-zoom200' : '');
            if (start !== 'loading' || width !== 1280) {
                await page.locator('#wf-list-map').screenshot({ path: path.join(outDir, name + '.png') });
            }
            if (start === 'filled' && !spacing) {
                await page.locator('#wf-list-map-pickers').screenshot({ path: path.join(outDir, 'pickers-' + name + '.png') });
            }
            await page.close();
        }
    }
    finally {
        await browser.close();
    }
    fs.writeFileSync(path.join(outDir, 'probe-output.json'), JSON.stringify(report, null, 1));
    for (const [k, m] of Object.entries(report)) {
        const bad = ['outside', 'small', 'clipped', 'midWord', 'overlap', 'cardOverlap', 'removeOutsideRow', 'errors', 'lowContrast']
            .filter(f => m[f] && m[f].length).map(f => f + '=' + m[f].length);
        console.log(k.padEnd(30), m.tableMode, 'page', m.pageScroll, 'frame', m.frameScroll, bad.join(' ') || 'ok');
    }
})();
