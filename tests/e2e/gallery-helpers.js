// Shared helpers of the component specs; each project pins the viewport and the system theme.
import { expect } from '@playwright/test';

export const GALLERY = '/demo/visual-style-gallery.html';
export const MIN_TARGET = 44;
export const STATES = [':not(.is-hover, .is-focus, .is-active, :disabled, [aria-disabled="true"])', '.is-hover', '.is-focus', '.is-active', ':disabled'];

const pendingReloads = new WeakMap();

/**
 * Reload the page and mark it as reloading, so `isReloadAbort` can tell its aborted requests apart.
 * @param {import('@playwright/test').Page} page page to reload
 * @param {Parameters<import('@playwright/test').Page['reload']>[0]} [options] `page.reload` options
 * @returns {Promise<import('@playwright/test').Response | null>} main resource response
 */
export async function reloadPage(page, options) {
    pendingReloads.set(page, (pendingReloads.get(page) ?? 0) + 1);
    try {
        return await page.reload(options);
    }
    finally {
        pendingReloads.set(page, pendingReloads.get(page) - 1);
    }
}

/**
 * Tell whether a failed request was aborted by a `reloadPage` call, such as an icon sprite still loading.
 * Every other failure, including aborts outside a reload, still counts as a problem.
 * @param {import('@playwright/test').Page} page page the request belongs to
 * @param {import('@playwright/test').Request} request failed request
 * @returns {boolean} whether the test's own reload aborted the request
 */
export function isReloadAbort(page, request) {
    return (pendingReloads.get(page) ?? 0) > 0 && request.failure()?.errorText === 'net::ERR_ABORTED';
}

/**
 * Wait for pending color transitions before reading computed styles.
 * @param {import('@playwright/test').Page} page page to settle
 */
export async function settleGalleryStyles(page) {
    await page.evaluate(() => Promise.all(document.getAnimations()
        .filter(animation => animation instanceof CSSTransition)
        .map(transition => transition.finished.catch(() => null))));
}

/**
 * Select a look and wait for stylesheet imports, fonts, and transitions before reading styles.
 * @param {import('@playwright/test').Page} page gallery page
 * @param {string} look look option value
 */
export async function selectGalleryLook(page, look) {
    await page.evaluate(async selectedLook => {
        const link = document.getElementById('look-stylesheet');
        const select = document.getElementById('look-select');
        if (select.value !== selectedLook) {
            await new Promise((resolve, reject) => {
                const cleanup = () => {
                    link.removeEventListener('load', loaded);
                    link.removeEventListener('error', failed);
                };
                const loaded = () => {
                    cleanup();
                    resolve();
                };
                const failed = () => {
                    cleanup();
                    reject(new Error(`Failed to load the ${selectedLook} look stylesheet.`));
                };
                // Register before changing href; cached stylesheets may load immediately.
                link.addEventListener('load', loaded);
                link.addEventListener('error', failed);
                select.value = selectedLook;
                select.dispatchEvent(new Event('change', { bubbles: true }));
            });
        }
        await document.fonts.ready;
    }, look);
    await settleGalleryStyles(page);
}

/**
 * Open the gallery, fail on console, page, and HTTP errors, and stop transitions so states compute at once.
 * @param {import('@playwright/test').Page} page page to drive
 * @returns {Promise<string[]>} live problem list
 */
export async function openGallery(page) {
    const problems = [];
    page.on('console', (message) => message.type() === 'error' && problems.push(`console: ${message.text()}`));
    page.on('pageerror', (error) => problems.push(`page: ${error.message}`));
    page.on('response', (response) => response.status() >= 400 && problems.push(`HTTP ${response.status()}: ${response.url()}`));
    const response = await page.goto(GALLERY, { waitUntil: 'networkidle' });
    expect(response.status()).toBe(200);
    await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; }' });
    return problems;
}

/**
 * Resolve a token to its computed color in the current theme.
 * @param {import('@playwright/test').Page} page page to probe
 * @param {string} token token name, such as `--color-danger`
 * @returns {Promise<string>} computed color
 */
export function tokenColor(page, token) {
    return page.evaluate((name) => {
        const probe = document.createElement('span');
        probe.style.color = `var(${name})`;
        document.body.append(probe);
        const color = getComputedStyle(probe).color;
        probe.remove();
        return color;
    }, token);
}

/**
 * Resolve a length token to pixels.
 * @param {import('@playwright/test').Page} page page to probe
 * @param {string} token token name, such as `--radius-button`
 * @returns {Promise<string>} computed length
 */
