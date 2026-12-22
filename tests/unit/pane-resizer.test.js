// @vitest-environment happy-dom
// Covers the resize handles of the app shell's sidebar and side panel: limits, storage, pointer, and keyboard.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { attachPaneResizer, clampWidth, readStoredWidth, storeWidth } from '../../src/js/pane-resizer.js';

/**
 * A storage stand-in that records its calls and can fail on demand.
 * @param {Record<string, string>} [entries] initial entries
 * @returns {Storage & {entries: Map<string, string>, failing: boolean}} the fake storage
 */
function fakeStorage(entries = {}) {
    return {
        entries: new Map(Object.entries(entries)),
        failing: false,
        getItem(key) {
            if (this.failing) {
                throw new Error('blocked');
            }
            return this.entries.has(key) ? this.entries.get(key) : null;
        },
        setItem(key, value) {
            if (this.failing) {
                throw new Error('blocked');
            }
            this.entries.set(key, String(value));
        },
        removeItem(key) {
            if (this.failing) {
                throw new Error('blocked');
            }
            this.entries.delete(key);
        }
    };
}

const LIMITS = { min: 192, max: 384, initial: 256 };

describe('clampWidth', () => {
    it('keeps a width inside the limits and rounds it to whole pixels', () => {
        expect(clampWidth(300.4, LIMITS)).toBe(300);
        expect(clampWidth(100, LIMITS)).toBe(192);
        expect(clampWidth(999, LIMITS)).toBe(384);
    });

    it('rejects widths that are not finite numbers', () => {
        expect(clampWidth(Number.NaN, LIMITS)).toBeNull();
        expect(clampWidth(Infinity, LIMITS)).toBeNull();
        expect(clampWidth('300', LIMITS)).toBeNull();
    });

    it('keeps the minimum when the maximum falls below it', () => {
        expect(clampWidth(250, { min: 192, max: 120 })).toBe(192);
    });
});

describe('readStoredWidth and storeWidth', () => {
    it('reads a stored width, clamped to the limits', () => {
        expect(readStoredWidth(fakeStorage({ 'demo.sidebar-width': '320' }), 'demo.sidebar-width', LIMITS)).toBe(320);
        expect(readStoredWidth(fakeStorage({ 'demo.sidebar-width': '900' }), 'demo.sidebar-width', LIMITS)).toBe(384);
    });

    it('returns null for a missing, malformed, or unreadable value', () => {
        expect(readStoredWidth(fakeStorage(), 'demo.sidebar-width', LIMITS)).toBeNull();
        expect(readStoredWidth(fakeStorage({ 'demo.sidebar-width': 'wide' }), 'demo.sidebar-width', LIMITS)).toBeNull();
        expect(readStoredWidth(fakeStorage({ 'demo.sidebar-width': '-5' }), 'demo.sidebar-width', LIMITS)).toBeNull();
        const blocked = fakeStorage({ 'demo.sidebar-width': '320' });
        blocked.failing = true;
        expect(readStoredWidth(blocked, 'demo.sidebar-width', LIMITS)).toBeNull();
        expect(readStoredWidth(null, 'demo.sidebar-width', LIMITS)).toBeNull();
    });

    it('stores a width, removes it for null, and reports failures without throwing', () => {
        const storage = fakeStorage();
        expect(storeWidth(storage, 'demo.sidebar-width', 300)).toBe(true);
        expect(storage.entries.get('demo.sidebar-width')).toBe('300');
        expect(storeWidth(storage, 'demo.sidebar-width', null)).toBe(true);
        expect(storage.entries.has('demo.sidebar-width')).toBe(false);
        storage.failing = true;
        expect(storeWidth(storage, 'demo.sidebar-width', 300)).toBe(false);
        expect(storeWidth(null, 'demo.sidebar-width', 300)).toBe(false);
    });
});

