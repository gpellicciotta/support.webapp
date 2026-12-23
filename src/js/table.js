/**
 * Sortable and filterable data table component (`table.js`), promoted from modernize.server (`e1f28122`)
 * and built on `table-state.js`, `menu.js`, `tooltip.js`, `field.js`, and `live-region.js`.
 *
 * - Keeps filters, sort order, page size, and client page number in the URL hash query via `table-state.js`.
 * - Every sortable column header cycles its first direction (descending for numbers, bytes, and dates; ascending for text),
 *   then the opposite direction, then the default sort; the default sort column toggles between its two directions only.
 * - Announces every sort change politely through `live-region.js` (or an explicit `announce` callback).
 * - Switches rows into cards below `data-table-cards-below` (`48rem` by default) or whenever the table overflows its frame,
 *   revealing a synchronized "Sort by" `<select>` whose options state column and direction in words (grouped above 6 columns).
 * - Provides shared UTC time cells (`createTimeCell`, `attachTimeTooltips`) and RFC 4180 CSV serialization (`formatTableCsv`).
 * - Selects elements exclusively through `data-table-*` and `data-table-state-*` hooks and semantic tags, never CSS classes.
 */

import { attachField } from './field.js';
import { createIcon } from './icon.js';
import { createLiveRegion } from './live-region.js';
import { attachMenus } from './menu.js';
import {
    attachTableState,
    describeSort,
    firstSortDirection,
    formatSort,
    parseSort
} from './table-state.js';
import { createTooltip } from './tooltip.js';

const DEFAULT_CARDS_BELOW = '48rem';
const DEFAULT_NOUN = ['item', 'items'];
let idCounter = 0;

/**
 * Generate a unique ID with a readable prefix.
 * @param {string} prefix identifier prefix
 * @returns {string} unique ID
 */
function nextId(prefix) {
    idCounter += 1;
    return `${prefix}-${idCounter}`;
}

/**
 * Format a count with its singular or plural noun.
 * @param {number} count item count
 * @param {string|[string, string]} [noun] singular noun or `[singular, plural]`
 * @returns {string} formatted count phrase
 */
function pluralize(count, noun = DEFAULT_NOUN) {
    const [singular, plural] = Array.isArray(noun) ? [noun[0], noun[1] ?? `${noun[0]}s`] : [noun, `${noun}s`];
    return `${count} ${count === 1 ? singular : plural}`;
}

/**
 * Format an ISO instant as `YYYY-MM-DD HH:mm` in the requested time zone (local by default).
 * @param {string|Date|number} iso ISO 8601 instant, Date, or epoch milliseconds
 * @param {{timeZone?: string, locale?: string}} [options] formatting options
 * @returns {string} formatted timestamp, or `''` when invalid
 */
