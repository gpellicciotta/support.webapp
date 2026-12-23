// Shared setup of the round 5 agent review probes. Usage: node <probe>.mjs <worktree> <out-dir>
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const WT = process.argv[2];
export const OUT = process.argv[3];
mkdirSync(OUT, { recursive: true });
const require = createRequire(`${WT}/package.json`);
export const { chromium } = require('playwright');
export const H = await import(pathToFileURL(`${WT}/tests/e2e/gallery-helpers.js`).href);
export const TZ = 'America/New_York';
export const pageUrl = (theme, start = 'filled', hash = '#wf-table') =>
    `${pathToFileURL(`${WT}/docs/design/ui-wireframes.html`).href}?theme=${theme}&start=${start}${hash}`;
export const MODES = {
    '100': [],
    '200': [H.TEXT_200],
    '200s': [H.TEXT_200, H.TEXT_SPACING]
};

export function track(page, errors, tag) {
    page.on('pageerror', e => errors.push(`${tag}: pageerror ${e.message}`));
    page.on('console', m => {
        if (m.type() === 'error') {
            errors.push(`${tag}: console ${m.text()}`);
        }
    });
    page.on('requestfailed', r => errors.push(`${tag}: failed ${r.url()}`));
    page.on('response', r => {
        if (r.status() >= 400) {
            errors.push(`${tag}: ${r.status()} ${r.url()}`);
        }
    });
}

export async function open(browser, { width, height = 844, theme = 'light', start = 'filled', mode = '100', hash = '#wf-table', errors = [], touch = false }) {
    const ctx = await browser.newContext({ viewport: { width, height }, timezoneId: TZ, hasTouch: touch, isMobile: false, acceptDownloads: true });
    const page = await ctx.newPage();
    track(page, errors, `${width}-${theme}-${start}-${mode}`);
    await page.goto(pageUrl(theme, start, hash));
    for (const content of MODES[mode]) {
        await page.addStyleTag({ content });
    }
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    await page.waitForTimeout(100);
    await page.locator('#wf-table').scrollIntoViewIfNeeded();
    return { ctx, page };
}

