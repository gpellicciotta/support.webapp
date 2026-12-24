// @vitest-environment happy-dom
// Unit tests for the map field: add, remove, keys, aliases, notes, validation, server errors, Escape, events, and value shape.
import { beforeEach, describe, expect, it } from 'vitest';
import { createMapField } from '../../src/js/map-field.js';
import { setSpriteUrl } from '../../src/js/icon.js';
import { installPopoverShim } from './popover-shim.js';

// Example data only: invented agents, aliases, and models.
const AGENTS = ['claude-code', 'antigravity', 'codex', 'copilot'];
const ALIASES = { claude: 'claude-code', gemini: 'antigravity', agy: 'antigravity' };
const agentOf = (name) => ALIASES[name.trim().toLowerCase()] ?? (AGENTS.includes(name.trim().toLowerCase()) ? name.trim().toLowerCase() : name);
const MODELS = { 'claude-code': ['opus', 'sonnet'], codex: ['gpt-5'] };

beforeEach(() => {
    installPopoverShim();
    setSpriteUrl('icons.svg');
    document.body.replaceChildren();
});

/**
 * Build a map field in the document body.
 * @param {object} options map field options
 * @returns {ReturnType<typeof createMapField>} the controller
 */
function make(options = {}) {
    const field = createMapField(document, {
        label: 'Agent default models', keys: AGENTS, keyName: 'agent', keyLabel: 'Agent', valueLabel: 'Model', valueName: 'a model',
        placeholder: 'Model identifier', empty: 'No default models.', ...options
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
 * Commit an input's value, as leaving it after an edit does.
 * @param {HTMLInputElement} input the input
 */
function commit(input) {
    input.dispatchEvent(new Event('change', { bubbles: true }));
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

/**
 * Choose a key in a row's select and dispatch its change.
 * @param {HTMLSelectElement} select the key select
 * @param {string} key the key
 */
function chooseKey(select, key) {
    select.value = key;
    select.dispatchEvent(new Event('change', { bubbles: true }));
}

const rows = (field) => [...field.editor.querySelectorAll('.map-field__row')];
const keySelect = (field, index) => rows(field)[index].querySelector('select.map-field__key');
const valueInput = (field, index) => rows(field)[index].querySelector('input.map-field__value');
const rowError = (field, index) => rows(field)[index].querySelector('.field__error');
const rowNote = (field, index) => rows(field)[index].querySelector('.field__hint');
const keyOptions = (field, index) => [...keySelect(field, index).options].map((option) => option.value);
const addButton = (field) => field.editor.querySelector('.map-field > .button');
const emptyLine = (field) => field.editor.querySelector('.map-field__empty');

describe('createMapField markup', () => {
    it('builds a field with a labeled group, a rows list, an empty line, and Add at the end', () => {
        const field = make({ id: 'models', hint: 'One model per agent.' });
        expect(field.element.querySelector('.field__label').id).toBe('models-label');
        expect(field.editor.getAttribute('role')).toBe('group');
        expect(field.editor.getAttribute('aria-labelledby')).toBe('models-label');
        expect(field.editor.getAttribute('aria-describedby')).toBe('models-hint');
        expect([...field.editor.children].map((node) => node.className)).toEqual(['map-field__rows', 'map-field__empty', 'button button--secondary map-field__add']);
        const list = field.editor.querySelector('.map-field__rows');
        expect(list.getAttribute('role')).toBe('list');
        expect(list.getAttribute('aria-label')).toBe('Agent default models');
        expect(addButton(field).getAttribute('aria-label')).toBe('Add agent');
        expect(emptyLine(field).hidden).toBe(false);
        expect(emptyLine(field).textContent).toBe('No default models.');
    });

    it('draws each row as a key select, a labeled value input, an error line, and a remove button last', () => {
        const field = make({ value: { codex: 'gpt-5' } });
        const row = rows(field)[0];
        expect([...row.children].map((node) => node.tagName)).toEqual(['SELECT', 'INPUT', 'P', 'BUTTON']);
        expect(keySelect(field, 0).getAttribute('aria-label')).toBe('Agent 1');
        expect(keySelect(field, 0).value).toBe('codex');
        expect(valueInput(field, 0).value).toBe('gpt-5');
        expect(valueInput(field, 0).getAttribute('aria-label')).toBe('Model for codex');
        expect(valueInput(field, 0).placeholder).toBe('Model identifier');
        expect(rowError(field, 0).hidden).toBe(true);
        expect(valueInput(field, 0).getAttribute('aria-describedby')).toBe(rowError(field, 0).id);
        expect(row.querySelector('.icon-button').getAttribute('aria-label')).toBe('Remove codex');
        expect(emptyLine(field).hidden).toBe(true);
    });

    it('offers value suggestions in a datalist for keys that have some', () => {
        const field = make({ value: { 'claude-code': 'opus', copilot: 'x' }, suggest: (key) => MODELS[key] ?? [] });
        const list = document.getElementById(valueInput(field, 0).getAttribute('list'));
        expect([...list.options].map((option) => option.value)).toEqual(['opus', 'sonnet']);
        expect(valueInput(field, 1).hasAttribute('list')).toBe(false);
    });
});

describe('createMapField add and remove', () => {
    it('adds the first unused key with its default value and focuses the key select', () => {
        const field = make({ value: { 'claude-code': 'opus' }, defaultValue: (key) => `${key}-default` });
        let changes = 0;
        field.editor.addEventListener('change', () => {
            changes += 1;
        });
        addButton(field).click();
        expect(rows(field)).toHaveLength(2);
        expect(keySelect(field, 1).value).toBe('antigravity');
        expect(valueInput(field, 1).value).toBe('antigravity-default');
        expect(document.activeElement).toBe(keySelect(field, 1));
        expect(changes).toBe(1);
        expect(field.get().value).toEqual({ 'claude-code': 'opus', antigravity: 'antigravity-default' });
    });

    it('disables Add once every key has a row', () => {
        const field = make({ value: { 'claude-code': 'a', antigravity: 'b', codex: 'c' } });
        expect(addButton(field).disabled).toBe(false);
        addButton(field).click();
        expect(addButton(field).disabled).toBe(true);
    });

    it('removes a row, focuses the next remove button or Add, and dispatches one change', () => {
        const field = make({ value: { codex: 'gpt-5', copilot: 'x' } });
        let changes = 0;
        field.editor.addEventListener('change', () => {
            changes += 1;
        });
        rows(field)[0].querySelector('.icon-button').click();
        expect(field.get().value).toEqual({ copilot: 'x' });
        expect(document.activeElement).toBe(rows(field)[0].querySelector('.icon-button'));
        rows(field)[0].querySelector('.icon-button').click();
        expect(document.activeElement).toBe(addButton(field));
        expect(emptyLine(field).hidden).toBe(false);
        expect(changes).toBe(2);
        expect(field.get()).toEqual({ value: {} });
    });
});

describe('createMapField keys', () => {
    it('lists in each select its own key plus the keys no other row uses', () => {
        const field = make({ value: { codex: 'a', copilot: 'b' } });
        expect(keyOptions(field, 0)).toEqual(['claude-code', 'antigravity', 'codex']);
        expect(keyOptions(field, 1)).toEqual(['claude-code', 'antigravity', 'copilot']);
    });

    it('changes a row key, keeping the value, with one change event and no select event outside the editor', () => {
        const field = make({ value: { codex: 'gpt-5' } });
        const seen = [];
        document.body.addEventListener('change', (event) => seen.push(event.target));
        chooseKey(keySelect(field, 0), 'copilot');
        expect(field.get().value).toEqual({ copilot: 'gpt-5' });
        expect(seen).toEqual([field.editor]);
        expect(document.activeElement).toBe(keySelect(field, 0));
    });

    it('shows the canonical key for an alias and notes the stored spelling until the key changes', () => {
        const field = make({ keyOf: agentOf, value: { gemini: 'pro', Codex: 'gpt-5' } });
        expect(keySelect(field, 0).value).toBe('antigravity');
        expect(rowNote(field, 0).textContent).toBe('Stored as gemini, a name of antigravity.');
        expect(rowNote(field, 1).textContent).toBe('Stored as Codex.');
        expect(valueInput(field, 0).getAttribute('aria-describedby')).toBe(`${rowNote(field, 0).id} ${rowError(field, 0).id}`);
        expect(field.get().value).toEqual({ gemini: 'pro', Codex: 'gpt-5' });
        chooseKey(keySelect(field, 0), 'copilot');
        expect(rowNote(field, 0)).toBeNull();
        expect(field.get().value).toEqual({ copilot: 'pro', Codex: 'gpt-5' });
    });

    it('keeps an unknown stored key with its own option and an app-worded note', () => {
        const field = make({ value: { 'old-agent': '90%' }, unknownNote: (key) => `${key} is not a configured agent.` });
        expect(keyOptions(field, 0)[0]).toBe('old-agent');
        expect(keySelect(field, 0).value).toBe('old-agent');
        expect(rowNote(field, 0).textContent).toBe('old-agent is not a configured agent.');
        expect(field.get()).toEqual({ value: { 'old-agent': '90%' } });
    });

    it('raises a row error at once for two stored rows of one key', () => {
        const field = make({ keyOf: agentOf, value: { gemini: 'a', antigravity: 'b' } });
        expect(rowError(field, 0).hidden).toBe(true);
        expect(rowError(field, 1).hidden).toBe(false);
        expect(rowError(field, 1).textContent).toBe('Another row already sets antigravity.');
        expect(field.get().error).toBe('Another row already sets antigravity.');
    });
});

describe('createMapField validation', () => {
    it('leaves untouched stored rows to the server, but checks touched rows once changed', () => {
        const validate = (text) => (/^\d+%$/.test(text) ? '' : 'Use a percent.');
        const field = make({ value: { codex: 'bad' }, validate, valueName: 'a usage limit' });
        expect(field.get()).toEqual({ value: { codex: 'bad' } });
        type(valueInput(field, 0), 'still bad');
        expect(rowError(field, 0).hidden).toBe(true);
        expect(field.get()).toEqual({ value: { codex: 'still bad' }, error: 'Use a percent.' });
        commit(valueInput(field, 0));
        expect(rowError(field, 0).hidden).toBe(false);
        expect(rowError(field, 0).textContent).toBe('Use a percent.');
        expect(valueInput(field, 0).getAttribute('aria-invalid')).toBe('true');
        type(valueInput(field, 0), '80%');
        expect(rowError(field, 0).hidden).toBe(true);
        expect(valueInput(field, 0).hasAttribute('aria-invalid')).toBe(false);
        expect(field.get()).toEqual({ value: { codex: '80%' } });
        type(valueInput(field, 0), '  ');
        expect(field.get().error).toBe('Enter a usage limit for codex.');
    });

    it('report() shows every row error and returns the first invalid value input', () => {
        const field = make({ value: { codex: 'a' }, validate: () => 'Refused.' });
        addButton(field).click();
        expect(field.get().error).toBe('Enter a model for claude-code.');
        expect(rowError(field, 1).hidden).toBe(true);
        expect(field.report()).toBe(valueInput(field, 1));
        expect(rowError(field, 1).hidden).toBe(false);
        expect(rowError(field, 0).hidden).toBe(true);
    });

    it('setError shows a server error on the key row and returns its value input, or null without a row', () => {
        const field = make({ keyOf: agentOf, value: { Codex: 'x' }, validate: () => '' });
        expect(field.setError('copilot', 'Refused.')).toBeNull();
        const input = field.setError('codex', 'The server refused this model.');
        expect(input).toBe(valueInput(field, 0));
        expect(rowError(field, 0).textContent).toBe('The server refused this model.');
        expect(field.get().error).toBe('The server refused this model.');
        type(valueInput(field, 0), 'y');
        expect(rowError(field, 0).hidden).toBe(true);
        expect(field.get()).toEqual({ value: { Codex: 'y' } });
    });

    it('wraps each error message in a span beside the alert icon', () => {
        const field = make({ value: { codex: 'x' } });
        field.setError('codex', 'Refused.');
        const line = rowError(field, 0);
        expect(line.querySelector('use').getAttribute('href')).toBe('icons.svg#icon-alert');
        expect(line.querySelector('.map-field__error-text').textContent).toBe('Refused.');
    });
});

describe('createMapField Escape', () => {
    it('restores the value on focus with its error state, and dispatches input when nothing was committed', () => {
        const field = make({ value: { codex: 'x' } });
        field.setError('codex', 'Refused.');
        const input = valueInput(field, 0);
        const seen = [];
        field.editor.addEventListener('input', (event) => seen.push(['input', event.target]));
        field.editor.addEventListener('change', (event) => seen.push(['change', event.target]));
        input.focus();
        type(input, 'y');
        expect(rowError(field, 0).hidden).toBe(true);
        seen.length = 0;
        expect(press(input, 'Escape').defaultPrevented).toBe(true);
        expect(input.value).toBe('x');
        expect(rowError(field, 0).hidden).toBe(false);
        expect(seen).toEqual([['input', field.editor]]);
        expect(field.get()).toEqual({ value: { codex: 'x' }, error: 'Refused.' });
    });

    it('dispatches change when the restored value differs from the last committed value', () => {
        const field = make({ value: { codex: 'x' } });
        const input = valueInput(field, 0);
        input.focus();
        type(input, 'y');
        commit(input);
        input.blur();
        input.focus();
        type(input, 'z');
        commit(input);
        const seen = [];
        field.editor.addEventListener('change', (event) => seen.push(event.target));
        press(input, 'Escape');
        expect(input.value).toBe('y');
        expect(seen).toEqual([field.editor]);
    });
});

describe('createMapField value', () => {
    it('keeps stored key order, with new keys after it, so re-adding a removed key reads as unedited', () => {
        const field = make({ value: { codex: 'a', 'claude-code': 'b' } });
        rows(field)[0].querySelector('.icon-button').click();
        chooseKey(keySelect(field, 0), 'claude-code');
        addButton(field).click();
        chooseKey(keySelect(field, 1), 'codex');
        type(valueInput(field, 1), 'a');
        expect(Object.keys(field.get().value)).toEqual(['codex', 'claude-code']);
        expect(JSON.stringify(field.get().value)).toBe(JSON.stringify({ codex: 'a', 'claude-code': 'b' }));
    });

    it('round-trips objects through set and get with trimmed string values', () => {
        const field = make();
        field.set({ codex: ' gpt-5 ', copilot: 3 });
        expect(field.get()).toEqual({ value: { codex: 'gpt-5', copilot: '3' } });
        field.set(null);
        expect(field.get()).toEqual({ value: {} });
        field.set(['not', 'a', 'map']);
        expect(field.get()).toEqual({ value: {} });
    });

    it('keeps a hidden input holding the JSON value when named', () => {
        const field = make({ name: 'work-agent-default-models', value: { codex: 'gpt-5' } });
        const hidden = field.editor.querySelector('input[type="hidden"]');
        expect(hidden.name).toBe('work-agent-default-models');
        expect(JSON.parse(hidden.value)).toEqual({ codex: 'gpt-5' });
        type(valueInput(field, 0), 'gpt-5-mini');
        expect(JSON.parse(hidden.value)).toEqual({ codex: 'gpt-5-mini' });
    });
});

describe('createMapField read-only', () => {
    it('draws keys and values as text, drops Add and remove, and labels values for screen readers', () => {
        const field = make({ value: { codex: 'gpt-5/mini' }, readOnly: true });
        expect(field.editor.classList.contains('map-field--read-only')).toBe(true);
        expect(field.editor.querySelector('button, select, input:not([type="hidden"])')).toBeNull();
        expect(rows(field)[0].querySelector('.map-field__key-text').textContent).toBe('codex');
        const value = rows(field)[0].querySelector('.map-field__value-text');
        expect(value.querySelector('.visually-hidden').textContent).toBe('Model: ');
        expect(value.textContent).toBe('Model: gpt-5/mini');
        expect(field.report()).toBeNull();
    });
});

describe('createMapField destroy', () => {
    it('stops adding rows and reacting to value edits after destroy', () => {
        const field = make({ value: { codex: 'gpt-5' } });
        field.destroy();
        addButton(field).click();
        expect(rows(field)).toHaveLength(1);
        type(valueInput(field, 0), 'gpt-6');
        commit(valueInput(field, 0));
        expect(field.get().value).toEqual({ codex: 'gpt-5' });
    });
});