export function formatLocalTime(iso, options = {}) {
    if (iso === null || iso === undefined || iso === '') {
        return '';
    }
    const date = iso instanceof Date ? iso : new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return String(iso);
    }
    const formatter = new Intl.DateTimeFormat(options.locale ?? 'en', {
        timeZone: options.timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
    });
    const parts = Object.fromEntries(formatter.formatToParts(date).map((part) => [part.type, part.value]));
    return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}`;
}

/**
 * Format an ISO instant as `YYYY-MM-DD HH:mm` in UTC.
 * @param {string|Date|number} iso ISO 8601 instant, Date, or epoch milliseconds
 * @returns {string} formatted UTC timestamp, or `''` when invalid
 */
export function formatUtcTime(iso) {
    return formatLocalTime(iso, { timeZone: 'UTC' });
}

/**
 * Build a table cell containing a `<time class="table__time" tabindex="0">` in local time
 * that breaks only between date and time and carries its UTC instant for a shared library tooltip.
 * @param {Document} doc owning document
 * @param {string|Date|number} iso ISO 8601 instant
 * @param {{label?: string, timeZone?: string, id?: string}} [options] cell options
 * @returns {HTMLTableCellElement} built `<td>` element
 */
export function createTimeCell(doc, iso, options = {}) {
    const td = doc.createElement('td');
    td.className = 'table__nowrap';
    if (options.label) {
        td.setAttribute('data-label', options.label);
    }
    const date = iso instanceof Date ? iso : new Date(iso);
    if (iso === null || iso === undefined || iso === '' || Number.isNaN(date.getTime())) {
        td.textContent = '—';
        return td;
    }
    const utcIso = date.toISOString().replace(/\.\d+Z$/, 'Z');
    const localText = formatLocalTime(date, { timeZone: options.timeZone });
    const utcText = `${formatUtcTime(date)} UTC`;

    const time = doc.createElement('time');
    time.className = 'table__time';
    time.setAttribute('datetime', utcIso);
    time.tabIndex = 0;
    time.setAttribute('data-table-time-tooltip', utcText);
    if (options.id) {
        time.id = options.id;
    }

    const wrapper = doc.createElement('span');
    const pieces = localText.split(' ');
    pieces.forEach((piece, index) => {
        if (index > 0) {
            wrapper.append(doc.createTextNode(' '));
        }
        const span = doc.createElement('span');
        span.textContent = piece;
        wrapper.append(span);
    });
    time.append(wrapper);
    td.append(time);
    return td;
}

/**
 * Attach shared library UTC tooltips (one open at a time, 4 px gap, wrapping, Escape closes)
 * to every `time[data-table-time-tooltip]` or `time[datetime][tabindex]` inside `root`.
 * @param {ParentNode} root container to scan
 * @param {{document?: Document, gap?: number}} [options] tooltip options
 * @returns {{refresh: () => void, destroy: () => void}} controller
 */
export function attachTimeTooltips(root, options = {}) {
    const doc = options.document ?? root.ownerDocument ?? globalThis.document;
    const gap = options.gap ?? 4;
    const controllers = new Map();

    function refresh() {
        const present = new Set(root.querySelectorAll('time[data-table-time-tooltip], time[datetime][tabindex]'));
        for (const [node, controller] of controllers) {
            if (!present.has(node) || !node.isConnected) {
                controller.destroy();
                controllers.delete(node);
            }
        }
        for (const time of present) {
            if (controllers.has(time)) {
                continue;
            }
            const text = time.getAttribute('data-table-time-tooltip')
                || `${formatUtcTime(time.getAttribute('datetime'))} UTC`;
            if (!text.trim()) {
                continue;
            }
            controllers.set(time, createTooltip(doc, { trigger: time, text, gap }));
        }
    }

    refresh();

    return {
        refresh,
        destroy() {
            for (const controller of controllers.values()) {
                controller.destroy();
            }
            controllers.clear();
        }
    };
}

/**
 * Populate a "Sort by" `<select>` with options describing each sortable column and direction in words.
 * When more than six sortable columns exist, options are grouped in one `<optgroup>` per column.
 * @param {HTMLSelectElement} select target `<select>` element
 * @param {Array<object>} columns column descriptors
 * @param {{defaultSort?: string, words?: object}} [options] sort options
 */
export function populateSortSelect(select, columns, options = {}) {
    const doc = select.ownerDocument;
    const sortable = (columns ?? []).filter((column) => column && column.sortable !== false);
    const defaultSort = options.defaultSort ?? '';
    const defaultParsed = parseSort(defaultSort, sortable);
    const defaultToken = defaultParsed ? formatSort(defaultParsed.key, defaultParsed.direction) : '';
    const groupByColumn = sortable.length > 6;

    const nodes = [];
    if (defaultParsed) {
        const option = doc.createElement('option');
        option.value = '';
        option.textContent = describeSort(defaultParsed.column, defaultParsed.direction, { isDefault: true, words: options.words });
        nodes.push(option);
    }
    else {
        const option = doc.createElement('option');
        option.value = '';
        option.textContent = 'Default order';
        nodes.push(option);
    }

    for (const column of sortable) {
        const first = firstSortDirection(column);
        const opposite = first === 'ascending' ? 'descending' : 'ascending';
        const host = groupByColumn ? doc.createElement('optgroup') : null;
        if (host) {
            host.label = column.label ?? column.key;
        }
        for (const direction of [first, opposite]) {
            const token = formatSort(column.key, direction);
            if (token === defaultToken) {
                continue;
            }
            const option = doc.createElement('option');
            option.value = token;
            option.textContent = describeSort(column, direction, { words: options.words });
            if (host) {
                host.append(option);
            }
            else {
                nodes.push(option);
            }
        }
        if (host && host.children.length > 0) {
            nodes.push(host);
        }
    }
    select.replaceChildren(...nodes);
}

/**
 * Quote one RFC 4180 CSV field value when it holds a comma, double quote, CR, or LF.
 * @param {unknown} value field value
 * @returns {string} RFC 4180 encoded cell
 */
function csvField(value) {
    if (value === null || value === undefined || value === false) {
        return '';
    }
    const text = String(value);
    if (/[",\r\n]/.test(text)) {
        return `"${text.replaceAll('"', '""')}"`;
    }
    return text;
}

/**
 * Serialize table columns and rows to RFC 4180 UTF-8 CSV text with CRLF line endings.
 * Excludes non-sortable actions columns unless `column.csv === true` or a `column.csv` function is given.
 * @param {Array<object>} columns column descriptors
 * @param {Array<object|Array>} rows rows in their current displayed order
 * @returns {string} RFC 4180 CSV text
 */
export function formatTableCsv(columns, rows) {
    const dataCols = (columns ?? []).filter((col) => col && col.csv !== false && (col.sortable !== false || col.csv === true || typeof col.csv === 'function'));
    const header = dataCols.map((col) => csvField(col.csvLabel ?? col.label ?? col.key)).join(',');
    const lines = (rows ?? []).map((row) => dataCols.map((col, idx) => {
        const raw = typeof col.csv === 'function'
            ? col.csv(row, idx)
            : (Array.isArray(row) ? row[idx] : row?.[col.key]);
        if (raw === null || raw === undefined || raw === false || raw === '—' || raw === '–') {
            return '';
        }
        if (raw instanceof Date) {
            return csvField(raw.toISOString().replace(/\.\d+Z$/, 'Z'));
        }
        return csvField(raw);
    }).join(','));
    return `${[header, ...lines].join('\r\n')}\r\n`;
}