describe('attachPaneResizer', () => {
    let app;
    let sidebar;
    let panel;
    let storage;
    let controllers;

    /**
     * Attach a resizer with the test storage and limits.
     * @param {HTMLElement} pane sidebar or side panel
     * @param {object} [options] extra options
     * @returns {ReturnType<typeof attachPaneResizer>} the controller
     */
    function attach(pane, options = {}) {
        const controller = attachPaneResizer(pane, { appName: 'demo', getStorage: () => storage, limits: LIMITS, ...options });
        controllers.push(controller);
        return controller;
    }

    /**
     * Dispatch a pointer event on the handle.
     * @param {HTMLElement} handle the resize handle
     * @param {string} type event type
     * @param {number} clientX pointer position
     */
    function pointer(handle, type, clientX) {
        handle.dispatchEvent(new PointerEvent(type, { bubbles: true, button: 0, clientX, pointerId: 1 }));
    }

    /**
     * Press a key on the handle.
     * @param {HTMLElement} handle the resize handle
     * @param {string} key key name
     * @returns {KeyboardEvent} the dispatched event
     */
    function press(handle, key) {
        const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key });
        handle.dispatchEvent(event);
        return event;
    }

    beforeEach(() => {
        document.body.className = 'app';
        document.body.innerHTML = `
            <nav class="app__sidebar" id="nav" aria-label="Main"></nav>
            <main class="app__main" id="main">Main</main>
            <aside class="app__side-panel" aria-label="Details"></aside>`;
        app = document.body;
        sidebar = document.getElementById('nav');
        panel = document.querySelector('.app__side-panel');
        storage = fakeStorage();
        controllers = [];
    });

    afterEach(() => {
        for (const controller of controllers) {
            controller.destroy();
        }
        app.removeAttribute('style');
    });

    it('requires an app name and a sidebar or side panel', () => {
        expect(() => attachPaneResizer(sidebar, { getStorage: () => storage })).toThrow(TypeError);
        expect(() => attachPaneResizer(document.getElementById('main'), { appName: 'demo' })).toThrow(TypeError);
    });

    it('adds a focusable, named separator after the sidebar and before the side panel', () => {
        const navHandle = attach(sidebar).handle;
        const panelHandle = attach(panel).handle;
        expect(sidebar.nextElementSibling).toBe(navHandle);
        expect(panel.previousElementSibling).toBe(panelHandle);
        expect(navHandle.className).toBe('app__resizer app__resizer--sidebar');
        expect(panelHandle.className).toBe('app__resizer app__resizer--side-panel');
        for (const handle of [navHandle, panelHandle]) {
            expect(handle.getAttribute('role')).toBe('separator');
            expect(handle.getAttribute('aria-orientation')).toBe('vertical');
            expect(handle.tabIndex).toBe(0);
            expect(handle.getAttribute('aria-valuemin')).toBe('192');
            expect(handle.getAttribute('aria-valuemax')).toBe('384');
            expect(handle.getAttribute('aria-valuenow')).toBe('256');
        }
        expect(navHandle.getAttribute('aria-label')).toBe('Resize navigation');
        expect(navHandle.getAttribute('aria-controls')).toBe('nav');
        expect(panelHandle.getAttribute('aria-label')).toBe('Resize side panel');
        expect(panelHandle.getAttribute('aria-controls')).toBe(panel.id);
        expect(panel.id).not.toBe('');
    });

    it('accepts a custom accessible name', () => {
        expect(attach(sidebar, { label: 'Resize the menu' }).handle.getAttribute('aria-label')).toBe('Resize the menu');
    });

    it('applies a stored width per app at attach time', () => {
        storage = fakeStorage({ 'demo.sidebar-width': '320', 'other.sidebar-width': '200', 'demo.side-panel-width': '360' });
        const nav = attach(sidebar);
        const side = attach(panel);
        expect(nav.width()).toBe(320);
        expect(side.width()).toBe(360);
        expect(app.style.getPropertyValue('--_app-sidebar-width')).toBe('320px');
        expect(app.style.getPropertyValue('--_app-side-panel-width')).toBe('360px');
        expect(nav.handle.getAttribute('aria-valuenow')).toBe('320');
    });

    it('keeps the default width, with no inline property, when nothing is stored', () => {
        const nav = attach(sidebar);
        expect(nav.width()).toBe(256);
        expect(app.style.getPropertyValue('--_app-sidebar-width')).toBe('');
    });

    it('widens the sidebar when dragged toward the inline end, and stores the width on release', () => {
        const changes = [];
        const nav = attach(sidebar, { onChange: (width) => changes.push(width) });
        pointer(nav.handle, 'pointerdown', 256);
        expect(app.hasAttribute('data-app-resizing')).toBe(true);
        pointer(nav.handle, 'pointermove', 300);
        expect(app.style.getPropertyValue('--_app-sidebar-width')).toBe('300px');
        expect(storage.entries.has('demo.sidebar-width')).toBe(false);
        pointer(nav.handle, 'pointermove', 1000);
        expect(nav.width()).toBe(384);
        pointer(nav.handle, 'pointerup', 1000);
        expect(app.hasAttribute('data-app-resizing')).toBe(false);
        expect(storage.entries.get('demo.sidebar-width')).toBe('384');
        expect(changes).toEqual([384]);
        pointer(nav.handle, 'pointermove', 200);
        expect(nav.width()).toBe(384);
    });

    it('widens the side panel when dragged toward the inline start', () => {
        const side = attach(panel);
        pointer(side.handle, 'pointerdown', 900);
        pointer(side.handle, 'pointermove', 860);
        pointer(side.handle, 'pointerup', 860);
        expect(side.width()).toBe(296);
        expect(storage.entries.get('demo.side-panel-width')).toBe('296');
    });

    it('mirrors the drag direction in right-to-left documents', () => {
        app.setAttribute('dir', 'rtl');
        const nav = attach(sidebar);
        pointer(nav.handle, 'pointerdown', 900);
        pointer(nav.handle, 'pointermove', 860);
        pointer(nav.handle, 'pointerup', 860);
        expect(nav.width()).toBe(296);
        app.removeAttribute('dir');
    });

    it('ignores presses of buttons other than the main one', () => {
        const nav = attach(sidebar);
        nav.handle.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 2, clientX: 256, pointerId: 1 }));
        pointer(nav.handle, 'pointermove', 300);
        expect(nav.width()).toBe(256);
    });

    it('resizes by arrow keys, and jumps to the limits with Home and End', () => {
        const nav = attach(sidebar);
        const side = attach(panel);
        expect(press(nav.handle, 'ArrowRight').defaultPrevented).toBe(true);
        expect(nav.width()).toBe(272);
        press(nav.handle, 'ArrowLeft');
        press(nav.handle, 'ArrowLeft');
        expect(nav.width()).toBe(240);
        expect(storage.entries.get('demo.sidebar-width')).toBe('240');
        expect(nav.handle.getAttribute('aria-valuenow')).toBe('240');
        press(side.handle, 'ArrowLeft');
        expect(side.width()).toBe(272);
        press(nav.handle, 'Home');
        expect(nav.width()).toBe(192);
        press(nav.handle, 'End');
        expect(nav.width()).toBe(384);
        expect(press(nav.handle, 'Tab').defaultPrevented).toBe(false);
    });

    it('accepts a custom keyboard step', () => {
        const nav = attach(sidebar, { step: 40 });
        press(nav.handle, 'ArrowRight');
        expect(nav.width()).toBe(296);
    });

    it('resets the default width and forgets the stored one on double-click', () => {
        storage = fakeStorage({ 'demo.sidebar-width': '320' });
        const nav = attach(sidebar);
        nav.handle.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
        expect(nav.width()).toBe(256);
        expect(app.style.getPropertyValue('--_app-sidebar-width')).toBe('');
        expect(storage.entries.has('demo.sidebar-width')).toBe(false);
        expect(nav.handle.getAttribute('aria-valuenow')).toBe('256');
    });

    it('sets and resets the width through the controller', () => {
        const nav = attach(sidebar);
        nav.setWidth(1000);
        expect(nav.width()).toBe(384);
        expect(storage.entries.get('demo.sidebar-width')).toBe('384');
        nav.reset();
        expect(nav.width()).toBe(256);
        expect(storage.entries.has('demo.sidebar-width')).toBe(false);
    });

    it('keeps working for the page when storage is blocked', () => {
        storage.failing = true;
        const nav = attach(sidebar);
        press(nav.handle, 'ArrowRight');
        expect(nav.width()).toBe(272);
        expect(app.style.getPropertyValue('--_app-sidebar-width')).toBe('272px');
    });

    it('caps the maximum so the main column keeps its minimum width', () => {
        Object.defineProperty(app, 'clientWidth', { configurable: true, value: 1024 });
        panel.getBoundingClientRect = () => ({ width: 400 });
        const nav = attach(sidebar, { mainMin: 320 });
        press(nav.handle, 'End');
        expect(nav.width()).toBe(304);
        expect(nav.handle.getAttribute('aria-valuemax')).toBe('304');
        delete app.clientWidth;
    });

    it('removes its handle, inline width, and listeners on destroy', () => {
        storage = fakeStorage({ 'demo.sidebar-width': '320' });
        const nav = attach(sidebar);
        const { handle } = nav;
        nav.destroy();
        controllers = [];
        expect(handle.isConnected).toBe(false);
        expect(app.style.getPropertyValue('--_app-sidebar-width')).toBe('');
        press(handle, 'ArrowRight');
        expect(storage.entries.get('demo.sidebar-width')).toBe('320');
    });
});
