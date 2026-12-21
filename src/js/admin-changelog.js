/**
 * Shared admin Changelog screen (ADR-0003).
 *
 * - Loads releases through an app-supplied data adapter (`adapter.fetchReleases`) via `data-loader.js`,
 *   hiding endpoint differences such as parsed Markdown files (`/CHANGELOG.md`) and JSON endpoints (`/changelog`).
 * - Draws releases with `release-notes.js` grouped by area with status chips and dates, paged ten at a time
 *   (`DEFAULT_PAGE_SIZE = 10`), and uses `dom-builders.js` for empty, loading, failure, and 401 states.
 * - Mounts in the `admin-console.js` frame via `createAdminChangelogScreen` and uses `data-admin-changelog-*`
 *   hooks and ARIA states only.
 */

import { attachDataLoader } from './data-loader.js';
import { createDomBuilders } from './dom-builders.js';
import { createReleaseNotes, describeRelease, parseInlineMarkdown } from './release-notes.js';
import { attachTableState, readHashQuery } from './table-state.js';

export const DEFAULT_PAGE_SIZE = 10;

const DEFAULT_LABELS = {
    what: 'Changelog',
    toolbarLabel: 'Filter changelog',
    searchLabel: 'Search changes',
    searchPlaceholder: 'Search changes',
    versionLabel: 'Version',
    allVersions: 'All versions',
    empty: 'The changelog has no releases.',
    emptyFiltered: 'No changes match these filters.',
    clearFilters: 'Clear filters',
    resultsCount: (count) => `${count} ${count === 1 ? 'release' : 'releases'} shown`,
    retry: 'Retry',
    signIn: 'Sign in'
};

let instanceCounter = 0;

const RELEASE_NOTES_LABEL_KEYS = [
    'filterGroup',
    'filterUser',
    'filterAll',
    'latest',
    'breaking',
    'emptyEntries',
    'noDate',
    'otherArea',
    'showOlder'
];

/**
 * Tell whether a value is a DOM `Node` across realms and injected documents.
 * @param {unknown} value candidate value
 * @returns {boolean} `true` when `value` is a DOM node
 */
function isNode(value) {
    return typeof value === 'object' && value !== null && typeof value.nodeType === 'number';
}

/**
 * Combine an internal loader signal with an optional external cancellation signal.
 * @param {AbortSignal|undefined} loaderSignal signal created by `data-loader.js`
 * @param {AbortSignal|undefined} externalSignal optional caller/frame signal
 * @returns {AbortSignal|undefined} combined signal
 */
function combineSignals(loaderSignal, externalSignal) {
    if (loaderSignal && externalSignal) {
        if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.any === 'function') {
            return AbortSignal.any([loaderSignal, externalSignal]);
        }
        return externalSignal.aborted ? externalSignal : loaderSignal;
    }
    return loaderSignal ?? externalSignal;
}

/**
 * Extract release-notes label overrides from combined screen `labels` and explicit `releaseNotesLabels`.
 * @param {Record<string, unknown>|undefined} labels screen label overrides
 * @param {Record<string, unknown>|undefined} explicit explicit release-notes label overrides
 * @returns {Record<string, unknown>} merged release-notes label overrides
 */
function pickReleaseNotesLabels(labels, explicit) {
    const picked = {};
    if (labels && typeof labels === 'object') {
        for (const key of RELEASE_NOTES_LABEL_KEYS) {
            if (labels[key] !== undefined) {
                picked[key] = labels[key];
            }
        }
    }
    return explicit && typeof explicit === 'object' ? { ...picked, ...explicit } : picked;
}

/**
 * Normalize an adapter result into a plain array of release objects.
 * Accepts a plain release array, `{ releases: [...] }`, or `{ items: [...] }`.
 * @param {unknown} raw value returned by `adapter.fetchReleases`
 * @returns {object[]} shallow copy of the normalized release list
 */
export function normalizeReleasesResult(raw) {
    if (Array.isArray(raw)) {
        return [...raw];
    }
    if (raw && typeof raw === 'object') {
        if (Array.isArray(raw.releases)) {
            return [...raw.releases];
        }
        if (Array.isArray(raw.items)) {
            return [...raw.items];
        }
    }
    return [];
}

