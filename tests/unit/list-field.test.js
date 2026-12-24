// @vitest-environment happy-dom
// Unit tests for the list field: add, remove, duplicates, order, choices, Escape, events, read-only, and value shape.
import { beforeEach, describe, expect, it } from 'vitest';
import { createListField } from '../../src/js/list-field.js';
import { setSpriteUrl } from '../../src/js/icon.js';
import { installPopoverShim } from './popover-shim.js';

// Example data only: invented folders and origins.
const ROOTS = ['/srv/example/repos', '/srv/example/tools'];

let said;

beforeEach(() => {
    installPopoverShim();
    setSpriteUrl('icons.svg');
    document.body.replaceChildren();
    said = [];
});

/**
 * Build a list field in the document body, collecting its announcements in `said`.
 * @param {object} options list field options
 * @returns {ReturnType<typeof createListField>} the controller
 */
function make(options = {}) {
    const field = createListField(document, {
        label: 'Project roots', itemName: 'project root', placeholder: 'Add a directory…', empty: 'No roots.',
        announce: (message) => said.push(message), ...options
    });
    document.body.append(field.element);
    return field;
}

/**
 * Type text into an input, replacing its value, as one input event.
 * @param {HTMLInputElement} input the input
 * @param {string} text the new value
 */
function type(input, text) {
    input.focus();
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
}

/**
 * Dispatch a keydown on the target and return the event.
 * @param {Element} target element that receives the key
 * @param {string} key key value
 * @returns {KeyboardEvent} the dispatched event
 */
function press(target, key) {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    return event;
}

const addInput = (field) => field.editor.querySelector('.list-field__add > .field__control');
const addButton = (field) => field.editor.querySelector('.list-field__add > .button');
const addError = (field) => field.editor.querySelector('.list-field > .field__error');
const texts = (field) => [...field.editor.querySelectorAll('.list-field__text')].map((node) => node.textContent);
const removeButtons = (field) => [...field.editor.querySelectorAll('[data-list-field-remove]')];
const emptyLine = (field) => field.editor.querySelector('.list-field__empty');

describe('createListField markup', () => {
    it('builds a field with a label, a labeled group, the add row first, and the items list after it', () => {
        const field = make({ id: 'roots', hint: 'Paths compare exactly.' });
        expect(field.element.classList.contains('field')).toBe(true);
        const label = field.element.querySelector('.field__label');
        expect(label.tagName).toBe('SPAN');
        expect(label.id).toBe('roots-label');
        expect(field.editor.getAttribute('role')).toBe('group');
        expect(field.editor.getAttribute('aria-labelledby')).toBe('roots-label');
        expect(field.editor.getAttribute('aria-describedby')).toBe('roots-hint');
        const parts = [...field.editor.children].map((node) => node.className);
        expect(parts.slice(0, 4)).toEqual(['list-field__add', 'field__error list-field__error', 'list-field__items', 'list-field__empty']);
        const list = field.editor.querySelector('.list-field__items');
        expect(list.getAttribute('role')).toBe('list');
        expect(list.getAttribute('aria-label')).toBe('Project roots');
        expect(addInput(field).getAttribute('aria-label')).toBe('New project root');
        expect(addInput(field).placeholder).toBe('Add a directory…');
        expect(addButton(field).getAttribute('aria-label')).toBe('Add project root');
        expect(addButton(field).textContent).toBe('Add');
        expect(addButton(field).querySelector('use').getAttribute('href')).toBe('icons.svg#icon-plus');
    });

    it('builds only the editor when no label is given, named and described by the given ids', () => {
        const field = make({ label: undefined, labelledBy: 'name-cell', describedBy: 'help-cell' });
        expect(field.element).toBe(field.editor);
        expect(field.editor.getAttribute('aria-labelledby')).toBe('name-cell');
        expect(field.editor.getAttribute('aria-describedby')).toBe('help-cell');
    });

    it('adds a help toggle and a hidden help line that the editor lists in aria-describedby', () => {
        const field = make({ id: 'roots', help: 'Directories that may hold projects.', hint: 'Paths compare exactly.' });
        const toggle = field.element.querySelector('.field__help-toggle');
        const help = field.element.querySelector('.field__help');
        expect(toggle.getAttribute('aria-controls')).toBe('roots-help');
        expect(toggle.getAttribute('aria-label')).toBe('Help for Project roots');
        expect(help.hidden).toBe(true);
        expect(field.editor.getAttribute('aria-describedby')).toBe('roots-hint roots-help');
        toggle.click();
        expect(help.hidden).toBe(false);
        expect(toggle.getAttribute('aria-expanded')).toBe('true');
    });

    it('shows the muted empty line while the list is empty, and hides it once an item exists', () => {
        const field = make();
        expect(emptyLine(field).hidden).toBe(false);
        expect(emptyLine(field).textContent).toBe('No roots.');
        field.set(['/srv/a']);
        expect(emptyLine(field).hidden).toBe(true);
    });

    it('marks breaks after slashes, colons, equals signs, and dashes, keeping version numbers whole', () => {
        const field = make({ value: ['/srv/a-b/v1.2', 'https://example.com'] });
        const first = field.editor.querySelector('.list-field__text');
        expect(first.textContent).toBe('/srv/a-b/v1.2');
        expect(first.querySelectorAll('wbr')).toHaveLength(4);
    });
});