export function tokenLength(page, token) {
    return page.evaluate((name) => {
        const probe = document.createElement('span');
        probe.style.borderTopLeftRadius = `var(${name})`;
        document.body.append(probe);
        const length = getComputedStyle(probe).borderTopLeftRadius;
        probe.remove();
        return length;
    }, token);
}

/**
 * Resolve a CSS system color in the current page, such as the forced colors palette's `Highlight`.
 * Palettes differ by platform: Linux Chromium's emulated `Highlight` is translucent, Windows' is opaque.
 * @param {import('@playwright/test').Page} page page with the media emulation already applied
 * @param {string} keyword system color keyword
 * @returns {Promise<string>} the computed color
 */
export function systemColor(page, keyword) {
    return page.evaluate((name) => {
        const probe = document.createElement('span');
        probe.style.cssText = `forced-color-adjust: none; color: ${name}`;
        document.body.append(probe);
        const color = getComputedStyle(probe).color;
        probe.remove();
        return color;
    }, keyword);
}

/**
 * Focus an element with keyboard modality and read its focus indicator: the outline and the box shadow.
 * @param {import('@playwright/test').Locator} locator element to focus
 * @returns {Promise<{focusVisible: boolean, style: string, width: number, offset: number, color: string, shadow: string}>} the indicator
 */
export async function ring(locator) {
    await locator.page().keyboard.press('Tab');
    return locator.evaluate((element) => {
        element.focus();
        const style = getComputedStyle(element);
        return { focusVisible: element.matches(':focus-visible'), style: style.outlineStyle, width: parseFloat(style.outlineWidth),
            offset: parseFloat(style.outlineOffset), color: style.outlineColor, shadow: style.boxShadow };
    });
}

/**
 * Read the focus indicator of a forced `.is-focus` specimen without focusing it.
 * @param {import('@playwright/test').Locator} locator specimen
 * @returns {Promise<{style: string, width: number, offset: number, color: string, shadow: string}>} the indicator
 */
export function forcedRing(locator) {
    return locator.evaluate((element) => {
        const style = getComputedStyle(element);
        return { style: style.outlineStyle, width: parseFloat(style.outlineWidth), offset: parseFloat(style.outlineOffset),
            color: style.outlineColor, shadow: style.boxShadow };
    });
}

/**
 * Split a computed `box-shadow` into layers.
 * @param {string} value computed box shadow
 * @returns {{inset: boolean, color: string, x: number, y: number, blur: number, spread: number}[]} the layers, topmost first
 */
export function shadowLayers(value) {
    if (!value || value === 'none') {
        return [];
    }
    const parts = [];
    let depth = 0;
    let start = 0;
    for (let index = 0; index < value.length; index++) {
        if (value[index] === '(') {
            depth++;
        }
        else if (value[index] === ')') {
            depth--;
        }
        else if (value[index] === ',' && depth === 0) {
            parts.push(value.slice(start, index));
            start = index + 1;
        }
    }
    parts.push(value.slice(start));
    return parts.map((part) => {
        const color = part.match(/(?:rgba?|color)\([^)]*\)/)?.[0] ?? '';
        const [x = 0, y = 0, blur = 0, spread = 0] = part.replace(color, '').replace(/\binset\b/, '').trim().split(/\s+/).map(parseFloat);
        return { inset: /\binset\b/.test(part), color, x, y, blur, spread };
    });
}

/**
 * Read the alpha channel of a computed color.
 * @param {string} color computed color
 * @returns {number} alpha from 0 to 1
 */
export function alphaOf(color) {
    const match = color.match(/\/\s*([\d.]+)\s*\)$/) ?? color.match(/^rgba\([^,]+,[^,]+,[^,]+,\s*([\d.]+)\)$/);
    return match ? parseFloat(match[1]) : 1;
}

/**
 * List the visible elements under a selector whose box is smaller than the minimum target.
 * @param {import('@playwright/test').Page} page page to measure
 * @param {string} selector elements to measure
 * @returns {Promise<{count: number, small: string[]}>} the measured count and each small element
 */
