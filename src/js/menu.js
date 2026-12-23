/**
 * Menu behavior: a menu button that opens an anchored `role="menu"` list of items.
 *
 * Enter, Space, ArrowDown, or a click open the menu at its first item; ArrowUp opens it at the last.
 * In the menu, ArrowUp and ArrowDown move with wrap, Home and End jump, and a letter jumps by first letter.
 * Enter, Space, or a click select an item; Escape, Tab, or an outside click close the menu.
 * Items with `aria-disabled="true"` take focus, so their `.menu__hint` can be read, but are never selected.
 * Natively `disabled` items cannot take focus, so navigation skips them.
 *
 * A trigger's `data-menu-align="end"` lines up the menu's end edge with its own; the `align` option wins over it.
 * One owner registry keeps one controller per trigger: `attachMenu` replaces a controller of `attachMenus`,
 * while `attachMenus` skips triggers that `attachMenu` already owns.
 */

import { attachPopover } from './popover.js';

const ITEM = '[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]';

/** Controllers by trigger, each with `generic: true` when `attachMenus` created it. */
const owners = new WeakMap();

/**
 * Tell whether a menu item can be focused and selected.
 * @param {HTMLElement} item menu item
 * @returns {boolean} true unless the item is disabled
 */
function isEnabled(item) {
    return item.getAttribute('aria-disabled') !== 'true' && !item.disabled;
}

/**
 * Tell whether a menu item can take focus.
 * @param {HTMLElement} item menu item
 * @returns {boolean} true unless the item is natively disabled
 */
function isFocusable(item) {
    return !item.disabled;
}

/**
 * Attach menu behavior to a trigger button and its menu.
 * @param {HTMLElement} trigger button that opens the menu
 * @param {HTMLElement} menu container of the items; it gets `role="menu"` and becomes a closed popover
 * @param {object} [options] behavior options
 * @param {(item: HTMLElement, event: Event) => void} [options.onSelect] called after an item is selected
 *   and the menu has closed; radio items are checked and checkbox items toggled before the call
 * @param {boolean} [options.anchor] position the menu at the trigger, true by default
 * @param {'start'|'end'} [options.align] the inline edge of the menu that lines up with the trigger's;
 *   the trigger's `data-menu-align`, else `start`, by default
 * @param {() => void} [options.onOpen] called after the menu opens
 * @param {(reason: string) => void} [options.onClose] called after the menu closes, as for popovers
 * @returns {{open: (at?: 'first'|'last') => void, close: (reason?: string) => void, isOpen: () => boolean, destroy: () => void}}
 *   the controller
 */
export function attachMenu(trigger, menu, options = {}) {
    return own(trigger, menu, options, false);
}

/**
 * Attach menu behavior to every menu button under a root: each `[aria-haspopup="menu"][popovertarget]` trigger
 * whose target exists, skipping triggers that `attachMenu` already owns.
 * Call it again after adding menu buttons; triggers it already owns keep their controller.
 * @param {Document|HTMLElement} [root] container to search, the document by default
 * @param {object} [options] behavior options for every menu, as for `attachMenu`
 * @returns {{controllers: () => object[], destroy: () => void}} the attached controllers and a cleanup function
 */
export function attachMenus(root = globalThis.document, options = {}) {
    const attached = [];
    const doc = root.ownerDocument ?? root;
    for (const trigger of root.querySelectorAll('[aria-haspopup="menu"][popovertarget]')) {
        const menu = trigger.popoverTargetElement ?? doc.getElementById(trigger.getAttribute('popovertarget'));
        if (!menu || owners.has(trigger)) {
            continue;
        }
        attached.push(own(trigger, menu, options, true));
    }
    return {
        controllers: () => attached.filter((controller) => owners.get(controller.trigger) === controller),
        destroy: () => {
            for (const controller of attached) {
                if (owners.get(controller.trigger) === controller) {
                    controller.destroy();
                }
            }
            attached.length = 0;
        }
    };
}

/**
 * Attach menu behavior and record its controller as the trigger's owner, replacing a generic owner.
 * @param {HTMLElement} trigger button that opens the menu
 * @param {HTMLElement} menu container of the items
 * @param {object} options behavior options, as for `attachMenu`
 * @param {boolean} generic whether `attachMenus` attaches it
 * @returns {object} the controller
 */
function own(trigger, menu, options, generic) {
    owners.get(trigger)?.destroy();
    const controller = create(trigger, menu, options);
    const destroy = controller.destroy;
    controller.trigger = trigger;
    controller.generic = generic;
    controller.destroy = () => {
        destroy();
        if (owners.get(trigger) === controller) {
            owners.delete(trigger);
        }
    };
    owners.set(trigger, controller);
    return controller;
}

/**
 * Create the menu controller for a trigger and its menu.
 * @param {HTMLElement} trigger button that opens the menu
 * @param {HTMLElement} menu container of the items
 * @param {object} options behavior options, as for `attachMenu`
 * @returns {{open: Function, close: Function, isOpen: Function, destroy: Function}} the controller
 */