describe('createListField add', () => {
    it('keeps Add disabled while the input is blank and adds the trimmed item with Add', () => {
        const field = make();
        expect(addButton(field).disabled).toBe(true);
        type(addInput(field), '   ');
        expect(addButton(field).disabled).toBe(true);
        type(addInput(field), '  /srv/a  ');
        expect(addButton(field).disabled).toBe(false);
        addButton(field).click();
        expect(texts(field)).toEqual(['/srv/a']);
        expect(addInput(field).value).toBe('');
        expect(addButton(field).disabled).toBe(true);
        expect(document.activeElement).toBe(addInput(field));
    });

    it('adds with Enter, keeping insertion order', () => {
        const field = make();
        for (const item of ['/srv/b', '/srv/a', '/srv/c']) {
            type(addInput(field), item);
            expect(press(addInput(field), 'Enter').defaultPrevented).toBe(true);
        }
        expect(texts(field)).toEqual(['/srv/b', '/srv/a', '/srv/c']);
        expect(field.get()).toEqual({ value: ['/srv/b', '/srv/a', '/srv/c'] });
    });

    it('refuses a duplicate with an error line and keeps the typed text', () => {
        const field = make({ value: ROOTS });
        type(addInput(field), ROOTS[0]);
        addButton(field).click();
        expect(texts(field)).toEqual(ROOTS);
        expect(addError(field).hidden).toBe(false);
        expect(addError(field).textContent).toBe(`“${ROOTS[0]}” is already in the list.`);
        expect(addError(field).querySelector('.list-field__error-text')).not.toBeNull();
        expect(addInput(field).getAttribute('aria-invalid')).toBe('true');
        expect(addInput(field).value).toBe(ROOTS[0]);
        type(addInput(field), '/srv/new');
        expect(addError(field).hidden).toBe(true);
        expect(addInput(field).hasAttribute('aria-invalid')).toBe(false);
    });

    it('compares items through keyOf, so case-insensitive lists refuse a case variant', () => {
        const field = make({ value: ['https://Example.com'], keyOf: (item) => item.toLowerCase() });
        type(addInput(field), 'https://example.COM');
        addButton(field).click();
        expect(field.get().value).toEqual(['https://Example.com']);
        expect(addError(field).hidden).toBe(false);
    });

    it('shows the validate message and adds nothing while validate refuses the item', () => {
        const field = make({ validate: (item) => (item.startsWith('/') ? '' : 'Enter an absolute path.') });
        type(addInput(field), 'relative');
        addButton(field).click();
        expect(texts(field)).toEqual([]);
        expect(addError(field).textContent).toBe('Enter an absolute path.');
    });

    it('stops the add row events at the editor and dispatches one bubbling change per add', () => {
        const field = make();
        const seen = [];
        document.body.addEventListener('input', (event) => seen.push(['input', event.target]));
        document.body.addEventListener('change', (event) => seen.push(['change', event.target]));
        type(addInput(field), '/srv/a');
        addInput(field).dispatchEvent(new Event('change', { bubbles: true }));
        expect(seen).toEqual([]);
        addButton(field).click();
        expect(seen).toEqual([['change', field.editor]]);
    });
});