/**
 * Format a normalized release version for display (`v` prefix for numeric versions).
 * @param {string} version normalized version string
 * @returns {string} display version
 */
function displayVersion(version) {
    return /^\d/.test(version) ? `v${version}` : version;
}

/**
 * Extract plain visible text from an entry's inline Markdown without backticks or link targets.
 * @param {string} text raw entry text
 * @returns {string} visible text
 */
function visibleEntryText(text) {
    return parseInlineMarkdown(String(text ?? '')).map((token) => token.value).join('');
}

/**
 * Collect unique normalized version strings from loaded releases in changelog order.
 * @param {object[]} releases loaded release objects
 * @param {string} [otherArea='Other'] fallback area name
 * @returns {string[]} unique normalized versions
 */
function collectVersions(releases, otherArea = 'Other') {
    const seen = new Set();
    const versions = [];
    for (const release of releases) {
        const version = describeRelease(release, { otherArea }).version;
        if (version && !seen.has(version)) {
            seen.add(version);
            versions.push(version);
        }
    }
    return versions;
}

/**
 * Build a labeled `.field` container wrapping one control.
 * @param {object} dom bound DOM builders
 * @param {string} id control ID paired with `<label for>`
 * @param {string} label visible label text
 * @param {HTMLElement} control input or select control
 * @returns {HTMLDivElement} built field wrapper
 */
function buildField(dom, id, label, control) {
    control.id = id;
    return dom.h('div', { class: 'field' },
        dom.h('label', { class: 'field__label', for: id }, label),
        control);
}

/**
 * Filter loaded releases by version and case-insensitive text query without mutating inputs.
 * Matches visible entry text (excluding Markdown marks and link targets), area names, and version numbers.
 * @param {object[]} releases loaded release objects
 * @param {{q?: string, version?: string}} [filters] active filter values
 * @param {{otherArea?: string}} [options] optional normalization settings
 * @returns {object[]} filtered release objects with matching entries
 */
export function filterReleases(releases, filters = {}, options = {}) {
    const list = Array.isArray(releases) ? releases : [];
    const needle = String(filters?.q ?? '').trim().toLowerCase();
    const targetVersion = String(filters?.version ?? '').trim();
    const otherArea = options.otherArea ?? 'Other';

    if (!needle && !targetVersion) {
        return [...list];
    }

    const filtered = [];
    for (const release of list) {
        const desc = describeRelease(release, { otherArea });
        if (targetVersion && desc.version !== targetVersion && String(release?.version ?? '') !== targetVersion) {
            continue;
        }
        if (!needle) {
            filtered.push(release);
            continue;
        }
        const versionText = desc.version.toLowerCase();
        const displayVer = displayVersion(desc.version).toLowerCase();
        if (versionText.includes(needle) || displayVer.includes(needle)) {
            filtered.push(release);
            continue;
        }
        const rawEntries = Array.isArray(release?.entries) ? release.entries : [];
        const matchingEntries = [];
        for (let i = 0; i < desc.entries.length; i += 1) {
            const entry = desc.entries[i];
            const visibleText = visibleEntryText(entry.text).toLowerCase();
            const areaText = String(entry.area ?? '').toLowerCase();
            if (visibleText.includes(needle) || areaText.includes(needle)) {
                matchingEntries.push(rawEntries[i] ?? entry);
            }
        }
        if (matchingEntries.length > 0) {
            filtered.push({ ...release, entries: matchingEntries });
        }
    }
    return filtered;
}