/**
 * Read a static `<tr>` element's cells into a plain object keyed by column keys for declarative DOM sorting/filtering.
 * @param {HTMLTableRowElement} tr table row
 * @param {Array<object>} columns column descriptors
 * @returns {Record<string, unknown>} extracted row record
 */
function readDomRow(tr, columns) {
    const cells = [...tr.children];
    const record = {};
    columns.forEach((col, index) => {
        const cell = cells[index];
        if (!cell) {
            record[col.key] = null;
            return;
        }
        const time = cell.querySelector('time[datetime]');
        if (time) {
            record[col.key] = time.getAttribute('datetime');
        }
        else if (cell.hasAttribute('data-sort-value')) {
            record[col.key] = cell.getAttribute('data-sort-value');
        }
        else {
            record[col.key] = cell.textContent.trim();
        }
    });
    return record;
}

/**
 * Attach sortable, filterable, URL-persisted, and card-responsive behavior to a `.table__view` root.
 * Uses only `data-table-*` and `data-table-state-*` hooks and semantic HTML tags, never CSS classes.
 *
 * @param {HTMLElement} root `.table__view` container element
 * @param {object} [options] table options
 * @param {Array<object>} options.columns column descriptors (`{ key, label, type, numeric, nowrap, sortable, filter, csvLabel, csv, sortValue }`)
 * @param {Array<object>} [options.rows] data rows; when omitted, existing `<tbody>` `<tr>` rows are sorted and filtered in place
 * @param {(row: object, context: {index: number, columns: Array<object>, document: Document}) => HTMLTableRowElement} [options.renderRow] row builder
 * @param {(row: object, column: object, context: {document: Document}) => Node|string|number|null} [options.renderCell] cell builder used when `renderRow` is omitted
 * @param {string} [options.defaultSort] default sort token such as `'-started'`
 * @param {Record<string, unknown>} [options.filters] filter definitions forwarded to `attachTableState`
 * @param {string} [options.queryKey] text query filter key, `'q'` by default
 * @param {Record<string, (row: object, value: unknown) => boolean>} [options.matchers] custom filter matchers
 * @param {string|[string, string]} [options.noun] row noun for counts and pager, `['item', 'items']` by default
 * @param {number|null} [options.pageSize] client page size; when null/0, shows all rows without paging
 * @param {'client'|'server'} [options.mode] paging mode, `'client'` by default
 * @param {string} [options.cardsBelow] CSS rem threshold for card mode, `'48rem'` by default (or `data-table-cards-below`)
 * @param {(message: string) => void} [options.announce] polite announcement callback (defaults to `createLiveRegion`)
 * @param {(state: object, reason: string) => void} [options.onChange] change callback
 * @param {() => void} [options.onRetry] Retry button handler in error mode
 * @param {Document} [options.document] injected document
 * @param {Window} [options.window] injected window
 * @returns {object} table controller
 */