function create(trigger, menu, options) {
    const { onSelect, anchor = true, onOpen, onClose } = options;
    const align = options.align ?? (trigger.dataset.menuAlign === 'end' ? 'end' : 'start');

    /**
     * List the menu's focusable items in order, disabled ones included.
     * @returns {HTMLElement[]} the items that can take focus
     */
    function focusableItems() {
        return [...menu.querySelectorAll(ITEM)].filter(isFocusable);
    }

    /**
     * Find the item that gets focus on open, keeping every item out of the Tab order.
     * @param {'first'|'last'} at which focusable item to return
     * @returns {HTMLElement|undefined} the item, if the menu has a focusable one
     */
    function entryItem(at) {
        for (const item of menu.querySelectorAll(ITEM)) {
            item.setAttribute('tabindex', '-1');
        }
        const items = focusableItems();
        return at === 'last' ? items.at(-1) : items[0];
    }

    // Trigger clicks toggle the popover, which then focuses the first enabled item.
    const popover = attachPopover(trigger, menu, { anchor, align, initialFocus: () => entryItem('first'), onOpen, onClose });

    /**
     * Open the menu with focus on its first or last enabled item.
     * @param {'first'|'last'} [at] which item gets focus
     */
    function open(at = 'first') {
        popover.open(() => entryItem(at));
    }

    /**
     * Move focus by an offset among the focusable items, wrapping at both ends.
     * @param {HTMLElement|null} current item that has focus, if any
     * @param {number} offset +1 for the next item, -1 for the previous one
     */
    function move(current, offset) {
        const items = focusableItems();
        if (items.length === 0) {
            return;
        }
        const index = items.indexOf(current);
        const start = index === -1 ? (offset > 0 ? -1 : 0) : index;
        items[(start + offset + items.length) % items.length].focus();
    }

    /**
     * Focus the next focusable item whose label starts with a character, after the current item.
     * @param {HTMLElement|null} current item that has focus, if any
     * @param {string} character typed character
     */
    function typeAhead(current, character) {
        const items = focusableItems();
        const index = items.indexOf(current);
        const wanted = character.toLowerCase();
        for (let step = 1; step <= items.length; step += 1) {
            const item = items[(index + step) % items.length];
            const label = item.querySelector('.menu__label') ?? item;
            if (label.textContent.trim().toLowerCase().startsWith(wanted)) {
                item.focus();
                return;
            }
        }
    }

    /**
     * Select an item: update its checked state, close the menu, and call `onSelect`.
     * @param {HTMLElement} item selected item
     * @param {Event} event event that selected it
     */
    function select(item, event) {
        if (!isEnabled(item)) {
            return;
        }
        const role = item.getAttribute('role');
        if (role === 'menuitemradio') {
            const group = item.closest('[role="group"]') ?? menu;
            for (const radio of group.querySelectorAll('[role="menuitemradio"]')) {
                radio.setAttribute('aria-checked', String(radio === item));
            }
        }
        else if (role === 'menuitemcheckbox') {
            item.setAttribute('aria-checked', String(item.getAttribute('aria-checked') !== 'true'));
        }
        popover.close('select');
        onSelect?.(item, event);
    }

    /**
     * Open the menu from the keyboard on the trigger.
     * @param {KeyboardEvent} event keydown event
     */
    function onTriggerKeydown(event) {
        if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
            event.preventDefault();
            open('first');
        }
        else if (event.key === 'ArrowUp') {
            event.preventDefault();
            open('last');
        }
    }

    /**
     * Keep a released Space from clicking a button, since keydown already acted on it.
     * @param {KeyboardEvent} event keyup event
     */
    function onKeyup(event) {
        if (event.key === ' ') {
            event.preventDefault();
        }
    }

    /**
     * Navigate, select, and close from the keyboard inside the menu.
     * @param {KeyboardEvent} event keydown event
     */
    function onMenuKeydown(event) {
        const current = event.target.closest(ITEM);
        const key = event.key;
        if (key === 'ArrowDown' || key === 'ArrowUp') {
            event.preventDefault();
            move(current, key === 'ArrowDown' ? 1 : -1);
        }
        else if (key === 'Home' || key === 'End') {
            event.preventDefault();
            const items = focusableItems();
            (key === 'Home' ? items[0] : items.at(-1))?.focus();
        }
        else if (key === 'Enter' || key === ' ') {
            event.preventDefault();
            if (current) {
                select(current, event);
            }
        }
        else if (key === 'Tab') {
            popover.close('tab');
        }
        else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
            typeAhead(current, key);
        }
    }

    /**
     * Select an item on click; clicks on disabled items do nothing, not even follow a link.
     * @param {MouseEvent} event click event
     */
    function onMenuClick(event) {
        const item = event.target.closest(ITEM);
        if (!item || !menu.contains(item)) {
            return;
        }
        if (!isEnabled(item)) {
            event.preventDefault();
            return;
        }
        select(item, event);
    }

    /**
     * Close the menu and remove every listener and attribute this module added.
     */
    function destroy() {
        trigger.removeEventListener('keydown', onTriggerKeydown);
        trigger.removeEventListener('keyup', onKeyup);
        menu.removeEventListener('keydown', onMenuKeydown);
        menu.removeEventListener('keyup', onKeyup);
        menu.removeEventListener('click', onMenuClick);
        popover.destroy();
        trigger.removeAttribute('aria-haspopup');
    }

    trigger.setAttribute('aria-haspopup', 'menu');
    if (!menu.hasAttribute('role')) {
        menu.setAttribute('role', 'menu');
    }
    entryItem('first');
    trigger.addEventListener('keydown', onTriggerKeydown);
    trigger.addEventListener('keyup', onKeyup);
    menu.addEventListener('keydown', onMenuKeydown);
    menu.addEventListener('keyup', onKeyup);
    menu.addEventListener('click', onMenuClick);

    return { open, close: popover.close, isOpen: popover.isOpen, destroy };
}
