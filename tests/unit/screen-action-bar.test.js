// @vitest-environment happy-dom
// Covers the screen action bar renderer (ADR-0003, ADR-0004): the Actions menu, reasoned bar buttons, links, disabled states, hints, empty removal, redraw, escaping, and RoutedView integration.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setSpriteUrl } from '../../src/js/icon.js';
import { ACTION_STATE_CHANGED_EVENT, attachScreenActionBar } from '../../src/js/screen-action-bar.js';
import { RoutedView } from '../../src/js/view.js';
import { installPopoverShim, isShowing } from './popover-shim.js';

/**
 * Create a lightweight app double that stores actions and dispatches state-change events.
 * @param {object[]} [initial] initial action objects
 * @returns {object} app double with `getAction`, `addAction`, `removeAction`, `setDisabled`, and event methods
 */
function makeApp(initial = []) {
    const actions = new Map(initial.map((action) => [action.id, { ...action }]));
    const target = new EventTarget();
    return {
        addAction(action) {
            actions.set(action.id, { disabled: false, ...action });
        },
        removeAction(id) {
            actions.delete(id);
        },
        getAction(id) {
            return actions.get(id);
        },
        setDisabled(id, disabled, reason) {
            const action = actions.get(id);
            if (!action) {
                return;
            }
            action.disabled = disabled;
            if (reason !== undefined) {
                action['disabled-reason'] = reason;
            }
            target.dispatchEvent(new CustomEvent(ACTION_STATE_CHANGED_EVENT, { detail: { action } }));
        },
        addEventListener(type, listener) {
            target.addEventListener(type, listener);
        },
        removeEventListener(type, listener) {
            target.removeEventListener(type, listener);
        }
    };
}

/**
 * Mark an action as a visible bar button with a reason.
 * @param {object} action action descriptor
 * @returns {object} the descriptor with `visible: true` and a `visible-reason`
 */
function shown(action) {
    return { visible: true, 'visible-reason': `${action.title} is the step this view exists for`, ...action };
}

/**
 * List the bar buttons and links the renderer drew.
 * @param {ReturnType<typeof attachScreenActionBar>} bar the bar controller
 * @returns {HTMLElement[]} the rendered controls
 */
function barItems(bar) {
    return [...(bar.getElement()?.querySelectorAll('[data-screen-action-bar-item]') ?? [])];
}

/**
 * Dispatch a keyboard event on an element.
 * @param {Element} target element that receives the event
 * @param {string} key key value
 * @returns {KeyboardEvent} the dispatched event
 */
function press(target, key) {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    return event;
}

let root;
let overlays;
let warn;

beforeEach(() => {
    installPopoverShim();
    setSpriteUrl('icons.svg');
    document.body.innerHTML = '<div id="shell" class="app"><main class="app__main" id="main" tabindex="-1"></main><div class="app__overlays" data-screen-action-bar-before></div></div>';
    root = document.getElementById('shell');
    overlays = root.querySelector('[data-screen-action-bar-before]');
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
    warn.mockRestore();
});

/**
 * Add a top bar with an Actions menu button and its menu, and an authored footer in the action bar.
 * @returns {{button: HTMLElement, menu: HTMLElement, footer: HTMLElement}} the added elements
 */
function addActionsMenu() {
    root.insertAdjacentHTML('afterbegin', `
        <header class="app__top-bar"><div class="app__top-actions">
            <button class="icon-button" type="button" aria-label="Actions" popovertarget="screen-actions" data-menu-align="end">⋯</button>
            <div class="menu" id="screen-actions" aria-label="Actions" popover data-screen-actions-menu></div>
        </div></header>`);
    overlays.insertAdjacentHTML('beforebegin', '<div class="app__action-bar" data-screen-action-bar><p class="footer">Footer</p></div>');
    return {
        button: root.querySelector('[popovertarget="screen-actions"]'),
        menu: root.querySelector('[data-screen-actions-menu]'),
        footer: root.querySelector('.footer')
    };
}

/**
 * List the labels of the menu's items and separators, in order.
 * @param {HTMLElement} menu the Actions menu
 * @returns {string[]} item labels, with `---` for each separator
 */
function menuEntries(menu) {
    return [...menu.querySelectorAll('[role^="menuitem"], [role="separator"]')]
        .map((node) => (node.getAttribute('role') === 'separator' ? '---' : node.querySelector('.menu__label').textContent));
}