describe('createListField remove and move', () => {
    it('removes an item, keeps the order of the rest, and focuses the next remove button', () => {
        const field = make({ value: ['/a', '/b', '/c'] });
        let changes = 0;
        field.editor.addEventListener('change', () => {
            changes += 1;
        });
        expect(removeButtons(field)[1].getAttribute('aria-label')).toBe('Remove /b');
        removeButtons(field)[1].click();
        expect(texts(field)).toEqual(['/a', '/c']);
        expect(document.activeElement).toBe(removeButtons(field)[1]);
        expect(changes).toBe(1);
        removeButtons(field)[1].click();
        expect(document.activeElement).toBe(removeButtons(field)[0]);
        removeButtons(field)[0].click();
        expect(document.activeElement).toBe(addInput(field));
        expect(emptyLine(field).hidden).toBe(false);
        expect(field.get()).toEqual({ value: [] });
    });

    it('clears a stale duplicate error once the duplicate item is removed', () => {
        const field = make({ value: ['/a', '/b'] });
        type(addInput(field), '/a');
        addButton(field).click();
        expect(addError(field).hidden).toBe(false);
        removeButtons(field)[0].click();
        expect(addError(field).hidden).toBe(true);
    });

    it('gives no move buttons unless reorderable', () => {
        const field = make({ value: ['/a', '/b'] });
        expect(field.editor.querySelector('.list-field__move')).toBeNull();
        expect(field.editor.classList.contains('list-field--reorderable')).toBe(false);
    });

    it('moves a reorderable item, keeps focus on the pressed button or its sibling, and announces it', () => {
        const field = make({ value: ['/a', '/b', '/c'], reorderable: true });
        expect(field.editor.classList.contains('list-field--reorderable')).toBe(true);
        const moves = () => [...field.editor.querySelectorAll('.list-field__move')];
        const [up, down] = moves();
        expect(up.getAttribute('aria-label')).toBe('Move /a up');
        expect(up.disabled).toBe(true);
        expect(down.disabled).toBe(false);
        expect(up.querySelector('use').getAttribute('href')).toBe('icons.svg#icon-chevron-up');
        expect(down.querySelector('use').getAttribute('href')).toBe('icons.svg#icon-chevron-down');
        let changes = 0;
        field.editor.addEventListener('change', () => {
            changes += 1;
        });
        down.click();
        expect(texts(field)).toEqual(['/b', '/a', '/c']);
        expect(document.activeElement.getAttribute('aria-label')).toBe('Move /a down');
        expect(said).toEqual(['/a moved to 2 of 3.']);
        document.activeElement.click();
        expect(texts(field)).toEqual(['/b', '/c', '/a']);
        // The pressed Move down is disabled on the last row, so focus moves to Move up.
        expect(document.activeElement.getAttribute('aria-label')).toBe('Move /a up');
        expect(changes).toBe(2);
        expect(field.get().value).toEqual(['/b', '/c', '/a']);
    });
});