// In-page geometry checks, run inside #wf-table or an overlay.
export const geometry = root => root.evaluate(section => {
    const visible = el => {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && !el.closest('[hidden], .visually-hidden');
    };
    const name = el => `${el.localName}${el.id ? `#${el.id}` : ''}${[...el.classList].map(c => `.${c}`).join('')} "${(el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 28)}"`;
    // Border boxes that overlap a non-ancestor box by more than 1 px.
    const sel = 'a[href], button, select, input, .badge, time, label, h3, caption, .table-view__count, .pager__text, .empty-state__text, .loading__status, th, td';
    const boxes = [...section.querySelectorAll(sel)].filter(el => visible(el) && !el.closest('[popover]'));
    const overlaps = [];
    for (let i = 0; i < boxes.length; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
            const a = boxes[i];
            const b = boxes[j];
            if (a.contains(b) || b.contains(a)) {
                continue;
            }
            const ra = a.getBoundingClientRect();
            const rb = b.getBoundingClientRect();
            const x = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
            const y = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
            if (x > 1 && y > 1) {
                overlaps.push(`${name(a)} x ${name(b)}: ${Math.round(x)}x${Math.round(y)} px`);
            }
        }
    }
    // Every token that spans two lines or more, with its width and its line width.
    const splits = [];
    const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
    for (let t = walker.nextNode(); t; t = walker.nextNode()) {
        const p = t.parentElement;
        if (!p || p.closest('script, style') || !visible(p) || p.closest('[popover]:not(:popover-open)')) {
            continue;
        }
        for (const m of t.data.matchAll(/\S+/g)) {
            const r = document.createRange();
            r.setStart(t, m.index);
            r.setEnd(t, m.index + m[0].length);
            const rects = [...r.getClientRects()].filter(x => x.width > 0.5);
            const tops = [...new Set(rects.map(x => Math.round(x.top)))];
            if (tops.length > 1) {
                let at = '';
                let prev = null;
                for (let i = 0; i < m[0].length; i++) {
                    const c = document.createRange();
                    c.setStart(t, m.index + i);
                    c.setEnd(t, m.index + i + 1);
                    const b = c.getClientRects()[0];
                    if (!b) {
                        continue;
                    }
                    if (prev !== null && Math.abs(b.top - prev) > 3) {
                        at = `${m[0].slice(0, i)}/${m[0].slice(i)}`;
                        break;
                    }
                    prev = b.top;
                }
                let block = p;
                while (block.parentElement && ['inline', 'contents'].includes(getComputedStyle(block).display)) {
                    block = block.parentElement;
                }
                const s = getComputedStyle(block);
                const line = block.getBoundingClientRect().width - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
                const c = document.createElement('span');
                c.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap';
                c.textContent = m[0];
                p.append(c);
                const whole = c.getBoundingClientRect().width;
                c.remove();
                splits.push({ token: at || m[0], in: name(p), whole: Math.round(whole), line: Math.round(line), fits: whole <= line });
            }
        }
    }
    // Clipping boxes whose content is larger than the box, and selects whose chosen text does not fit.
    const clipped = [];
    for (const el of section.querySelectorAll('*')) {
        if (!visible(el) || el.closest('[popover]:not(:popover-open)')) {
            continue;
        }
        const s = getComputedStyle(el);
        if (el.localName === 'select') {
            const text = el.selectedOptions[0]?.textContent ?? '';
            const probe = document.createElement('div');
            const inner = el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
            probe.style.cssText = `position:absolute;visibility:hidden;inline-size:${inner}px;font:${s.font};letter-spacing:${s.letterSpacing};word-spacing:${s.wordSpacing};line-height:${s.lineHeight};white-space:${s.whiteSpace}`;
            probe.textContent = text;
            document.body.append(probe);
            const need = probe.getBoundingClientRect().height;
            const oneLine = document.createElement('span');
            oneLine.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:${s.font};letter-spacing:${s.letterSpacing};word-spacing:${s.wordSpacing}`;
            oneLine.textContent = text;
            document.body.append(oneLine);
            const textWidth = oneLine.getBoundingClientRect().width;
            probe.remove();
            oneLine.remove();
            const have = el.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom);
            clipped.push({ select: name(el), appearance: s.appearance, whiteSpace: s.whiteSpace, textWidth: Math.round(textWidth), inner: Math.round(inner), need: Math.round(need), have: Math.round(have), box: `${Math.round(el.getBoundingClientRect().width)}x${Math.round(el.getBoundingClientRect().height)}` });
            continue;
        }
        if (['hidden', 'clip'].includes(s.overflowX) || ['hidden', 'clip'].includes(s.overflowY)) {
            if ((el.scrollWidth > el.clientWidth + 1 && s.overflowX !== 'visible') || (el.scrollHeight > el.clientHeight + 1 && s.overflowY !== 'visible')) {
                if (el.textContent.trim()) {
                    clipped.push({ box: name(el), scroll: `${el.scrollWidth}x${el.scrollHeight}`, client: `${el.clientWidth}x${el.clientHeight}` });
                }
            }
        }
    }
    const outside = [...section.querySelectorAll('*')].filter(el => visible(el) && !el.closest('[popover]'))
        .map(el => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.right > innerWidth + 0.5 || r.left < -0.5)
        .map(({ el, r }) => `${name(el)} ${Math.round(r.left)}-${Math.round(r.right)}`);
    // Controls below 44 px.
    const small = [...section.querySelectorAll('a[href], button, select, input, [tabindex]:not([tabindex="-1"])')]
        .filter(el => visible(el) && !el.closest('[popover]') && !el.closest('.wireframe-controls'))
        .map(el => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.width < 43.5 || r.height < 43.5)
        .map(({ el, r }) => `${name(el)} ${Math.round(r.width)}x${Math.round(r.height)}`);
    return { overlaps, splits, clipped, outside, small };
});

export const pageScroll = page => page.evaluate(() => {
    const over = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    const culprits = over > 0 ? [...document.querySelectorAll('body *')].filter(el => el.getBoundingClientRect().right > innerWidth + 0.5 && el.getBoundingClientRect().width > 0)
        .map(el => `${el.closest('section[id]')?.id ?? 'page'}: ${el.localName}.${[...el.classList].join('.')}`).slice(0, 4) : [];
    return { over, culprits };
});
