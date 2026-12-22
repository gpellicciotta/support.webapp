/**
 * App shell resize handles (ADR-0004): a drag handle on the inner edge of the sidebar or the side panel.
 *
 * The handle is an `app__resizer` separator that the module inserts beside its pane, as a sibling in the shell grid:
 * after the sidebar, on its inline-end edge, and before the side panel, on its inline-start edge.
 * Dragging the handle, or pressing an arrow key on it, sets the pane's width within its limits.
 * Home and End jump to the limits; a double-click resets the default width and forgets the stored one.
 * The width lives in local storage under `{{app-name}}.sidebar-width` or `{{app-name}}.side-panel-width`.
 * The module writes the width as the private `--_app-sidebar-width` or `--_app-side-panel-width` property on the shell,
 * which shell.css clamps between the width tokens.
 * The handles show in the wide layout only; shell.css hides them below 64rem, in the icon rail, and beside hidden panes.
 */

const KINDS = {
    sidebar: {
        className: 'app__sidebar',
        key: 'sidebar-width',
        property: '--_app-sidebar-width',
        edge: 'end',
        label: 'Resize navigation',
        tokens: { initial: '--width-sidebar', min: '--width-sidebar-min', max: '--width-sidebar-max' },
        fallback: { initial: 16, min: 12, max: 24 },
        other: 'app__side-panel'
    },
    'side-panel': {
        className: 'app__side-panel',
        key: 'side-panel-width',
        property: '--_app-side-panel-width',
        edge: 'start',
        label: 'Resize side panel',
        tokens: { initial: '--width-side-panel', min: '--width-side-panel-min', max: '--width-side-panel-max' },
        fallback: { initial: 25, min: 20, max: 40 },
        other: 'app__sidebar'
    }
};
const DEFAULT_STEP = 16;
// The narrowest main column, in rem, that dragging or a key press may leave between the panes.
const MAIN_MIN_REM = 20;
let nextId = 0;

/**
 * Keep a width inside its limits, rounded to whole pixels.
 * The minimum wins when the maximum falls below it.
 * @param {number} width requested width in px
 * @param {{min: number, max: number}} limits limits in px
 * @returns {number|null} the clamped width, or null when the width is not a finite number
 */
export function clampWidth(width, limits) {
    if (typeof width !== 'number' || !Number.isFinite(width)) {
        return null;
    }
    return Math.round(Math.max(limits.min, Math.min(width, limits.max)));
}

/**
 * Read a stored width, clamped to its limits; never throws.
 * @param {Storage|null|undefined} storage local storage, or null when unavailable
 * @param {string} key storage key
 * @param {{min: number, max: number}} limits limits in px
 * @returns {number|null} the width, or null when missing, malformed, or unreadable
 */
export function readStoredWidth(storage, key, limits) {
    let raw;
    try {
        raw = storage?.getItem(key);
    }
    catch {
        return null;
    }
    if (typeof raw !== 'string' || !/^\d+(\.\d+)?$/.test(raw.trim())) {
        return null;
    }
    const width = Number(raw);
    return width > 0 ? clampWidth(width, limits) : null;
}

/**
 * Store a width, or remove it for null; never throws.
 * @param {Storage|null|undefined} storage local storage, or null when unavailable
 * @param {string} key storage key
 * @param {number|null} width width in px, or null to forget it
 * @returns {boolean} whether the storage accepted the change
 */
export function storeWidth(storage, key, width) {
    if (!storage) {
        return false;
    }
    try {
        if (width === null) {
            storage.removeItem(key);
        }
        else {
            storage.setItem(key, String(width));
        }
        return true;
    }
    catch {
        return false;
    }
}

/**
 * Convert a CSS length in px, rem, or em to pixels.
 * @param {string} value the computed custom property value
 * @param {number} rootSize the root font size in px
 * @returns {number|null} the length in px, or null when not a plain length
 */
function toPixels(value, rootSize) {
    const match = /^(\d+(?:\.\d+)?)(px|r?em)$/.exec(value.trim());
    if (!match) {
        return null;
    }
    return match[2] === 'px' ? Number(match[1]) : Number(match[1]) * rootSize;
}