describe('createListField choices', () => {
    it('swaps the input for a select of unused choices plus stored items outside them', () => {
        const field = make({ choices: ['copybooks', 'copybooks/shared', 'legacy/copy'], value: ['copybooks', 'old/removed'], placeholder: 'Choose a folder…' });
        const select = addInput(field);
        expect(select.tagName).toBe('SELECT');
        expect([...select.options].map((option) => option.value)).toEqual(['', 'copybooks/shared', 'legacy/copy']);
        expect(select.options[0].textContent).toBe('Choose a folder…');
        removeButtons(field)[1].click();
        expect([...select.options].map((option) => option.value)).toEqual(['', 'copybooks/shared', 'legacy/copy', 'old/removed']);
        select.value = 'old/removed';
        select.dispatchEvent(new Event('change', { bubbles: true }));
        expect(addButton(field).disabled).toBe(false);
        addButton(field).click();
        expect(field.get().value).toEqual(['copybooks', 'old/removed']);
        expect(select.value).toBe('');
    });

    it('disables the select once every choice is used', () => {
        const field = make({ choices: ['a', 'b'], value: ['a', 'b'] });
        expect(addInput(field).disabled).toBe(true);
    });
});

describe('createListField Escape', () => {
    it('restores the add input to its value on focus and its shown error', () => {
        const field = make({ value: ['/a'] });
        type(addInput(field), '/a');
        addButton(field).click();
        expect(addError(field).hidden).toBe(false);
        addInput(field).blur();
        addInput(field).focus();
        type(addInput(field), '/a/more');
        expect(addError(field).hidden).toBe(true);
        expect(press(addInput(field), 'Escape').defaultPrevented).toBe(true);
        expect(addInput(field).value).toBe('/a');
        expect(addError(field).hidden).toBe(false);
    });

    it('leaves Escape alone when the input is unchanged since focus', () => {
        const field = make();
        addInput(field).focus();
        expect(press(addInput(field), 'Escape').defaultPrevented).toBe(false);
    });
});

describe('createListField value', () => {
    it('reports text left in the add input as an error, and report() returns the add input', () => {
        const field = make({ value: ['/a'] });
        expect(field.report()).toBeNull();
        type(addInput(field), '/b');
        expect(field.get()).toEqual({ value: ['/a'], error: 'Add or clear the new project root.' });
        expect(field.report()).toBe(addInput(field));
        expect(addError(field).textContent).toBe('Add or clear the new project root.');
    });

    it('round-trips arrays through set and get, as a JSON setting would, and copies them', () => {
        const field = make();
        const value = ['/x', '/y'];
        field.set(value);
        value.push('/z');
        expect(field.get()).toEqual({ value: ['/x', '/y'] });
        field.get().value.push('/w');
        expect(field.get().value).toEqual(['/x', '/y']);
        field.set(null);
        expect(field.get()).toEqual({ value: [] });
        field.set([1, 2]);
        expect(field.get()).toEqual({ value: ['1', '2'] });
    });

    it('keeps a hidden input holding the JSON value when named', () => {
        const field = make({ name: 'server-project-roots', value: ['/a'] });
        const hidden = field.editor.querySelector('input[type="hidden"]');
        expect(hidden.name).toBe('server-project-roots');
        expect(JSON.parse(hidden.value)).toEqual(['/a']);
        type(addInput(field), '/b');
        addButton(field).click();
        expect(JSON.parse(hidden.value)).toEqual(['/a', '/b']);
        const form = document.createElement('form');
        form.append(field.element);
        expect(new FormData(form).get('server-project-roots')).toBe('["/a","/b"]');
    });
});

describe('createListField read-only', () => {
    it('hides the add row, remove, and move buttons, and keeps the items and empty line', () => {
        const field = make({ value: ['/a', '/b'], readOnly: true, reorderable: true });
        expect(field.editor.querySelector('.list-field__add')).toBeNull();
        expect(field.editor.querySelector('button')).toBeNull();
        expect(field.editor.classList.contains('list-field--reorderable')).toBe(false);
        expect(texts(field)).toEqual(['/a', '/b']);
        field.set([]);
        expect(emptyLine(field).hidden).toBe(false);
        expect(field.report()).toBeNull();
    });
});

describe('createListField destroy', () => {
    it('stops reacting to the add row after destroy', () => {
        const field = make();
        field.destroy();
        type(addInput(field), '/a');
        expect(press(addInput(field), 'Enter').defaultPrevented).toBe(false);
        expect(field.get().value).toEqual([]);
    });
});
