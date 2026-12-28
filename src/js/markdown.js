/**
 * Markdown renderer: parses Markdown into blocks and inline tokens, and builds safe DOM nodes from them (ADR-0003).
 *
 * Moved in from plan's markdown.js and extended with tables, strikethrough, nested lists, block quotes with their own
 * blocks, and fenced code blocks with a language label and a Copy button.
 * Every node is built with `createElement` and text nodes; no HTML string ever reaches the page.
 * Raw HTML in the input, and every link that is unsafe or that the app refuses, shows as written, as inline code.
 * Render the returned nodes inside an element with the `markdown` class, which markdown.css styles.
 */

import { createLiveRegion } from './live-region.js';

const DEFAULT_LABELS = {
    copy: 'Copy',
    copyDone: 'Copied',
    copied: 'Copied the code.',
    copyFailed: 'Could not copy the code.'
};

const COPY_DONE_MS = 2000;
const SAFE_SCHEMES = new Set(['http', 'https', 'mailto']);

const FENCE_RE = /^ {0,3}(`{3,}|~{3,})\s*([^\s`]*)[^`]*$/;
const HEADING_RE = /^ {0,3}(#{1,6})(?:\s+(.*?))?(?:\s+#+)?\s*$/;
const HR_RE = /^ {0,3}(?:(?:-\s*){3,}|(?:\*\s*){3,}|(?:_\s*){3,}|={3,}\s*)$/;
const QUOTE_RE = /^ {0,3}>\s?(.*)$/;
const ITEM_RE = /^( {0,3})([-*+]|(\d{1,9})[.)])(\s+|$)(.*)$/;
const DELIMITER_CELL_RE = /^\s*(:?)-+(:?)\s*$/;
const ESCAPABLE_RE = /[!-/:-@[-`{-~]/;

// Raw HTML that is not a tag, with the text that opens and ends it.
const NON_TAG_PARTS = [
    ['<!--', '-->'],
    ['<![CDATA[', ']]>'],
    ['<?', '?>']
];
const DECLARATION_RE = /<![A-Za-z]/y;
const TAG_NAME_RE = /[A-Za-z][A-Za-z0-9-]*/y;
// Elements that never have an end tag, so their start tag always stands on its own.
const VOID_ELEMENTS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
// Elements whose content is text up to their own end tag, so tags inside it never count.
const RAW_TEXT_ELEMENTS = new Set(['script', 'style', 'textarea', 'title']);
// The end tag of each raw text element, in any case.
const RAW_TEXT_END_RES = new Map([...RAW_TEXT_ELEMENTS].map(name => [name, new RegExp(`</${name}(?=[\\s/>])`, 'gi')]));

/**
 * Return the indentation width of a line, with tabs stopping at every fourth column.
 * @param {string} line source line
 * @returns {number} the width of its leading spaces and tabs
 */
function indentOf(line) {
    let width = 0;
    for (const char of line) {
        if (char === ' ') {
            width += 1;
        }
        else if (char === '\t') {
            width += 4 - (width % 4);
        }
        else {
            break;
        }
    }
    return width;
}

/**
 * Remove up to a width of leading spaces and tabs from a line, keeping every other tab as written.
 * @param {string} line source line
 * @param {number} width indentation width to remove
 * @returns {string} the line without that indentation
 */
function dedent(line, width) {
    let removed = 0;
    let index = 0;
    while (index < line.length && removed < width && (line[index] === ' ' || line[index] === '\t')) {
        removed += line[index] === '\t' ? 4 - (removed % 4) : 1;
        index += 1;
    }
    return line.slice(index);
}

/**
 * Return the item marker of a list line, or `null` when the line starts no list item.
 * @param {string} line source line
 * @returns {{indent: number, ordered: boolean, start: number, content: number, text: string}|null} the marker
 */
function listItem(line) {
    const match = ITEM_RE.exec(line);
    if (!match) {
        return null;
    }
    const [, indent, marker, number, gap, text] = match;
    // A gap of five or more spaces starts indented content, so the item's content begins one space after the marker.
    const width = gap.length === 0 || gap.length > 4 ? 1 : gap.length;
    return {
        indent: indent.length,
        ordered: number !== undefined,
        start: number === undefined ? 1 : Number(number),
        content: indent.length + marker.length + width,
        text: gap.length > 4 ? `${gap.slice(1)}${text}` : text
    };
}

/**
 * Split a table row into its cell texts, keeping pipes that are escaped or inside a code span.
 * @param {string} line table row
 * @returns {string[]} the trimmed cell texts, with `\|` turned into `|`
 */
function splitRow(line) {
    let row = line.trim();
    if (row.startsWith('|')) {
        row = row.slice(1);
    }
    if (row.endsWith('|') && !row.endsWith('\\|')) {
        row = row.slice(0, -1);
    }
    const cells = [];
    let cell = '';
    let index = 0;
    while (index < row.length) {
        const char = row[index];
        if (char === '\\' && row[index + 1] === '|') {
            cell += '|';
            index += 2;
            continue;
        }
        if (char === '`') {
            const run = /^`+/.exec(row.slice(index))[0];
            const close = row.indexOf(run, index + run.length);
            if (close !== -1) {
                cell += row.slice(index, close + run.length);
                index = close + run.length;
                continue;
            }
            cell += run;
            index += run.length;
            continue;
        }
        if (char === '|') {
            cells.push(cell.trim());
            cell = '';
            index += 1;
            continue;
        }
        cell += char;
        index += 1;
    }
    cells.push(cell.trim());
    return cells;
}

/**
 * Return the column alignments of a table delimiter row, or `null` when the line is no delimiter row.
 * @param {string} line candidate delimiter row
 * @returns {Array<'left'|'right'|'center'|null>|null} one alignment per column
 */
function delimiterRow(line) {
    if (!line || !line.includes('-') || !/^[\s|:-]+$/.test(line)) {
        return null;
    }
    const cells = splitRow(line);
    const align = [];
    for (const cell of cells) {
        const match = DELIMITER_CELL_RE.exec(cell);
        if (!match) {
            return null;
        }
        const [, left, right] = match;
        align.push(left && right ? 'center' : right ? 'right' : left ? 'left' : null);
    }
    return align;
}

/**
 * Tell whether a table starts at a line: a header row with pipes, then a delimiter row with as many columns.
 * @param {string[]} lines source lines
 * @param {number} index line to test
 * @returns {boolean} whether a table starts there
 */
function startsTable(lines, index) {
    const line = lines[index];
    if (!line.includes('|') || index + 1 >= lines.length) {
        return false;
    }
    const align = delimiterRow(lines[index + 1]);
    return align !== null && align.length === splitRow(line).length;
}

/**
 * Tell whether a line starts a block that ends a paragraph.
 * @param {string[]} lines source lines
 * @param {number} index line to test
 * @returns {boolean} whether the line interrupts a paragraph
 */
function interruptsParagraph(lines, index) {
    const line = lines[index];
    const item = listItem(line);
    return FENCE_RE.test(line)
        || HEADING_RE.test(line)
        || HR_RE.test(line)
        || QUOTE_RE.test(line)
        || (item !== null && item.text.trim() !== '' && (!item.ordered || item.start === 1))
        || startsTable(lines, index);
}

/**
 * Read a list from its first line, with nested content kept inside each item.
 * @param {string[]} lines source lines
 * @param {number} first index of the list's first line
 * @returns {{block: object, next: number}} the list block and the index after it
 */
function readList(lines, first) {
    const head = listItem(lines[first]);
    const items = [];
    let index = first;
    while (index < lines.length) {
        const marker = listItem(lines[index]);
        if (!marker || marker.ordered !== head.ordered || HR_RE.test(lines[index])) {
            break;
        }
        const itemLines = [marker.text];
        index += 1;
        while (index < lines.length) {
            const line = lines[index];
            if (!line.trim()) {
                // A blank line keeps the item open only when indented content follows it.
                let next = index + 1;
                while (next < lines.length && !lines[next].trim()) {
                    next += 1;
                }
                if (next < lines.length && indentOf(lines[next]) >= marker.content) {
                    itemLines.push(...lines.slice(index, next).map(() => ''));
                    index = next;
                    continue;
                }
                break;
            }
            if (indentOf(line) >= marker.content) {
                itemLines.push(dedent(line, marker.content));
            }
            else if (listItem(line) || interruptsParagraph(lines, index)) {
                break;
            }
            else {
                // A lazy continuation line carries on the item's text.
                itemLines.push(line.trim());
            }
            index += 1;
        }
        const blocks = parseBlocks(itemLines.join('\n'));
        const text = blocks[0]?.type === 'paragraph' ? blocks.shift().text : '';
        items.push({ text, blocks });
        // Blank lines between items keep one list, as long as the next item has the same kind of marker.
        let next = index;
        while (next < lines.length && !lines[next].trim()) {
            next += 1;
        }
        const following = next < lines.length ? listItem(lines[next]) : null;
        if (next > index && following?.ordered === head.ordered && !HR_RE.test(lines[next])) {
            index = next;
        }
    }
    const block = { type: 'list', ordered: head.ordered, items };
    if (head.ordered) {
        block.start = head.start;
    }
    return { block, next: index };
}

/**
 * Parse Markdown into blocks: `heading`, `paragraph`, `list`, `quote`, `hr`, `table`, and `code`.
 * @param {string} markdown Markdown text
 * @returns {Array<object>} the parsed blocks; lists and quotes hold their nested blocks
 */
export function parseBlocks(markdown) {
    const lines = String(markdown ?? '').replace(/\r\n?/g, '\n').split('\n');
    const blocks = [];
    let index = 0;
    while (index < lines.length) {
        const line = lines[index];
        if (!line.trim()) {
            index += 1;
            continue;
        }
        const fence = FENCE_RE.exec(line);
        if (fence) {
            const [, mark, lang] = fence;
            const indent = indentOf(line);
            const close = new RegExp(`^ {0,3}${mark[0] === '`' ? '`' : '~'}{${mark.length},}\\s*$`);
            const codeLines = [];
            index += 1;
            while (index < lines.length && !close.test(lines[index])) {
                codeLines.push(dedent(lines[index], indent));
                index += 1;
            }
            index += 1;
            blocks.push({ type: 'code', lang, text: codeLines.join('\n') });
            continue;
        }
        const heading = HEADING_RE.exec(line);
        if (heading) {
            blocks.push({ type: 'heading', level: heading[1].length, text: (heading[2] ?? '').trim() });
            index += 1;
            continue;
        }
        if (HR_RE.test(line)) {
            blocks.push({ type: 'hr' });
            index += 1;
            continue;
        }
        if (QUOTE_RE.test(line)) {
            const quoteLines = [];
            while (index < lines.length && QUOTE_RE.test(lines[index])) {
                quoteLines.push(QUOTE_RE.exec(lines[index])[1]);
                index += 1;
            }
            blocks.push({ type: 'quote', blocks: parseBlocks(quoteLines.join('\n')) });
            continue;
        }
        if (listItem(line)) {
            const { block, next } = readList(lines, index);
            blocks.push(block);
            index = next;
            continue;
        }
        if (startsTable(lines, index)) {
            const head = splitRow(line);
            const align = delimiterRow(lines[index + 1]);
            const rows = [];
            index += 2;
            while (index < lines.length && lines[index].trim() && lines[index].includes('|')) {
                const cells = splitRow(lines[index]).slice(0, head.length);
                while (cells.length < head.length) {
                    cells.push('');
                }
                rows.push(cells);
                index += 1;
            }
            blocks.push({ type: 'table', align, head, rows });
            continue;
        }
        const paraLines = [line.trim()];
        index += 1;
        while (index < lines.length && lines[index].trim() && !interruptsParagraph(lines, index)) {
            paraLines.push(lines[index].trim());
            index += 1;
        }
        blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
    }
    return blocks;
}

/**
 * Find the closing delimiter of an emphasis, strong, or strikethrough span.
 * Code spans inside are skipped, and a single delimiter skips doubled ones, so `*a **b** c*` closes at the end.
 * @param {string} source inline text
 * @param {number} from index after the opening delimiter
 * @param {string} delimiter `*`, `_`, `**`, `__`, or `~~`
 * @returns {number} the index of the closing delimiter, or -1
 */
function findClose(source, from, delimiter) {
    const char = delimiter[0];
    let index = from;
    while (index < source.length) {
        const current = source[index];
        if (current === '\\') {
            index += 2;
            continue;
        }
        if (current === '`') {
            const run = /^`+/.exec(source.slice(index))[0];
            const close = source.indexOf(run, index + run.length);
            index = close === -1 ? index + run.length : close + run.length;
            continue;
        }
        if (source.startsWith(delimiter, index) && index > from && !/\s/.test(source[index - 1])) {
            const after = source[index + delimiter.length];
            const flanked = char !== '_' || !after || !/[\p{L}\p{N}]/u.test(after);
            if (delimiter.length === 2 || source[index + 1] !== char) {
                if (flanked) {
                    return index;
                }
            }
        }
        if (delimiter.length === 1 && source.startsWith(char + char, index)) {
            const close = findClose(source, index + 2, char + char);
            index = close === -1 ? index + 2 : close + 2;
            continue;
        }
        index += 1;
    }
    return -1;
}

/**
 * Read a link at an index: `[label](target)`, with one level of parentheses allowed in the target.
 * @param {string} source inline text
 * @param {number} start index of the `[`
 * @returns {{token: object, end: number}|null} the link token and the index after it
 */
function readLink(source, start) {
    const labelEnd = source.indexOf(']', start + 1);
    if (labelEnd <= start + 1 || source[labelEnd + 1] !== '(') {
        return null;
    }
    let depth = 0;
    let index = labelEnd + 2;
    while (index < source.length) {
        const char = source[index];
        if (char === '(') {
            depth += 1;
        }
        else if (char === ')') {
            if (depth === 0) {
                break;
            }
            depth -= 1;
        }
        index += 1;
    }
    if (index >= source.length) {
        return null;
    }
    const href = source.slice(labelEnd + 2, index).trim();
    if (!href) {
        return null;
    }
    const raw = source.slice(start, index + 1);
    return { token: { type: 'link', label: source.slice(start + 1, labelEnd), href, raw }, end: index + 1 };
}

/**
 * Read the inline construct that starts at an index, if any.
 * @param {string} source inline text
 * @param {number} index index to read at
 * @returns {{token: object, end: number}|null} the token and the index after it
 */
function readToken(source, index) {
    const char = source[index];
    if (char === '`') {
        const run = /^`+/.exec(source.slice(index))[0];
        const close = source.indexOf(run, index + run.length);
        if (close === -1 || source[close + run.length] === '`') {
            return { token: { type: 'text', text: run }, end: index + run.length };
        }
        let text = source.slice(index + run.length, close);
        if (text.length > 2 && text.startsWith(' ') && text.endsWith(' ') && text.trim()) {
            text = text.slice(1, -1);
        }
        return { token: { type: 'code', text }, end: close + run.length };
    }
    if (char === '<') {
        const end = htmlEnd(source, index);
        return end === -1 ? null : { token: { type: 'html', text: source.slice(index, end) }, end };
    }
    if (char === '[') {
        return readLink(source, index);
    }
    const spans = [['**', 'strong'], ['__', 'strong'], ['~~', 'del'], ['*', 'em'], ['_', 'em']];
    for (const [delimiter, type] of spans) {
        if (!source.startsWith(delimiter, index)) {
            continue;
        }
        const next = source[index + delimiter.length];
        if (!next || /\s/.test(next)) {
            return null;
        }
        // An underscore inside a word, as in snake_case, starts no span.
        if (delimiter[0] === '_' && index > 0 && /[\p{L}\p{N}]/u.test(source[index - 1])) {
            return null;
        }
        const close = findClose(source, index + delimiter.length, delimiter);
        if (close !== -1) {
            return { token: { type, text: source.slice(index + delimiter.length, close) }, end: close + delimiter.length };
        }
    }
    return null;
}

/**
 * Read an HTML start or end tag at an index.
 * A quoted attribute value may hold `<` and `>`, so the tag ends at the first `>` outside quotes.
 * @param {string} source inline Markdown
 * @param {number} index index of the `<`
 * @returns {{name: string, closing: boolean, selfClosing: boolean, end: number}|null} the tag, or `null`
 */
function readTag(source, index) {
    let at = index + 1;
    const closing = source[at] === '/';
    if (closing) {
        at += 1;
    }
    TAG_NAME_RE.lastIndex = at;
    const name = TAG_NAME_RE.exec(source);
    if (!name) {
        return null;
    }
    at += name[0].length;
    if (!/[\s/>]/.test(source[at] ?? '')) {
        return null;
    }
    let quote = '';
    let previous = '';
    for (; at < source.length; at++) {
        const char = source[at];
        if (quote) {
            if (char === quote) {
                quote = '';
            }
            continue;
        }
        // A quote opens a value only right after `=`, as in alt="a > b".
        if ((char === '"' || char === '\'') && previous === '=') {
            quote = char;
        }
        else if (char === '<') {
            return null;
        }
        else if (char === '>') {
            return { name: name[0].toLowerCase(), closing, selfClosing: previous === '/', end: at + 1 };
        }
        if (!/\s/.test(char)) {
            previous = char;
        }
    }
    // A tag that never closes runs to the end of the text.
    return { name: name[0].toLowerCase(), closing, selfClosing: false, end: source.length };
}

/**
 * Return the index after a comment, CDATA section, processing instruction, or declaration at an index, or -1.
 * One that never ends runs to the end of the text.
 * @param {string} source inline Markdown
 * @param {number} index index of the `<`
 * @returns {number} the index after it, or -1
 */
function nonTagEnd(source, index) {
    const part = partEnd(source, index);
    if (part !== -1) {
        return part;
    }
    DECLARATION_RE.lastIndex = index;
    if (DECLARATION_RE.test(source)) {
        return declarationEnd(source, index);
    }
    return -1;
}

/**
 * Return the index after a comment, CDATA section, or processing instruction at an index, or -1.
 * One that never ends runs to the end of the text.
 * @param {string} source inline Markdown
 * @param {number} index index of the `<`
 * @returns {number} the index after it, or -1
 */
function partEnd(source, index) {
    for (const [open, close] of NON_TAG_PARTS) {
        if (source.startsWith(open, index)) {
            const end = source.indexOf(close, index + open.length);
            return end === -1 ? source.length : end + close.length;
        }
    }
    return -1;
}

/**
 * Return the index after a declaration such as `<!DOCTYPE x [ ... ]>`.
 * Quoted values and the bracketed internal subset, with its comments and
 * processing instructions, never end it; one that never ends runs to the end of the text.
 * @param {string} source inline Markdown
 * @param {number} index index of the `<`
 * @returns {number} the index after the declaration
 */
function declarationEnd(source, index) {
    let quote = '';
    let subset = 0;
    for (let at = index + 2; at < source.length; at++) {
        const char = source[at];
        if (quote) {
            if (char === quote) {
                quote = '';
            }
            continue;
        }
        if (char === '"' || char === '\'') {
            quote = char;
        }
        else if (char === '<' && subset > 0) {
            const part = partEnd(source, at);
            if (part !== -1) {
                // Step back one, so the loop resumes right after the part.
                at = part - 1;
            }
        }
        else if (char === '[') {
            subset += 1;
        }
        else if (char === ']' && subset > 0) {
            subset -= 1;
        }
        else if (char === '>' && subset === 0) {
            return at + 1;
        }
    }
    return source.length;
}

/**
 * Return the index after the end tag of a raw text element such as `script`, or the end of the text without one.
 * @param {string} source inline Markdown
 * @param {number} from index after the start tag
 * @param {string} name lowercase element name
 * @returns {number} the index after the end tag
 */
function rawTextEnd(source, from, name) {
    const pattern = RAW_TEXT_END_RES.get(name);
    pattern.lastIndex = from;
    let match;
    while ((match = pattern.exec(source))) {
        const tag = readTag(source, match.index);
        if (tag) {
            return tag.end;
        }
    }
    return source.length;
}

/**
 * Return the index after the raw HTML at an index, or -1 when no raw HTML starts there.
 * An element runs to the end tag that matches its nesting depth; with no such end tag,
 * it runs to the end of the text, so no Markdown inside it ever renders.
 * Tags inside comments, CDATA sections, processing instructions, declarations,
 * quoted attribute values, and raw text elements never count toward the nesting depth.
 * End tags, void elements, and self-closing tags stand on their own.
 * @param {string} source inline Markdown
 * @param {number} index index of the `<`
 * @returns {number} the index after the raw HTML, or -1
 */
function htmlEnd(source, index) {
    const other = nonTagEnd(source, index);
    if (other !== -1) {
        return other;
    }
    const open = readTag(source, index);
    if (!open) {
        return -1;
    }
    if (open.closing || open.selfClosing || VOID_ELEMENTS.has(open.name)) {
        return open.end;
    }
    if (RAW_TEXT_ELEMENTS.has(open.name)) {
        return rawTextEnd(source, open.end, open.name);
    }
    let depth = 1;
    let at = open.end;
    while ((at = source.indexOf('<', at)) !== -1) {
        const skip = nonTagEnd(source, at);
        if (skip !== -1) {
            at = skip;
            continue;
        }
        const tag = readTag(source, at);
        if (!tag) {
            at += 1;
            continue;
        }
        if (!tag.closing && !tag.selfClosing && RAW_TEXT_ELEMENTS.has(tag.name)) {
            at = rawTextEnd(source, tag.end, tag.name);
            continue;
        }
        if (tag.name === open.name && !tag.selfClosing) {
            depth += tag.closing ? -1 : 1;
            if (depth === 0) {
                return tag.end;
            }
        }
        at = tag.end;
    }
    return source.length;
}

/**
 * Parse inline Markdown into tokens: `text`, `code`, `strong`, `em`, `del`, `link`, and `html`.
 * Strong, emphasis, and strikethrough tokens hold their inner Markdown text; links hold their source as `raw`.
 * @param {string} text inline Markdown
 * @returns {Array<object>} the parsed tokens
 */
export function parseInline(text) {
    const source = String(text ?? '');
    const tokens = [];
    let plain = '';
    let index = 0;
    while (index < source.length) {
        const char = source[index];
        if (char === '\\' && ESCAPABLE_RE.test(source[index + 1] ?? '')) {
            plain += source[index + 1];
            index += 2;
            continue;
        }
        const read = '`<[*_~'.includes(char) ? readToken(source, index) : null;
        if (!read || read.token.type === 'text') {
            plain += read ? read.token.text : char;
            index = read ? read.end : index + 1;
            continue;
        }
        if (plain) {
            tokens.push({ type: 'text', text: plain });
            plain = '';
        }
        tokens.push(read.token);
        index = read.end;
    }
    if (plain) {
        tokens.push({ type: 'text', text: plain });
    }
    return tokens;
}

/**
 * Return a link target that is safe to use, or `null`.
 * Only `http`, `https`, and `mailto` targets and relative paths pass; control characters,
 * which can hide a scheme, and protocol-relative targets never do.
 * @param {unknown} href candidate target
 * @returns {string|null} the trimmed target, or `null` when it is unsafe
 */
export function safeHref(href) {
    if (typeof href !== 'string') {
        return null;
    }
    const value = href.trim();
    if (!value || /[\u0000-\u001f\u007f]/.test(value) || /^[\\/]{2}|^\\/.test(value)) {
        return null;
    }
    const scheme = /^([A-Za-z][A-Za-z0-9+.-]*):/.exec(value);
    if (scheme) {
        return SAFE_SCHEMES.has(scheme[1].toLowerCase()) ? value : null;
    }
    return value;
}

/**
 * Build the renderer's helpers for one call of `renderMarkdown`.
 * @param {object} options the normalized render options
 * @returns {{blocks: (blocks: Array<object>) => Node[]}} the block renderer
 */
function createRenderer(options) {
    const doc = options.document;
    const labels = { ...DEFAULT_LABELS, ...options.labels };
    // Timer functions are called on their own, since browsers refuse a setTimeout called as a method of another object.
    const { setTimeout: setTimer, clearTimeout: clearTimer } = options;
    let region = null;
    const announce = options.announce ?? ((message, settings) => {
        region ??= createLiveRegion({ document: doc });
        region.announce(message, settings);
    });

    // Creates an element with attributes and children; strings become text nodes.
    const el = (tag, attributes = {}, children = []) => {
        const element = doc.createElement(tag);
        for (const [name, value] of Object.entries(attributes)) {
            if (value !== null && value !== undefined) {
                element.setAttribute(name, String(value));
            }
        }
        element.append(...children);
        return element;
    };

    const code = text => el('code', {}, [text]);

    const inline = text => parseInline(text).map(token => {
        if (token.type === 'code' || token.type === 'html') {
            return code(token.text);
        }
        if (token.type === 'strong' || token.type === 'em' || token.type === 'del') {
            return el(token.type, {}, inline(token.text));
        }
        if (token.type === 'link') {
            const href = safeHref(options.link ? options.link(token.href) : token.href);
            if (href === null) {
                return code(token.raw);
            }
            const external = /^https?:/i.test(href);
            return el('a', { href, target: external ? '_blank' : null, rel: external ? 'noopener noreferrer' : null }, [token.label]);
        }
        return token.text;
    });

    const copyButton = text => {
        const button = el('button', { class: 'button button--quiet button--small markdown__copy', type: 'button' }, [labels.copy]);
        let timer = null;
        button.addEventListener('click', () => {
            const clipboard = options.clipboard ?? doc.defaultView?.navigator?.clipboard;
            const write = clipboard ? Promise.resolve().then(() => clipboard.writeText(text)) : Promise.reject(new Error('No clipboard'));
            write.then(() => {
                if (timer !== null) {
                    clearTimer(timer);
                }
                button.textContent = labels.copyDone;
                timer = setTimer(() => {
                    button.textContent = labels.copy;
                }, COPY_DONE_MS);
                announce(labels.copied);
            }, () => announce(labels.copyFailed, { politeness: 'assertive' }));
        });
        return button;
    };

    const cell = (tag, text, align) => el(tag, { scope: tag === 'th' ? 'col' : null, 'data-align': align }, inline(text));

    const block = item => {
        switch (item.type) {
            case 'heading': {
                const level = Math.min(6, Math.max(1, item.level + options.headingOffset));
                return el(`h${level}`, {}, inline(item.text));
            }
            case 'hr':
                return el('hr');
            case 'quote':
                return el('blockquote', {}, blocks(item.blocks));
            case 'list':
                return el(item.ordered ? 'ol' : 'ul', { start: item.ordered && item.start !== 1 ? item.start : null },
                    item.items.map(entry => el('li', {}, [...inline(entry.text), ...blocks(entry.blocks)])));
            case 'table':
                return el('div', { class: 'markdown__table', tabindex: 0 }, [el('table', {}, [
                    el('thead', {}, [el('tr', {}, item.head.map((text, column) => cell('th', text, item.align[column])))]),
                    el('tbody', {}, item.rows.map(row => el('tr', {}, row.map((text, column) => cell('td', text, item.align[column])))))
                ])]);
            case 'code': {
                const bar = el('div', { class: 'markdown__code-bar' }, [
                    ...(item.lang ? [el('span', { class: 'markdown__code-lang' }, [item.lang])] : []),
                    copyButton(item.text)
                ]);
                return el('div', { class: 'markdown__code' }, [bar, el('pre', { tabindex: 0 }, [code(item.text)])]);
            }
            default:
                return el('p', {}, inline(item.text));
        }
    };

    const blocks = items => items.map(block);

    return { blocks };
}

/**
 * Render Markdown into safe DOM nodes.
 * @param {string} markdown Markdown text
 * @param {object} [options] render options
 * @param {Document} [options.document] document that creates the nodes, the global one by default
 * @param {number} [options.headingOffset] levels to add to each heading, never past `h6`; 0 by default
 * @param {(href: string) => string|null|undefined} [options.link] accepts, rewrites, or refuses (`null`) each link target;
 *   the result must still be an `http`, `https`, or `mailto` target or a relative path
 * @param {{writeText: (text: string) => Promise<void>}} [options.clipboard] clipboard, `navigator.clipboard` by default
 * @param {(message: string, settings?: {politeness?: 'polite'|'assertive'}) => void} [options.announce] announcer,
 *   the shared live region by default
 * @param {{copy?: string, copyDone?: string, copied?: string, copyFailed?: string}} [options.labels] Copy button texts
 * @param {typeof setTimeout} [options.setTimeout] timer function, for tests
 * @param {typeof clearTimeout} [options.clearTimeout] timer cancel function, for tests
 * @returns {Node[]} the rendered block elements, to append inside an element with the `markdown` class
 */
export function renderMarkdown(markdown, options = {}) {
    const renderer = createRenderer({
        ...options,
        document: options.document ?? globalThis.document,
        headingOffset: options.headingOffset ?? 0,
        setTimeout: options.setTimeout ?? globalThis.setTimeout,
        clearTimeout: options.clearTimeout ?? globalThis.clearTimeout
    });
    return renderer.blocks(parseBlocks(markdown));
}
