// @vitest-environment happy-dom
// Unit tests for menu keyboard navigation, selection, and popover dismissal.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { anchorPanel } from '../../src/js/anchor.js';
import { attachMenu, attachMenus } from '../../src/js/menu.js';
import { installPopoverShim, isShowing, lightDismiss, nextTask } from './popover-shim.js';

/**
 * Dispatch a keyboard event on an element.
 * @param {Element} target element that receives the event
 * @param {string} key key value, such as `ArrowDown`
 * @param {object} [init] extra event fields, such as `shiftKey`
 * @returns {KeyboardEvent} the dispatched event
 */
function press(target, key, init = {}) {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
    target.dispatchEvent(event);
    return event;
}

/**
 * Dispatch a bubbling click on an element.
 * @param {Element} target element that receives the click
 */
function click(target) {
    target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
}

describe('attachMenu', () => {
    let trigger;
    let menu;
    let items;
    let onSelect;
    let controller;

    beforeEach(() => {
        installPopoverShim();
        document.body.innerHTML = `
            <button id="trigger" type="button">Status</button>
            <div id="menu" class="menu">
                <button class="menu__item" type="button" role="menuitemradio" aria-checked="true">To do</button>
                <button class="menu__item" type="button" role="menuitemradio" aria-checked="false">In progress</button>
                <button class="menu__item" type="button" role="menuitemradio" aria-checked="false" aria-disabled="true">Completed</button>
                <button class="menu__item" type="button" role="menuitemradio" aria-checked="false">Cancelled</button>
            </div>
            <button id="outside" type="button">Outside</button>
            <p id="text">Plain text</p>`;
        trigger = document.getElementById('trigger');
        menu = document.getElementById('menu');
        items = [...menu.querySelectorAll('.menu__item')];
        onSelect = vi.fn();
        trigger.focus();
        controller = attachMenu(trigger, menu, { onSelect, anchor: false });
    });

    afterEach(() => {
        controller.destroy();
    });

    it('marks up the trigger and the menu and starts closed', () => {
        expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
        expect(trigger.getAttribute('aria-expanded')).toBe('false');
        expect(trigger.getAttribute('aria-controls')).toBe('menu');
        expect(menu.getAttribute('role')).toBe('menu');
        expect(menu.getAttribute('popover')).toBe('auto');
        expect(trigger.popoverTargetElement).toBe(menu);
        expect(isShowing(menu)).toBe(false);
        expect(items.every((item) => item.getAttribute('tabindex') === '-1')).toBe(true);
    });

    it.each(['Enter', ' ', 'ArrowDown'])('opens on %j and focuses the first item', (key) => {
        const event = press(trigger, key);
        expect(event.defaultPrevented).toBe(true);
        expect(isShowing(menu)).toBe(true);
        expect(trigger.getAttribute('aria-expanded')).toBe('true');
        expect(document.activeElement).toBe(items[0]);
    });

    it('opens on ArrowUp and focuses the last item', () => {
        press(trigger, 'ArrowUp');
        expect(document.activeElement).toBe(items[3]);
    });

    it('toggles on trigger clicks', () => {
        click(trigger);
        expect(controller.isOpen()).toBe(true);
        expect(document.activeElement).toBe(items[0]);
        click(trigger);
        expect(controller.isOpen()).toBe(false);
        expect(isShowing(menu)).toBe(false);
    });

    it('moves down with ArrowDown, stops on disabled items, and wraps to the first item', () => {
        press(trigger, 'Enter');
        press(items[0], 'ArrowDown');
        expect(document.activeElement).toBe(items[1]);
        press(items[1], 'ArrowDown');
        expect(document.activeElement).toBe(items[2]);
        press(items[2], 'ArrowDown');
        expect(document.activeElement).toBe(items[3]);
        press(items[3], 'ArrowDown');
        expect(document.activeElement).toBe(items[0]);
    });

    it('moves up with ArrowUp and wraps to the last item', () => {
        press(trigger, 'Enter');
        const event = press(items[0], 'ArrowUp');
        expect(event.defaultPrevented).toBe(true);
        expect(document.activeElement).toBe(items[3]);
        press(items[3], 'ArrowUp');
        expect(document.activeElement).toBe(items[2]);
    });

    it('jumps to the first and last items with Home and End', () => {
        press(trigger, 'Enter');
        press(items[0], 'End');
        expect(document.activeElement).toBe(items[3]);
        press(items[3], 'Home');
        expect(document.activeElement).toBe(items[0]);
    });

    it('moves to the next item starting with a typed character, disabled items included', () => {
        press(trigger, 'Enter');
        press(items[0], 'c');
        expect(document.activeElement).toBe(items[2]);
        press(items[2], 'c');
        expect(document.activeElement).toBe(items[3]);
    });

    it('never selects a focused disabled item from the keyboard', () => {
        press(trigger, 'Enter');
        press(items[0], 'c');
        const event = press(items[2], 'Enter');
        expect(event.defaultPrevented).toBe(true);
        expect(onSelect).not.toHaveBeenCalled();
        expect(items[2].getAttribute('aria-checked')).toBe('false');
        expect(controller.isOpen()).toBe(true);
    });

    it.each(['Enter', ' '])('selects the focused item with %j, closes, and returns focus', (key) => {
        press(trigger, 'Enter');
        press(items[0], 'ArrowDown');
        const event = press(items[1], key);
        expect(event.defaultPrevented).toBe(true);
        expect(onSelect).toHaveBeenCalledTimes(1);
        expect(onSelect.mock.calls[0][0]).toBe(items[1]);
        expect(isShowing(menu)).toBe(false);
        expect(trigger.getAttribute('aria-expanded')).toBe('false');
        expect(document.activeElement).toBe(trigger);
    });

    it('checks the selected radio item and unchecks the others', () => {
        press(trigger, 'Enter');
        press(items[0], 'End');
        press(items[3], 'Enter');
        expect(items.map((item) => item.getAttribute('aria-checked'))).toEqual(['false', 'false', 'false', 'true']);
    });

    it('selects an item on click', () => {
        click(trigger);
        click(items[1]);
        expect(onSelect).toHaveBeenCalledWith(items[1], expect.any(MouseEvent));
        expect(controller.isOpen()).toBe(false);
    });

    it('ignores clicks on disabled items and cancels their default action', () => {
        click(trigger);
        const event = new MouseEvent('click', { bubbles: true, cancelable: true });
        items[2].dispatchEvent(event);
        expect(event.defaultPrevented).toBe(true);
        expect(onSelect).not.toHaveBeenCalled();
        expect(controller.isOpen()).toBe(true);
    });

    it('closes on Escape and returns focus to the trigger', () => {
        press(trigger, 'Enter');
        press(items[0], 'ArrowDown');
        const event = press(items[1], 'Escape');
        expect(event.defaultPrevented).toBe(true);
        expect(isShowing(menu)).toBe(false);
        expect(document.activeElement).toBe(trigger);
        expect(onSelect).not.toHaveBeenCalled();
    });

    it('follows a light dismiss of the platform and returns focus to the trigger', async () => {
        press(trigger, 'Enter');
        document.activeElement.blur();
        lightDismiss(menu);
        await nextTask();
        expect(controller.isOpen()).toBe(false);
        expect(trigger.getAttribute('aria-expanded')).toBe('false');
        expect(document.activeElement).toBe(trigger);
        expect(onSelect).not.toHaveBeenCalled();
    });

    it('keeps focus on an outside control that took it', () => {
        press(trigger, 'Enter');
        const outside = document.getElementById('outside');
        outside.focus();
        click(outside);
        expect(isShowing(menu)).toBe(false);
        expect(document.activeElement).toBe(outside);
    });

    it('closes on Tab and moves focus back to the trigger before the default Tab move', () => {
        press(trigger, 'Enter');
        const event = press(items[0], 'Tab');
        expect(event.defaultPrevented).toBe(false);
        expect(isShowing(menu)).toBe(false);
        expect(document.activeElement).toBe(trigger);
    });

    it('stops reacting after destroy', () => {
        controller.destroy();
        press(trigger, 'Enter');
        expect(isShowing(menu)).toBe(false);
        click(trigger);
        expect(isShowing(menu)).toBe(false);
    });
});