describe('the Actions menu', () => {
    it('lists every action, downloads after a separator, and destructive actions last after another', () => {
        const { menu } = addActionsMenu();
        const app = makeApp([
            { id: 'v.delete', title: 'Delete', danger: true },
            shown({ id: 'v.publish', title: 'Publish' }),
            { id: 'v.csv', title: 'Download CSV', download: true },
            { id: 'v.help', title: 'Help', href: '/help' }
        ]);
        const bar = attachScreenActionBar(root, { app });
        bar.setScreenActions(['v.delete', 'v.publish', 'v.csv', 'v.help']);

        expect(menuEntries(menu)).toEqual(['Publish', 'Help', '---', 'Download CSV', '---', 'Delete']);
        const [publish, help] = menu.querySelectorAll('[role="menuitem"]');
        expect(publish.tagName).toBe('BUTTON');
        expect(publish.className).toBe('menu__item');
        expect(publish.dataset.action).toBe('v.publish');
        expect(help.tagName).toBe('A');
        expect(help.getAttribute('href')).toBe('/help');
        expect(menu.querySelector('[data-action="v.delete"]').classList.contains('menu__item--danger')).toBe(true);
    });

    it('also shows a reasoned visible action as a bar button in one group at the end, after the footer', () => {
        const { menu, footer } = addActionsMenu();
        const app = makeApp([shown({ id: 'v.publish', title: 'Publish' }), { id: 'v.calendar', title: 'Calendar' }]);
        const bar = attachScreenActionBar(root, { app });
        bar.setScreenActions(['v.publish', 'v.calendar']);

        const el = bar.getElement();
        expect(el.firstElementChild).toBe(footer);
        const group = el.querySelector('.app__action-group');
        expect(group.previousElementSibling).toBe(footer);
        expect(barItems(bar).map((node) => node.textContent)).toEqual(['Publish']);
        expect(group.contains(barItems(bar)[0])).toBe(true);
        expect(menuEntries(menu)).toEqual(['Publish', 'Calendar']);
    });

    it('keeps only the footer when no action is reasoned, and warns once about visible without a reason', () => {
        const { menu, footer } = addActionsMenu();
        const app = makeApp([{ id: 'v.calendar', title: 'Calendar', visible: true }]);
        const bar = attachScreenActionBar(root, { app });
        bar.setScreenActions(['v.calendar']);
        bar.render();

        expect([...bar.getElement().children]).toEqual([footer]);
        expect(menuEntries(menu)).toEqual(['Calendar']);
        expect(warn).toHaveBeenCalledTimes(1);
        expect(warn.mock.calls[0][0]).toContain('v.calendar');
        expect(warn.mock.calls[0][0]).toContain('visible-reason');
    });

    it('keeps a disabled item focusable and describes it by its reason', () => {
        const { menu } = addActionsMenu();
        const app = makeApp([{ id: 'v.archive', title: 'Archive', disabled: true, 'disabled-reason': 'Publish before archiving' }]);
        const bar = attachScreenActionBar(root, { app });
        bar.setScreenActions(['v.archive']);

        const item = menu.querySelector('[data-action="v.archive"]');
        expect(item.getAttribute('aria-disabled')).toBe('true');
        expect(item.disabled).toBe(false);
        const hint = item.querySelector('.menu__hint');
        expect(hint.textContent).toBe('Publish before archiving');
        expect(item.getAttribute('aria-describedby')).toBe(hint.id);
        expect(item.getAttribute('aria-labelledby')).toBe(item.querySelector('.menu__label').id);
    });

    it('runs an item once on click or from the keyboard, and never a disabled one', () => {
        const { button, menu } = addActionsMenu();
        const onAction = vi.fn();
        const app = makeApp([{ id: 'v.refresh', title: 'Refresh' }, { id: 'v.archive', title: 'Archive', disabled: true, 'disabled-reason': 'Later' }]);
        const bar = attachScreenActionBar(root, { app, onAction });
        bar.setScreenActions(['v.refresh', 'v.archive']);

        button.click();
        expect(isShowing(menu)).toBe(true);
        menu.querySelector('[data-action="v.refresh"]').click();
        expect(onAction).toHaveBeenCalledTimes(1);
        expect(isShowing(menu)).toBe(false);

        press(button, 'Enter');
        expect(document.activeElement.dataset.action).toBe('v.refresh');
        press(document.activeElement, 'Enter');
        expect(onAction).toHaveBeenCalledTimes(2);
        expect(onAction.mock.calls[1][0].id).toBe('v.refresh');

        press(button, 'End');
        press(button, 'ArrowUp');
        expect(document.activeElement.dataset.action).toBe('v.archive');
        press(document.activeElement, 'Enter');
        menu.querySelector('[data-action="v.archive"]').click();
        expect(onAction).toHaveBeenCalledTimes(2);
    });

    it('opens the menu with its end edge under the button\'s end edge', () => {
        const { button, menu } = addActionsMenu();
        button.getBoundingClientRect = () => ({ left: 600, right: 644, top: 16, bottom: 60, width: 44, height: 44 });
        menu.getBoundingClientRect = () => ({ width: 192, height: 100 });
        const bar = attachScreenActionBar(root, { app: makeApp([{ id: 'v.refresh', title: 'Refresh' }]) });
        bar.setScreenActions(['v.refresh']);
        button.click();
        expect(button.getAttribute('aria-haspopup')).toBe('menu');
        expect(Number.parseFloat(menu.style.left)).toBe(644 - 192);
        expect(Number.parseFloat(menu.style.top)).toBe(64);
    });

    it('hides the menu button while there are no actions, moving its focus to #main', () => {
        const { button } = addActionsMenu();
        const bar = attachScreenActionBar(root, { app: makeApp([{ id: 'v.refresh', title: 'Refresh' }]) });
        expect(button.hidden).toBe(true);
        bar.setScreenActions(['v.refresh']);
        expect(button.hidden).toBe(false);
        button.focus();
        bar.setScreenActions([]);
        expect(button.hidden).toBe(true);
        expect(document.activeElement).toBe(root.querySelector('#main'));
        bar.setScreenActions(['v.refresh']);
        expect(button.hidden).toBe(false);
    });

    it('rebuilds the menu on state changes and keeps the authored footer on destroy', () => {
        const { menu, footer, button } = addActionsMenu();
        const app = makeApp([{ id: 'v.publish', title: 'Publish', disabled: true, 'disabled-reason': 'Load first' }]);
        const bar = attachScreenActionBar(root, { app });
        bar.setScreenActions(['v.publish']);
        app.setDisabled('v.publish', false);
        expect(menu.querySelector('[data-action="v.publish"]').hasAttribute('aria-disabled')).toBe(false);
        expect(menu.querySelector('.menu__hint')).toBeNull();

        bar.destroy();
        expect(menu.children).toHaveLength(0);
        expect(footer.isConnected).toBe(true);
        expect(button.hasAttribute('aria-haspopup')).toBe(false);
    });
});

