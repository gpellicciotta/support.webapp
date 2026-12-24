/**
 * Data loading helper (ADR-0003).
 *
 * - Keeps shown content in place during refreshes, patching changed data via `dom-patch.js` and skipping
 *   unchanged data so focus, drafts, checks, and scroll survive.
 * - Mounts an empty polite `.loading__status` once before the first request, sets its text after 300 ms on
 *   first load only, and clears it without replacing the live region.
 * - Keeps a failed first load's danger banner in place across retries with `aria-disabled="true"`, and moves
 *   focus to `focusTarget` when a retry succeeds.
 * - Prepends a two-line inline `.banner--warning` with a local `<time>` and UTC tooltip when a refresh fails,
 *   announcing each new failure episode through the polite live region without removing shown content.
 * - Calls `onUnauthorized(error)` on 401 when provided, removing refresh warnings and disabling Retry while
 *   keeping content in place; falls back to a Sign in danger banner when only `onSignIn` is supplied.
 */

import { createDomBuilders } from './dom-builders.js';
import { patchChildren, patchNode } from './dom-patch.js';
import { announce } from './live-region.js';
import { createTooltip } from './tooltip.js';

const DEFAULT_LOADING_DELAY = 300;
const UNSERIALIZABLE = Symbol('unserializable');
const states = new WeakMap();

/**
 * Extract a trimmed message string from an error or rejection reason.
 * @param {unknown} error caught error value
 * @returns {string} non-empty message text
 */
function messageOf(error) {
    if (error && typeof error === 'object' && typeof error.message === 'string' && error.message.trim()) {
        return error.message.trim();
    }
    if (typeof error === 'string' && error.trim()) {
        return error.trim();
    }
    return 'Unknown error';
}

/**
 * Normalize the subject label for default status and error messages.
 * @param {unknown} what subject phrase, such as `"Server status"`
 * @returns {string} trimmed subject, defaulting to `"Data"`
 */
function subjectOf(what) {
    return typeof what === 'string' && what.trim() ? what.trim() : 'Data';
}

/**
 * Ensure a message sentence ends with a single period.
 * @param {string} raw message text
 * @returns {string} punctuated detail
 */
function punctuate(raw) {
    return raw.endsWith('.') ? raw : `${raw}.`;
}

/**
 * Build the default loading announcement for a subject.
 * @param {string} what subject phrase
 * @returns {string} loading message
 */
function defaultLoadingText(what) {
    return `Loading ${what.toLowerCase()}…`;
}

/**
 * Build the default error message for a failed or unauthorized first load.
 * @param {string} what subject phrase
 * @param {unknown} error caught error
 * @param {boolean} unauthorized whether the failure represents an expired session
 * @returns {string} error message
 */
function defaultErrorText(what, error, unauthorized) {
    const detail = punctuate(messageOf(error));
    return `${what} could not be loaded: ${detail}${unauthorized ? ' Sign in again.' : ''}`;
}

/**
 * Build the default first line of a refresh failure warning.
 * @param {string} what subject phrase
 * @param {unknown} error caught error
 * @returns {string} refresh failure lead sentence
 */
function defaultRefreshErrorText(what, error) {
    return `${what} could not be refreshed: ${punctuate(messageOf(error))}`;
}

/**
 * Tell whether an error represents a 401 Unauthorized response.
 * @param {unknown} error caught error
 * @returns {boolean} `true` when `error.status === 401`
 */
function defaultIsUnauthorized(error) {
    return Boolean(error && typeof error === 'object' && error.status === 401);
}

/**
 * Serialize fetched data for unchanged-data detection.
 * @param {unknown} data fetched payload
 * @returns {string|symbol} deterministic key or `UNSERIALIZABLE`
 */
function defaultKeyOf(data) {
    if (data === undefined) {
        return UNSERIALIZABLE;
    }
    try {
        const serialized = JSON.stringify(data);
        return typeof serialized === 'string' ? serialized : UNSERIALIZABLE;
    }
    catch {
        return UNSERIALIZABLE;
    }
}

/**
 * Format an instant as `HH:mm` or `YYYY-MM-DD HH:mm` in the requested time zone.
 * @param {Date} date instant to format
 * @param {string|undefined} timeZone IANA zone or `undefined` for local zone
 * @param {boolean} withDate include `YYYY-MM-DD` date prefix
 * @returns {string} formatted timestamp
 */