export function smallTargets(page, selector) {
    return page.locator(selector).evaluateAll((elements, min) => {
        const small = [];
        let count = 0;
        for (const element of elements) {
            const target = element.matches('input[type="radio"], input[type="checkbox"]') ? element.closest('label') : element;
            if (!target.checkVisibility()) {
                continue;
            }
            count++;
            const box = target.getBoundingClientRect();
            if (box.width + 0.5 < min || box.height + 0.5 < min) {
                small.push(`${target.className} "${element.getAttribute('aria-label') ?? target.textContent.trim()}" ${box.width}x${box.height}`);
            }
        }
        return { count, small };
    }, MIN_TARGET);
}

/**
 * Read computed style properties of one element.
 * @param {import('@playwright/test').Locator} locator element
 * @param {string[]} properties CSS property names
 * @returns {Promise<Record<string, string>>} the values by property
 */
export function styles(locator, properties) {
    return locator.evaluate((element, names) => {
        const style = getComputedStyle(element);
        return Object.fromEntries(names.map((name) => [name, style.getPropertyValue(name)]));
    }, properties);
}

/**
 * Expect the focus glow in a color, on a focused element or a forced specimen.
 * The glow is a solid contour of at least 2 px, then a soft translucent halo.
 * A transparent outline of at least 2 px stands in for forced colors mode, which drops shadows.
 * @param {{focusVisible?: boolean, style: string, width: number, offset: number, color: string, shadow: string}} actual indicator read by `ring` or `forcedRing`
 * @param {string} color expected computed contour color
 * @param {string} label assertion label
 * @param {{inset?: boolean}} [options] `inset` expects the glow and the forced colors outline inside the element's box
 */
export function expectRing(actual, color, label, { inset = false } = {}) {
    expect(actual.focusVisible ?? true, `${label}: matches :focus-visible`).toBe(true);
    expect(actual.style, `${label}: outline style`).toBe('solid');
    expect(actual.width, `${label}: outline width`).toBeGreaterThanOrEqual(2);
    expect(actual.color, `${label}: outline color`).toBe('rgba(0, 0, 0, 0)');
    const [contour, halo, ...rest] = shadowLayers(actual.shadow);
    expect(contour, `${label}: contour layer of ${actual.shadow}`).toBeDefined();
    expect(contour.color, `${label}: contour color`).toBe(color);
    expect(contour.spread, `${label}: contour width`).toBeGreaterThanOrEqual(2);
    expect(contour.blur, `${label}: contour blur`).toBe(0);
    expect(contour.inset, `${label}: contour inset`).toBe(inset);
    expect(halo, `${label}: halo layer of ${actual.shadow}`).toBeDefined();
    expect(halo.blur, `${label}: halo blur`).toBeGreaterThan(0);
    expect(halo.inset, `${label}: halo inset`).toBe(inset);
    expect(alphaOf(halo.color), `${label}: halo alpha`).toBeGreaterThan(0);
    expect(alphaOf(halo.color), `${label}: halo alpha`).toBeLessThan(1);
    if (inset) {
        expect(actual.offset + actual.width, `${label}: forced colors outline stays inside`).toBeLessThanOrEqual(0);
        expect(rest.every((layer) => layer.inset), `${label}: no outer shadow`).toBe(true);
    }
}

/**
 * Expect a visible solid outline of at least 2 px, the focus indicator forced colors mode keeps.
 * @param {{style: string, width: number, color: string}} actual indicator read by `ring` or `forcedRing`
 * @param {string|null} color expected computed outline color, or null for any opaque color
 * @param {string} label assertion label
 */
export function expectForcedRing(actual, color, label) {
    expect(actual.style, `${label}: outline style`).toBe('solid');
    expect(actual.width, `${label}: outline width`).toBeGreaterThanOrEqual(2);
    if (color) {
        expect(actual.color, `${label}: outline color`).toBe(color);
    }
    else {
        expect(alphaOf(actual.color), `${label}: outline opacity of ${actual.color}`).toBe(1);
    }
}

/**
 * Check that an open panel sits inside the viewport, just below or above its trigger.
 * @param {import('@playwright/test').Page} page page to probe
 * @param {import('@playwright/test').Locator} trigger trigger that opened the panel
 * @param {import('@playwright/test').Locator} panel open panel
 */
export async function expectAnchored(page, trigger, panel) {
    const { width, height } = page.viewportSize();
    const box = await panel.boundingBox();
    const anchor = await trigger.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    expect(box.y + box.height).toBeLessThanOrEqual(height);
    const below = Math.abs(box.y - (anchor.y + anchor.height + 4));
    const above = Math.abs(box.y + box.height - (anchor.y - 4));
    expect(Math.min(below, above)).toBeLessThan(1);
}

