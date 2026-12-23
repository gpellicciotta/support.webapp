/**
 * Screen action bar renderer (ADR-0003, ADR-0004): puts the screen actions of a routed view in the top bar's
 * Actions menu, and shows reasoned visible ones as buttons in `.app__action-bar`.
 *
 * - Lists every action in the Actions menu (`[data-screen-actions-menu]`), downloads after a separator, and
 *   destructive actions (`danger: true`) last after another separator.
 * - Also shows an action as a bar button when it sets `visible: true` and a non-empty `visible-reason`.
 *   `visible: true` without a reason warns once in the console and shows the action only in the menu.
 * - Without an Actions menu, renders only reasoned visible actions and warns once about each of the rest.
 * - Keeps the bar's authored content, such as a footer, and adds its buttons in one `.app__action-group` at the end.
 * - Hides the menu button while there are no actions, moving its focus to `#main`.
 * - Renders links (`a`) for actions with `href` and native buttons otherwise.
 * - Marks disabled bar buttons with native `disabled` and disabled links with `aria-disabled="true"`, blocking them.
 *   Disabled menu items stay focusable with `aria-disabled="true"`, described by a `.menu__hint` with the reason.
 * - Removes a bar without authored content from the DOM when it has no buttons, so the shell grid drops its track.
 * - Redraws on action state changes, using DOM APIs only and escaping all action text and attributes.
 */

import { attachMenu } from './menu.js';

export const ACTION_STATE_CHANGED_EVENT = 'action-state-changed';

let hintIds = 0;

/**
 * Find the first direct child of `parent` carrying `attribute`.
 * @param {HTMLElement} parent container element
 * @param {string} attribute hook attribute name
 * @returns {HTMLElement|null} matching child element, or `null`
 */
function directChildWithAttribute(parent, attribute) {
    for (const child of parent.children) {
        if (child.hasAttribute(attribute)) {
            return child;
        }
    }
    return null;
}

/**
 * Tell whether an action also shows as a bar button.
 * @param {object} action action descriptor
 * @returns {boolean} true for `visible: true` with a non-empty `visible-reason`
 */
function isReasoned(action) {
    return action.visible === true && String(action['visible-reason'] ?? '').trim() !== '';
}

/**
 * Read the hint of an action: its disabled reason while disabled, else its description.
 * @param {object} action action descriptor
 * @returns {string} the hint, maybe empty
 */
function hintOf(action) {
    const reason = action.disabled ? (action['disabled-reason'] ?? action.disabledReason ?? '') : '';
    return String(reason || action.description || '');
}

/**
 * Attach a screen action bar renderer to a shell root element.
 * @param {HTMLElement} root shell root element (normally `document.body`) that owns `.app__action-bar`
 * @param {object} [options] renderer options
 * @param {object} [options.app] app object offering `getAction(id)` and event listener methods
 * @param {(id: string) => object|null|undefined} [options.getAction] action resolver, overriding `app.getAction`
 * @param {{addEventListener?: Function, removeEventListener?: Function}} [options.events] state-change event target, `app` by default
 * @param {string} [options.eventType] event name that triggers a redraw, `'action-state-changed'` by default
 * @param {HTMLElement|null} [options.before] direct child of `root` to insert `.app__action-bar` before; falls back to `[data-screen-action-bar-before]`
 * @param {HTMLElement|null} [options.menu] Actions menu, `[data-screen-actions-menu]` under `root` by default
 * @param {HTMLElement|null} [options.menuButton] button that opens the menu, the one whose `popovertarget` names the menu by default
 * @param {Document} [options.document] document that creates elements, `root.ownerDocument` by default
 * @param {(action: object, event: MouseEvent) => void} [options.onAction] optional handler for enabled items and buttons
 * @returns {{setScreenActions: (actions?: Array<string|object|null|undefined>) => void, render: () => void, getElement: () => HTMLElement|null, getMenu: () => HTMLElement|null, getActions: () => object[], destroy: () => void}}
 *   the screen action bar controller
 */