function formatClock(date, timeZone, withDate) {
    const options = { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' };
    if (withDate) {
        Object.assign(options, { year: 'numeric', month: '2-digit', day: '2-digit' });
    }
    const parts = Object.fromEntries(
        new Intl.DateTimeFormat('en', options)
            .formatToParts(date)
            .map((part) => [part.type, part.value])
    );
    return withDate
        ? `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}`
        : `${parts.hour}:${parts.minute}`;
}

/**
 * Format a timestamp in the reader's local zone, prefixing the date when from an earlier day.
 * @param {Date} date loaded instant
 * @param {Date} reference current instant
 * @returns {string} local `HH:mm` or `YYYY-MM-DD HH:mm`
 */
function localTimeText(date, reference) {
    const differentDay = date.toDateString() !== reference.toDateString();
    return formatClock(date, undefined, differentDay);
}

/**
 * Resolve or initialize the per-container loader state.
 * @param {HTMLElement} container target container element
 * @returns {object} container state
 */
function stateOf(container) {
    let state = states.get(container);
    if (!state) {
        state = {
            run: 0,
            controller: null,
            loadingTimer: null,
            statusEl: null,
            ownsStatus: false,
            hasLoaded: false,
            lastKey: UNSERIALIZABLE,
            loadedAt: null,
            warningEl: null,
            warningTooltip: null,
            lastWarningText: '',
            paused: false,
            destroyed: false
        };
        states.set(container, state);
    }
    return state;
}

/**
 * Clear any pending loading delay timer on `state`.
 * @param {object} state container state
 */
function clearLoadingTimer(state) {
    if (state.loadingTimer !== null) {
        clearTimeout(state.loadingTimer);
        state.loadingTimer = null;
    }
}

/**
 * Set or clear the polite loading status text without removing or replacing its live region.
 * @param {object} state container state
 * @param {string} text status text, or `''` to clear
 */
function setStatusText(state, text) {
    if (!state.statusEl) {
        return;
    }
    state.statusEl.textContent = text;
}

/**
 * Mount the empty polite `.loading__status` element once before the first request.
 * @param {HTMLElement} container target container
 * @param {object} state container state
 * @param {object} dom DOM builders
 * @param {HTMLElement|null|undefined} externalStatus optional caller-managed status element
 */
function ensureStatus(container, state, dom, externalStatus) {
    if (externalStatus) {
        state.statusEl = externalStatus;
        state.ownsStatus = false;
        return;
    }
    if (state.statusEl && state.ownsStatus) {
        if (!container.contains(state.statusEl)) {
            container.prepend(state.statusEl);
        }
        return;
    }
    state.statusEl = dom.statusLine('', {
        'data-data-loader-status': '',
        'data-key': 'data-loader-status',
        'data-patch-keep': ''
    });
    state.ownsStatus = true;
    container.prepend(state.statusEl);
}

/**
 * Remove the active refresh warning banner and clean up its `<time>` UTC tooltip.
 * @param {object} state container state
 */
function clearWarningState(state) {
    state.warningTooltip?.destroy();
    state.warningTooltip = null;
    state.warningEl?.remove();
    state.warningEl = null;
    state.lastWarningText = '';
}

/**
 * Tell whether `container` already has non-status content children.
 * @param {HTMLElement} container target container
 * @param {object} state container state
 * @returns {boolean} `true` when content children exist
 */
function hasContentChildren(container, state) {
    for (const child of container.childNodes) {
        if (child !== state.statusEl && child !== state.warningEl) {
            return true;
        }
    }
    return false;
}

/**
 * Build the full child list for `container`, keeping an owned status element and optional warning in place.
 * @param {object} state container state
 * @param {unknown} content rendered content nodes
 * @param {boolean} keepWarning whether to retain `state.warningEl` in the container
 * @returns {unknown[]} target child array
 */
function targetChildren(state, content, keepWarning = false) {
    const out = [];
    if (state.ownsStatus && state.statusEl) {
        out.push(state.statusEl);
    }
    if (keepWarning && state.warningEl) {
        out.push(state.warningEl);
    }
    out.push(content);
    return out;
}

/**
 * Start a new tracked run on `container`, aborting any previous in-flight run.
 * @param {HTMLElement} container target container
 * @returns {{run: number, controller: AbortController|null, state: object}} run state
 */
function startRun(container) {
    const state = stateOf(container);
    state.destroyed = false;
    clearLoadingTimer(state);
    state.controller?.abort();
    state.run += 1;
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    state.controller = controller;
    return { run: state.run, controller, state };
}

/**
 * Cancel any active run on `container`, abort its signal, clear timers, and clear `aria-busy`.
 * @param {HTMLElement|null|undefined} container target container
 * @param {boolean} [markDestroyed] permanently ignore late results on destroy
 */
function cancelContainer(container, markDestroyed = false) {
    if (!container) {
        return;
    }
    const state = states.get(container);
    if (state) {
        if (markDestroyed) {
            state.destroyed = true;
        }
        clearLoadingTimer(state);
        state.controller?.abort();
        state.controller = null;
        state.run += 1;
        setStatusText(state, '');
        if (markDestroyed) {
            state.warningTooltip?.destroy();
            state.warningTooltip = null;
        }
    }
    container.removeAttribute('aria-busy');
}

/**
 * Check whether `run` is still the latest active run on `container`.
 * @param {HTMLElement} container target container
 * @param {number} run run token
 * @returns {boolean} `true` when `run` is current and not destroyed
 */
function isCurrentRun(container, run) {
    const state = states.get(container);
    return Boolean(state && !state.destroyed && state.run === run);
}

/**
 * Resolve the scroll container tracked for bottom-of-list preservation.
 * @param {HTMLElement} container target container
 * @param {HTMLElement|((host: HTMLElement) => HTMLElement|null)|null|undefined} follow option value
 * @returns {HTMLElement|null} scroll container or `null`
 */
function resolveFollow(container, follow) {
    if (!follow) {
        return null;
    }
    return typeof follow === 'function' ? (follow(container) ?? null) : follow;
}

/**
 * Move focus cleanly after a successful Retry removes its banner.
 * @param {HTMLElement} container target container
 * @param {object} config loader configuration
 */
function focusAfterRetry(container, config) {
    const target = typeof config.focusTarget === 'function'
        ? config.focusTarget(container)
        : (config.focusTarget ?? null);
    if (target && typeof target.focus === 'function') {
        if (!target.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(target.tagName)) {
            target.setAttribute('tabindex', '-1');
        }
        target.focus();
    }
}

/**
 * Build the `<time>` element and formatted local/UTC strings for a refresh failure warning.
 * @param {object} dom DOM builders
 * @param {Date} loadedAt timestamp of last successful load
 * @param {Date} reference current timestamp
 * @returns {{timeEl: HTMLElement, text: string, utcText: string}} built time node and formatted strings
 */
function buildWarningTime(dom, loadedAt, reference) {
    const text = localTimeText(loadedAt, reference);
    const utcText = `${formatClock(loadedAt, 'UTC', true)} UTC`;
    const parts = text.split(' ').map((part) => dom.h('span', null, part));
    const timeEl = dom.h('time', {
        datetime: loadedAt.toISOString(),
        tabindex: '0',
        'data-key': 'data-loader-warning-time'
    }, dom.h('span', null, ...parts.flatMap((part, index) => (index ? [' ', part] : [part]))));
    return { timeEl, text, utcText };
}

/**
 * Attach a UTC tooltip controller to a live `<time>` element, or fall back to `title` without a view.
 * @param {Document} doc active document
 * @param {HTMLElement|null} timeEl live `<time>` trigger
 * @param {string} utcText formatted UTC tooltip text
 * @returns {{destroy: () => void}|null} tooltip controller or `null`
 */
function attachWarningTooltip(doc, timeEl, utcText) {
    if (!timeEl) {
        return null;
    }
    if (doc.body && doc.defaultView) {
        return createTooltip(doc, { trigger: timeEl, text: utcText, gap: 4 });
    }
    timeEl.setAttribute('title', utcText);
    return null;
}

/**
 * Announce a refresh warning message via a custom liveRegion or the document's shared polite region.
 * @param {Document} doc active document
 * @param {object} config loader options
 * @param {string} message announcement text
 */
function announceWarning(doc, config, message) {
    if (!message) {
        return;
    }
    if (config.liveRegion && typeof config.liveRegion.announce === 'function') {
        config.liveRegion.announce(message, { politeness: 'polite' });
    }
    else if (doc?.body) {
        announce(doc, message);
    }
}

/**
 * Build a Retry button that keeps focus via `aria-disabled="true"` while running and restores focus on success.
 * @param {HTMLElement} container target container
 * @param {object} state container state
 * @param {object} config loader configuration
 * @param {object} dom DOM builders
 * @returns {HTMLButtonElement} built Retry button
 */
function buildRetryButton(container, state, config, dom) {
    const retryLabel = config.retryLabel ?? 'Retry';
    const retryIcon = config.retryIcon !== undefined ? config.retryIcon : 'refresh';
    return dom.button(retryLabel, async (event) => {
        const button = event.currentTarget;
        if (state.destroyed || state.paused || button.getAttribute('aria-disabled') === 'true') {
            return;
        }
        button.setAttribute('aria-disabled', 'true');
        const ok = await executeLoad(container, { ...config, quiet: false });
        if (state.destroyed) {
            return;
        }
        if (ok) {
            focusAfterRetry(container, config);
        }
        else if (button.isConnected) {
            if (state.paused) {
                button.setAttribute('aria-disabled', 'true');
            }
            else {
                button.removeAttribute('aria-disabled');
            }
        }
    }, {
        icon: retryIcon,
        'data-data-loader-action': 'retry',
        'data-key': 'data-loader-retry',
        'aria-disabled': state.paused ? 'true' : null
    });
}

/**
 * Execute one load lifecycle into `container` with delayed first-load status, steady refresh patching,
 * unchanged-data skipping, inline refresh warnings, and 401 handling.
 * @param {HTMLElement} container target container element
 * @param {object} config normalized load options
 * @returns {Promise<boolean>} `true` when this run succeeded
 */
async function executeLoad(container, config) {
    if (!container) {
        throw new TypeError('A target container element is required.');
    }
    const { fetcher, render } = config;
    if (typeof fetcher !== 'function') {
        throw new TypeError('A fetcher function is required.');
    }
    if (typeof render !== 'function') {
        throw new TypeError('A render function is required.');
    }

    const doc = config.document ?? container.ownerDocument ?? globalThis.document;
    const dom = config.dom ?? createDomBuilders(doc);
    const what = subjectOf(config.what);
    const quiet = Boolean(config.quiet);
    const forceFirst = Boolean(config.first);
    const now = typeof config.now === 'function' ? config.now : Date.now;
    const loadingDelay = typeof config.loadingDelay === 'number' && Number.isFinite(config.loadingDelay)
        ? Math.max(0, config.loadingDelay)
        : DEFAULT_LOADING_DELAY;
    const onSignIn = typeof config.onSignIn === 'function'
        ? config.onSignIn
        : (typeof config.signIn === 'function' ? config.signIn : null);
    const onUnauthorized = typeof config.onUnauthorized === 'function' ? config.onUnauthorized : null;
    const isUnauthorized = typeof config.isUnauthorized === 'function' ? config.isUnauthorized : defaultIsUnauthorized;
    const formatLoading = typeof config.loadingText === 'function' ? config.loadingText : defaultLoadingText;
    const formatError = typeof config.errorText === 'function' ? config.errorText : defaultErrorText;
    const formatRefreshError = typeof config.refreshErrorText === 'function'
        ? config.refreshErrorText
        : defaultRefreshErrorText;
    const keyOf = typeof config.key === 'function' ? config.key : defaultKeyOf;
    const signInLabel = config.signInLabel ?? 'Sign in';
    const errorIcon = config.errorIcon !== undefined ? config.errorIcon : 'alert';

    const { run, controller, state } = startRun(container);
    ensureStatus(container, state, dom, config.status);

    if (forceFirst) {
        state.hasLoaded = false;
        state.lastKey = UNSERIALIZABLE;
        clearWarningState(state);
        for (const child of [...container.childNodes]) {
            if (child !== state.statusEl) {
                child.remove();
            }
        }
    }

    const isRefresh = state.hasLoaded || (quiet && !forceFirst && hasContentChildren(container, state));
    if (isRefresh) {
        setStatusText(state, '');
        container.setAttribute('aria-busy', 'true');
    }
    else {
        // Keep an internal status line outside any aria-busy ancestor so screen readers announce it immediately.
        if (state.ownsStatus) {
            container.removeAttribute('aria-busy');
        }
        else {
            container.setAttribute('aria-busy', 'true');
        }
        if (loadingDelay === 0) {
            setStatusText(state, formatLoading(what));
        }
        else {
            state.loadingTimer = setTimeout(() => {
                state.loadingTimer = null;
                if (isCurrentRun(container, run)) {
                    setStatusText(state, formatLoading(what));
                }
            }, loadingDelay);
        }
    }

    try {
        const data = await fetcher({ signal: controller?.signal });
        if (!isCurrentRun(container, run)) {
            return false;
        }
        clearLoadingTimer(state);
        setStatusText(state, '');
        container.removeAttribute('aria-busy');
        clearWarningState(state);

        const nextKey = keyOf(data);
        const unchanged = state.hasLoaded && nextKey !== UNSERIALIZABLE && nextKey === state.lastKey;
        if (!unchanged) {
            const followBefore = resolveFollow(container, config.follow);
            const wasAtEnd = Boolean(
                followBefore && followBefore.scrollTop + followBefore.clientHeight >= followBefore.scrollHeight - 2
            );
            const rendered = render(data);
            patchChildren(container, targetChildren(state, rendered, false));
            const followAfter = resolveFollow(container, config.follow);
            if (wasAtEnd && followAfter) {
                followAfter.scrollTop = followAfter.scrollHeight;
            }
            state.lastKey = nextKey;
        }
        state.paused = false;
        state.hasLoaded = true;
        state.loadedAt = new Date(now());
        return true;
    }
    catch (error) {
        if (!isCurrentRun(container, run)) {
            return false;
        }
        clearLoadingTimer(state);
        setStatusText(state, '');
        container.removeAttribute('aria-busy');

        const unauthorized = Boolean(isUnauthorized(error));
        if (unauthorized) {
            clearWarningState(state);
            if (onUnauthorized) {
                state.paused = true;
                for (const retryBtn of container.querySelectorAll('[data-data-loader-action="retry"]')) {
                    retryBtn.setAttribute('aria-disabled', 'true');
                }
                onUnauthorized(error);
                return false;
            }
            state.hasLoaded = false;
            state.lastKey = UNSERIALIZABLE;
            const text = formatError(what, error, true);
            const action = onSignIn
                ? dom.button(signInLabel, () => onSignIn(error), { kind: 'primary', 'data-data-loader-action': 'sign-in' })
                : null;
            patchChildren(container, targetChildren(state, dom.errorBanner(text, action, {
                icon: errorIcon,
                'data-data-loader-error': 'unauthorized',
                'data-key': 'data-loader-unauthorized'
            }), false));
            return false;
        }

        if (state.hasLoaded) {
            const reference = new Date(now());
            const loadedAt = state.loadedAt ?? reference;
            const lead = formatRefreshError(what, error);
            const { timeEl, text: ageText, utcText } = buildWarningTime(dom, loadedAt, reference);
            const retryBtn = buildRetryButton(container, state, config, dom);
            const warningBanner = dom.h('div', {
                class: 'banner banner--warning',
                'data-data-loader-warning': '',
                'data-data-loader-error': 'failed',
                'data-key': 'data-loader-warning'
            },
            errorIcon ? dom.errorBanner('', null, { icon: errorIcon }).querySelector('svg.icon') : null,
            dom.h('p', { class: 'banner__text' }, lead, dom.h('br'), 'Showing data from ', timeEl, '.'),
            retryBtn);

            const fullText = `${lead} Showing data from ${ageText}.`;
            const slot = config.warningSlot ?? null;

            if (state.warningEl && state.warningEl.isConnected) {
                // Keep the existing warning banner and Retry button in place, rebinding the tooltip onto the live <time>.
                state.warningTooltip?.destroy();
                patchNode(state.warningEl, warningBanner);
                state.warningTooltip = attachWarningTooltip(doc, state.warningEl.querySelector('time'), utcText);
                if (fullText !== state.lastWarningText) {
                    state.lastWarningText = fullText;
                    announceWarning(doc, config, fullText);
                }
            }
            else {
                state.warningTooltip?.destroy();
                state.warningEl = warningBanner;
                state.lastWarningText = fullText;
                if (slot) {
                    slot.prepend(warningBanner);
                }
                else if (state.ownsStatus && state.statusEl && state.statusEl.parentNode === container) {
                    container.insertBefore(warningBanner, state.statusEl.nextSibling);
                }
                else {
                    container.prepend(warningBanner);
                }
                state.warningTooltip = attachWarningTooltip(doc, warningBanner.querySelector('time'), utcText);
                announceWarning(doc, config, fullText);
            }
            return false;
        }

        const text = formatError(what, error, false);
        const retryBtn = buildRetryButton(container, state, config, dom);
        const firstBanner = dom.errorBanner(text, retryBtn, {
            icon: errorIcon,
            'data-data-loader-error': 'failed',
            'data-key': 'data-loader-first-error'
        });
        patchChildren(container, targetChildren(state, firstBanner, false));
        return false;
    }
}

/**
 * Load data into `container` with delayed first-load status, steady refreshes, inline refresh warnings,
 * Retry on failure, and 401 sign-in or pause handling.
 * Accepts either the positional signature `(container, ctx, what, fetcher, render, options)`
 * or an options object `(container, { what, fetcher, render, onSignIn, onUnauthorized, ... })`.
 * @param {HTMLElement} container target container element
 * @param {object|null|undefined} ctxOrOptions app context (`{ signIn }` / `{ onSignIn }`) or full load options
 * @param {string} [what] subject phrase, such as `"Server status"`
 * @param {(context: {signal?: AbortSignal}) => Promise<unknown>} [fetcher] async data loader
 * @param {(data: unknown) => unknown} [render] builds children from the loaded data
 * @param {object} [callOptions] additional load options
 * @returns {Promise<boolean>} `true` when this run succeeded
 */
export function loadInto(container, ctxOrOptions, what, fetcher, render, callOptions = {}) {
    if (typeof fetcher === 'function') {
        const ctx = ctxOrOptions ?? {};
        return executeLoad(container, {
            onSignIn: ctx.onSignIn ?? ctx.signIn,
            onUnauthorized: ctx.onUnauthorized,
            ...callOptions,
            what,
            fetcher,
            render
        });
    }
    return executeLoad(container, { ...(ctxOrOptions ?? {}) });
}

/**
 * Create a reusable data loader bound to shared defaults such as `document`, `dom`, `onSignIn`, and `onUnauthorized`.
 * @param {object} [defaults] shared options applied to every load
 * @returns {{load: Function, loadInto: Function, clearWarning: (container?: HTMLElement) => void, pause: (container?: HTMLElement) => void, resume: (container?: HTMLElement) => void, cancel: (container?: HTMLElement) => void, destroy: () => void}}
 *   data loader controller
 */
export function createDataLoader(defaults = {}) {
    const tracked = new Set();

    /**
     * Run a load into `container` with merged defaults and track the container for cleanup.
     * @param {HTMLElement} container target container
     * @param {object} config load options
     * @returns {Promise<boolean>} `true` when succeeded
     */
    function load(container, config = {}) {
        if (container) {
            tracked.add(container);
        }
        return executeLoad(container, { ...defaults, ...config });
    }

    /**
     * Run a load into `container` with positional `(container, what, fetcher, render, options)`,
     * legacy `(container, ctx, what, fetcher, render, options)`, or options-object arguments.
     * @param {HTMLElement} container target container
     * @param {string|object|null} first subject phrase, context, or options object
     * @param {unknown} [second] fetcher or subject phrase
     * @param {unknown} [third] render function or fetcher
     * @param {unknown} [fourth] call options or render function
     * @param {object} [fifth] call options for the 6-argument form
     * @returns {Promise<boolean>} `true` when succeeded
     */
    function boundLoadInto(container, first, second, third, fourth, fifth) {
        if (typeof first === 'string' && typeof second === 'function') {
            return load(container, { ...(fourth ?? {}), what: first, fetcher: second, render: third });
        }
        if (typeof third === 'function' && typeof fourth === 'function') {
            const ctx = first ?? {};
            return load(container, {
                ...(fifth ?? {}),
                onSignIn: ctx.onSignIn ?? ctx.signIn ?? defaults.onSignIn ?? defaults.signIn,
                onUnauthorized: ctx.onUnauthorized ?? defaults.onUnauthorized,
                what: second,
                fetcher: third,
                render: fourth
            });
        }
        return load(container, first ?? {});
    }

    /**
     * Remove the active refresh warning on one container, or on all tracked containers when omitted.
     * @param {HTMLElement} [container] optional target container
     */
    function clearWarning(container) {
        if (container) {
            const state = states.get(container);
            if (state) {
                clearWarningState(state);
            }
            return;
        }
        for (const item of tracked) {
            const state = states.get(item);
            if (state) {
                clearWarningState(state);
            }
        }
    }

    /**
     * Pause Retry actions and clear refresh warnings on one container, or on all tracked containers when omitted.
     * @param {HTMLElement} [container] optional target container
     */
    function pause(container) {
        const targets = container ? [container] : [...tracked];
        for (const item of targets) {
            const state = stateOf(item);
            state.paused = true;
            clearWarningState(state);
            for (const retryBtn of item.querySelectorAll('[data-data-loader-action="retry"]')) {
                retryBtn.setAttribute('aria-disabled', 'true');
            }
        }
    }

    /**
     * Re-enable Retry actions after sign-in on one container, or on all tracked containers when omitted.
     * @param {HTMLElement} [container] optional target container
     */
    function resume(container) {
        const targets = container ? [container] : [...tracked];
        for (const item of targets) {
            const state = states.get(item);
            if (!state) {
                continue;
            }
            state.paused = false;
            for (const retryBtn of item.querySelectorAll('[data-data-loader-action="retry"]')) {
                retryBtn.removeAttribute('aria-disabled');
            }
        }
    }

    /**
     * Cancel an active load on one container, or on all tracked containers when omitted.
     * @param {HTMLElement} [container] optional target container
     */
    function cancel(container) {
        if (container) {
            cancelContainer(container, false);
            tracked.delete(container);
            return;
        }
        for (const item of tracked) {
            cancelContainer(item, false);
        }
        tracked.clear();
    }

    /** Cancel all tracked containers permanently so late results never render. */
    function destroy() {
        for (const item of tracked) {
            cancelContainer(item, true);
        }
        tracked.clear();
    }

    return {
        load,
        loadInto: boundLoadInto,
        clearWarning,
        pause,
        resume,
        cancel,
        destroy
    };
}

/**
 * Attach a data loader controller to one container element.
 * @param {HTMLElement} container target container element
 * @param {object} [defaults] default options (`what`, `fetcher`, `render`, `onSignIn`, `onUnauthorized`, `focusTarget`, `follow`, etc.)
 * @returns {{load: Function, reload: (options?: object) => Promise<boolean>, clearWarning: () => void, pause: () => void, resume: () => void, cancel: () => void, destroy: () => void}}
 *   container loader controller
 */
export function attachDataLoader(container, defaults = {}) {
    let lastConfig = { ...defaults };

    /**
     * Run a load into the attached container using defaults merged with call overrides.
     * @param {string|object} [first] options override or subject phrase
     * @param {Function} [second] fetcher when `first` is a subject string
     * @param {Function} [third] render function when `first` is a subject string
     * @param {object} [fourth] call options when `first` is a subject string
     * @returns {Promise<boolean>} `true` when succeeded
     */
    function load(first, second, third, fourth) {
        const override = typeof first === 'string'
            ? { ...(fourth ?? {}), what: first, fetcher: second, render: third }
            : (first ?? {});
        const merged = { ...defaults, ...override };
        const replayable = { ...merged };
        delete replayable.quiet;
        delete replayable.first;
        lastConfig = replayable;
        return executeLoad(container, merged);
    }

    /**
     * Re-run the most recent load configuration on the attached container.
     * @param {object} [callOptions] overrides such as `{ quiet: true }` or `{ first: true }`
     * @returns {Promise<boolean>} `true` when succeeded
     */
    function reload(callOptions = {}) {
        return executeLoad(container, { ...lastConfig, ...callOptions });
    }

    /** Remove any active refresh warning banner and its tooltip. */
    function clearWarning() {
        const state = states.get(container);
        if (state) {
            clearWarningState(state);
        }
    }

    /** Pause Retry actions and clear any refresh warning while signed out. */
    function pause() {
        const state = stateOf(container);
        state.paused = true;
        clearWarningState(state);
        for (const retryBtn of container.querySelectorAll('[data-data-loader-action="retry"]')) {
            retryBtn.setAttribute('aria-disabled', 'true');
        }
    }

    /** Re-enable Retry actions after sign-in resumes updates. */
    function resume() {
        const state = states.get(container);
        if (!state) {
            return;
        }
        state.paused = false;
        for (const retryBtn of container.querySelectorAll('[data-data-loader-action="retry"]')) {
            retryBtn.removeAttribute('aria-disabled');
        }
    }

    /** Cancel any active load on the attached container and clear `aria-busy`. */
    function cancel() {
        cancelContainer(container, false);
    }

    /** Permanently cancel active loads and clean up warning tooltips on unmount. */
    function destroy() {
        cancelContainer(container, true);
    }

    return {
        load,
        reload,
        clearWarning,
        pause,
        resume,
        cancel,
        destroy
    };
}