/**
 * Check that an element of an open panel paints on top, so no specimen covers its center.
 * @param {import('@playwright/test').Locator} target element inside the open panel
 */
export async function expectOnTop(target) {
    const hit = await target.evaluate((element) => {
        const box = element.getBoundingClientRect();
        const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
        return element.contains(top);
    });
    expect(hit, 'covered by another element').toBe(true);
}

/**
 * Check that an open panel paints above a sticky bar at the highest z-index, as only the top layer can.
 * The bar covers the viewport, so the trigger, which stays in the page, must fall under it.
 * @param {import('@playwright/test').Locator} trigger trigger that opened the panel
 * @param {import('@playwright/test').Locator} target element inside the open panel
 */
export async function expectAboveStickyBar(trigger, target) {
    const hits = await target.evaluate((element, opener) => {
        const bar = document.createElement('div');
        bar.style.cssText = 'position: sticky; inset-block-start: 0; z-index: 2147483647; block-size: 100vh; margin-block-end: -100vh; background: gray';
        document.body.prepend(bar);
        const center = (node) => {
            const box = node.getBoundingClientRect();
            return document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
        };
        const result = { trigger: center(opener) === bar, panel: element.contains(center(element)) };
        bar.remove();
        return result;
    }, await trigger.elementHandle());
    expect(hits.trigger, 'the sticky bar covers the trigger').toBe(true);
    expect(hits.panel, 'the panel paints above the sticky bar').toBe(true);
}

/** A style rule that doubles the root font size, as a browser's 200% text setting does for rem-based styles. */
export const TEXT_200 = 'html { font-size: 200% !important; }';

/**
 * List the words inside a root that wrap across lines where no wrap is needed.
 * Words split at spaces, hyphens, dashes, slashes, question marks, soft hyphens, and zero-width spaces, where browsers may wrap.
 * A path- or ID-like token, such as a URL or file path, may break when it is wider than its line; trailing sentence punctuation is stripped before that check.
 * A plain word may break only when `allowWideWords` is true and it is wider than a line at least half the viewport wide.
 * A narrower line means a squeezed layout, such as a column or chip shrunk below its words.
 * Text inside visually hidden elements, one pixel wide, is skipped.
 * @param {import('@playwright/test').Locator} root element whose rendered text to probe
 * @param {{allowWideWords?: boolean}} [options] set `allowWideWords: false` to report every broken plain word
 * @returns {Promise<Array<{word: string, element: string, text: string, size: string}>>} one entry per broken word
 */