describe('without an Actions menu', () => {
    it('renders only reasoned visible actions and warns once about each of the rest', () => {
        const app = makeApp([shown({ id: 'v.publish', title: 'Publish' }), { id: 'v.export', title: 'Export' }]);
        const bar = attachScreenActionBar(root, { app });
        bar.setScreenActions(['v.publish', 'v.export']);
        bar.render();

        expect(barItems(bar).map((node) => node.textContent)).toEqual(['Publish']);
        expect(warn).toHaveBeenCalledTimes(1);
        expect(warn.mock.calls[0][0]).toContain('v.export');
    });
});

describe('rendering buttons and links', () => {
    it('draws buttons and links in app__action-bar before the hook sibling', () => {
        const app = makeApp([
            shown({ id: 'items.save', title: 'Save', description: 'Save changes' }),
            shown({ id: 'items.help', title: 'Help', description: 'Open guide', href: '/help' })
        ]);
        const bar = attachScreenActionBar(root, { app });

        bar.setScreenActions(['items.save', null, '', 'items.missing', 'items.help']);

        const el = bar.getElement();
        expect(el).not.toBeNull();
        expect(el.className).toBe('app__action-bar');
        expect(el.hasAttribute('data-screen-action-bar')).toBe(true);
        expect(el.nextElementSibling).toBe(overlays);

        const [button, link] = barItems(bar);
        expect(button.tagName).toBe('BUTTON');
        expect(button.type).toBe('button');
        expect(button.className).toBe('button button--secondary');
        expect(button.dataset.action).toBe('items.save');
        expect(button.hasAttribute('data-screen-action-bar-item')).toBe(true);
        expect(button.textContent).toBe('Save');
        expect(button.disabled).toBe(false);
        expect(button.getAttribute('title')).toBe('Save changes');
        expect(button.getAttribute('aria-description')).toBe('Save changes');

        expect(link.tagName).toBe('A');
        expect(link.className).toBe('button button--secondary');
        expect(link.getAttribute('href')).toBe('/help');
        expect(link.dataset.action).toBe('items.help');
        expect(link.textContent).toBe('Help');
        expect(link.hasAttribute('aria-disabled')).toBe(false);
        expect(link.getAttribute('title')).toBe('Open guide');
        expect(link.getAttribute('aria-description')).toBe('Open guide');
    });

    it('renders direct action objects without an app registry and omits empty hints', () => {
        const bar = attachScreenActionBar(root, { before: overlays });
        bar.setScreenActions([shown({ id: 'direct.run', title: 'Run' })]);

        const button = bar.getElement().querySelector('[data-screen-action-bar-item]');
        expect(button.tagName).toBe('BUTTON');
        expect(button.textContent).toBe('Run');
        expect(button.hasAttribute('title')).toBe(false);
        expect(button.hasAttribute('aria-description')).toBe(false);
    });
});

