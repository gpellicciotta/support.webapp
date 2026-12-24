// Round 3 review probes for the T0368 wireframe. Run: node probe.cjs <worktree>
const worktree = process.argv[2];
const { chromium } = require(require.resolve('playwright', { paths: [worktree] }));
const path = require('node:path');
const out = __dirname;
const url = (theme, start) => 'file://' + worktree + '/docs/design/ui-wireframes.html?theme=' + theme + '&start=' + start + '#list-and-map-editors';

// Pairs of sibling parts inside each editor row whose border boxes overlap.
const overlapsJs = () => {
    const hits = [];
    for (const row of document.querySelectorAll('.map-field__row, .list-field__item, .list-field__add')) {
        const parts = [...row.children].filter(node => !node.hidden && node.getClientRects().length);
        for (let i = 0; i < parts.length; i++) {
            for (let j = i + 1; j < parts.length; j++) {
                const a = parts[i].getBoundingClientRect();
                const b = parts[j].getBoundingClientRect();
                const x = Math.min(a.right, b.right) - Math.max(a.left, b.left);
                const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
                if (x > 0.5 && y > 0.5) {
                    hits.push(row.closest('[id]').id + ': ' + parts[i].className + ' x ' + parts[j].className);
                }
            }
        }
    }
    return hits;
};

// Text that does not fit inside its select or input, with the missing pixels.
const clipJs = () => [...document.querySelectorAll('select.map-field__key, input.map-field__value, .list-field__add > .field__control')].flatMap(control => {
    const text = control.matches('select') ? control.selectedOptions[0]?.textContent : control.value;
    if (!text) {
        return [];
    }
    const probe = document.createElement('span');
    probe.style.font = getComputedStyle(control).font;
    probe.style.position = 'absolute';
    probe.style.whiteSpace = 'pre';
    probe.textContent = text;
    document.body.append(probe);
    const style = getComputedStyle(control);
    const room = control.clientWidth - parseFloat(style.paddingInlineStart) - parseFloat(style.paddingInlineEnd);
    const need = probe.getBoundingClientRect().width;
    probe.remove();
    return need > room + 0.5 ? [control.closest('[id]').id + ' "' + text + '" needs ' + Math.round(need) + ' has ' + Math.round(room)] : [];
});

// Center-line and top offsets between a key select and its remove button in each map row.
const removeAlignJs = () => [...document.querySelectorAll('.map-field__row')].flatMap(row => {
    const key = row.querySelector('.map-field__key');
    const remove = row.querySelector(':scope > .icon-button');
    if (!key || !remove) {
        return [];
    }
    const a = key.getBoundingClientRect();
    const b = remove.getBoundingClientRect();
    return [{ id: row.closest('[id]').id, keyH: Math.round(a.height), removeH: Math.round(b.height), centerDelta: Math.round(((a.top + a.bottom) - (b.top + b.bottom)) / 2 * 10) / 10, sameLine: b.top < a.bottom }];
});

// Label first-line offset to the first text line of its editor, in label-column forms.
const labelJs = () => [...document.querySelectorAll('#editors-form .field')].map(field => {
    const label = field.querySelector('.field__label');
    const first = field.querySelector('.list-field__text, .map-field__key, .list-field__empty:not([hidden]), .map-field__empty:not([hidden])');
    const range = document.createRange();
    range.selectNodeContents(label);
    const labelTop = range.getClientRects()[0].top;
    const style = getComputedStyle(first);
    let top;
    if (first.matches('select')) {
        top = first.getBoundingClientRect().top + parseFloat(style.paddingBlockStart) + parseFloat(style.borderBlockStartWidth);
    }
    else {
        const r = document.createRange();
        r.selectNodeContents(first);
        top = r.getClientRects()[0].top;
    }
    const labelLines = Math.round(label.getBoundingClientRect().height / parseFloat(getComputedStyle(label).lineHeight));
    return { label: label.textContent, delta: Math.round((top - labelTop) * 10) / 10, labelLines, labelWidth: Math.round(label.getBoundingClientRect().width) };
});

const tableJs = () => {
    const frame = document.querySelector('.wireframe-table');
    return { frameClient: frame.clientWidth, frameScroll: frame.scrollWidth, overflowX: getComputedStyle(frame).overflowX };
};

(async () => {
    const browser = await chromium.launch();
    const report = {};
    try {
        for (const width of [1280, 390, 320]) {
            for (const theme of ['light', 'dark']) {
                for (const start of ['filled', 'readonly', 'empty']) {
                    const label = `${width}-${theme}-${start}`;
                    const page = await browser.newPage({ viewport: { width, height: 900 } });
                    const errors = [];
                    page.on('pageerror', e => errors.push(e.message));
                    page.on('requestfailed', r => errors.push('failed ' + r.url()));
                    page.on('console', m => {
                        if (m.type() === 'error') {
                            errors.push(m.text());
                        }
                    });
                    await page.goto(url(theme, start));
                    const r = {
                        pageScroll: await page.evaluate(() => document.documentElement.scrollWidth),
                        overlaps: await page.evaluate(overlapsJs),
                        clipped: await page.evaluate(clipJs),
                        removeAlign: await page.evaluate(removeAlignJs),
                        labels: await page.evaluate(labelJs),
                        table: await page.evaluate(tableJs),
                        smallTargets: await page.evaluate(() => [...document.querySelectorAll('main button, main select, main input:not([type=hidden])')]
                            .filter(n => n.getClientRects().length).map(n => [n.getAttribute('aria-label') || n.textContent.trim(), n.getBoundingClientRect()])
                            .filter(([, b]) => b.width < 43.5 || b.height < 43.5).map(([name, b]) => name + ' ' + Math.round(b.width) + 'x' + Math.round(b.height)))
                    };
                    // Help open in the label-column form: overlaps and placement.
                    if (start === 'filled') {
                        for (const toggle of await page.locator('#editors-form .field__help-toggle').all()) {
                            await toggle.click();
                        }
                        r.helpOpenOverlaps = await page.evaluate(() => {
                            const hits = [];
                            for (const field of document.querySelectorAll('#editors-form .field')) {
                                const parts = [...field.children].filter(n => !n.hidden && n.getClientRects().length);
                                for (let i = 0; i < parts.length; i++) {
                                    for (let j = i + 1; j < parts.length; j++) {
                                        const a = parts[i].getBoundingClientRect();
                                        const b = parts[j].getBoundingClientRect();
                                        if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5) {
                                            hits.push(field.querySelector('.field__label').textContent + ': ' + parts[i].className + ' x ' + parts[j].className);
                                        }
                                    }
                                }
                            }
                            return hits;
                        });
                        r.helpOrder = await page.evaluate(() => [...document.querySelectorAll('#editors-form .field')].slice(2, 3).map(field =>
                            [...field.children].filter(n => !n.hidden).map(n => n.className.baseVal ?? n.className + ' @' + Math.round(n.getBoundingClientRect().top) + ',' + Math.round(n.getBoundingClientRect().left))));
                        await page.screenshot({ path: path.join(out, `help-open-${width}-${theme}.png`), fullPage: true });
                        for (const toggle of await page.locator('#editors-form .field__help-toggle').all()) {
                            await toggle.click();
                        }
                    }
                    if (theme === 'light' || width === 390) {
                        await page.screenshot({ path: path.join(out, `${start}-${width}-${theme}.png`), fullPage: true });
                    }
                    r.errors = errors;
                    report[label] = r;
                    await page.close();
                }
            }
        }
    }
    finally {
        await browser.close();
    }
    console.log(JSON.stringify(report, null, 1));
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
