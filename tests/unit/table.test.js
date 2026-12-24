import { readFileSync } from 'node:fs';
import { Window } from 'happy-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    attachTable,
    attachTimeTooltips,
    createTable,
    createTimeCell,
    formatLocalTime,
    formatTableCsv,
    formatUtcTime,
    populateSortSelect
} from '../../src/js/table.js';

describe('table frame and row state contract', () => {
    it('defines the bordered frame, hover ground, and selected row edge with RTL and forced-colors support', () => {
        const css = readFileSync(new URL('../../src/css/components/table.css', import.meta.url), 'utf8')
            .replace(/\/\*[\s\S]*?\*\//g, '');
        expect(css).toContain('.table__frame');
        expect(css).toContain('var(--radius-card)');
        expect(css).toContain('.table tbody tr:not(.table__total):is(:hover, .is-hover)');
        expect(css).not.toMatch(/@media\s*\(\s*hover:\s*hover\s*\)/);
        expect(css).toMatch(/\.table tbody tr\[aria-selected=['"]true['"]\]\s*{[^}]*var\(--color-surface-selected\)/);
        expect(css).toMatch(/\.table tbody tr\[aria-selected=['"]true['"]\]\s*{[^}]*inset var\(--border-width-strong\) 0 0 var\(--color-primary\)/);
        expect(css).toContain(':dir(rtl)');
        expect(css).toContain('@media (forced-colors: active)');
    });

    it('documents and renders hover and selected rows in the catalog and gallery', async () => {
        const catalog = readFileSync(new URL('../../docs/specs/components.md', import.meta.url), 'utf8');
        const tableSection = catalog.split('### table')[1]?.split('\n### ')[0] ?? '';
        expect(tableSection).not.toContain('tables have no selected');
        expect(tableSection).toContain('aria-selected="true"');

        const window = new Window();
        try {
            window.document.body.innerHTML = readFileSync(new URL('../../src/demo/visual-style-gallery.html', import.meta.url), 'utf8');
            const frame = window.document.querySelector('#table .table__frame');
            expect(frame).not.toBeNull();
            expect(frame.querySelector('tbody tr.is-hover')).not.toBeNull();
            expect(frame.querySelector('tbody tr[aria-selected="true"]')).not.toBeNull();
        }
        finally {
            await window.happyDOM.close();
        }
    });

    it('never queries elements by CSS class in table.js and exposes sortable table CSS rules', () => {
        const source = readFileSync(new URL('../../src/js/table.js', import.meta.url), 'utf8');
        expect(source).not.toMatch(/querySelector(?:All)?\(['"`]\./);
        const css = readFileSync(new URL('../../src/css/components/table.css', import.meta.url), 'utf8')
            .replace(/\/\*[\s\S]*?\*\//g, '');
        expect(css).toContain('.table__sort');
        expect(css).toContain('.table__view');
        expect(css).toContain('.table__time');
        expect(css).toContain('aria-sort');
    });
});

describe('table module (sortable, filterable, cards, time tooltips, CSV)', () => {
    const cleanups = [];
    afterEach(async () => {
        while (cleanups.length) {
            await cleanups.pop()();
        }
    });

    const columns = [
        { key: 'session', label: 'Session', type: 'text', filter: true },
        { key: 'status', label: 'Status', type: 'text', filter: true, nowrap: true },
        { key: 'started', label: 'Started', type: 'date', nowrap: true },
        { key: 'size', label: 'Log size', csvLabel: 'Log size (bytes)', type: 'bytes', numeric: true },
        { key: 'task', label: 'Task', type: 'text', filter: true },
        { key: 'actions', label: 'Actions', sortable: false }
    ];

    const rows = [
        { session: 'iris-comet', status: 'Running', started: '2026-12-22T09:05:00Z', sizeText: '256 KiB', size: 262144, task: 'T0098' },
        { session: 'birch-lantern', status: 'Running', started: '2026-12-22T08:40:00Z', sizeText: null, size: null, task: 'T0031' },
        { session: 'ember-quartz', status: 'Waiting', started: '2026-12-22T07:55:00Z', sizeText: '12 KiB', size: 12288, task: 'T0102' },
        { session: 'granite-owl', status: 'Failed', started: '2026-12-21T19:45:00Z', sizeText: '2.0 MiB', size: 2097152, task: 'T0012' }
    ];

    it('formats UTC and local times and enforces one open UTC tooltip at a time', async () => {
        const win = new Window();
        cleanups.push(() => win.happyDOM.close());
        const doc = win.document;

        expect(formatUtcTime('2026-12-22T09:05:00Z')).toBe('2026-12-22 09:05');
        expect(formatLocalTime('2026-12-22T09:05:00Z', { timeZone: 'UTC' })).toBe('2026-12-22 09:05');

        const cellA = createTimeCell(doc, '2026-12-22T09:05:00Z');
        const cellB = createTimeCell(doc, '2026-12-22T08:40:00Z');
        doc.body.append(cellA, cellB);

        const tips = attachTimeTooltips(doc.body, { document: doc });
        cleanups.push(() => tips.destroy());

        const timeA = cellA.querySelector('time');
        const timeB = cellB.querySelector('time');
        expect(timeA.getAttribute('datetime')).toBe('2026-12-22T09:05:00Z');
        expect(timeA.tabIndex).toBe(0);

        timeA.focus();
        const tipA = doc.getElementById(timeA.getAttribute('aria-describedby'));
        expect(tipA.hidden).toBe(false);
        expect(tipA.textContent).toBe('2026-12-22 09:05 UTC');

        timeB.focus();
        const tipB = doc.getElementById(timeB.getAttribute('aria-describedby'));
        expect(tipB.hidden).toBe(false);
        expect(tipA.hidden).toBe(true);
    });

    it('populates Sort by options in words and groups options when above six sortable columns', async () => {
        const win = new Window();
        cleanups.push(() => win.happyDOM.close());
        const select = win.document.createElement('select');
        populateSortSelect(select, columns, { defaultSort: '-started' });
        expect(select.querySelectorAll('optgroup')).toHaveLength(0);
        expect(select.options[0].value).toBe('');
        expect(select.options[0].textContent).toBe('Started, newest first (default)');
        expect([...select.options].some((o) => o.value === '-size' && o.textContent === 'Log size, largest first')).toBe(true);

        const sevenColumns = Array.from({ length: 7 }, (_, i) => ({ key: `c${i}`, label: `Col ${i}`, type: 'text' }));
        populateSortSelect(select, sevenColumns, { defaultSort: 'c0' });
        expect(select.querySelectorAll('optgroup')).toHaveLength(7);
    });

    it('formats RFC 4180 CSV omitting non-sortable actions columns and using raw values', () => {
        const csv = formatTableCsv(columns, [
            { session: 'a, "b"', status: 'Running', started: '2026-12-22T09:05:00Z', size: 262144, task: null, actions: 'Stop' }
        ]);
        expect(csv).toBe('Session,Status,Started,Log size (bytes),Task\r\n"a, ""b""",Running,2026-12-22T09:05:00Z,262144,\r\n');
    });

    it('keeps non-sortable data columns in CSV and omits only Actions columns', () => {
        const mixedColumns = [
            { key: 'rank', label: '#', type: 'number', numeric: true, sortable: false },
            { key: 'name', label: 'Name', type: 'text' },
            { key: 'note', label: 'Note', type: 'text', sortable: false },
            { key: 'actions', label: 'Actions', sortable: false }
        ];
        const csv = formatTableCsv(mixedColumns, [
            { rank: 1, name: 'iris', note: 'first, best', actions: 'Stop' },
            { rank: 2, name: 'birch', note: null, actions: 'Stop' }
        ]);
        expect(csv).toBe('#,Name,Note\r\n1,iris,"first, best"\r\n2,birch,\r\n');
    });

    it('keeps a non-sortable row-header column 0 in CSV matching its th[scope="row"] rendering', async () => {
        const win = new Window({ url: 'https://example.test/#row-header-csv' });
        cleanups.push(() => win.happyDOM.close());
        const doc = win.document;

        const rowHeaderCols = [
            { key: 'col0', label: 'Col0', sortable: false },
            { key: 'val', label: 'Value', type: 'text' },
            { key: 'actions', label: 'Actions', sortable: false }
        ];
        const rowHeaderRows = [{ col0: 'Alpha', val: 'ok', actions: 'Stop' }];

        const table = createTable(doc, {
            window: win,
            urlState: false,
            caption: 'Row header CSV test',
            columns: rowHeaderCols,
            rows: rowHeaderRows
        });
        doc.body.append(table.element);
        cleanups.push(() => table.destroy());

        const firstCell = table.element.querySelector('tbody tr').firstElementChild;
        expect(firstCell.tagName).toBe('TH');
        expect(firstCell.getAttribute('scope')).toBe('row');
        expect(firstCell.textContent).toBe('Alpha');
        expect(table.toCsv()).toBe('Col0,Value\r\nAlpha,ok\r\n');

        // Column 0 with rowHeader: false and no data traits is an Actions column and is omitted.
        const noRowHeaderCols = [
            { key: 'act0', label: 'Actions', sortable: false, rowHeader: false },
            { key: 'val', label: 'Value', type: 'text' }
        ];
        expect(formatTableCsv(noRowHeaderCols, [{ act0: 'Stop', val: 'ok' }])).toBe('Value\r\nok\r\n');
    });

    it('reads array rows by original column index when earlier columns are omitted', () => {
        const csv = formatTableCsv(
            [
                { key: 'a', label: 'A', type: 'text' },
                { key: 'act', label: 'Actions', sortable: false },
                { key: 'b', label: 'B', type: 'text' }
            ],
            [['valA', 'Stop', 'valB']]
        );
        expect(csv).toBe('A,B\r\nvalA,valB\r\n');
    });

    it('keeps help-, helpHref-, href-, and csvLabel-only non-sortable columns and honors csv overrides', () => {
        const traitCols = [
            { key: 'id', label: 'ID', type: 'text' },
            { key: 'helpOnly', label: 'HelpOnly', sortable: false, help: 'Explains the field.' },
            { key: 'helpHrefOnly', label: 'HelpHrefOnly', sortable: false, helpHref: '#help' },
            { key: 'hrefOnly', label: 'HrefOnly', sortable: false, href: '#ref' },
            { key: 'csvLabelOnly', label: 'Label', csvLabel: 'Exported Label', sortable: false },
            { key: 'dropped', label: 'Dropped', type: 'text', csv: false },
            { key: 'droppedHeader', label: 'DroppedLabel', sortable: false, csvLabel: 'Should Drop', csv: false },
            { key: 'keptActions', label: 'KeptActions', sortable: false, csv: true },
            { key: 'computed', label: 'Computed', sortable: false, csv: (row, colIndex) => `${row[0]}@${colIndex}` }
        ];
        const csv = formatTableCsv(traitCols, [
            ['r1', 'h1', 'hh1', 'hr1', 'cl1', 'skip1', 'skip2', 'act1', 'raw']
        ]);
        expect(csv).toBe(
            'ID,HelpOnly,HelpHrefOnly,HrefOnly,Exported Label,KeptActions,Computed\r\n'
            + 'r1,h1,hh1,hr1,cl1,act1,r1@8\r\n'
        );

        // csv: false also drops a row-header column 0.
        const dropCol0 = [
            { key: 'col0', label: 'Col0', sortable: false, csv: false },
            { key: 'b', label: 'B', type: 'text' }
        ];
        expect(formatTableCsv(dropCol0, [['skip', 'valB']])).toBe('B\r\nvalB\r\n');
    });

    it('creates a sortable and filterable table with live announcements, URL hash state, and empty states', async () => {
        const win = new Window({ url: 'https://example.test/app/#sessions' });
        cleanups.push(() => win.happyDOM.close());
        const doc = win.document;
        const announcements = [];

        const table = createTable(doc, {
            window: win,
            caption: 'Example agent sessions',
            noun: ['session', 'sessions'],
            filterLabel: 'Filter sessions',
            columns,
            rows,
            defaultSort: '-started',
            filters: {
                q: { default: '', trim: true },
                status: { default: '', values: ['', 'running', 'waiting', 'failed', 'completed'] }
            },
            extraFilters: [{
                key: 'status',
                label: 'Status',
                options: [
                    { value: '', label: 'All statuses' },
                    { value: 'running', label: 'Running' },
                    { value: 'waiting', label: 'Waiting' },
                    { value: 'failed', label: 'Failed' }
                ]
            }],
            announce: (message) => announcements.push(message),
            renderCell: (row, column) => {
                if (column.key === 'size') {
                    return row.sizeText ?? '—';
                }
                if (column.key === 'actions') {
                    const btn = doc.createElement('button');
                    btn.type = 'button';
                    btn.className = 'button button--secondary';
                    btn.textContent = 'Open log';
                    return btn;
                }
                return row[column.key] ?? '—';
            }
        });
        doc.body.append(table.element);
        cleanups.push(() => table.destroy());

        const headers = [...table.element.querySelectorAll('thead th')];
        expect(headers[2].getAttribute('aria-sort')).toBe('descending');
        expect(headers[5].querySelector('button')).toBeNull();
        expect(table.element.querySelector('[data-table-count]').textContent).toBe('4 sessions');
        expect(table.element.querySelector('[data-table-clear]').hidden).toBe(true);

        // Clicking Log size sorts descending first (missing last) and announces the sort.
        headers[3].querySelector('button').click();
        expect(headers[3].getAttribute('aria-sort')).toBe('descending');
        expect([...table.element.querySelectorAll('tbody tr th[scope="row"]')].map((n) => n.textContent)).toEqual([
            'granite-owl', 'iris-comet', 'ember-quartz', 'birch-lantern'
        ]);
        expect(announcements.at(-1)).toBe('Sorted by Log size, largest first.');
        expect(win.location.hash).toBe('#sessions?sort=-size');

        // Filtering narrows rows and reveals toolbar Clear filters.
        const search = table.element.querySelector('[data-table-state-filter="q"]');
        search.value = 'running';
        search.dispatchEvent(new win.Event('input', { bubbles: true }));
        expect(table.element.querySelector('[data-table-count]').textContent).toBe('2 of 4 sessions');
        expect(table.element.querySelector('[data-table-clear]').hidden).toBe(false);

        // No-match shows empty state and hides toolbar Clear filters.
        search.value = 'no-such-row';
        search.dispatchEvent(new win.Event('input', { bubbles: true }));
        expect(table.element.querySelector('[data-table-frame]').hidden).toBe(true);
        expect(table.element.querySelector('[data-table-no-match]').hidden).toBe(false);
        expect(table.element.querySelector('[data-table-clear]').hidden).toBe(true);

        // Clicking no-match Clear filters restores rows and focuses the filter input.
        table.element.querySelector('[data-table-no-match-clear]').click();
        expect(table.element.querySelector('[data-table-frame]').hidden).toBe(false);
        expect(doc.activeElement).toBe(search);

        // Mode switching shows loading, error, and empty states cleanly.
        const onRetry = vi.fn();
        table.setMode('error', { onRetry });
        expect(table.element.querySelector('[data-table-error]').hidden).toBe(false);
        expect(table.element.querySelector('[data-table-frame]').hidden).toBe(true);
        table.setMode('loading');
        expect(table.element.querySelector('[data-table-loading]').hidden).toBe(false);
        table.setMode('filled');
        expect(table.element.querySelector('[data-table-frame]').hidden).toBe(false);
    });

    it('attaches to pre-rendered table rows and sorts them in place', async () => {
        const win = new Window({ url: 'https://example.test/#list' });
        cleanups.push(() => win.happyDOM.close());
        const doc = win.document;
        const root = doc.createElement('div');
        root.className = 'table__view';
        root.innerHTML = `
            <div class="toolbar table__toolbar" role="search">
                <input type="search" data-table-state-filter="q">
                <button type="button" data-table-clear hidden>Clear filters</button>
                <p class="table__count" data-table-count role="status"></p>
            </div>
            <div class="table__frame" data-table-frame>
                <table class="table">
                    <thead><tr>
                        <th scope="col" data-table-state-sort-col="name"><button class="table__sort" type="button" data-table-state-sort-trigger="name">Name</button></th>
                        <th scope="col" class="table__numeric" data-table-state-sort-col="score"><button class="table__sort" type="button" data-table-state-sort-trigger="score">Score</button></th>
                    </tr></thead>
                    <tbody data-table-body>
                        <tr><th scope="row">Beta</th><td class="table__numeric">10</td></tr>
                        <tr><th scope="row">Alpha</th><td class="table__numeric">50</td></tr>
                        <tr><th scope="row">Gamma</th><td class="table__numeric">—</td></tr>
                    </tbody>
                </table>
            </div>
        `;
        doc.body.append(root);
        const controller = attachTable(root, {
            window: win,
            document: doc,
            columns: [
                { key: 'name', label: 'Name', type: 'text', filter: true },
                { key: 'score', label: 'Score', type: 'number', numeric: true }
            ]
        });
        cleanups.push(() => controller.destroy());

        root.querySelector('[data-table-state-sort-trigger="score"]').click();
        expect([...root.querySelectorAll('tbody th[scope="row"]')].map((n) => n.textContent)).toEqual(['Alpha', 'Beta', 'Gamma']);
        root.querySelector('[data-table-state-sort-trigger="score"]').click();
        expect([...root.querySelectorAll('tbody th[scope="row"]')].map((n) => n.textContent)).toEqual(['Beta', 'Alpha', 'Gamma']);
    });
});

describe('table total row, header help or link, and Load more (T0379)', () => {
    const cleanups = [];
    afterEach(async () => {
        while (cleanups.length) {
            await cleanups.pop()();
        }
    });

    const columns = [
        { key: 'task', label: 'Task', type: 'text', filter: true },
        { key: 'status', label: 'Status', type: 'text', filter: true, href: '#statuses' },
        { key: 'turns', label: 'Turns', type: 'number', numeric: true, help: 'Agent turns across all sessions.' },
        { key: 'tokens', label: 'Tokens', type: 'number', numeric: true, helpHref: '#tokens-help' }
    ];
    const rows = [
        { task: 'T0001', status: 'Done', turns: 4, tokens: 1200 },
        { task: 'T0002', status: 'Active', turns: 9, tokens: 5400 },
        { task: 'T0003', status: 'Done', turns: 2, tokens: 300 }
    ];
    const sum = (list, key) => list.reduce((acc, row) => acc + (row[key] ?? 0), 0);

    /**
     * Build a table in a fresh happy-dom window.
     * @param {object} options extra createTable options
     * @returns {{win: Window, doc: Document, table: object, announcements: string[]}} fixture
     */
    function build(options = {}) {
        const win = new Window({ url: 'https://example.test/#logs' });
        cleanups.push(() => win.happyDOM.close());
        const doc = win.document;
        const announcements = [];
        const table = createTable(doc, {
            window: win,
            caption: 'Example work logs',
            noun: ['task', 'tasks'],
            columns,
            rows,
            announce: (message) => announcements.push(message),
            ...options
        });
        doc.body.append(table.element);
        cleanups.push(() => table.destroy());
        return { win, doc, table, announcements };
    }

    /**
     * Read a cell's value without the card label and inline help that the first card adds.
     * @param {Element} cell table cell
     * @returns {string} value text
     */
    const valueOf = (cell) => {
        const copy = cell.cloneNode(true);
        for (const node of copy.querySelectorAll('[data-table-card-label], [data-table-card-help]')) {
            node.remove();
        }
        return copy.textContent;
    };
    const dataTasks = (root) => [...root.querySelectorAll('tbody[data-table-body] th[scope="row"]')].map((n) => n.textContent);

    it('renders a static total row in its own tbody that sorting, filtering and CSV skip', () => {
        const { table } = build({ total: { turns: 15, tokens: 6900 } });
        const root = table.element;
        const totalBodies = root.querySelectorAll('tbody[data-table-total]');
        expect(totalBodies).toHaveLength(1);
        expect(totalBodies[0].nextElementSibling?.hasAttribute('data-table-body')).toBe(true);
        const totalRow = totalBodies[0].querySelector('tr.table__total');
        expect(totalRow).not.toBeNull();
        const cells = [...totalRow.children];
        expect(cells[0].tagName).toBe('TH');
        expect(cells[0].getAttribute('scope')).toBe('row');
        expect(cells[0].textContent).toBe('Total');
        expect(valueOf(cells[2])).toBe('15');
        expect(cells[2].classList.contains('table__numeric')).toBe(true);
        expect(cells[2].getAttribute('data-label')).toBe('Turns');
        expect(cells[1].textContent).toBe('');

        root.querySelector('[data-table-state-sort-trigger="turns"]').click();
        expect(dataTasks(root)).toEqual(['T0002', 'T0001', 'T0003']);
        expect(root.querySelector('tbody[data-table-total] tr').textContent).toContain('15');
        expect(table.toCsv()).not.toContain('Total');
        expect(table.toCsv()).not.toContain('6900');
        expect(table.getVisibleRows()).toHaveLength(3);
    });

    it('recomputes a function total from the filtered rows and hides it with the frame', () => {
        const { table } = build({
            totalLabel: 'All tasks',
            total: (shown) => ({ turns: sum(shown, 'turns'), tokens: sum(shown, 'tokens') })
        });
        const root = table.element;
        const totalRow = () => root.querySelector('tbody[data-table-total] tr.table__total');
        expect(totalRow().children[0].textContent).toBe('All tasks');
        expect(valueOf(totalRow().children[2])).toBe('15');
        table.setFilter('q', 'done');
        expect(dataTasks(root)).toEqual(['T0001', 'T0003']);
        expect(valueOf(totalRow().children[2])).toBe('6');
        expect(valueOf(totalRow().children[3])).toBe('1500');
        table.setFilter('q', 'nothing-matches');
        expect(root.querySelector('[data-table-frame]').hidden).toBe(true);
    });

    it('previews header help in a tooltip and opens it inline under the label on click', () => {
        const { doc, win, table } = build();
        const root = table.element;
        const turnsHeader = root.querySelector('th[data-table-state-sort-col="turns"]');
        const head = turnsHeader.querySelector(':scope > .table__head');
        const help = head.querySelector('button.table__help');
        expect(help).not.toBeNull();
        expect(help.getAttribute('aria-label')).toBe('Help for Turns');
        expect(help.getAttribute('aria-expanded')).toBe('false');
        // The column name comes before its help in DOM and Tab order, numeric columns included.
        expect(head.firstElementChild.classList.contains('table__sort')).toBe(true);
        expect(head.lastElementChild).toBe(help);

        const inline = turnsHeader.querySelector(':scope > p.table__head-help');
        expect(inline).not.toBeNull();
        expect(inline.previousElementSibling).toBe(head);
        expect(help.getAttribute('aria-controls')).toBe(inline.id);
        expect(inline.textContent).toBe('Agent turns across all sessions.');
        expect(inline.hidden).toBe(true);

        const tooltip = doc.getElementById(help.getAttribute('aria-describedby'));
        expect(tooltip?.textContent).toBe('Agent turns across all sessions.');
        help.dispatchEvent(new win.PointerEvent('pointerenter', { pointerType: 'mouse' }));
        expect(tooltip.hidden).toBe(false);

        help.click();
        expect(tooltip.hidden).toBe(true);
        expect(help.getAttribute('aria-expanded')).toBe('true');
        expect(inline.hidden).toBe(false);
        expect(help.getAttribute('aria-describedby') ?? '').not.toContain(tooltip.id);
        help.dispatchEvent(new win.PointerEvent('pointerleave', { pointerType: 'mouse' }));
        help.dispatchEvent(new win.PointerEvent('pointerenter', { pointerType: 'mouse' }));
        expect(tooltip.hidden).toBe(true);
        help.blur();
        expect(inline.hidden).toBe(false);

        help.click();
        expect(help.getAttribute('aria-expanded')).toBe('false');
        expect(inline.hidden).toBe(true);
        expect(help.getAttribute('aria-describedby')).toContain(tooltip.id);
    });

    it('adds a help link and a label link beside its sort button, all after or around the label', () => {
        const { table } = build({
            columns: [
                ...columns,
                { key: 'score', label: 'Score', type: 'number', numeric: true, href: '#score-help' },
                { key: 'note', label: 'Note', sortable: false, helpHref: '#note-help' }
            ]
        });
        const root = table.element;
        const tokensHead = root.querySelector('th[data-table-state-sort-col="tokens"] > .table__head');
        const tokensLink = tokensHead.querySelector('a.table__help');
        expect(tokensLink?.getAttribute('href')).toBe('#tokens-help');
        expect(tokensLink.getAttribute('aria-label')).toBe('Help for Tokens');
        expect(tokensLink.classList.contains('table__head-label')).toBe(false);
        expect(tokensHead.lastElementChild).toBe(tokensLink);

        const statusHeader = root.querySelector('th[data-table-state-sort-col="status"]');
        const statusLink = statusHeader.querySelector('.table__head > a.table__head-label');
        expect(statusLink?.getAttribute('href')).toBe('#statuses');
        expect(statusLink.textContent).toBe('Status');
        const beside = statusHeader.querySelector('button.table__sort.table__sort--beside');
        expect(beside?.getAttribute('aria-label')).toBe('Sort by Status');
        expect(beside.textContent).toBe('');
        expect(statusLink.closest('button')).toBeNull();
        expect(statusLink.nextElementSibling).toBe(beside);
        beside.click();
        expect(statusHeader.getAttribute('aria-sort')).toBe('ascending');
        expect(dataTasks(root)).toEqual(['T0002', 'T0001', 'T0003']);

        // A numeric label ends where the cell numbers end, so its sort button comes first.
        const scoreHead = root.querySelector('th[data-table-state-sort-col="score"] > .table__head');
        expect(scoreHead.firstElementChild.classList.contains('table__sort--beside')).toBe(true);
        expect(scoreHead.lastElementChild.matches('a.table__head-label')).toBe(true);

        const noteHead = [...root.querySelectorAll('thead th')].at(-1).querySelector('.table__head');
        expect(noteHead.firstElementChild.matches('span.table__head-label')).toBe(true);
        expect(noteHead.lastElementChild.matches('a.table__help')).toBe(true);
    });

    it('puts each column help and help link beside its field label in the first card holding that field only', () => {
        const { doc, win, table } = build({ total: (shown) => ({ turns: sum(shown, 'turns'), tokens: sum(shown, 'tokens') }) });
        const root = table.element;
        const totalCells = () => [...root.querySelectorAll('tbody[data-table-total] tr > *')];
        const dataRow = (index) => root.querySelectorAll('tbody[data-table-body] > tr')[index];

        // The total card holds Turns and Tokens: Turns gets its help button, Tokens its help link as the label.
        const turnsCell = totalCells()[2];
        expect(turnsCell.hasAttribute('data-table-card-head')).toBe(true);
        const turnsLabel = turnsCell.querySelector(':scope > [data-table-card-label]');
        expect(turnsLabel?.querySelector('[data-table-card-label-text]').textContent).toBe('Turns');
        expect(turnsCell.firstElementChild).toBe(turnsLabel);
        const help = turnsLabel.querySelector('button.table__help');
        expect(help?.getAttribute('aria-label')).toBe('Help for Turns');
        const inline = turnsCell.querySelector(':scope > p.table__card-help');
        expect(turnsCell.lastElementChild).toBe(inline);
        expect(inline.textContent).toBe('Agent turns across all sessions.');
        expect(inline.hidden).toBe(true);
        expect(help.getAttribute('aria-controls')).toBe(inline.id);
        expect(help.getAttribute('aria-expanded')).toBe('false');
        const tooltip = doc.getElementById(help.getAttribute('aria-describedby'));
        expect(tooltip?.textContent).toBe('Agent turns across all sessions.');
        help.dispatchEvent(new win.PointerEvent('pointerenter', { pointerType: 'mouse' }));
        expect(tooltip.hidden).toBe(false);
        help.click();
        expect(tooltip.hidden).toBe(true);
        expect(inline.hidden).toBe(false);
        expect(help.getAttribute('aria-expanded')).toBe('true');

        const tokensLink = totalCells()[3].querySelector('[data-table-card-label] a');
        expect(tokensLink?.getAttribute('href')).toBe('#tokens-help');
        expect(tokensLink.textContent).toBe('Tokens');
        expect(totalCells()[3].querySelector('.table__help')).toBeNull();

        // The total card leaves Status out, so the first data card links the Status label instead.
        expect(totalCells()[1].childNodes).toHaveLength(0);
        const statusLink = dataRow(0).children[1].querySelector('[data-table-card-label] a');
        expect(statusLink?.getAttribute('href')).toBe('#statuses');
        expect(dataRow(0).children[2].querySelector('[data-table-card-label]')).toBeNull();
        for (const index of [1, 2]) {
            expect(dataRow(index).querySelector('[data-table-card-label], .table__help, [data-table-card-head]')).toBeNull();
        }

        // Re-rendering keeps open help open and moves the Status link to the new first card.
        root.querySelector('[data-table-state-sort-trigger="turns"]').click();
        expect(dataTasks(root)).toEqual(['T0002', 'T0001', 'T0003']);
        expect(root.querySelectorAll('[data-table-card-label] a[href="#statuses"]')).toHaveLength(1);
        expect(dataRow(0).querySelector('[data-table-card-label] a')?.getAttribute('href')).toBe('#statuses');
        const reopened = totalCells()[2].querySelector('p.table__card-help');
        expect(reopened.hidden).toBe(false);
        expect(totalCells()[2].querySelector('button.table__help').getAttribute('aria-expanded')).toBe('true');
        expect(root.querySelectorAll('button.table__help[data-table-card-help-trigger]')).toHaveLength(1);
    });

    it('puts column help in the first data card when the table has no total', () => {
        const { table } = build();
        const root = table.element;
        const [first, ...later] = root.querySelectorAll('tbody[data-table-body] > tr');
        expect(first.children[2].querySelector('[data-table-card-label] button.table__help')?.getAttribute('aria-label')).toBe('Help for Turns');
        expect(first.children[3].querySelector('[data-table-card-label] a')?.getAttribute('href')).toBe('#tokens-help');
        expect(first.children[1].querySelector('[data-table-card-label] a')?.getAttribute('href')).toBe('#statuses');
        for (const row of later) {
            expect(row.querySelector('[data-table-card-label]')).toBeNull();
        }
        const css = readFileSync(new URL('../../src/css/components/table.css', import.meta.url), 'utf8')
            .replace(/\/\*[\s\S]*?\*\//g, '');
        expect(css).toMatch(/td\[data-label\]:not\(\[data-table-card-head\]\)::before/);
        expect(css).toMatch(/\.table__card-label,\s*\.table__card-help\s*{[^}]*display: none/);
    });

    it('labels the first data card title with column 0 help, never the total card', () => {
        const withTaskHelp = [{ ...columns[0], help: 'Task identifier help.' }, ...columns.slice(1)];
        const { table } = build({ columns: withTaskHelp, total: (shown) => ({ turns: sum(shown, 'turns') }) });
        const root = table.element;
        const titles = () => [...root.querySelectorAll('tbody[data-table-body] th[scope="row"]')];
        const totalTitle = root.querySelector('tbody[data-table-total] th[scope="row"]');
        expect(totalTitle.querySelector('[data-table-card-label]')).toBeNull();
        expect(totalTitle.textContent).toBe('Total');

        const [first, ...later] = titles();
        const label = first.querySelector(':scope > [data-table-card-label]');
        expect(first.firstElementChild).toBe(label);
        expect(first.hasAttribute('data-table-card-head')).toBe(true);
        expect(label.querySelector('[data-table-card-label-text]').textContent).toBe('Task');
        const help = label.querySelector('button.table__help');
        expect(help?.getAttribute('aria-label')).toBe('Help for Task');
        // The help opens right under the label, above the title, in visual and reading order.
        const inline = first.querySelector(':scope > p.table__card-help');
        expect(label.nextElementSibling).toBe(inline);
        expect(inline.nextSibling?.textContent).toBe('T0001');
        expect(inline.textContent).toBe('Task identifier help.');
        expect(valueOf(first)).toBe('T0001');
        for (const title of later) {
            expect(title.querySelector('[data-table-card-label], [data-table-card-help]')).toBeNull();
        }
        help.click();
        expect(inline.hidden).toBe(false);

        // Sorting moves the label to the new first card and keeps its help open.
        root.querySelector('[data-table-state-sort-trigger="turns"]').click();
        expect(titles().map(valueOf)).toEqual(['T0002', 'T0001', 'T0003']);
        expect(root.querySelectorAll('button[aria-label="Help for Task"][data-table-card-help-trigger]')).toHaveLength(1);
        expect(titles()[0].querySelector('p.table__card-help').hidden).toBe(false);
    });

    it('keeps card labels and help on non-sortable data columns, apart from the Actions column', () => {
        const { table } = build({
            columns: [
                ...columns,
                { key: 'count', label: '#', type: 'number', numeric: true, sortable: false, href: '#count-help' },
                { key: 'note', label: 'Note', type: 'text', sortable: false, help: 'Notes column help.' },
                { key: 'actions', label: 'Actions', sortable: false }
            ],
            rows: rows.map((row, index) => ({ ...row, count: index + 1, note: `Note ${index + 1}` }))
        });
        const dataRows = [...table.element.querySelectorAll('tbody[data-table-body] > tr')];
        for (const row of dataRows) {
            const [count, note, actions] = [...row.children].slice(4);
            expect(count.getAttribute('data-label')).toBe('#');
            expect(count.classList.contains('table__actions')).toBe(false);
            expect(count.classList.contains('table__numeric')).toBe(true);
            expect(note.getAttribute('data-label')).toBe('Note');
            expect(note.classList.contains('table__actions')).toBe(false);
            expect(actions.hasAttribute('data-label')).toBe(false);
            expect(actions.classList.contains('table__actions')).toBe(true);
        }
        const [count, note] = [...dataRows[0].children].slice(4);
        expect(count.querySelector('[data-table-card-label] a[data-table-card-label-text]')?.getAttribute('href')).toBe('#count-help');
        expect(valueOf(count)).toBe('1');
        const help = note.querySelector('[data-table-card-label] button.table__help');
        expect(help?.getAttribute('aria-label')).toBe('Help for Note');
        const inline = note.querySelector(':scope > p.table__card-help');
        expect(inline?.textContent).toBe('Notes column help.');
        expect(help.getAttribute('aria-controls')).toBe(inline.id);
        expect(valueOf(note)).toBe('Note 1');
        for (const row of dataRows.slice(1)) {
            expect(row.querySelector('[data-table-card-label]')).toBeNull();
        }
    });

    it('links the first data card title label when column 0 has a label link or help link', () => {
        const withTaskLinks = [{ ...columns[0], href: '#tasks', helpHref: '#task-help' }, ...columns.slice(1)];
        const { table } = build({ columns: withTaskLinks });
        const first = table.element.querySelector('tbody[data-table-body] th[scope="row"]');
        const label = first.querySelector('[data-table-card-label]');
        expect(label.querySelector('a[data-table-card-label-text]')?.getAttribute('href')).toBe('#tasks');
        const helpLink = label.querySelector('a.table__help');
        expect(helpLink?.getAttribute('href')).toBe('#task-help');
        expect(helpLink.getAttribute('aria-label')).toBe('Help for Task');
    });

    it('wraps card field labels and gives short card label links a full target', () => {
        const css = readFileSync(new URL('../../src/css/components/table.css', import.meta.url), 'utf8')
            .replace(/\/\*[\s\S]*?\*\//g, '');
        const rule = (selector) => {
            const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            return css.match(new RegExp(`(?:^|\\n|,\\s*)${escaped}\\s*(?:,[^{]*)?{([^}]*)}`))?.[1] ?? '';
        };
        const cards = '.table__view[data-table-cards]:not([data-table-measure]) .table';
        expect(rule(`${cards} a.table__card-label-text`)).toMatch(/min-inline-size: var\(--target-min\)/);
        expect(rule(`${cards} .table__numeric`)).toMatch(/white-space: normal/);
        const label = rule(`${cards} .table__card-label`);
        expect(label).toMatch(/flex-wrap: wrap/);
        expect(label).toMatch(/max-inline-size: 100%/);
        const text = rule(`${cards} .table__card-label-text`);
        expect(text).toMatch(/min-inline-size: 0/);
        expect(text).toMatch(/overflow-wrap: break-word/);
    });

    it('keeps icon-only numeric sort buttons centered in their target', () => {
        const css = readFileSync(new URL('../../src/css/components/table.css', import.meta.url), 'utf8')
            .replace(/\/\*[\s\S]*?\*\//g, '');
        expect(css).toMatch(/\.table__numeric \.table__sort:not\(\.table__sort--beside\)\s*{[^}]*row-reverse/);
        expect(css).not.toMatch(/\.table__numeric \.table__sort\s*{/);
    });

    it('names icon-only header controls in label tooltips on keyboard focus', () => {
        const { doc, table } = build();
        const root = table.element;
        const labelTip = () => [...doc.querySelectorAll('.tooltip--label')].find((tip) => !tip.hidden);
        const beside = root.querySelector('.table__sort--beside');
        beside.focus();
        expect(labelTip()?.textContent).toBe('Sort by Status');
        beside.blur();
        expect(labelTip()).toBeUndefined();
        const helpLink = root.querySelector('a.table__help');
        helpLink.focus();
        expect(labelTip()?.textContent).toBe('Help for Tokens');
        helpLink.blur();
        table.destroy();
        expect(doc.querySelectorAll('.tooltip--label')).toHaveLength(0);
    });

    it('appends rows through Load more, announces them, and marks the last page', async () => {
        const pages = [
            [{ task: 'T0004', status: 'Done', turns: 1, tokens: 100 }, { task: 'T0005', status: 'Active', turns: 3, tokens: 700 }],
            [{ task: 'T0006', status: 'Done', turns: 5, tokens: 900 }]
        ];
        let calls = 0;
        const onLoadMore = vi.fn(async () => {
            const next = pages[calls];
            calls += 1;
            return { rows: next, hasMore: calls < pages.length };
        });
        const { doc, table, announcements } = build({
            pageSize: 2,
            hasMore: true,
            onLoadMore,
            total: (shown) => ({ turns: sum(shown, 'turns') })
        });
        const root = table.element;
        const loadMore = root.querySelector('[data-table-load-more]');
        expect(loadMore).not.toBeNull();
        expect(loadMore.compareDocumentPosition(root.querySelector('[data-table-frame]')) & 2).toBeTruthy();
        expect(root.querySelector('[data-table-state-pager]')).toBeNull();
        const button = loadMore.querySelector('button[data-table-load-more-button]');
        const status = loadMore.querySelector('[data-table-load-more-text]');
        const hint = loadMore.querySelector('[data-table-load-more-hint]');
        expect(button.textContent).toBe('Load more');
        expect(dataTasks(root)).toHaveLength(3);
        expect(status.textContent).toBe('3 tasks loaded');
        expect(button.getAttribute('aria-disabled')).toBeNull();
        expect(hint.hidden).toBe(true);

        table.setFilter('q', 'done');
        expect(root.querySelector('[data-table-count]').textContent).toBe('2 of 3 loaded tasks');
        table.setFilter('q', '');

        button.click();
        expect(button.getAttribute('aria-busy')).toBe('true');
        expect(button.getAttribute('aria-disabled')).toBe('true');
        expect(status.textContent).toBe('Loading more tasks…');
        expect(announcements.at(-1)).toBe('Loading more tasks…');
        await vi.waitFor(() => expect(dataTasks(root)).toHaveLength(5));
        expect(announcements).toContain('Loaded 2 more tasks.');
        expect(status.textContent).toBe('5 tasks loaded');
        expect(button.getAttribute('aria-busy')).toBeNull();
        expect(button.getAttribute('aria-disabled')).toBeNull();
        expect(valueOf(root.querySelector('tbody[data-table-total] tr').children[2])).toBe('19');

        await table.loadMore();
        expect(dataTasks(root)).toHaveLength(6);
        expect(status.textContent).toBe('All 6 tasks loaded');
        expect(button.getAttribute('aria-disabled')).toBe('true');
        expect(hint.hidden).toBe(false);
        expect(hint.textContent).toBe('This is the last page.');
        expect(button.getAttribute('aria-describedby')).toBe(hint.id);
        expect(doc.getElementById(hint.id)).toBe(hint);
        button.click();
        expect(onLoadMore).toHaveBeenCalledTimes(2);

        table.appendRows([{ task: 'T0007', status: 'Done', turns: 1, tokens: 1 }], { hasMore: true });
        expect(dataTasks(root)).toHaveLength(7);
        expect(button.getAttribute('aria-disabled')).toBeNull();
        expect(hint.hidden).toBe(true);
        table.setHasMore(false);
        expect(status.textContent).toBe('All 7 tasks loaded');

        table.setMode('error');
        expect(loadMore.hidden).toBe(true);
    });

    it('announces a failed Load more and keeps the button usable', async () => {
        const onLoadMore = vi.fn(async () => {
            throw new Error('offline');
        });
        const { table, announcements } = build({ hasMore: true, onLoadMore });
        const root = table.element;
        const button = root.querySelector('button[data-table-load-more-button]');
        await table.loadMore();
        expect(announcements).toContain('Could not load more tasks.');
        expect(root.querySelector('[data-table-load-more-text]').textContent).toBe('Could not load more tasks.');
        expect(button.getAttribute('aria-disabled')).toBeNull();
        expect(button.getAttribute('aria-busy')).toBeNull();
        expect(dataTasks(root)).toHaveLength(3);
    });

    it('keeps filters and sort in memory with urlState false, leaving the page hash alone', () => {
        const { win, table } = build({ urlState: false, filters: { q: { default: '', trim: true } } });
        table.setFilter('q', 'done');
        table.element.querySelector('[data-table-state-sort-trigger="turns"]').click();
        expect(win.location.hash).toBe('#logs');
        expect(dataTasks(table.element)).toEqual(['T0001', 'T0003']);
        expect(table.state.getState().filters.q).toBe('done');
    });

    it('sticks total cells below the measured header and keeps them static in cards', () => {
        const css = readFileSync(new URL('../../src/css/components/table.css', import.meta.url), 'utf8')
            .replace(/\/\*[\s\S]*?\*\//g, '');
        const shell = readFileSync(new URL('../../src/css/shell.css', import.meta.url), 'utf8')
            .replace(/\/\*[\s\S]*?\*\//g, '');
        expect(shell).toMatch(/\[data-table-enhanced\] \[data-table-total\] > tr > :is\(th, td\)\s*{[^}]*position: sticky/);
        expect(shell).toMatch(/\[data-table-enhanced\] \[data-table-total\] > tr > :is\(th, td\)\s*{[^}]*var\(--_app-table-head-block-size/);
        expect(css).toMatch(/\.table tr\.table__total :is\(th, td\)\s*{[^}]*box-shadow: inset 0 calc\(-1 \* var\(--border-width-strong\)\)/);
        expect(css).toMatch(/data-table-cards\]:not\(\[data-table-measure\]\) \.table tr\.table__total :is\(th, td\)\s*{[^}]*position: static/);
        expect(css).toContain('.table__help');
        expect(css).toContain('.table__head');
        expect(css).toContain('.table__load-more');
        expect(css).toMatch(/th\[aria-sort='ascending'\] \.table__sort::after/);
    });

    it('keeps the total card still on hover, divides the sticky header, and layers the total below it', () => {
        const css = readFileSync(new URL('../../src/css/components/table.css', import.meta.url), 'utf8')
            .replace(/\/\*[\s\S]*?\*\//g, '');
        const shell = readFileSync(new URL('../../src/css/shell.css', import.meta.url), 'utf8')
            .replace(/\/\*[\s\S]*?\*\//g, '');
        expect(css).toMatch(/\.table tbody tr:not\(\.table__total\):is\(:hover, \.is-hover\)\s*{/);
        expect(css).not.toMatch(/\.table tbody tr:is\(:hover, \.is-hover\)\s*{/);
        expect(shell).toMatch(/\[data-table-enhanced\] thead th\s*{[^}]*box-shadow: inset 0 calc\(-1 \* var\(--border-width\)\) 0 var\(--color-border\)/);
        expect(shell).toMatch(/\[data-table-enhanced\] \[data-table-total\] > tr > :is\(th, td\)\s*{[^}]*z-index: calc\(var\(--layer-sticky\) - 2\)/);
    });

    it('gives header label links a 44 px target and an inset focus glow, and keeps help links unpadded', () => {
        const css = readFileSync(new URL('../../src/css/components/table.css', import.meta.url), 'utf8')
            .replace(/\/\*[\s\S]*?\*\//g, '');
        expect(css).not.toMatch(/\.table__head > :is\(a, span\)/);
        expect(css).toMatch(/a\.table__head-label\s*{[^}]*min-inline-size: var\(--target-min\)/);
        expect(css).toMatch(/a\.table__head-label:is\(:focus-visible, \.is-focus\)\s*{[^}]*box-shadow: var\(--focus-glow-inset\)/);
        expect(css).toMatch(/\.table__help\s*{[^}]*margin-inline-end: calc\(var\(--space-4\) - var\(--target-glyph-inset\)\)/);
        expect(css).toMatch(/\.table__head-help\s*{[^}]*inline-size: 0;[^}]*min-inline-size: 100%/);
    });
});