describe('menu alignment and trigger ownership', () => {
    /**
     * Build a menu button and its menu, with an optional `data-menu-align`.
     * @param {string} [align] the trigger's `data-menu-align` value
     * @returns {{trigger: HTMLElement, menu: HTMLElement}} the elements
     */
    function build(align) {
        document.body.innerHTML = `
            <button id="trigger" type="button" aria-haspopup="menu" popovertarget="menu"${align ? ` data-menu-align="${align}"` : ''}>⋯</button>
            <div id="menu" class="menu" popover><button class="menu__item" type="button" role="menuitem">Refresh</button></div>`;
        const trigger = document.getElementById('trigger');
        const menu = document.getElementById('menu');
        trigger.getBoundingClientRect = () => ({ left: 600, right: 644, top: 16, bottom: 60, width: 44, height: 44 });
        menu.getBoundingClientRect = () => ({ width: 192, height: 100 });
        return { trigger, menu };
    }

    beforeEach(() => {
        installPopoverShim();
    });

    it('lines up start edges by default and end edges with data-menu-align="end"', () => {
        let { trigger, menu } = build();
        let controller = attachMenu(trigger, menu);
        controller.open();
        expect(Number.parseFloat(menu.style.left)).toBe(600);
        controller.destroy();
        ({ trigger, menu } = build('end'));
        controller = attachMenu(trigger, menu);
        controller.open();
        expect(Number.parseFloat(menu.style.left)).toBe(644 - 192);
        expect(Number.parseFloat(menu.style.top)).toBe(64);
        controller.destroy();
    });

    it('lets the align option win over data-menu-align', () => {
        const { trigger, menu } = build('end');
        const controller = attachMenu(trigger, menu, { align: 'start' });
        controller.open();
        expect(Number.parseFloat(menu.style.left)).toBe(600);
        controller.destroy();
    });

    it('attaches every popovertarget menu button under a root, reading each trigger\'s alignment', () => {
        const { trigger, menu } = build('end');
        const onSelect = vi.fn();
        const menus = attachMenus(document, { onSelect });
        expect(trigger.getAttribute('aria-expanded')).toBe('false');
        click(trigger);
        expect(isShowing(menu)).toBe(true);
        expect(Number.parseFloat(menu.style.left)).toBe(644 - 192);
        click(menu.querySelector('.menu__item'));
        expect(onSelect).toHaveBeenCalledTimes(1);
        menus.destroy();
        expect(trigger.hasAttribute('aria-expanded')).toBe(false);
    });

    it('owns a trigger once when attachMenu runs before attachMenus', () => {
        const { trigger, menu } = build();
        const own = vi.fn();
        const generic = vi.fn();
        const controller = attachMenu(trigger, menu, { onSelect: own });
        const menus = attachMenus(document, { onSelect: generic });
        click(trigger);
        expect(isShowing(menu)).toBe(true);
        click(menu.querySelector('.menu__item'));
        expect(own).toHaveBeenCalledTimes(1);
        expect(generic).not.toHaveBeenCalled();
        menus.destroy();
        controller.destroy();
    });

    it('owns a trigger once when attachMenu runs after attachMenus', () => {
        const { trigger, menu } = build();
        const own = vi.fn();
        const generic = vi.fn();
        const menus = attachMenus(document, { onSelect: generic });
        const controller = attachMenu(trigger, menu, { onSelect: own });
        click(trigger);
        expect(isShowing(menu)).toBe(true);
        click(menu.querySelector('.menu__item'));
        expect(own).toHaveBeenCalledTimes(1);
        expect(generic).not.toHaveBeenCalled();
        menus.destroy();
        click(trigger);
        expect(isShowing(menu)).toBe(true);
        controller.destroy();
    });

    it('describes a disabled item by its hint and keeps it focusable', () => {
        document.body.innerHTML = `
            <button id="trigger" type="button">⋯</button>
            <div id="menu" class="menu">
                <button class="menu__item" type="button" role="menuitem" aria-disabled="true" aria-describedby="hint"><span>Archive</span><span class="menu__hint" id="hint">Publish before archiving</span></button>
            </div>`;
        const trigger = document.getElementById('trigger');
        const menu = document.getElementById('menu');
        const onSelect = vi.fn();
        const controller = attachMenu(trigger, menu, { onSelect, anchor: false });
        press(trigger, 'Enter');
        const item = menu.querySelector('.menu__item');
        expect(document.activeElement).toBe(item);
        press(item, 'Enter');
        click(item);
        expect(onSelect).not.toHaveBeenCalled();
        controller.destroy();
    });
});