describe('disabled state and hints', () => {
    it('sets native disabled on buttons and aria-disabled on links, showing disabled reasons as hints', () => {
        const app = makeApp([
            shown({ id: 'items.publish', title: 'Publish', description: 'Publish now', disabled: true, 'disabled-reason': 'Fill required fields' }),
            shown({ id: 'items.export', title: 'Export', description: 'Download report', href: '/export', disabled: true, 'disabled-reason': 'Nothing to export' })
        ]);
        const onAction = vi.fn();
        const bar = attachScreenActionBar(root, { app, onAction });

        bar.setScreenActions(['items.publish', 'items.export']);
        const [button, link] = barItems(bar);

        expect(button.disabled).toBe(true);
        expect(button.hasAttribute('aria-disabled')).toBe(false);
        expect(button.getAttribute('title')).toBe('Fill required fields');
        expect(button.getAttribute('aria-description')).toBe('Fill required fields');

        expect(link.getAttribute('aria-disabled')).toBe('true');
        expect(link.hasAttribute('disabled')).toBe(false);
        expect(link.getAttribute('title')).toBe('Nothing to export');
        expect(link.getAttribute('aria-description')).toBe('Nothing to export');

        const parentClick = vi.fn();
        root.addEventListener('click', parentClick);
        const click = new MouseEvent('click', { bubbles: true, cancelable: true });
        link.dispatchEvent(click);
        expect(click.defaultPrevented).toBe(true);
        expect(parentClick).not.toHaveBeenCalled();
        expect(onAction).not.toHaveBeenCalled();
    });

    it('falls back to description when a disabled action has no disabled reason and hides stale reasons after re-enabling', () => {
        const app = makeApp([
            shown({ id: 'items.sync', title: 'Sync', description: 'Sync with server', disabled: true })
        ]);
        const bar = attachScreenActionBar(root, { app });
        bar.setScreenActions(['items.sync']);

        expect(barItems(bar)[0].getAttribute('title')).toBe('Sync with server');

        app.setDisabled('items.sync', true, 'Offline');
        expect(barItems(bar)[0].getAttribute('title')).toBe('Offline');

        app.setDisabled('items.sync', false);
        const button = barItems(bar)[0];
        expect(button.disabled).toBe(false);
        expect(button.getAttribute('title')).toBe('Sync with server');
        expect(button.getAttribute('aria-description')).toBe('Sync with server');
    });

    it('calls onAction when an enabled control is clicked', () => {
        const onAction = vi.fn();
        const app = makeApp([shown({ id: 'items.save', title: 'Save' })]);
        const bar = attachScreenActionBar(root, { app, onAction });
        bar.setScreenActions(['items.save']);

        barItems(bar)[0].click();
        expect(onAction).toHaveBeenCalledTimes(1);
        expect(onAction.mock.calls[0][0].id).toBe('items.save');
    });
});