export function midWordBreaks(root, { allowWideWords = true } = {}) {
    return root.evaluate((element, allowWide) => {
        const hidden = (node) => {
            for (let current = node; current && current !== element.parentElement; current = current.parentElement) {
                const box = current.getBoundingClientRect();
                if (box.width <= 1 || box.height <= 1) {
                    return true;
                }
            }
            return false;
        };
        const blockOf = (node) => {
            let current = node;
            while (current.parentElement && ['inline', 'contents'].includes(getComputedStyle(current).display)) {
                current = current.parentElement;
            }
            return current;
        };
        const contentWidth = (node) => {
            const style = getComputedStyle(node);
            return node.getBoundingClientRect().width - ['borderLeftWidth', 'borderRightWidth', 'paddingLeft', 'paddingRight']
                .reduce((sum, property) => sum + Number.parseFloat(style[property]), 0);
        };
        // Text directly inside a flex or grid box shares its row with sibling items, such as a chip's icon.
        const besideWidth = (block, text) => {
            const style = getComputedStyle(block);
            if (!/flex|grid/u.test(style.display)) {
                return 0;
            }
            const range = document.createRange();
            range.selectNodeContents(text);
            const first = range.getClientRects()[0];
            if (!first) {
                return 0;
            }
            const beside = [...block.children].filter((child) => {
                const box = child.getBoundingClientRect();
                return !child.contains(text) && box.width > 0 && box.top < first.bottom && box.bottom > first.top;
            });
            const gap = Number.parseFloat(style.columnGap) || 0;
            return beside.reduce((sum, child) => sum + child.getBoundingClientRect().width + gap, 0);
        };
        const measure = (text, start, length) => {
            const range = document.createRange();
            range.setStart(text, start);
            range.setEnd(text, start + length);
            const rects = [...range.getClientRects()].filter((rect) => rect.width > 0).sort((first, second) => first.top - second.top);
            return {
                lines: rects.filter((rect, index) => index === 0 || rect.top - rects[index - 1].top > rects[index - 1].height / 2).length,
                width: rects.reduce((sum, rect) => sum + rect.width, 0)
            };
        };
        const describe = (node) => `${node.localName}${[...node.classList].map((name) => `.${name}`).join('')}`;
        const broken = [];
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        for (let text = walker.nextNode(); text; text = walker.nextNode()) {
            const parent = text.parentElement;
            if (!parent || parent.closest('script, style, template, noscript') || hidden(parent)) {
                continue;
            }
            const block = blockOf(parent);
            const line = contentWidth(block) - besideWidth(block, text);
            for (const token of text.data.matchAll(/\S+/gu)) {
                const whole = measure(text, token.index, token[0].length);
                const bare = token[0].replace(/[.,;:!?)]+$/u, '');
                if (whole.lines < 2 || (/[./_@:\\#?=&\d]/u.test(bare) && whole.width > line - 1)) {
                    continue;
                }
                for (const word of token[0].matchAll(/[^\-\u00ad\u200b\u2010-\u2015/?]+/gu)) {
                    const { lines, width } = measure(text, token.index + word.index, word[0].length);
                    if (lines < 2 || (allowWide && width > line - 1 && line >= window.innerWidth / 2)) {
                        continue;
                    }
                    broken.push({
                        word: word[0],
                        element: describe(parent),
                        text: parent.textContent.trim().replace(/\s+/gu, ' ').slice(0, 60),
                        size: `${Math.round(width)} px word on a ${Math.round(line)} px line`
                    });
                }
            }
        }
        return broken;
    }, allowWideWords);
}

/** WCAG 1.4.12 text spacing: line height 1.5, paragraph spacing 2em, letter spacing 0.12em, and word spacing 0.16em. */
export const TEXT_SPACING = `* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }
p { margin-block-end: 2em !important; }`;

/**
 * List visible text that escapes an ancestor's border box sideways, or that a clipping ancestor hides.
 * The walk from each text node stops at a scroll container, whose overflow scrolls on purpose, and at an overlay.
 * Overlays are absolutely or fixed positioned elements, such as menus, tooltips, and toasts.
 * Text an ancestor clips is allowed only behind a visible ellipsis with the full text as its title or accessible name.
 * Text inside visually hidden elements, one pixel wide, is skipped.
 * @param {import('@playwright/test').Locator} root element whose rendered text to probe
 * @returns {Promise<Array<{section: string, element: string, escapes: string, text: string, overflow: string}>>} one entry per escaping text run
 */
export function escapingText(root) {
    return root.evaluate((element) => {
        const describe = (node) => `${node.localName}${[...node.classList].map((name) => `.${name}`).join('')}`;
        const hidden = (node) => {
            for (let current = node; current && current !== element.parentElement; current = current.parentElement) {
                const box = current.getBoundingClientRect();
                if (box.width <= 1 || box.height <= 1 || getComputedStyle(current).visibility === 'hidden') {
                    return true;
                }
            }
            return false;
        };
        const named = (node, text) => {
            for (let current = node; current; current = current.parentElement) {
                const label = current.getAttribute('title') || current.getAttribute('aria-label') || '';
                if (label.includes(text)) {
                    return true;
                }
            }
            return false;
        };
        const escaped = [];
        const seen = new Set();
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        for (let text = walker.nextNode(); text; text = walker.nextNode()) {
            const parent = text.parentElement;
            const content = text.data.trim();
            if (!content || !parent || parent.closest('script, style, template, noscript') || hidden(parent)) {
                continue;
            }
            // Measure words only, since preserved or hanging spaces may sit past the line end on purpose.
            const rects = [...text.data.matchAll(/\S+/gu)].flatMap((word) => {
                const range = document.createRange();
                range.setStart(text, word.index);
                range.setEnd(text, word.index + word[0].length);
                return [...range.getClientRects()].filter((rect) => rect.width > 0);
            });
            if (rects.length === 0) {
                continue;
            }
            const left = Math.min(...rects.map((rect) => rect.left));
            const right = Math.max(...rects.map((rect) => rect.right));
            for (let current = parent; current && current !== document.documentElement; current = current.parentElement) {
                const style = getComputedStyle(current);
                if (['auto', 'scroll'].includes(style.overflowX)) {
                    break;
                }
                const box = current.getBoundingClientRect();
                const outside = Math.max(box.left - left, right - box.right);
                if (outside > 1 && style.display !== 'inline' && style.display !== 'contents') {
                    const clips = ['hidden', 'clip'].includes(style.overflowX);
                    const ellipsis = clips && style.textOverflow === 'ellipsis' && named(current, content);
                    const key = `${describe(parent)}|${content}`;
                    if (!ellipsis && !seen.has(key)) {
                        seen.add(key);
                        escaped.push({
                            section: parent.closest('section[id]')?.id ?? '',
                            element: describe(parent),
                            escapes: describe(current),
                            text: content.replace(/\s+/gu, ' ').slice(0, 60),
                            overflow: `${Math.round(outside)} px${clips ? ', clipped' : ''}`
                        });
                    }
                    break;
                }
                if (['absolute', 'fixed'].includes(style.position) || current === element) {
                    break;
                }
            }
        }
        return escaped;
    });
}

/**
 * Double the root font size, as a 200% browser text size does, since every size token is in rem.
 * @param {import('@playwright/test').Page} page page whose text grows
 */
export async function enlargeText(page) {
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

/**
 * List the words of visible elements that break inside the word, one entry per broken word with its element text.
 * A word is a run of letters and digits, so a path may still wrap at its slashes and dashes.
 * @param {import('@playwright/test').Locator} locator elements whose text to measure
 * @returns {Promise<string[]>} each broken word, as `word in "element text"`
 */
export function brokenWords(locator) {
    return locator.evaluateAll((elements) => {
        const broken = [];
        for (const element of elements) {
            if (!element.checkVisibility()) {
                continue;
            }
            const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
            for (let text = walker.nextNode(); text; text = walker.nextNode()) {
                for (const match of text.data.matchAll(/[\p{L}\p{N}]+/gu)) {
                    const range = document.createRange();
                    range.setStart(text, match.index);
                    range.setEnd(text, match.index + match[0].length);
                    const lines = new Set([...range.getClientRects()].filter((rect) => rect.width > 0).map((rect) => Math.round(rect.top)));
                    if (lines.size > 1) {
                        broken.push(`${match[0]} in "${element.textContent.trim()}"`);
                    }
                }
            }
        }
        return broken;
    });
}

/**
 * List the chips whose buttons squeeze their label: the buttons must all share the label's line or all sit below it.
 * Every button must also stay inside its chip, on one row, and level with the label's first line when beside it.
 * @param {import('@playwright/test').Locator} chips the chip elements
 * @returns {Promise<string[]>} each misplaced button, as `chip label: button name`
 */
export function squeezedChipButtons(chips) {
    return chips.evaluateAll((elements) => {
        const problems = [];
        for (const chip of elements) {
            const label = chip.querySelector('.chip-combo__chip-label');
            if (!label?.checkVisibility()) {
                continue;
            }
            const text = label.getBoundingClientRect();
            const box = chip.getBoundingClientRect();
            const places = new Set();
            for (const button of chip.querySelectorAll('button')) {
                const own = button.getBoundingClientRect();
                const beside = own.top < text.bottom - 0.5 && own.bottom > text.top + 0.5 && (own.left >= text.right - 0.5 || own.right <= text.left + 0.5);
                const below = own.top >= text.bottom - 0.5;
                const inside = own.left >= box.left - 0.5 && own.right <= box.right + 0.5 && own.bottom <= box.bottom + 0.5;
                if (!(beside || below) || !inside) {
                    problems.push(`${label.textContent}: ${button.getAttribute('aria-label')}`);
                }
                places.add(beside ? 'beside' : 'below');
            }
            if (places.size > 1) {
                problems.push(`${label.textContent}: buttons split between beside and below the label`);
            }
            const tops = new Set([...chip.querySelectorAll('button')].map((button) => Math.round(button.getBoundingClientRect().top)));
            if (tops.size > 1) {
                problems.push(`${label.textContent}: buttons split over ${tops.size} rows`);
            }
            // Buttons beside a wrapped label line up with its first line, not the middle of the chip.
            if (places.has('beside') && places.size === 1) {
                const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
                const first = walker.nextNode();
                const range = document.createRange();
                range.setStart(first, 0);
                range.setEnd(first, 1);
                const line = range.getBoundingClientRect();
                const button = chip.querySelector('button').getBoundingClientRect();
                const offset = Math.abs((button.top + button.bottom) / 2 - (line.top + line.bottom) / 2);
                if (offset > 2) {
                    problems.push(`${label.textContent}: buttons ${Math.round(offset)} px off the first text line`);
                }
            }
        }
        return problems;
    });
}