export function attachTable(root, options = {}) {
    if (!root) {
        throw new TypeError('A root element is required.');
    }
    const doc = options.document ?? root.ownerDocument ?? globalThis.document;
    const view = options.window ?? doc.defaultView ?? globalThis.window;
    const columns = Array.isArray(options.columns) ? options.columns : [];
    const defaultSort = options.defaultSort ?? '';
    const queryKey = options.queryKey ?? 'q';
    const noun = options.noun ?? DEFAULT_NOUN;
    const pagingMode = options.mode === 'server' ? 'server' : 'client';
    let pageSize = options.pageSize ? Math.max(1, Number(options.pageSize)) : null;

    const toolbar = root.querySelector('[data-table-toolbar]');
    const frame = root.querySelector('[data-table-frame]');
    const tableEl = root.querySelector('table');
    const tbody = root.querySelector('[data-table-body]') ?? tableEl?.querySelector('tbody');
    const sortSelect = root.querySelector('[data-table-state-sort]');
    const clearBtn = root.querySelector('[data-table-clear]');
    const countEl = root.querySelector('[data-table-count]');
    const noMatchEl = root.querySelector('[data-table-no-match]');
    const noMatchText = root.querySelector('[data-table-no-match-text]');
    const noMatchClear = root.querySelector('[data-table-no-match-clear]');
    const noDataEl = root.querySelector('[data-table-no-data]');
    const loadingEl = root.querySelector('[data-table-loading]');
    const loadingStatus = root.querySelector('[data-table-loading-status]');
    const errorEl = root.querySelector('[data-table-error]');
    const retryBtn = root.querySelector('[data-table-retry]');
    const pagerEl = root.querySelector('[data-table-state-pager]');
    const sortStatusEl = root.querySelector('[data-table-sort-status]');

    root.setAttribute('data-table-enhanced', '');
    if (!root.hasAttribute('data-table-cards-below') && !root.hasAttribute('data-cards-below')) {
        root.setAttribute('data-table-cards-below', options.cardsBelow ?? DEFAULT_CARDS_BELOW);
    }

    if (sortSelect && sortSelect.options.length === 0) {
        populateSortSelect(sortSelect, columns, { defaultSort, words: options.words });
    }

    let ownLiveRegion = null;
    const announceSortMessage = (message) => {
        if (sortStatusEl) {
            sortStatusEl.textContent = message;
        }
        if (typeof options.announce === 'function') {
            options.announce(message);
            return;
        }
        if (!ownLiveRegion && doc?.body) {
            ownLiveRegion = createLiveRegion({ document: doc });
        }
        ownLiveRegion?.announce(message);
    };

    const fieldControllers = [];
    for (const field of root.querySelectorAll('[data-field]')) {
        fieldControllers.push(attachField(field, { document: doc }));
    }

    let menuController = null;
    let timeController = attachTimeTooltips(root, { document: doc });

    // Support both data-driven tables (`options.rows`) and pre-rendered DOM tables.
    const isDomBacked = !Array.isArray(options.rows);
    let dataRows = isDomBacked
        ? [...(tbody?.querySelectorAll(':scope > tr') ?? [])].map((tr) => ({ __tr: tr, ...readDomRow(tr, columns) }))
        : [...options.rows];
    let displayMode = options.initialMode ?? 'filled';
    let retryHandler = typeof options.onRetry === 'function' ? options.onRetry : null;
    let lastVisibleRows = [];
    let lastOverflow = false;
    let destroyed = false;

    const filterDefs = { ...(options.filters ?? {}) };
    const tableState = attachTableState(root, {
        window: view,
        document: doc,
        mode: pagingMode,
        columns,
        defaultSort,
        sortKey: options.sortKey,
        sizeKey: options.sizeKey ?? null,
        pageKey: pageSize ? (options.pageKey ?? (pagingMode === 'server' ? null : 'page')) : null,
        defaultSize: pageSize ?? 20,
        filters: filterDefs,
        debounce: options.debounce ?? 0,
        syncHashChange: options.syncHashChange,
        onPage: options.onPage,
        onChange: (snapshot, reason) => {
            render();
            if (reason === 'sort') {
                const eff = snapshot.effectiveSort;
                if (eff?.column) {
                    const phrase = describeSort(eff.column, eff.direction, { isDefault: !snapshot.sort, words: options.words });
                    announceSortMessage(`Sorted by ${phrase}.`);
                }
            }
            if (typeof options.onChange === 'function') {
                options.onChange(snapshot, reason);
            }
        }
    });

    /**
     * Tell whether any active filter currently narrows the table.
     * @returns {boolean} true when at least one filter differs from empty/default
     */
    function isFiltering() {
        const filters = tableState.getState().filters;
        return Object.values(filters).some((val) => {
            if (typeof val === 'string') {
                return val.trim() !== '';
            }
            return Boolean(val);
        });
    }

    /**
     * Build one `<tr>` for a data row when `renderRow` is not provided.
     * @param {object} row data row
     * @param {number} index row index
     * @returns {HTMLTableRowElement} rendered row
     */
    function defaultBuildRow(row, index) {
        if (isDomBacked && row.__tr) {
            return row.__tr;
        }
        if (typeof options.renderRow === 'function') {
            return options.renderRow(row, { index, columns, document: doc });
        }
        const tr = doc.createElement('tr');
        columns.forEach((column, colIndex) => {
            const isRowHeader = colIndex === 0 && column.rowHeader !== false;
            const cell = doc.createElement(isRowHeader ? 'th' : 'td');
            if (isRowHeader) {
                cell.setAttribute('scope', 'row');
            }
            else if (column.label && column.sortable !== false) {
                cell.setAttribute('data-label', column.label);
            }
            const classes = [
                column.numeric ? 'table__numeric' : '',
                column.nowrap ? 'table__nowrap' : '',
                column.sortable === false ? 'table__actions' : ''
            ].filter(Boolean);
            if (classes.length > 0) {
                cell.className = classes.join(' ');
            }
            const content = typeof options.renderCell === 'function'
                ? options.renderCell(row, column, { document: doc, index })
                : (row[column.key] ?? '—');
            if (content instanceof view.Node || (content && typeof content === 'object' && 'nodeType' in content)) {
                cell.append(content);
            }
            else if (Array.isArray(content)) {
                for (const item of content) {
                    if (item !== null && item !== undefined && item !== false) {
                        cell.append(typeof item === 'object' && 'nodeType' in item ? item : doc.createTextNode(String(item)));
                    }
                }
            }
            else if (content !== null && content !== undefined) {
                cell.textContent = String(content);
            }
            tr.append(cell);
        });
        return tr;
    }

    /**
     * Describe active filters for the no-match empty state message.
     * @returns {string} formatted no-match message
     */
    function formatNoMatchMessage() {
        const filters = tableState.getState().filters;
        const parts = [];
        const q = String(filters[queryKey] ?? '').trim();
        if (q) {
            parts.push(`“${q}”`);
        }
        for (const [key, value] of Object.entries(filters)) {
            if (key === queryKey || value === '' || value === null || value === undefined || value === false) {
                continue;
            }
            const control = root.querySelector(`[data-table-state-filter="${key}"]`);
            const labelText = control?.tagName === 'SELECT' && control.selectedOptions?.[0]
                ? control.selectedOptions[0].textContent.trim()
                : String(value);
            parts.push(`${key} ${labelText}`);
        }
        const singular = Array.isArray(noun) ? noun[0] : noun;
        return parts.length > 0 ? `No ${singular} matches ${parts.join(' with ')}.` : `No matching ${pluralize(0, noun)}.`;
    }

    /**
     * Evaluate width threshold and frame overflow, toggling `data-table-cards` on the root.
     */
    function syncLayout() {
        if (destroyed || !tableEl || !frame) {
            return;
        }
        const thresholdRaw = root.getAttribute('data-table-cards-below') ?? root.getAttribute('data-cards-below') ?? DEFAULT_CARDS_BELOW;
        const remPx = Number.parseFloat(view?.getComputedStyle?.(doc.documentElement)?.fontSize) || 16;
        const limitPx = Number.parseFloat(thresholdRaw) * remPx;
        const width = root.clientWidth;
        if (width > 0 && Number.isFinite(limitPx) && width < limitPx) {
            root.setAttribute('data-table-cards', '');
            return;
        }
        let overflows = lastOverflow;
        if (!frame.hidden && frame.clientWidth > 0) {
            const wasCards = root.hasAttribute('data-table-cards');
            if (wasCards) {
                root.setAttribute('data-table-measure', '');
            }
            overflows = tableEl.scrollWidth > frame.clientWidth + 0.5;
            if (wasCards) {
                root.removeAttribute('data-table-measure');
            }
            lastOverflow = overflows;
        }
        if (overflows) {
            root.setAttribute('data-table-cards', '');
        }
        else {
            root.removeAttribute('data-table-cards');
        }
    }

    /** Re-render visible rows, counts, empty/loading/error panels, menus, tooltips, and layout. */
    function render() {
        if (destroyed) {
            return;
        }
        tableState.syncControls();

        const isNonDataMode = displayMode === 'empty' || displayMode === 'loading' || displayMode === 'error';
        if (toolbar) {
            toolbar.hidden = isNonDataMode;
        }
        if (noDataEl) {
            noDataEl.hidden = displayMode !== 'empty';
        }
        if (loadingEl) {
            loadingEl.hidden = displayMode !== 'loading';
            if (loadingStatus) {
                loadingStatus.textContent = displayMode === 'loading'
                    ? (options.loadingMessage ?? `Loading ${Array.isArray(noun) ? noun[1] : `${noun}s`}…`)
                    : '';
            }
        }
        if (errorEl) {
            errorEl.hidden = displayMode !== 'error';
        }
        if (isNonDataMode) {
            if (frame) {
                frame.hidden = true;
            }
            if (noMatchEl) {
                noMatchEl.hidden = true;
            }
            if (pagerEl) {
                pagerEl.hidden = true;
            }
            return;
        }

        const filtered = tableState.filterRows(dataRows, { queryKey, matchers: options.matchers, textOf: options.textOf });
        const sorted = tableState.sortRows(filtered);
        lastVisibleRows = sorted;

        let shownRows = sorted;
        let cut = null;
        if (pageSize && pagingMode === 'client') {
            cut = tableState.slice(sorted);
            shownRows = cut.rows;
        }

        if (tbody) {
            const trs = shownRows.map((row, idx) => defaultBuildRow(row, idx));
            tbody.replaceChildren(...trs);
        }

        const hasRows = sorted.length > 0;
        if (frame) {
            frame.hidden = !hasRows;
        }
        if (noMatchEl) {
            noMatchEl.hidden = hasRows;
            if (!hasRows && noMatchText) {
                noMatchText.textContent = typeof options.formatNoMatch === 'function'
                    ? options.formatNoMatch(tableState.getState())
                    : formatNoMatchMessage();
            }
        }
        if (clearBtn) {
            clearBtn.hidden = !isFiltering() || !hasRows;
        }
        if (countEl) {
            countEl.hidden = Boolean(pageSize);
            countEl.textContent = sorted.length === dataRows.length
                ? pluralize(dataRows.length, noun)
                : `${sorted.length} of ${pluralize(dataRows.length, noun)}`;
        }
        if (pagerEl) {
            if (!pageSize || !hasRows) {
                pagerEl.hidden = true;
            }
            else if (pagingMode === 'client' && cut) {
                tableState.updatePager({
                    cut,
                    shown: sorted.length,
                    loaded: dataRows.length,
                    noun,
                    hidden: false
                });
            }
        }

        menuController?.destroy();
        menuController = attachMenus(root);
        timeController.refresh();
        syncLayout();
    }

    /** Reset filters, keep current sort, re-render, and focus the text filter input. */
    function clearFilters() {
        tableState.resetFilters();
        const searchInput = root.querySelector(`[data-table-state-filter="${queryKey}"]`);
        searchInput?.focus();
    }

    const cleanups = [];
    if (clearBtn) {
        clearBtn.addEventListener('click', clearFilters);
        cleanups.push(() => clearBtn.removeEventListener('click', clearFilters));
    }
    if (noMatchClear) {
        noMatchClear.addEventListener('click', clearFilters);
        cleanups.push(() => noMatchClear.removeEventListener('click', clearFilters));
    }
    if (retryBtn) {
        const onRetryClick = () => retryHandler?.();
        retryBtn.addEventListener('click', onRetryClick);
        cleanups.push(() => retryBtn.removeEventListener('click', onRetryClick));
    }

    let resizeObserver = null;
    if (typeof view?.ResizeObserver === 'function') {
        resizeObserver = new view.ResizeObserver(syncLayout);
        resizeObserver.observe(root);
        if (tableEl) {
            resizeObserver.observe(tableEl);
        }
    }

    render();

    return {
        state: tableState,
        render,
        syncLayout,
        clearFilters,
        getVisibleRows: () => [...lastVisibleRows],
        toCsv: () => formatTableCsv(columns, lastVisibleRows),
        setRows(nextRows) {
            dataRows = Array.isArray(nextRows) ? [...nextRows] : [];
            if (displayMode === 'empty' && dataRows.length > 0) {
                displayMode = 'filled';
            }
            render();
        },
        setPageSize(nextSize) {
            pageSize = nextSize ? Math.max(1, Number(nextSize)) : null;
            if (pageSize) {
                tableState.setSize(pageSize, { silent: true });
            }
            render();
        },
        setMode(mode, modeOptions = {}) {
            displayMode = mode;
            if (typeof modeOptions.onRetry === 'function') {
                retryHandler = modeOptions.onRetry;
            }
            render();
        },
        setSort: (value, callOptions) => tableState.setSort(value, callOptions),
        toggleSort: (key, callOptions) => tableState.toggleSort(key, callOptions),
        setFilter: (key, value, callOptions) => tableState.setFilter(key, value, callOptions),
        resetFilters: (callOptions) => tableState.resetFilters(callOptions),
        destroy() {
            if (destroyed) {
                return;
            }
            destroyed = true;
            resizeObserver?.disconnect();
            for (const cleanup of cleanups) {
                cleanup();
            }
            cleanups.length = 0;
            menuController?.destroy();
            timeController.destroy();
            for (const field of fieldControllers) {
                field.destroy();
            }
            fieldControllers.length = 0;
            tableState.destroy();
            ownLiveRegion?.destroy();
        }
    };
}