/**
 * Attach the shared admin Changelog screen to a container element.
 * Loads releases through `options.adapter.fetchReleases` and renders them with `release-notes.js`,
 * grouped by area with status chips and paged ten at a time by default.
 * @param {HTMLElement} root target container element
 * @param {object} options screen configuration
 * @param {{fetchReleases: (context: {signal?: AbortSignal}) => Promise<object[]|{releases: object[]}|{items: object[]}>}} options.adapter app data adapter
 * @param {number} [options.pageSize=10] releases shown per page
 * @param {boolean} [options.groupByArea=true] group entries under area headings
 * @param {boolean} [options.showStatus=true] show release status chips and dates
 * @param {boolean} [options.showFilter=false] show User Highlights / All Changes filter chips
 * @param {'user'|'all'} [options.filter] initial release-notes filter mode
 * @param {boolean} [options.showCategoryBadges] show per-entry category badges
 * @param {boolean} [options.showLatest=true] show the Latest badge when a release marks `isLatest`
 * @param {boolean} [options.collapsible=false] render each release as a collapsible panel
 * @param {boolean} [options.openFirst=true] expand the first release when `collapsible` is `true`
 * @param {string} [options.idPrefix] optional `idPrefix` forwarded to `createReleaseNotes`
 * @param {Record<string, string>} [options.categoryLabels] custom category labels forwarded to `release-notes.js`
 * @param {Record<string, string>} [options.statusLabels] custom status labels forwarded to `release-notes.js`
 * @param {Record<string, unknown>} [options.releaseNotesLabels] label overrides forwarded to `release-notes.js`
 * @param {Record<string, string|null>} [options.icons] icon overrides forwarded to `release-notes.js`
 * @param {(mode: 'user'|'all') => void} [options.onFilterChange] callback fired when the release-notes filter changes
 * @param {boolean} [options.autoLoad=true] fetch releases immediately on mount
 * @param {(releases: object[], helpers: object) => unknown} [options.extraSections] optional app-specific trailing sections
 * @param {(error: unknown) => void} [options.onSignIn] callback wired to 401 Sign in actions
 * @param {(error: unknown) => boolean} [options.isUnauthorized] predicate classifying 401 errors
 * @param {Document} [options.document] injected document
 * @param {object} [options.dom] pre-created `createDomBuilders` instance
 * @param {AbortSignal} [options.signal] external abort signal that disposes the screen
 * @param {object} [options.labels] label and message overrides
 * @returns {{element: HTMLElement, refresh: (options?: {quiet?: boolean}) => Promise<boolean>, showMore: () => void,
 *   setFilter: (mode: 'user'|'all') => void, getFilter: () => 'user'|'all'|null, expandAll: () => void,
 *   collapseAll: () => void, getReleases: () => object[], getReleaseNotes: () => object|null,
 *   dispose: () => void, destroy: () => void}} screen controller
 */