/**
 * Attach a resize handle to the inner edge of the shell's sidebar or side panel.
 * @param {HTMLElement} pane the `app__sidebar` or `app__side-panel`, a direct child of the `.app` shell
 * @param {object} options behavior options
 * @param {string} options.appName application key prefix, isolating the stored width on shared origins
 * @param {string} [options.label] the handle's accessible name: `Resize navigation` or `Resize side panel` by default
 * @param {number} [options.step] the width change of one arrow key press in px, 16 by default
 * @param {number} [options.mainMin] the narrowest main column a resize may leave in px, 20rem by default
 * @param {{initial: number, min: number, max: number}} [options.limits] default and limit widths in px;
 *   the `--width-sidebar*` or `--width-side-panel*` tokens by default
 * @param {() => Storage|null} [options.getStorage] returns the storage, `localStorage` by default; may throw
 * @param {(width: number) => void} [options.onChange] called after a drag, key press, `setWidth`, or reset changes the width
 * @returns {{handle: HTMLElement, width: () => number, setWidth: (width: number) => void, reset: () => void, destroy: () => void}}
 *   the controller
 */
export function attachPaneResizer(pane, options = {}) {
    const kind = Object.entries(KINDS).find(([, value]) => pane?.classList?.contains(value.className));
    if (!kind) {
        throw new TypeError('The resizable pane must be an app__sidebar or an app__side-panel.');
    }
    if (typeof options.appName !== 'string' || !options.appName.trim()) {
        throw new TypeError('A nonempty appName is required.');
    }
    const [name, config] = kind;
    const doc = pane.ownerDocument;
    const view = doc.defaultView;
    const app = pane.parentElement;
    const key = `${options.appName.trim()}.${config.key}`;
    const step = options.step ?? DEFAULT_STEP;
    const rootSize = parseFloat(view.getComputedStyle(doc.documentElement).fontSize) || 16;
    const limits = options.limits ?? readLimits();
    const mainMin = options.mainMin ?? MAIN_MIN_REM * rootSize;
    const { onChange } = options;
    let storage = null;
    try {
        storage = options.getStorage ? options.getStorage() : view.localStorage;
    }
    catch {
        // Storage may be blocked; the handle still resizes the pane for this page.
    }
    let width = readStoredWidth(storage, key, limits) ?? limits.initial;
    let drag = null;

    if (!pane.id) {
        nextId += 1;
        pane.id = `app-${name}-${nextId}`;
    }
    const handle = doc.createElement('div');
    handle.className = `app__resizer app__resizer--${name}`;
    handle.setAttribute('role', 'separator');
    handle.setAttribute('aria-orientation', 'vertical');
    handle.setAttribute('aria-controls', pane.id);
    handle.setAttribute('aria-label', options.label ?? config.label);
    handle.tabIndex = 0;
    if (config.edge === 'end') {
        pane.after(handle);
    }
    else {
        pane.before(handle);
    }

    /**
     * Read the default and limit widths from the width tokens, falling back to their documented values.
     * @returns {{initial: number, min: number, max: number}} widths in px
     */
    function readLimits() {
        const style = view.getComputedStyle(app ?? doc.documentElement);
        const result = {};
        for (const [part, token] of Object.entries(config.tokens)) {
            result[part] = toPixels(style.getPropertyValue(token), rootSize) ?? config.fallback[part] * rootSize;
        }
        return result;
    }

    /**
     * The limits now: the token limits, with the maximum lowered so the main column keeps its minimum width.
     * @returns {{min: number, max: number}} limits in px
     */
    function currentLimits() {
        const total = app?.clientWidth ?? 0;
        if (!total) {
            return limits;
        }
        const other = app.querySelector(`:scope > .${config.other}:not([hidden])`);
        const otherWidth = other ? other.getBoundingClientRect().width : 0;
        return { min: limits.min, max: Math.max(limits.min, Math.min(limits.max, total - otherWidth - mainMin)) };
    }

    /**
     * Write the width to the shell and the handle's value attributes.
     * @param {boolean} custom whether the width differs from the default and needs the inline property
     */
    function render(custom) {
        const { min, max } = currentLimits();
        if (custom) {
            app?.style.setProperty(config.property, `${width}px`);
        }
        else {
            app?.style.removeProperty(config.property);
        }
        handle.setAttribute('aria-valuemin', String(min));
        handle.setAttribute('aria-valuemax', String(max));
        handle.setAttribute('aria-valuenow', String(width));
    }

    /**
     * Set the width within the current limits.
     * @param {number} next requested width in px
     * @param {boolean} persist store the width and report the change
     */
    function apply(next, persist) {
        const clamped = clampWidth(next, currentLimits());
        if (clamped === null) {
            return;
        }
        width = clamped;
        render(true);
        if (persist) {
            storeWidth(storage, key, width);
            onChange?.(width);
        }
    }

    /**
     * Restore the default width and forget the stored one.
     */
    function reset() {
        width = limits.initial;
        render(false);
        storeWidth(storage, key, null);
        onChange?.(width);
    }

    /**
     * The sign of a pointer or arrow movement toward the inline end: growth for the sidebar, shrinkage for the panel.
     * @returns {number} 1 or -1
     */
    function growth() {
        const rtl = view.getComputedStyle(app ?? handle).direction === 'rtl' || Boolean(handle.closest('[dir="rtl"]'));
        const sign = config.edge === 'end' ? 1 : -1;
        return rtl ? -sign : sign;
    }

    /**
     * Start a drag with the main button.
     * @param {PointerEvent} event pointer event
     */
    function onPointerDown(event) {
        if (event.button !== 0) {
            return;
        }
        event.preventDefault();
        drag = { startX: event.clientX, startWidth: width, sign: growth(), moved: false };
        handle.setPointerCapture?.(event.pointerId);
        app?.setAttribute('data-app-resizing', '');
        handle.focus({ preventScroll: true });
    }

    /**
     * Follow the pointer while dragging.
     * @param {PointerEvent} event pointer event
     */
    function onPointerMove(event) {
        if (!drag) {
            return;
        }
        drag.moved = true;
        apply(drag.startWidth + drag.sign * (event.clientX - drag.startX), false);
    }

    /**
     * End a drag, storing the width it reached.
     * @param {PointerEvent} event pointer event
     */
    function onPointerUp(event) {
        if (!drag) {
            return;
        }
        const { moved } = drag;
        drag = null;
        if (handle.hasPointerCapture?.(event.pointerId)) {
            handle.releasePointerCapture(event.pointerId);
        }
        app?.removeAttribute('data-app-resizing');
        if (moved) {
            storeWidth(storage, key, width);
            onChange?.(width);
        }
    }

    /**
     * Resize by arrow keys, and jump to the limits with Home and End.
     * @param {KeyboardEvent} event keydown event
     */
    function onKeydown(event) {
        const sign = growth();
        const deltas = { ArrowRight: step * sign, ArrowLeft: -step * sign };
        let next = null;
        if (event.key in deltas) {
            next = width + deltas[event.key];
        }
        else if (event.key === 'Home') {
            next = currentLimits().min;
        }
        else if (event.key === 'End') {
            next = currentLimits().max;
        }
        if (next === null) {
            return;
        }
        event.preventDefault();
        apply(next, true);
    }

    /**
     * Refresh the value attributes when the handle gets focus, since the other pane may have changed the limits.
     */
    function onFocus() {
        render(app?.style.getPropertyValue(config.property) !== '');
    }

    handle.addEventListener('pointerdown', onPointerDown);
    handle.addEventListener('pointermove', onPointerMove);
    handle.addEventListener('pointerup', onPointerUp);
    handle.addEventListener('pointercancel', onPointerUp);
    handle.addEventListener('dblclick', reset);
    handle.addEventListener('keydown', onKeydown);
    handle.addEventListener('focus', onFocus);
    render(width !== limits.initial || readStoredWidth(storage, key, limits) !== null);

    return {
        handle,
        width: () => width,
        setWidth: (next) => apply(next, true),
        reset,
        destroy() {
            handle.removeEventListener('pointerdown', onPointerDown);
            handle.removeEventListener('pointermove', onPointerMove);
            handle.removeEventListener('pointerup', onPointerUp);
            handle.removeEventListener('pointercancel', onPointerUp);
            handle.removeEventListener('dblclick', reset);
            handle.removeEventListener('keydown', onKeydown);
            handle.removeEventListener('focus', onFocus);
            handle.remove();
            app?.style.removeProperty(config.property);
            app?.removeAttribute('data-app-resizing');
        }
    };
}