/**
 * Create a complete `.table__view` element with toolbar, sortable table, empty/loading/error states,
 * and optional pager, then attach interactive behavior with `attachTable`.
 *
 * @param {Document} [doc] owning document, defaulting to `globalThis.document`
 * @param {object} [options] `attachTable` options plus `caption`, `filterLabel`, `filterHelp`, `extraFilters`, `emptyTitle`, `emptyText`, `errorTitle`, `errorText`
 * @returns {object} controller with `element` plus every `attachTable` method
 */
export function createTable(doc = globalThis.document, options = {}) {
    const columns = Array.isArray(options.columns) ? options.columns : [];
    const queryKey = options.queryKey ?? 'q';
    const noun = options.noun ?? DEFAULT_NOUN;
    const pluralNoun = Array.isArray(noun) ? noun[1] : `${noun}s`;
    const filterLabel = options.filterLabel ?? `Filter ${pluralNoun}`;
    const prefix = options.idPrefix ?? nextId('table');

    const root = doc.createElement('div');
    root.className = 'table__view';
    root.setAttribute('data-table-cards-below', options.cardsBelow ?? DEFAULT_CARDS_BELOW);

    // Toolbar
    const toolbar = doc.createElement('div');
    toolbar.className = 'toolbar table__toolbar';
    toolbar.setAttribute('role', 'search');
    toolbar.setAttribute('aria-label', filterLabel);
    toolbar.setAttribute('data-table-toolbar', '');

    // Text filter field
    const searchField = doc.createElement('div');
    searchField.className = 'field table__field';
    if (options.filterHelp) {
        searchField.setAttribute('data-field', '');
    }
    const searchId = `${prefix}-filter`;
    const searchLabelEl = doc.createElement('label');
    searchLabelEl.className = 'field__label';
    searchLabelEl.htmlFor = searchId;
    searchLabelEl.textContent = filterLabel;
    searchField.append(searchLabelEl);

    let helpId = '';
    if (options.filterHelp) {
        helpId = `${prefix}-filter-help`;
        const helpToggle = doc.createElement('button');
        helpToggle.className = 'field__help-toggle';
        helpToggle.type = 'button';
        helpToggle.setAttribute('aria-expanded', 'false');
        helpToggle.setAttribute('aria-controls', helpId);
        helpToggle.setAttribute('aria-label', `Help for ${filterLabel}`);
        try {
            helpToggle.append(createIcon(doc, 'help'));
        }
        catch {
            helpToggle.textContent = '?';
        }
        const helpText = doc.createElement('p');
        helpText.className = 'field__help table__field-help';
        helpText.id = helpId;
        helpText.hidden = true;
        helpText.textContent = options.filterHelp;
        searchField.append(helpToggle, helpText);
    }

    const searchInput = doc.createElement('input');
    searchInput.className = 'field__control';
    searchInput.id = searchId;
    searchInput.type = 'search';
    searchInput.autocomplete = 'off';
    searchInput.setAttribute('data-table-state-filter', queryKey);
    if (helpId) {
        searchInput.setAttribute('aria-describedby', helpId);
    }
    searchField.append(searchInput);
    toolbar.append(searchField);

    // Extra select filters (e.g., Status)
    for (const extra of options.extraFilters ?? []) {
        const field = doc.createElement('div');
        field.className = 'field table__field';
        const fieldId = `${prefix}-${extra.key}`;
        const label = doc.createElement('label');
        label.className = 'field__label';
        label.htmlFor = fieldId;
        label.textContent = extra.label;
        const select = doc.createElement('select');
        select.className = 'field__control';
        select.id = fieldId;
        select.setAttribute('data-table-state-filter', extra.key);
        for (const opt of extra.options ?? []) {
            const option = doc.createElement('option');
            option.value = opt.value;
            option.textContent = opt.label;
            select.append(option);
        }
        field.append(label, select);
        toolbar.append(field);
    }

    // Card-mode Sort by select
    const sortField = doc.createElement('div');
    sortField.className = 'field table__field table__sort-field';
    const sortId = `${prefix}-sort`;
    const sortLabel = doc.createElement('label');
    sortLabel.className = 'field__label';
    sortLabel.htmlFor = sortId;
    sortLabel.textContent = options.sortLabel ?? 'Sort by';
    const sortSelect = doc.createElement('select');
    sortSelect.className = 'field__control';
    sortSelect.id = sortId;
    sortSelect.setAttribute('data-table-state-sort', '');
    sortField.append(sortLabel, sortSelect);
    toolbar.append(sortField);

    // Clear filters button & count
    const clearBtn = doc.createElement('button');
    clearBtn.className = 'button button--secondary';
    clearBtn.type = 'button';
    clearBtn.hidden = true;
    clearBtn.setAttribute('data-table-clear', '');
    clearBtn.textContent = options.clearLabel ?? 'Clear filters';
    toolbar.append(clearBtn);

    const countEl = doc.createElement('p');
    countEl.className = 'table__count';
    countEl.setAttribute('role', 'status');
    countEl.setAttribute('data-table-count', '');
    toolbar.append(countEl);

    root.append(toolbar);

    // Table frame & native table
    const frame = doc.createElement('div');
    frame.className = 'table__frame';
    frame.setAttribute('data-table-frame', '');

    const tableEl = doc.createElement('table');
    tableEl.className = options.dense ? 'table table--dense' : 'table';

    if (options.caption) {
        const caption = doc.createElement('caption');
        caption.className = options.hideCaption ? 'visually-hidden' : 'table__caption';
        caption.textContent = options.caption;
        tableEl.append(caption);
    }

    const thead = doc.createElement('thead');
    const headRow = doc.createElement('tr');
    for (const column of columns) {
        const th = doc.createElement('th');
        th.setAttribute('scope', 'col');
        const classes = [
            column.numeric ? 'table__numeric' : '',
            column.nowrap ? 'table__nowrap' : ''
        ].filter(Boolean);
        if (classes.length > 0) {
            th.className = classes.join(' ');
        }
        if (column.sortable === false) {
            th.textContent = column.label ?? column.key;
        }
        else {
            th.setAttribute('data-table-state-sort-col', column.key);
            const btn = doc.createElement('button');
            btn.className = 'table__sort';
            btn.type = 'button';
            btn.setAttribute('data-table-state-sort-trigger', column.key);
            btn.textContent = column.label ?? column.key;
            th.append(btn);
        }
        headRow.append(th);
    }
    thead.append(headRow);
    tableEl.append(thead);

    const tbody = doc.createElement('tbody');
    tbody.setAttribute('data-table-body', '');
    tableEl.append(tbody);
    frame.append(tableEl);
    root.append(frame);

    // No-match empty state
    const noMatch = doc.createElement('div');
    noMatch.className = 'empty-state';
    noMatch.hidden = true;
    noMatch.setAttribute('data-table-no-match', '');
    const noMatchTitle = doc.createElement('h3');
    noMatchTitle.className = 'empty-state__title';
    noMatchTitle.textContent = options.noMatchTitle ?? `No ${pluralNoun} match`;
    const noMatchText = doc.createElement('p');
    noMatchText.className = 'empty-state__text';
    noMatchText.setAttribute('data-table-no-match-text', '');
    const noMatchActions = doc.createElement('div');
    noMatchActions.className = 'empty-state__actions';
    const noMatchClear = doc.createElement('button');
    noMatchClear.className = 'button';
    noMatchClear.type = 'button';
    noMatchClear.setAttribute('data-table-no-match-clear', '');
    noMatchClear.textContent = options.clearLabel ?? 'Clear filters';
    noMatchActions.append(noMatchClear);
    noMatch.append(noMatchTitle, noMatchText, noMatchActions);
    root.append(noMatch);

    // No-data empty state
    const noData = doc.createElement('div');
    noData.className = 'empty-state';
    noData.hidden = true;
    noData.setAttribute('data-table-no-data', '');
    const noDataTitle = doc.createElement('h3');
    noDataTitle.className = 'empty-state__title';
    noDataTitle.textContent = options.emptyTitle ?? `No ${pluralNoun} yet`;
    const noDataText = doc.createElement('p');
    noDataText.className = 'empty-state__text';
    noDataText.textContent = options.emptyText ?? `Items will appear here once available.`;
    noData.append(noDataTitle, noDataText);
    root.append(noData);

    // Loading state
    const loading = doc.createElement('section');
    loading.className = 'loading';
    loading.hidden = true;
    loading.setAttribute('aria-label', options.caption ?? pluralNoun);
    loading.setAttribute('data-table-loading', '');
    const loadingStatus = doc.createElement('p');
    loadingStatus.className = 'loading__status';
    loadingStatus.setAttribute('role', 'status');
    loadingStatus.setAttribute('aria-live', 'polite');
    loadingStatus.setAttribute('aria-atomic', 'true');
    loadingStatus.setAttribute('data-table-loading-status', '');
    const loadingContent = doc.createElement('div');
    loadingContent.className = 'loading__content';
    loadingContent.setAttribute('aria-busy', 'true');
    const skeleton = doc.createElement('div');
    skeleton.className = 'loading__skeleton';
    skeleton.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 3; i += 1) {
        const placeholder = doc.createElement('div');
        placeholder.className = 'loading__placeholder';
        skeleton.append(placeholder);
    }
    loadingContent.append(skeleton);
    loading.append(loadingStatus, loadingContent);
    root.append(loading);

    // Error state
    const errorPanel = doc.createElement('div');
    errorPanel.className = 'empty-state';
    errorPanel.hidden = true;
    errorPanel.setAttribute('data-table-error', '');
    const errorTitle = doc.createElement('h3');
    errorTitle.className = 'empty-state__title';
    errorTitle.textContent = options.errorTitle ?? `Could not load ${pluralNoun}`;
    const errorText = doc.createElement('p');
    errorText.className = 'empty-state__text';
    errorText.textContent = options.errorText ?? 'The server did not answer. Your filters are kept.';
    const errorActions = doc.createElement('div');
    errorActions.className = 'empty-state__actions';
    const retryBtn = doc.createElement('button');
    retryBtn.className = 'button';
    retryBtn.type = 'button';
    retryBtn.setAttribute('data-table-retry', '');
    retryBtn.textContent = options.retryLabel ?? 'Retry';
    errorActions.append(retryBtn);
    errorPanel.append(errorTitle, errorText, errorActions);
    root.append(errorPanel);

    // Optional pager
    if (options.pageSize || options.mode === 'server') {
        const pager = doc.createElement('nav');
        pager.className = 'pager';
        pager.hidden = true;
        pager.setAttribute('aria-label', options.pagerLabel ?? 'Pages');
        pager.setAttribute('data-table-state-pager', '');
        const pagerText = doc.createElement('p');
        pagerText.className = 'pager__text';
        pagerText.setAttribute('role', 'status');
        pagerText.setAttribute('data-table-state-text', '');
        const pagerButtons = doc.createElement('div');
        pagerButtons.className = 'pager__buttons';
        for (const pair of [[['first', 'First'], ['prev', 'Previous']], [['next', 'Next'], ['last', 'Last']]]) {
            const group = doc.createElement('span');
            group.className = 'pager__pair';
            for (const [action, label] of pair) {
                const button = doc.createElement('button');
                button.className = 'button button--secondary';
                button.type = 'button';
                button.setAttribute('data-table-state-action', action);
                button.textContent = label;
                group.append(button);
            }
            pagerButtons.append(group);
        }
        pager.append(pagerText, pagerButtons);
        root.append(pager);
    }

    const controller = attachTable(root, { ...options, document: doc });
    return { element: root, ...controller };
}