export function attachAdminChangelog(root, options = {}) {
    if (!isNode(root) || root.nodeType !== 1) {
        throw new TypeError('A container element is required for admin-changelog.');
    }
    const fetchReleases = options?.adapter?.fetchReleases;
    if (typeof fetchReleases !== 'function') {
        throw new TypeError('An adapter with a fetchReleases function is required for admin-changelog.');
    }

    const doc = options.document ?? root.ownerDocument ?? globalThis.document;
    const view = options.window ?? doc?.defaultView ?? globalThis.window ?? null;
    const ownsDom = !options.dom;
    const dom = options.dom ?? createDomBuilders(doc);
    const labels = { ...DEFAULT_LABELS, ...options.labels };
    const releaseNotesLabels = pickReleaseNotesLabels(options.labels, options.releaseNotesLabels);

    const pageSize = options.pageSize ?? DEFAULT_PAGE_SIZE;
    const groupByArea = options.groupByArea ?? true;
    const showStatus = options.showStatus ?? true;
    const showFilter = options.showFilter ?? false;
    const showToolbar = options.showToolbar ?? true;
    const collapsible = options.collapsible ?? false;
    const openFirst = options.openFirst ?? true;
    const showLatest = options.showLatest ?? true;
    const seed = (instanceCounter += 1);

    let destroyed = false;
    let loaded = false;
    let lastReleases = [];
    let filteredReleases = [];
    let availableVersions = [];
    let lastExtra = null;
    let currentReleaseFilter = options.filter;
    let releaseNotesController = null;
    let tableState = null;

    root.setAttribute('data-admin-changelog', '');
    const body = dom.h('div', { class: 'loading', 'data-admin-changelog-body': '' });

    let searchInput = null;
    let versionSelect = null;
    let toolbar = null;
    let statusEl = null;

    if (showToolbar) {
        searchInput = dom.h('input', {
            class: 'field__control',
            type: 'search',
            placeholder: labels.searchPlaceholder,
            'data-table-state-filter': 'q',
            'data-admin-changelog-filter': 'q'
        });
        versionSelect = dom.select([[ '', labels.allVersions ]], '', {
            'data-table-state-filter': 'version',
            'data-admin-changelog-filter': 'version'
        });
        toolbar = dom.h('search', {
            class: 'toolbar',
            'aria-label': labels.toolbarLabel,
            hidden: true,
            'data-admin-changelog-toolbar': ''
        },
        buildField(dom, `admin-changelog-filter-${seed}`, labels.searchLabel, searchInput),
        buildField(dom, `admin-changelog-version-${seed}`, labels.versionLabel, versionSelect));

        statusEl = dom.h('p', {
            class: 'visually-hidden',
            role: 'status',
            'aria-live': 'polite',
            'data-admin-changelog-status': ''
        });

        dom.setChildren(root, toolbar, statusEl, body);
    }
    else {
        dom.setChildren(root, body);
    }

    const loader = attachDataLoader(body, {
        document: doc,
        dom,
        what: labels.what,
        onSignIn: options.onSignIn,
        isUnauthorized: options.isUnauthorized,
        loadingText: options.loadingText,
        errorText: options.errorText,
        retryLabel: labels.retry,
        signInLabel: options.signInLabel ?? labels.signIn,
        retryIcon: options.retryIcon,
        errorIcon: options.errorIcon
    });

    /** Destroy the currently rendered release-notes controller, if any. */
    function clearRenderer() {
        if (releaseNotesController) {
            releaseNotesController.destroy();
            releaseNotesController = null;
        }
    }

    /** Keep "All versions" selected when the current state's version is not in the loaded changelog. */
    function syncVersionSelection() {
        if (!versionSelect) {
            return;
        }
        const selected = tableState?.getState().filters.version ?? '';
        if (selected && !availableVersions.includes(selected)) {
            versionSelect.value = '';
        }
    }

    /** Populate the version select options from loaded releases. */
    function syncVersionOptions() {
        if (!versionSelect) {
            return;
        }
        const entries = [
            ['', labels.allVersions],
            ...availableVersions.map((version) => [version, displayVersion(version)])
        ];
        dom.setChildren(
            versionSelect,
            entries.map(([value, label]) => dom.h('option', { value }, label))
        );
        tableState?.syncControls();
        syncVersionSelection();
    }

    /**
     * Count releases that have at least one visible entry under the active release-notes chip.
     * @param {object[]} releases filtered release list
     * @param {'user'|'all'} mode active release-notes filter mode
     * @returns {number} visible release count before pagination
     */
    function countVisibleReleases(releases, mode) {
        if (mode !== 'user') {
            return releases.length;
        }
        let count = 0;
        for (const release of releases) {
            const desc = describeRelease(release, { otherArea: releaseNotesLabels.otherArea });
            if (desc.entries.some((entry) => entry.isUserFacing)) {
                count += 1;
            }
        }
        return count;
    }

    /**
     * Announce the current matching release count to screen readers.
     * @param {number} count matching release count
     */
    function announceResults(count) {
        if (!statusEl) {
            return;
        }
        statusEl.textContent = typeof labels.resultsCount === 'function'
            ? labels.resultsCount(count)
            : String(labels.resultsCount ?? '');
    }

    /**
     * Build the body nodes for the current releases and active filters.
     * @returns {unknown[]} nodes to place inside `body`
     */
    function buildView() {
        clearRenderer();
        syncVersionSelection();
        if (lastReleases.length === 0) {
            filteredReleases = [];
            if (statusEl) {
                statusEl.textContent = '';
            }
            return [
                dom.emptyState(labels.empty, null, { 'data-admin-changelog-empty': '' }),
                lastExtra
            ];
        }

        const rawFilters = tableState ? tableState.getState().filters : { q: '', version: '' };
        const activeVersion = availableVersions.includes(rawFilters.version) ? rawFilters.version : '';
        const matches = filterReleases(
            lastReleases,
            { q: rawFilters.q ?? '', version: activeVersion },
            { otherArea: releaseNotesLabels.otherArea }
        );
        filteredReleases = matches;

        const effectiveFilter = currentReleaseFilter === 'all' || currentReleaseFilter === 'user'
            ? currentReleaseFilter
            : (showFilter ? 'user' : 'all');
        announceResults(countVisibleReleases(matches, effectiveFilter));

        if (matches.length === 0) {
            const clearButton = dom.button(labels.clearFilters, () => {
                tableState?.resetFilters();
                searchInput?.focus();
            }, {
                kind: 'quiet',
                'data-admin-changelog-action': 'clear'
            });
            return [
                dom.emptyState(labels.emptyFiltered, clearButton, { 'data-admin-changelog-empty': 'filtered' }),
                lastExtra
            ];
        }

        const rendererOptions = {
            releases: matches,
            pageSize,
            groupByArea,
            showStatus,
            showFilter,
            showLatest,
            collapsible,
            openFirst,
            labels: releaseNotesLabels
        };
        if (currentReleaseFilter !== undefined) {
            rendererOptions.filter = currentReleaseFilter;
        }
        if (options.showCategoryBadges !== undefined) {
            rendererOptions.showCategoryBadges = options.showCategoryBadges;
        }
        if (options.idPrefix !== undefined) {
            rendererOptions.idPrefix = options.idPrefix;
        }
        if (options.categoryLabels !== undefined) {
            rendererOptions.categoryLabels = options.categoryLabels;
        }
        if (options.statusLabels !== undefined) {
            rendererOptions.statusLabels = options.statusLabels;
        }
        if (options.icons !== undefined) {
            rendererOptions.icons = options.icons;
        }
        rendererOptions.onFilterChange = (mode) => {
            currentReleaseFilter = mode;
            announceResults(countVisibleReleases(filteredReleases, mode));
            if (typeof options.onFilterChange === 'function') {
                options.onFilterChange(mode);
            }
        };

        releaseNotesController = createReleaseNotes(doc, rendererOptions);
        return [releaseNotesController.element, lastExtra];
    }

    /** Re-render the list from cached releases when a filter changes. */
    function renderFiltered() {
        if (destroyed || !loaded) {
            return;
        }
        dom.setChildren(body, buildView());
    }

    if (showToolbar) {
        tableState = attachTableState(root, {
            document: doc,
            window: view,
            location: options.location,
            history: options.history,
            dom,
            sizeKey: null,
            pageKey: null,
            debounce: options.debounce,
            filters: {
                q: { default: '', trim: true },
                version: { default: '' }
            },
            onChange: () => renderFiltered()
        });
    }

    /**
     * Load releases from the adapter and render them, resetting pagination to the first page.
     * @param {{quiet?: boolean}} [callOptions] `quiet: true` keeps shown content visible under `aria-busy`
     * @returns {Promise<boolean>} `true` when the changelog rendered
     */
    async function refresh(callOptions = {}) {
        if (destroyed) {
            return Promise.resolve(false);
        }
        const quiet = Boolean(callOptions?.quiet);
        if (!quiet) {
            clearRenderer();
        }
        const ok = await loader.load({
            quiet,
            fetcher: ({ signal }) => fetchReleases({ signal: combineSignals(signal, options.signal) }),
            render: (raw) => {
                const releases = normalizeReleasesResult(raw);
                loaded = true;
                lastReleases = releases;
                availableVersions = collectVersions(releases, releaseNotesLabels.otherArea);
                const helpers = { dom, labels, refresh, context: options.context };
                lastExtra = typeof options.extraSections === 'function'
                    ? options.extraSections(releases, helpers)
                    : null;
                if (toolbar) {
                    toolbar.hidden = releases.length === 0;
                    syncVersionOptions();
                }
                return buildView();
            }
        });
        if (!ok && !destroyed && body.querySelector('[data-data-loader-error]')) {
            loaded = false;
            lastReleases = [];
            filteredReleases = [];
            availableVersions = [];
            if (toolbar) {
                toolbar.hidden = true;
            }
            if (statusEl) {
                statusEl.textContent = '';
            }
        }
        return ok;
    }

    /** React to frame route updates without reloading releases. */
    function update() {
        if (destroyed || !tableState) {
            return;
        }
        const saved = readHashQuery(options.location ?? view?.location ?? doc?.location);
        const nextQ = (saved.get('q') ?? '').trim();
        const nextVersion = saved.get('version') ?? '';
        const current = tableState.getState().filters;
        if (current.q !== nextQ || current.version !== nextVersion) {
            tableState.setFilters({ q: nextQ, version: nextVersion });
        }
        syncVersionSelection();
    }

    /** Cancel active requests and release nested renderer, signal listener, and owned builders. */
    function destroy() {
        if (destroyed) {
            return;
        }
        destroyed = true;
        clearRenderer();
        loader.destroy();
        tableState?.destroy();
        options.signal?.removeEventListener('abort', destroy);
        if (ownsDom) {
            dom.destroy();
        }
    }

    const controller = {
        element: root,
        refresh,
        update,
        showMore: () => releaseNotesController?.showMore(),
        setFilter: (mode) => releaseNotesController?.setFilter(mode),
        getFilter: () => releaseNotesController?.getFilter() ?? null,
        expandAll: () => releaseNotesController?.expandAll(),
        collapseAll: () => releaseNotesController?.collapseAll(),
        getReleases: () => [...lastReleases],
        getFilteredReleases: () => [...filteredReleases],
        getState: () => tableState?.getState() ?? null,
        resetFilters: (callOptions) => tableState?.resetFilters(callOptions),
        tableState,
        getReleaseNotes: () => releaseNotesController,
        dispose: destroy,
        destroy
    };

    if (options.signal) {
        if (options.signal.aborted) {
            destroy();
            return controller;
        }
        options.signal.addEventListener('abort', destroy, { once: true });
    }

    if (options.autoLoad !== false) {
        refresh();
    }

    return controller;
}