describe('anchorPanel for tall menus', () => {
    /**
     * Anchor a panel of a given height to a trigger at a given vertical position.
     * @param {number} top the trigger's top edge
     * @param {number} height the panel's height
     * @param {number} [width] the viewport width
     * @returns {HTMLElement} the placed panel
     */
    function place(top, height, width = window.innerWidth) {
        window.innerWidth = width;
        document.body.innerHTML = '<button id="trigger" type="button">⋯</button><div id="panel"></div>';
        const trigger = document.getElementById('trigger');
        const panel = document.getElementById('panel');
        trigger.getBoundingClientRect = () => ({ left: width - 60, right: width - 16, top, bottom: top + 44, width: 44, height: 44 });
        panel.getBoundingClientRect = () => ({ width: Math.min(400, width - 8), height });
        anchorPanel(panel, trigger, 4, 'end');
        return panel;
    }

    beforeEach(() => {
        window.innerHeight = 600;
    });

    it('scrolls below when neither side fits and below has more room', () => {
        const panel = place(100, 700);
        expect(Number.parseFloat(panel.style.top)).toBe(148);
        expect(panel.style.maxBlockSize).toBe(`${600 - 144 - 8}px`);
        expect(panel.hasAttribute('data-scroll')).toBe(true);
    });

    it('scrolls above when neither side fits and above has more room', () => {
        const panel = place(400, 700);
        expect(Number.parseFloat(panel.style.top)).toBe(4);
        expect(panel.style.maxBlockSize).toBe(`${400 - 8}px`);
        expect(panel.hasAttribute('data-scroll')).toBe(true);
    });

    it('drops the scroll limit once the panel fits again', () => {
        const panel = place(400, 700);
        const trigger = document.getElementById('trigger');
        panel.getBoundingClientRect = () => ({ width: 192, height: 100 });
        anchorPanel(panel, trigger, 4, 'end');
        expect(panel.style.maxBlockSize).toBe('');
        expect(panel.hasAttribute('data-scroll')).toBe(false);
        expect(Number.parseFloat(panel.style.top)).toBe(448);
    });

    it('keeps a 312 px panel 4 px inside a 320 px viewport', () => {
        const panel = place(16, 200, 320);
        expect(Number.parseFloat(panel.style.left)).toBe(4);
    });
});