export function attachScreenActionBar(root, options = {}) {
    const doc = options.document ?? root?.ownerDocument ?? globalThis.document;
    const app = options.app ?? null;
    const resolveAction = options.getAction ?? (typeof app?.getAction === 'function' ? (id) => app.getAction(id) : null);
    const eventSource = options.events ?? app;
    const eventType = options.eventType ?? ACTION_STATE_CHANGED_EVENT;
    const before = options.before ?? null;
    const onAction = options.onAction ?? null;
    const menuEl = options.menu ?? root?.querySelector?.('[data-screen-actions-menu]') ?? null;
    const menuButton = options.menuButton
        ?? (menuEl?.id ? root.querySelector(`[popovertarget="${menuEl.id}"], [aria-controls="${menuEl.id}"]`) : null);

    let storedEntries = [];
    let barEl = root ? directChildWithAttribute(root, 'data-screen-action-bar') : null;
    // Children the page authored, such as a footer, stay in the bar and before its buttons.
    const authored = barEl ? [...barEl.children] : [];
    let renderedActions = new Map();
    const menuActions = new Map();
    const warned = new Set();
    let destroyed = false;

    /**
     * Run the action of an enabled menu item: a keyboard selection clicks it, so the registry's click
     * delegation and links act once, and a click calls `onAction`.
     * @param {HTMLElement} item selected menu item
     * @param {Event} event event that selected it
     */
    function onMenuSelect(item, event) {
        if (event?.type !== 'click') {
            item.click();
            return;
        }
        const action = menuActions.get(item);
        if (action && typeof onAction === 'function') {
            onAction(action, event);
        }
    }

    const menu = menuEl && menuButton
        ? attachMenu(menuButton, menuEl, { align: menuButton.dataset.menuAlign === 'start' ? 'start' : 'end', onSelect: onMenuSelect })
        : null;

    /**
     * Resolve stored IDs and direct descriptors into the ordered list of active action objects.
     * @returns {object[]} resolved action objects
     */
    function resolveEntries() {
        const actions = [];
        for (const entry of storedEntries) {
            if (!entry) {
                continue;
            }
            const action = typeof entry === 'string' ? resolveAction?.(entry) : (typeof entry === 'object' ? entry : null);
            if (action && typeof action === 'object') {
                actions.push(action);
            }
        }
        return actions;
    }

    /**
     * Warn once per action ID.
     * @param {object} action action descriptor
     * @param {string} message warning text after the action ID
     */
    function warnOnce(action, message) {
        const key = `${action.id}\n${message}`;
        if (!warned.has(key)) {
            warned.add(key);
            console.warn(`screen-action-bar: ${action.id} ${message}`);
        }
    }

    /**
     * Block activation of disabled links and forward enabled item clicks to `onAction`.
     * @param {MouseEvent} event click event inside the bar
     */
    function onBarClick(event) {
        const item = event.target?.closest?.('[data-screen-action-bar-item]');
        if (!item || !barEl?.contains(item)) {
            return;
        }
        if (item.getAttribute('aria-disabled') === 'true' || item.disabled) {
            event.preventDefault();
            event.stopPropagation();
            return;
        }
        const action = renderedActions.get(item);
        if (action && typeof onAction === 'function') {
            onAction(action, event);
        }
    }

    /**
     * Remove the bar's buttons, and the bar itself when it has no authored content.
     */
    function clearBar() {
        if (!barEl) {
            return;
        }
        barEl.querySelector(':scope > [data-screen-action-bar-group]')?.remove();
        renderedActions.clear();
        if (authored.length === 0) {
            barEl.removeEventListener('click', onBarClick);
            barEl.remove();
            barEl = null;
        }
    }

    /**
     * Build one bar button or link for an action descriptor.
     * @param {object} action action descriptor
     * @returns {HTMLAnchorElement|HTMLButtonElement} rendered control
     */
    function buildControl(action) {
        const disabled = Boolean(action.disabled);
        const hint = hintOf(action);
        const isLink = typeof action.href === 'string' && action.href.length > 0;
        const control = doc.createElement(isLink ? 'a' : 'button');
        control.className = 'button button--secondary';
        control.setAttribute('data-screen-action-bar-item', '');
        if (isLink) {
            control.setAttribute('href', action.href);
            if (disabled) {
                control.setAttribute('aria-disabled', 'true');
            }
        }
        else {
            control.type = 'button';
            if (disabled) {
                control.disabled = true;
            }
        }
        if (action.id !== undefined && action.id !== null && String(action.id) !== '') {
            control.setAttribute('data-action', String(action.id));
        }
        if (hint) {
            control.setAttribute('title', hint);
            control.setAttribute('aria-description', hint);
        }
        control.textContent = String(action.title ?? action.label ?? '');
        return control;
    }

    /**
     * Build one menu item for an action: a labeled button or link, with a hint naming why it is disabled.
     * @param {object} action action descriptor
     * @returns {HTMLAnchorElement|HTMLButtonElement} the menu item
     */
    function buildItem(action) {
        const isLink = typeof action.href === 'string' && action.href.length > 0;
        const item = doc.createElement(isLink ? 'a' : 'button');
        item.className = action.danger ? 'menu__item menu__item--danger' : 'menu__item';
        item.setAttribute('role', 'menuitem');
        if (isLink) {
            item.setAttribute('href', action.href);
        }
        else {
            item.type = 'button';
        }
        if (action.id !== undefined && action.id !== null && String(action.id) !== '') {
            item.setAttribute('data-action', String(action.id));
        }
        const label = doc.createElement('span');
        label.className = 'menu__label';
        label.id = `screen-action-label-${++hintIds}`;
        label.textContent = String(action.title ?? action.label ?? '');
        item.setAttribute('aria-labelledby', label.id);
        item.append(label);
        if (action.disabled) {
            item.setAttribute('aria-disabled', 'true');
            const reason = String(action['disabled-reason'] ?? action.disabledReason ?? action.description ?? '');
            if (reason) {
                const hint = doc.createElement('span');
                hint.className = 'menu__hint';
                hint.id = `screen-action-hint-${++hintIds}`;
                hint.textContent = reason;
                item.setAttribute('aria-describedby', hint.id);
                item.append(hint);
            }
        }
        return item;
    }

    /**
     * Rebuild the Actions menu: plain actions, then downloads, then destructive actions, each section after a separator.
     * Hides the menu button while there are no actions, moving its focus to `#main`.
     * @param {object[]} actions resolved actions
     */
    function renderMenu(actions) {
        const active = doc.activeElement;
        const focusedId = active && menuEl.contains(active) ? active.getAttribute('data-action') : null;
        const sections = [
            actions.filter((action) => !action.download && !action.danger),
            actions.filter((action) => action.download && !action.danger),
            actions.filter((action) => action.danger)
        ].filter((section) => section.length > 0);
        menuActions.clear();
        const nodes = [];
        for (const section of sections) {
            if (nodes.length > 0) {
                const separator = doc.createElement('div');
                separator.className = 'menu__separator';
                separator.setAttribute('role', 'separator');
                nodes.push(separator);
            }
            for (const action of section) {
                const item = buildItem(action);
                item.tabIndex = -1;
                menuActions.set(item, action);
                nodes.push(item);
            }
        }
        menuEl.replaceChildren(...nodes);
        if (focusedId !== null) {
            nodes.find((node) => node.getAttribute('data-action') === focusedId)?.focus();
        }
        const empty = nodes.length === 0;
        if (empty && menu?.isOpen()) {
            menu.close('empty');
        }
        if (empty && menuButton.contains(doc.activeElement)) {
            (root.querySelector('#main') ?? doc.getElementById('main'))?.focus();
        }
        menuButton.hidden = empty;
    }

    /**
     * Redraw the menu and the bar from the current actions.
     */
    function render() {
        if (destroyed || !root) {
            return;
        }
        const actions = resolveEntries();
        for (const action of actions) {
            if (action.visible === true && !isReasoned(action)) {
                warnOnce(action, 'sets visible without a visible-reason, so it shows only in the Actions menu.');
            }
            else if (!menu && !isReasoned(action)) {
                warnOnce(action, 'has no Actions menu to show in, so it does not show.');
            }
        }
        if (menu) {
            renderMenu(actions);
        }
        const shown = actions.filter(isReasoned);
        if (shown.length === 0) {
            clearBar();
            return;
        }
        if (!barEl) {
            barEl = doc.createElement('div');
            barEl.className = 'app__action-bar';
            barEl.setAttribute('data-screen-action-bar', '');
            barEl.addEventListener('click', onBarClick);
        }
        if (barEl.parentNode !== root) {
            const anchor = before && before.parentNode === root
                ? before
                : directChildWithAttribute(root, 'data-screen-action-bar-before');
            root.insertBefore(barEl, anchor);
        }
        const active = doc.activeElement;
        const focusedActionId = active && barEl.contains(active) ? active.getAttribute('data-action') : null;

        renderedActions = new Map();
        const nodes = shown.map((action) => {
            const control = buildControl(action);
            renderedActions.set(control, action);
            return control;
        });
        let group = barEl.querySelector(':scope > [data-screen-action-bar-group]');
        if (!group) {
            group = doc.createElement('div');
            group.className = 'app__action-group';
            group.setAttribute('data-screen-action-bar-group', '');
            barEl.append(group);
        }
        group.replaceChildren(...nodes);

        if (focusedActionId !== null) {
            const match = nodes.find((node) => node.getAttribute('data-action') === focusedActionId && !node.disabled);
            match?.focus();
        }
    }

    /**
     * Set the ordered screen actions (IDs or action objects) and redraw.
     * @param {Array<string|object|null|undefined>} [actions] screen action IDs or descriptors
     */
    function setScreenActions(actions = []) {
        if (destroyed) {
            return;
        }
        storedEntries = Array.isArray(actions) ? actions.filter(Boolean) : [];
        render();
    }

    /**
     * Stop listening for state changes, empty the menu, and remove the bar's buttons.
     */
    function destroy() {
        if (destroyed) {
            return;
        }
        destroyed = true;
        eventSource?.removeEventListener?.(eventType, render);
        menu?.destroy();
        menuEl?.replaceChildren();
        menuActions.clear();
        clearBar();
        barEl?.removeEventListener('click', onBarClick);
        storedEntries = [];
    }

    if (barEl) {
        barEl.addEventListener('click', onBarClick);
    }
    eventSource?.addEventListener?.(eventType, render);
    render();

    return {
        setScreenActions,
        render,
        getElement: () => barEl,
        getMenu: () => menuEl,
        getActions: () => resolveEntries(),
        destroy
    };
}