/**
 * Create a new Changelog screen root in an injected `Document` and attach the controller to it.
 * @param {Document|object} [docOrOptions] injected `Document` or options object
 * @param {object} [options] options passed to `attachAdminChangelog`
 * @returns {ReturnType<typeof attachAdminChangelog>} screen controller
 */
export function createAdminChangelog(docOrOptions = globalThis.document, options = {}) {
    if (isNode(docOrOptions) && docOrOptions.nodeType === 9) {
        const root = docOrOptions.createElement('div');
        return attachAdminChangelog(root, { document: docOrOptions, ...options });
    }
    const resolved = (docOrOptions && typeof docOrOptions === 'object' ? docOrOptions : options) ?? {};
    const doc = resolved.document ?? globalThis.document;
    const root = doc.createElement('div');
    return attachAdminChangelog(root, { document: doc, ...resolved });
}

/**
 * Build an `admin-console.js` screen descriptor for the shared Changelog screen.
 * @param {object} options screen and `attachAdminChangelog` options (`adapter`, `name`, `title`, `icon`, `badge`, `pageSize`, ...)
 * @returns {{name: string, title: string, icon: string|Node|undefined, badge: unknown, mount: Function}}
 *   screen descriptor ready for `createAdminConsole` or `attachAdminConsole`
 */
export function createAdminChangelogScreen(options = {}) {
    if (typeof options?.adapter?.fetchReleases !== 'function') {
        throw new TypeError('An adapter with a fetchReleases function is required for admin-changelog.');
    }
    const {
        name = 'changelog',
        title = 'Changelog',
        icon = 'note',
        badge,
        ...changelogOptions
    } = options;

    return {
        name,
        title,
        icon,
        badge,
        mount: (view, ctx, route) => attachAdminChangelog(view, {
            ...changelogOptions,
            document: changelogOptions.document ?? view.ownerDocument,
            window: changelogOptions.window ?? view.ownerDocument?.defaultView,
            dom: changelogOptions.dom ?? ctx?.dom,
            onSignIn: changelogOptions.onSignIn ?? ctx?.signIn,
            signal: changelogOptions.signal ?? ctx?.screenSignal,
            context: ctx,
            route
        })
    };
}