describe('removal when empty and redraw on change', () => {
    it('removes the bar when actions become empty and recreates it when actions return', () => {
        const app = makeApp([shown({ id: 'items.add', title: 'Add' })]);
        const bar = attachScreenActionBar(root, { app });

        bar.setScreenActions([]);
        expect(bar.getElement()).toBeNull();
        expect(root.querySelector('[data-screen-action-bar]')).toBeNull();

        bar.setScreenActions(['items.add']);
        expect(bar.getElement()).not.toBeNull();
        expect(root.querySelectorAll('[data-screen-action-bar]')).toHaveLength(1);

        bar.setScreenActions([]);
        expect(bar.getElement()).toBeNull();
        expect(root.querySelector('[data-screen-action-bar]')).toBeNull();

        bar.setScreenActions(['items.add']);
        expect(bar.getElement().nextElementSibling).toBe(overlays);
    });

    it('adopts an existing data-screen-action-bar element and keeps its authored content when cleared', () => {
        const existing = document.createElement('div');
        existing.className = 'app__action-bar';
        existing.setAttribute('data-screen-action-bar', '');
        existing.innerHTML = '<p>Static fallback</p>';
        root.insertBefore(existing, overlays);

        const app = makeApp([shown({ id: 'items.add', title: 'Add' })]);
        const bar = attachScreenActionBar(root, { app });
        bar.setScreenActions(['items.add']);
        expect(bar.getElement()).toBe(existing);
        expect([...existing.children].map((node) => node.textContent)).toEqual(['Static fallback', 'Add']);

        bar.setScreenActions([]);
        expect(existing.isConnected).toBe(true);
        expect([...existing.children].map((node) => node.textContent)).toEqual(['Static fallback']);
        expect(bar.getElement()).toBe(existing);
    });

    it('redraws when the action state change event fires and preserves focus on the same action', () => {
        const app = makeApp([
            shown({ id: 'items.link', title: 'Open', href: '/open', description: 'Open item', disabled: false })
        ]);
        const bar = attachScreenActionBar(root, { app });
        bar.setScreenActions(['items.link']);

        const firstLink = barItems(bar)[0];
        firstLink.focus();
        expect(document.activeElement).toBe(firstLink);

        app.setDisabled('items.link', true, 'Locked by another editor');
        const updatedLink = barItems(bar)[0];
        expect(updatedLink.getAttribute('aria-disabled')).toBe('true');
        expect(updatedLink.getAttribute('title')).toBe('Locked by another editor');
        expect(document.activeElement).toBe(updatedLink);
    });

    it('stops listening and removes the bar on destroy', () => {
        const app = makeApp([shown({ id: 'items.save', title: 'Save', disabled: false })]);
        const bar = attachScreenActionBar(root, { app });
        bar.setScreenActions(['items.save']);
        expect(bar.getElement()).not.toBeNull();

        bar.destroy();
        expect(bar.getElement()).toBeNull();
        expect(root.querySelector('[data-screen-action-bar]')).toBeNull();

        app.setDisabled('items.save', true, 'Changed after destroy');
        bar.setScreenActions(['items.save']);
        expect(bar.getElement()).toBeNull();
    });
});

describe('escaping and RoutedView integration', () => {
    it('escapes HTML in titles, hints, hrefs, and ids without injecting elements', () => {
        const bar = attachScreenActionBar(root);
        bar.setScreenActions([
            {
                visible: true,
                'visible-reason': 'Shown',
                id: 'bad" onclick="alert(1)',
                title: '<img src=x onerror=alert(1)> & "Save"',
                href: '/items?a=1&b="><script>alert(1)</script>',
                disabled: true,
                'disabled-reason': '<b>Blocked</b> & "locked"'
            }
        ]);

        const link = barItems(bar)[0];
        expect(bar.getElement().querySelector('img, script, b')).toBeNull();
        expect(link.textContent).toBe('<img src=x onerror=alert(1)> & "Save"');
        expect(link.getAttribute('title')).toBe('<b>Blocked</b> & "locked"');
        expect(link.getAttribute('href')).toBe('/items?a=1&b="><script>alert(1)</script>');
        expect(link.dataset.action).toBe('bad" onclick="alert(1)');
    });

    it('shows a RoutedView\'s screen actions on attach and clears them on detach', () => {
        const { menu } = addActionsMenu();
        const app = makeApp();
        const bar = attachScreenActionBar(root, { app });
        app.setScreenActions = bar.setScreenActions;

        class DemoView extends RoutedView {
            getActions() {
                return [
                    shown({ id: 'demo.save', title: 'Save', description: 'Save record' }),
                    { id: 'demo.hidden', title: 'Hidden', 'context-bar': false },
                    { id: 'demo.link', title: 'Guide', href: '/guide' }
                ];
            }
        }

        const host = root.querySelector('main');
        const view = new DemoView('demo', app, 'Demo');
        view.attach(host);

        expect(barItems(bar).map((node) => node.textContent)).toEqual(['Save']);
        expect(menuEntries(menu)).toEqual(['Save', 'Guide']);

        view.detach();
        expect(barItems(bar)).toEqual([]);
        expect(menu.children).toHaveLength(0);
    });

    it('registers screen-action-bar in contract.json', () => {
        const contract = JSON.parse(readFileSync(resolve('src/contract.json'), 'utf8'));
        expect(contract.components).toContain('screen-action-bar');
    });
});
