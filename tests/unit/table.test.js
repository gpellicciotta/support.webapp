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
        expect(css).toContain('.table tbody tr:is(:hover, .is-hover)');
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
