// @vitest-environment happy-dom
// Unit tests for the chip combo: filtering, exclusion, async choices, keyboard, reordering, states, and get().
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createChipCombo } from '../../src/js/chip-combo.js';
import { setSpriteUrl } from '../../src/js/icon.js';
import { installPopoverShim, isShowing } from './popover-shim.js';

// Example data only: invented agents and tasks.
const AGENTS = ['claude', 'codex', 'gemini', 'copilot'];
const TASKS = [
    { value: 'support.webapp#T0368', label: 'T0368 Add list and map editor fields' },
    { value: 'support.webapp#T0369', label: 'T0369 Anchor every Actions menu' },
    { value: 'plan#T0312', label: 'T0312 Show the review queue' }
];

let said;

beforeEach(() => {
    installPopoverShim();
    setSpriteUrl('icons.svg');
    document.body.replaceChildren();
    said = [];
});

afterEach(() => {
    vi.useRealTimers();
});

/**
 * Build a chip combo in the document body, collecting its announcements in `said`.
 * @param {object} options chip combo options
 * @returns {ReturnType<typeof createChipCombo>} the controller
 */
function make(options = {}) {
    const combo = createChipCombo(document, { label: 'Agents', name: 'agents', choices: AGENTS, announce: (message) => said.push(message), ...options });
    document.body.append(combo.element);
    return combo;
}

/**
 * Dispatch a keydown on the target and return the event.
 * @param {Element} target element that receives the key
 * @param {string} key key value
 * @param {object} [init] extra event fields
 * @returns {KeyboardEvent} the dispatched event
 */
function press(target, key, init = {}) {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
    target.dispatchEvent(event);
    return event;
}

/**
 * Type text into the input, replacing its value, as one input event.
 * @param {HTMLInputElement} input the combobox input
 * @param {string} text the new value
 */
function type(input, text) {
    input.focus();
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
}

const options = (combo) => [...combo.element.querySelectorAll('[role="option"]')];
const optionLabels = (combo) => options(combo).map((option) => option.querySelector('.chip-combo__option-label').textContent);
const chips = (combo) => [...combo.element.querySelectorAll('.chip-combo__chip')];
const chipLabels = (combo) => chips(combo).map((chip) => chip.querySelector('.chip-combo__chip-label').textContent);
const popup = (combo) => combo.element.querySelector('.chip-combo__popup');
const message = (combo) => combo.element.querySelector('.chip-combo__message').textContent;
const active = (combo) => {
    const id = combo.control.getAttribute('aria-activedescendant');
    return id ? document.getElementById(id) : null;
};

describe('createChipCombo markup', () => {
    it('shows its status line as a div, so text spacing for paragraphs never pads the list', () => {
        const combo = make();
        expect(combo.element.querySelector('.chip-combo__message').tagName).toBe('DIV');
    });

    it('builds a labeled combobox whose listbox it controls, inside a field', () => {
        const combo = make({ hint: 'In order of preference.' });
        const { element, control } = combo;
        expect(element.classList.contains('field')).toBe(true);
        expect(element.classList.contains('chip-combo')).toBe(true);
        expect(element.hasAttribute('data-chip-combo')).toBe(true);
        expect(element.hasAttribute('data-field')).toBe(false);
        const label = element.querySelector('label.field__label');
        expect(label.textContent).toBe('Agents');
        expect(label.htmlFor).toBe(control.id);
        expect(control.tagName).toBe('INPUT');
        expect(control.classList.contains('field__control')).toBe(true);
        expect(control.getAttribute('role')).toBe('combobox');
        expect(control.getAttribute('aria-autocomplete')).toBe('list');
        expect(control.getAttribute('aria-expanded')).toBe('false');
        expect(control.getAttribute('autocomplete')).toBe('off');
        expect(control.hasAttribute('name')).toBe(false);
        const listbox = element.querySelector('[role="listbox"]');
        expect(control.getAttribute('aria-controls')).toBe(listbox.id);
        expect(listbox.getAttribute('aria-labelledby')).toBe(label.id);
        expect(popup(combo).getAttribute('popover')).toBe('manual');
        expect(control.getAttribute('aria-describedby')).toContain(element.querySelector('.field__hint').id);
    });

    it('shows initial values as chips in order, with labels, remove buttons, and hidden form inputs', () => {
        const combo = make({ choices: TASKS, label: 'Needs', name: 'needs', value: ['plan#T0312', 'support.webapp#T0368'] });
        expect(chipLabels(combo)).toEqual(['T0312 Show the review queue', 'T0368 Add list and map editor fields']);
        const list = combo.element.querySelector('ul.chip-combo__chips');
        expect(list.getAttribute('aria-label')).toBe('Needs chosen');
        const remove = chips(combo)[0].querySelector('button.chip__remove');
        expect(remove.getAttribute('aria-label')).toBe('Remove T0312 Show the review queue');
        expect(remove.type).toBe('button');
        expect(chips(combo)[0].classList.contains('chip--removable')).toBe(true);
        const hidden = [...combo.element.querySelectorAll('input[type="hidden"]')];
        expect(hidden.map((input) => [input.name, input.value])).toEqual([['needs', 'plan#T0312'], ['needs', 'support.webapp#T0368']]);
    });

    it('gives the chosen-chip list role="list" so markerless lists keep list semantics', () => {
        const combo = make({ label: 'Needs', value: ['claude'] });
        const list = combo.element.querySelector('ul.chip-combo__chips');
        expect(list.getAttribute('role')).toBe('list');
    });

    it('lets a chip label wrap after each slash, after a dot before a letter, and before each #, keeping its text', () => {
        const combo = make({ value: ['src/main/copy-books', 'C:\\copy', 'support.webapp#T0367', 'gpt-4.1'] });
        const labels = chips(combo).map((chip) => chip.querySelector('.chip-combo__chip-label'));
        expect(labels.map((label) => label.textContent)).toEqual(['src/main/copy-books', 'C:\\copy', 'support.webapp#T0367', 'gpt-4.1']);
        expect(labels.map((label) => label.innerHTML))
            .toEqual(['src/<wbr>main/<wbr>copy-books', 'C:\\<wbr>copy', 'support.<wbr>webapp<wbr>#T0367', 'gpt-4.1']);
    });

    it('labels a stored value without a candidate through labelOf, or by its value', () => {
        const combo = make({ value: ['mistral', 'llama'], labelOf: (value) => (value === 'mistral' ? 'Mistral (retired)' : undefined) });
        expect(chipLabels(combo)).toEqual(['Mistral (retired)', 'llama']);
    });
});

describe('filtering', () => {
    it('narrows candidates by label or value, ignoring case, and opens the list', () => {
        const combo = make({ choices: TASKS });
        type(combo.control, 'WEBAPP');
        expect(optionLabels(combo)).toEqual(['T0368 Add list and map editor fields', 'T0369 Anchor every Actions menu']);
        expect(combo.control.getAttribute('aria-expanded')).toBe('true');
        expect(isShowing(popup(combo))).toBe(true);
        type(combo.control, 'review');
        expect(optionLabels(combo)).toEqual(['T0312 Show the review queue']);
        expect(options(combo)[0].querySelector('.chip-combo__option-value').textContent).toBe('plan#T0312');
    });

    it('shows no value line when the label is the value', () => {
        const combo = make();
        type(combo.control, 'cl');
        expect(optionLabels(combo)).toEqual(['claude']);
        expect(options(combo)[0].querySelector('.chip-combo__option-value')).toBeNull();
    });

    it('shows no value line when the label starts with the value as a whole word', () => {
        const combo = make({ choices: [
            { value: 'T0102', label: 'T0102 Draw the review queue' },
            { value: 'plan#T0312', label: 'T0312 Show the review queue' },
            { value: 'T03', label: 'T0313 Review the queue labels' }
        ] });
        type(combo.control, 'review');
        expect(options(combo).map((option) => option.querySelector('.chip-combo__option-value')?.textContent ?? null))
            .toEqual([null, 'plan#T0312', 'T03']);
        expect(options(combo)[1].querySelector('.chip-combo__option-value').innerHTML).toBe('plan<wbr>#T0312');
    });

    it('leaves chosen and excluded candidates out', () => {
        const combo = make({ value: ['claude'], exclude: (value) => value === 'gemini' });
        press(combo.control, 'ArrowDown');
        expect(optionLabels(combo)).toEqual(['codex', 'copilot']);
    });

    it('caps the list at limit and says how many more match', () => {
        const combo = make({ limit: 2 });
        press(combo.control, 'ArrowDown');
        expect(optionLabels(combo)).toEqual(['claude', 'codex']);
        expect(message(combo)).toBe('And 2 more. Type more to narrow the list.');
    });

    it('says when nothing matches, and announces the count of matches', () => {
        const combo = make();
        type(combo.control, 'co');
        expect(said.at(-1)).toBe('2 matches.');
        type(combo.control, 'zzz');
        expect(options(combo)).toEqual([]);
        expect(message(combo)).toBe('No matches.');
        expect(said.at(-1)).toBe('No matches.');
    });

    it('offers a removed stored value again under its label', () => {
        const combo = make({ value: ['mistral'], labelOf: () => 'Mistral (retired)' });
        chips(combo)[0].querySelector('.chip__remove').click();
        type(combo.control, 'mis');
        expect(optionLabels(combo)).toEqual(['Mistral (retired)']);
    });

    it('takes new candidates from setChoices', () => {
        const combo = make();
        combo.setChoices([{ value: 'local', label: 'Local model' }]);
        press(combo.control, 'ArrowDown');
        expect(optionLabels(combo)).toEqual(['Local model']);
    });
});

describe('keyboard', () => {
    it('moves the active option with Down and Up, wrapping, through aria-activedescendant', () => {
        const combo = make();
        combo.control.focus();
        const down = press(combo.control, 'ArrowDown');
        expect(down.defaultPrevented).toBe(true);
        expect(active(combo).textContent).toBe('claude');
        expect(active(combo).getAttribute('aria-selected')).toBe('true');
        press(combo.control, 'ArrowDown');
        expect(active(combo).textContent).toBe('codex');
        expect(options(combo)[0].getAttribute('aria-selected')).toBe('false');
        press(combo.control, 'ArrowUp');
        press(combo.control, 'ArrowUp');
        expect(active(combo).textContent).toBe('copilot');
        press(combo.control, 'ArrowDown');
        expect(active(combo).textContent).toBe('claude');
    });

    it('opens on Up with the last option active, and on Alt+Down with none; Alt+Up closes', () => {
        const combo = make();
        press(combo.control, 'ArrowUp');
        expect(active(combo).textContent).toBe('copilot');
        press(combo.control, 'Escape');
        press(combo.control, 'ArrowDown', { altKey: true });
        expect(combo.control.getAttribute('aria-expanded')).toBe('true');
        expect(active(combo)).toBeNull();
        press(combo.control, 'ArrowUp', { altKey: true });
        expect(combo.control.getAttribute('aria-expanded')).toBe('false');
        expect(isShowing(popup(combo))).toBe(false);
    });

    it('makes the first match active while typing', () => {
        const combo = make();
        type(combo.control, 'co');
        expect(active(combo).textContent).toBe('codex');
    });

    it('adds the active option on Enter, clears the text, closes the list, and announces it', () => {
        const combo = make();
        const changes = vi.fn();
        combo.element.addEventListener('change', changes);
        type(combo.control, 'gem');
        const enter = press(combo.control, 'Enter');
        expect(enter.defaultPrevented).toBe(true);
        expect(combo.get()).toEqual({ value: ['gemini'] });
        expect(combo.control.value).toBe('');
        expect(combo.control.getAttribute('aria-expanded')).toBe('false');
        expect(combo.control.hasAttribute('aria-activedescendant')).toBe(false);
        expect(said.at(-1)).toBe('Added gemini.');
        expect(changes).toHaveBeenCalledTimes(1);
    });

    it('adds only candidates unless allowNew is set', () => {
        const combo = make();
        type(combo.control, 'mistral');
        const enter = press(combo.control, 'Enter');
        expect(enter.defaultPrevented).toBe(true);
        expect(combo.get().value).toEqual([]);
        expect(combo.control.value).toBe('mistral');
    });

    it('adds the typed text with allowNew, unless a candidate matches it exactly', () => {
        const combo = make({ allowNew: true, choices: ['copylib', 'copybooks'] });
        type(combo.control, 'copy');
        expect(active(combo)).toBeNull();
        press(combo.control, 'Enter');
        type(combo.control, '  COPYLIB ');
        expect(active(combo).textContent).toBe('copylib');
        press(combo.control, 'Enter');
        expect(combo.get()).toEqual({ value: ['copy', 'copylib'] });
        type(combo.control, 'copy');
        press(combo.control, 'Enter');
        expect(combo.get().value).toEqual(['copy', 'copylib']);
    });

    it('lets Enter in an empty, closed input reach the form', () => {
        const combo = make();
        expect(press(combo.control, 'Enter').defaultPrevented).toBe(false);
    });

    it('closes on Escape, then clears the text on a second Escape', () => {
        const combo = make();
        type(combo.control, 'co');
        press(combo.control, 'Escape');
        expect(combo.control.getAttribute('aria-expanded')).toBe('false');
        expect(combo.control.value).toBe('co');
        const before = said.length;
        press(combo.control, 'Escape');
        expect(combo.control.value).toBe('');
        expect(combo.control.getAttribute('aria-expanded')).toBe('false');
        expect(said).toHaveLength(before);
    });

    it('closes on Tab without adding', () => {
        const combo = make();
        type(combo.control, 'co');
        expect(press(combo.control, 'Tab').defaultPrevented).toBe(false);
        expect(combo.control.getAttribute('aria-expanded')).toBe('false');
        expect(combo.get().value).toEqual([]);
    });

    it('removes the last chip on Backspace in an empty input only', () => {
        const combo = make({ value: ['claude', 'codex'] });
        type(combo.control, 'x');
        press(combo.control, 'Backspace');
        expect(combo.get().value).toEqual(['claude', 'codex']);
        type(combo.control, '');
        press(combo.control, 'Backspace');
        expect(combo.get().value).toEqual(['claude']);
        expect(said.at(-1)).toBe('Removed codex.');
    });
});

describe('refusal reasons', () => {
    const refusal = (combo) => combo.element.querySelector('.chip-combo__message--refusal')?.textContent ?? null;
    // Example data only: the edited task is T0104, so exclude refuses it with a reason.
    const NEEDS = [
        { value: 'T0104', label: 'T0104 Pick the needs' },
        { value: 'T0105', label: 'T0105 Draw the review queue' },
        { value: 'T0106', label: 'T0106 Show refusal reasons' }
    ];
    const excludeSelf = (value) => (value === 'T0104' ? 'T0104 cannot need itself.' : false);

    it('says that typed text naming a chosen value is already chosen, and Enter announces it without adding', () => {
        const combo = make({ value: ['claude'] });
        type(combo.control, ' Claude ');
        expect(options(combo)).toEqual([]);
        expect(refusal(combo)).toBe('claude is already chosen.');
        expect(said.at(-1)).toBe('claude is already chosen.');
        said = [];
        const enter = press(combo.control, 'Enter');
        expect(enter.defaultPrevented).toBe(true);
        expect(combo.get().value).toEqual(['claude']);
        expect(combo.control.value).toBe(' Claude ');
        expect(said).toEqual(['claude is already chosen.']);
    });

    it('names a chosen value by its label, also when the typed text is its label', () => {
        const combo = make({ choices: NEEDS, value: ['T0105'] });
        type(combo.control, 't0105 draw the review queue');
        expect(refusal(combo)).toBe('T0105 Draw the review queue is already chosen.');
        type(combo.control, 'T0105');
        expect(refusal(combo)).toBe('T0105 Draw the review queue is already chosen.');
    });

    it('shows the reason exclude returns for a candidate the typed text names, beside the other matches', () => {
        const combo = make({ choices: [...NEEDS, { value: 'T01040', label: 'T01040 Later work' }], exclude: excludeSelf });
        type(combo.control, 'T0104');
        expect(optionLabels(combo)).toEqual(['T01040 Later work']);
        expect(refusal(combo)).toBe('T0104 cannot need itself.');
        expect(said.at(-1)).toBe('1 match. T0104 cannot need itself.');
        type(combo.control, 'T010');
        expect(refusal(combo)).toBeNull();
        expect(optionLabels(combo)).toEqual(['T0105 Draw the review queue', 'T0106 Show refusal reasons', 'T01040 Later work']);
    });

    it('refuses typed text that exclude hides with allowNew, with a default reason when exclude returns true', () => {
        const combo = make({ allowNew: true, choices: ['copylib'], value: ['copylib'], exclude: (value) => value === 'tmp' });
        type(combo.control, 'tmp');
        press(combo.control, 'Enter');
        expect(combo.get().value).toEqual(['copylib']);
        expect(refusal(combo)).toBe('tmp cannot be chosen.');
        expect(said.at(-1)).toBe('tmp cannot be chosen.');
        type(combo.control, 'COPYLIB');
        press(combo.control, 'Enter');
        expect(combo.get().value).toEqual(['copylib']);
        expect(said.at(-1)).toBe('copylib is already chosen.');
    });

    it('opens the list with the reason on Enter after Escape closed it', () => {
        const combo = make({ value: ['codex'] });
        type(combo.control, 'codex');
        press(combo.control, 'Escape');
        expect(isShowing(popup(combo))).toBe(false);
        said = [];
        press(combo.control, 'Enter');
        expect(isShowing(popup(combo))).toBe(true);
        expect(refusal(combo)).toBe('codex is already chosen.');
        expect(said).toEqual(['codex is already chosen.']);
    });

    it('takes reasons from async results, and from custom messages with the label and value', async () => {
        vi.useFakeTimers();
        const combo = make({
            choices: async () => NEEDS, value: ['T0105'], exclude: excludeSelf,
            messages: { chosen: (label, value) => `${value} is already chosen.` }
        });
        type(combo.control, 'T0104');
        await vi.advanceTimersByTimeAsync(200);
        expect(refusal(combo)).toBe('T0104 cannot need itself.');
        expect(said.at(-1)).toBe('T0104 cannot need itself.');
        type(combo.control, 'T0105');
        await vi.advanceTimersByTimeAsync(200);
        expect(refusal(combo)).toBe('T0105 is already chosen.');
    });

    it('drops the reason once the text changes or the list closes', () => {
        const combo = make({ value: ['claude'] });
        type(combo.control, 'claude');
        expect(refusal(combo)).not.toBeNull();
        type(combo.control, 'cla');
        expect(refusal(combo)).toBeNull();
        expect(message(combo)).toBe('No matches.');
    });
});

describe('pointer', () => {
    it('opens the full list on input click with no active option, keeps focus-only closed, and still filters on typing', () => {
        const combo = make({ value: ['claude'] });
        combo.control.focus();
        expect(combo.control.getAttribute('aria-expanded')).toBe('false');
        expect(isShowing(popup(combo))).toBe(false);
        combo.control.click();
        expect(combo.control.getAttribute('aria-expanded')).toBe('true');
        expect(isShowing(popup(combo))).toBe(true);
        expect(optionLabels(combo)).toEqual(['codex', 'gemini', 'copilot']);
        expect(active(combo)).toBeNull();
        expect(said.at(-1)).toBe('3 matches.');
        press(combo.control, 'ArrowDown');
        expect(active(combo).textContent).toBe('codex');
        type(combo.control, 'ge');
        expect(optionLabels(combo)).toEqual(['gemini']);
        expect(active(combo).textContent).toBe('gemini');
    });

    it('keeps an already-open list steady when the input is clicked again', async () => {
        vi.useFakeTimers();
        const source = vi.fn(async () => TASKS);
        const combo = make({ choices: source, delay: 200 });
        combo.control.click();
        expect(message(combo)).toBe('Loading…');
        await vi.advanceTimersByTimeAsync(200);
        expect(source).toHaveBeenCalledTimes(1);
        expect(source.mock.calls[0][0]).toBe('');
        expect(optionLabels(combo)).toHaveLength(3);
        expect(active(combo)).toBeNull();
        press(combo.control, 'ArrowDown');
        const before = said.length;
        combo.control.click();
        expect(source).toHaveBeenCalledTimes(1);
        expect(active(combo).textContent).toContain('T0368');
        expect(said).toHaveLength(before);
    });

    it('reopens on click after Escape or choosing an option, and stays closed when disabled, read-only, or destroyed', () => {
        const combo = make({ value: ['claude'] });
        combo.control.click();
        press(combo.control, 'Escape');
        expect(isShowing(popup(combo))).toBe(false);
        combo.control.click();
        expect(isShowing(popup(combo))).toBe(true);
        options(combo)[0].click();
        expect(combo.get().value).toEqual(['claude', 'codex']);
        expect(isShowing(popup(combo))).toBe(false);
        combo.control.click();
        expect(optionLabels(combo)).toEqual(['gemini', 'copilot']);
        combo.setDisabled(true);
        combo.control.click();
        expect(isShowing(popup(combo))).toBe(false);
        combo.setDisabled(false);
        combo.setReadOnly(true);
        combo.control.click();
        expect(isShowing(popup(combo))).toBe(false);
        combo.setReadOnly(false);
        combo.destroy();
        combo.control.click();
        expect(isShowing(popup(combo))).toBe(false);
    });

    it('keeps focus in the input on an option press and adds the option on click', () => {
        const combo = make();
        type(combo.control, 'co');
        const option = options(combo)[1];
        const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
        option.dispatchEvent(down);
        expect(down.defaultPrevented).toBe(true);
        option.click();
        expect(combo.get().value).toEqual(['copilot']);
        expect(document.activeElement).toBe(combo.control);
    });

    it('removes a chip from its button, moves focus to the next remove button, and fires change', () => {
        const combo = make({ value: ['claude', 'codex', 'gemini'] });
        const changes = vi.fn();
        combo.element.addEventListener('change', changes);
        chips(combo)[1].querySelector('.chip__remove').click();
        expect(combo.get().value).toEqual(['claude', 'gemini']);
        expect(document.activeElement).toBe(chips(combo)[1].querySelector('.chip__remove'));
        expect(said.at(-1)).toBe('Removed codex.');
        expect(changes).toHaveBeenCalledTimes(1);
        chips(combo)[1].querySelector('.chip__remove').click();
        chips(combo)[0].querySelector('.chip__remove').click();
        expect(document.activeElement).toBe(combo.control);
    });
});

describe('async choices', () => {
    it('debounces lookups, shows loading, then the results', async () => {
        vi.useFakeTimers();
        const source = vi.fn((query) => Promise.resolve(TASKS.filter((task) => task.label.includes(query))));
        const combo = make({ choices: source, label: 'Needs', delay: 200 });
        type(combo.control, 'T');
        type(combo.control, 'T03');
        expect(source).not.toHaveBeenCalled();
        expect(message(combo)).toBe('Loading…');
        expect(combo.element.querySelector('[role="listbox"]').getAttribute('aria-busy')).toBe('true');
        await vi.advanceTimersByTimeAsync(200);
        expect(source).toHaveBeenCalledTimes(1);
        expect(source.mock.calls[0][0]).toBe('T03');
        expect(source.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
        expect(optionLabels(combo)).toHaveLength(3);
        expect(message(combo)).toBe('');
        expect(combo.element.querySelector('[role="listbox"]').hasAttribute('aria-busy')).toBe(false);
        expect(active(combo).textContent).toContain('T0368');
    });

    it('filters out chosen and excluded results and labels stored values through labelOf', async () => {
        vi.useFakeTimers();
        const combo = make({
            choices: async () => TASKS, label: 'Needs', value: ['plan#T0312'], exclude: (value) => value.endsWith('T0369'),
            labelOf: (value) => `${value} (stored)`
        });
        expect(chipLabels(combo)).toEqual(['plan#T0312 (stored)']);
        type(combo.control, 'T');
        await vi.advanceTimersByTimeAsync(200);
        expect(optionLabels(combo)).toEqual(['T0368 Add list and map editor fields']);
    });

    it('shows the empty and error lines and announces them', async () => {
        vi.useFakeTimers();
        let fail = false;
        const combo = make({ choices: async () => {
            if (fail) {
                throw new Error('offline');
            }
            return [];
        } });
        type(combo.control, 'x');
        await vi.advanceTimersByTimeAsync(200);
        expect(message(combo)).toBe('No matches.');
        expect(said.at(-1)).toBe('No matches.');
        fail = true;
        type(combo.control, 'xy');
        await vi.advanceTimersByTimeAsync(200);
        expect(message(combo)).toBe('Could not load the choices.');
        expect(said.at(-1)).toBe('Could not load the choices.');
    });

    it('aborts an older lookup and ignores its late result', async () => {
        vi.useFakeTimers();
        const calls = [];
        const combo = make({ choices: (query, { signal }) => new Promise((resolve) => {
            calls.push({ query, signal, resolve });
        }) });
        type(combo.control, 'a');
        await vi.advanceTimersByTimeAsync(200);
        type(combo.control, 'b');
        await vi.advanceTimersByTimeAsync(200);
        expect(calls.map((call) => call.query)).toEqual(['a', 'b']);
        expect(calls[0].signal.aborted).toBe(true);
        calls[1].resolve([{ value: 'b1', label: 'Bee' }]);
        await vi.advanceTimersByTimeAsync(0);
        calls[0].resolve([{ value: 'a1', label: 'Ay' }]);
        await vi.advanceTimersByTimeAsync(0);
        expect(optionLabels(combo)).toEqual(['Bee']);
    });

    it('ignores an older lookup that answers while the newer query still waits for its debounce', async () => {
        vi.useFakeTimers();
        const calls = [];
        // Each lookup answers 20 ms after it starts, faster than the 50 ms debounce.
        const combo = make({ delay: 50, choices: (query, { signal }) => new Promise((resolve) => {
            calls.push({ query, signal });
            setTimeout(() => resolve([{ value: `a#${query}`, label: `Answer for ${query}` }]), 20);
        }) });
        type(combo.control, 'T0');
        await vi.advanceTimersByTimeAsync(60);
        type(combo.control, 'T03');
        expect(calls[0].signal.aborted).toBe(true);
        said.length = 0;
        await vi.advanceTimersByTimeAsync(20);
        expect(calls.map((call) => call.query)).toEqual(['T0']);
        expect(message(combo)).toBe('Loading…');
        expect(options(combo)).toEqual([]);
        expect(active(combo)).toBeNull();
        expect(said).toEqual([]);
        press(combo.control, 'Enter');
        expect(combo.get().value).toEqual([]);
        await vi.advanceTimersByTimeAsync(80);
        expect(calls.map((call) => call.query)).toEqual(['T0', 'T03']);
        expect(optionLabels(combo)).toEqual(['Answer for T03']);
    });

    it('does not add while a lookup is pending', async () => {
        vi.useFakeTimers();
        const combo = make({ choices: () => new Promise(() => {}) });
        type(combo.control, 'claude');
        press(combo.control, 'Enter');
        expect(combo.get().value).toEqual([]);
    });
});

describe('get and validation', () => {
    it('reports unadded text, a required empty value, and validate errors without changing the screen', () => {
        const combo = make({ required: true, validate: (values) => (values.length > 2 ? 'Choose at most two agents.' : null) });
        expect(combo.get()).toEqual({ value: [], error: 'Choose at least one.' });
        expect(combo.element.querySelector('.field__error').hidden).toBe(true);
        combo.set(['claude', 'codex', 'gemini']);
        expect(combo.get()).toEqual({ value: ['claude', 'codex', 'gemini'], error: 'Choose at most two agents.' });
        combo.set(['claude']);
        type(combo.control, 'co');
        expect(combo.get()).toEqual({ value: ['claude'], error: 'Choose a match or clear the typed text.' });
        expect(make({ allowNew: true }).get()).toEqual({ value: [] });
    });

    it('asks to add or clear unadded text with allowNew', () => {
        const combo = make({ allowNew: true });
        type(combo.control, 'local');
        expect(combo.get()).toEqual({ value: [], error: 'Press Enter to add the typed text, or clear it.' });
    });

    it('shows the get() error on validate, and clears it once fixed', async () => {
        const combo = make({ required: true });
        expect(await combo.validate()).toBe(false);
        const error = combo.element.querySelector('.field__error');
        expect(error.hidden).toBe(false);
        expect(error.textContent).toBe('Choose at least one.');
        expect(combo.control.getAttribute('aria-invalid')).toBe('true');
        type(combo.control, 'cl');
        press(combo.control, 'Enter');
        expect(error.hidden).toBe(true);
        expect(combo.control.hasAttribute('aria-invalid')).toBe(false);
    });

    it('replaces the chips through set without firing change', () => {
        const combo = make({ value: ['claude'] });
        const changes = vi.fn();
        combo.element.addEventListener('change', changes);
        combo.set(['gemini', 'codex']);
        expect(chipLabels(combo)).toEqual(['gemini', 'codex']);
        expect(changes).not.toHaveBeenCalled();
    });

    it('returns a copy of the value', () => {
        const combo = make({ value: ['claude'] });
        combo.get().value.push('codex');
        expect(combo.get().value).toEqual(['claude']);
    });
});

describe('reorderable', () => {
    it('gives each chip Move up and Move down buttons with up and down chevrons, disabled at the ends with a reason', () => {
        const combo = make({ reorderable: true, value: ['claude', 'codex', 'gemini'] });
        const moves = chips(combo).map((chip) => [...chip.querySelectorAll('.chip-combo__move')]);
        expect(moves[0].map((button) => button.getAttribute('aria-label'))).toEqual(['Move claude up', 'Move claude down']);
        expect(moves[0].map((button) => button.dataset.chipComboMove)).toEqual(['up', 'down']);
        expect(moves[0].map((button) => button.querySelector('use').getAttribute('href')))
            .toEqual(['icons.svg#icon-chevron-up', 'icons.svg#icon-chevron-down']);
        expect(moves[0][0].disabled).toBe(true);
        expect(moves[0][0].title).toBe('claude is already first.');
        expect(moves[0][0].getAttribute('aria-description')).toBe('claude is already first.');
        expect(moves[1].map((button) => button.disabled)).toEqual([false, false]);
        expect(moves[1].filter((button) => button.hasAttribute('title') || button.hasAttribute('aria-description'))).toEqual([]);
        expect(moves[2][1].disabled).toBe(true);
        expect(moves[2][1].title).toBe('gemini is already last.');
        expect(moves[2][1].getAttribute('aria-description')).toBe('gemini is already last.');
        expect(chips(combo)[0].getAttribute('draggable')).toBe('true');
        expect(make().element.querySelector('.chip-combo__move')).toBeNull();
    });

    it('stacks the chips of a reorderable field one per row through a list modifier', () => {
        const list = (combo) => combo.element.querySelector('.chip-combo__chips');
        expect(list(make({ reorderable: true, value: ['claude'] })).classList.contains('chip-combo__chips--stacked')).toBe(true);
        expect(list(make({ value: ['claude'] })).classList.contains('chip-combo__chips--stacked')).toBe(false);
    });

    it('groups the move and remove buttons after the label, so they sit at the end edge together', () => {
        const combo = make({ reorderable: true, value: ['claude'] });
        const chip = chips(combo)[0];
        expect([...chip.children].map((child) => child.className)).toEqual(['chip-combo__chip-label', 'chip-combo__chip-actions']);
        expect([...chip.querySelector('.chip-combo__chip-actions').children].map((button) => button.getAttribute('aria-label')))
            .toEqual(['Move claude up', 'Move claude down', 'Remove claude']);
        expect([...chips(make({ value: ['codex'] }))[0].children].map((child) => child.className))
            .toEqual(['chip-combo__chip-label', 'chip-combo__chip-actions']);
    });

    it('moves a chip, keeps focus on its button, announces the move, and fires change', () => {
        const combo = make({ reorderable: true, value: ['claude', 'codex', 'gemini'] });
        const changes = vi.fn();
        combo.element.addEventListener('change', changes);
        chips(combo)[0].querySelector('[data-chip-combo-move="down"]').click();
        expect(combo.get().value).toEqual(['codex', 'claude', 'gemini']);
        expect(document.activeElement).toBe(chips(combo)[1].querySelector('[data-chip-combo-move="down"]'));
        expect(said.at(-1)).toBe('Moved claude to position 2 of 3.');
        chips(combo)[1].querySelector('[data-chip-combo-move="down"]').click();
        expect(combo.get().value).toEqual(['codex', 'gemini', 'claude']);
        // Move down is disabled on the last chip, so focus moves to its Move up button.
        expect(document.activeElement).toBe(chips(combo)[2].querySelector('[data-chip-combo-move="up"]'));
        chips(combo)[2].querySelector('[data-chip-combo-move="up"]').click();
        expect(combo.get().value).toEqual(['codex', 'claude', 'gemini']);
        expect(document.activeElement).toBe(chips(combo)[1].querySelector('[data-chip-combo-move="up"]'));
        expect(said.at(-1)).toBe('Moved claude to position 2 of 3.');
        expect(changes).toHaveBeenCalledTimes(3);
        expect([...combo.element.querySelectorAll('input[type="hidden"]')].map((input) => input.value)).toEqual(['codex', 'claude', 'gemini']);
    });

    it('takes custom move texts and reasons from messages', () => {
        const combo = make({
            reorderable: true, value: ['claude', 'codex'],
            messages: { up: (label) => `${label} hoch`, down: (label) => `${label} runter`, first: (label) => `${label} ist oben.`, last: (label) => `${label} ist unten.` }
        });
        const moves = chips(combo).flatMap((chip) => [...chip.querySelectorAll('.chip-combo__move')]);
        expect(moves.map((button) => button.getAttribute('aria-label'))).toEqual(['claude hoch', 'claude runter', 'codex hoch', 'codex runter']);
        expect([moves[0].title, moves[3].title]).toEqual(['claude ist oben.', 'codex ist unten.']);
    });
});

describe('read-only and disabled', () => {
    it('shows only chips when read-only, and None when empty', () => {
        const combo = make({ readOnly: true, reorderable: true, value: ['claude'] });
        expect(combo.control.hidden).toBe(true);
        expect(combo.element.querySelector('.chip__remove, .chip-combo__move')).toBeNull();
        expect(chips(combo)[0].classList.contains('chip--removable')).toBe(false);
        expect(chips(combo)[0].hasAttribute('draggable')).toBe(false);
        combo.set([]);
        expect(combo.element.querySelector('.chip-combo__none').hidden).toBe(false);
        expect(combo.element.querySelector('.chip-combo__none').textContent).toBe('None');
        combo.setReadOnly(false);
        expect(combo.control.hidden).toBe(false);
        expect(combo.element.querySelector('.chip-combo__none').hidden).toBe(true);
        combo.set(['codex']);
        expect(chips(combo)[0].querySelector('.chip__remove')).not.toBeNull();
    });

    it('disables the input, chip buttons, and form inputs', () => {
        const combo = make({ disabled: true, reorderable: true, value: ['claude', 'codex'] });
        expect(combo.control.disabled).toBe(true);
        expect([...combo.element.querySelectorAll('.chip-combo__chip button')].every((button) => button.disabled)).toBe(true);
        // The whole field is off, so the end buttons carry no first or last reason.
        expect(combo.element.querySelectorAll('.chip-combo__move[title], .chip-combo__move[aria-description]')).toHaveLength(0);
        expect([...combo.element.querySelectorAll('input[type="hidden"]')].every((input) => input.disabled)).toBe(true);
        expect(press(combo.control, 'Backspace').defaultPrevented).toBe(false);
        expect(combo.get().value).toEqual(['claude', 'codex']);
        combo.setDisabled(false);
        expect(combo.control.disabled).toBe(false);
        expect(chips(combo)[0].querySelector('.chip__remove').disabled).toBe(false);
    });
});

describe('lifecycle', () => {
    it('stops reacting after destroy and closes the list', () => {
        const combo = make();
        type(combo.control, 'co');
        combo.destroy();
        expect(combo.control.getAttribute('aria-expanded')).toBe('false');
        type(combo.control, 'cl');
        press(combo.control, 'Enter');
        expect(combo.get().value).toEqual([]);
    });

    it('closes the list when focus leaves the field', () => {
        const combo = make();
        const outside = document.createElement('button');
        document.body.append(outside);
        type(combo.control, 'co');
        outside.focus();
        combo.control.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: outside }));
        expect(combo.control.getAttribute('aria-expanded')).toBe('false');
    });
});

describe('package registration', () => {
    it('registers chip-combo in contract.json and catalogs it with the forms', () => {
        const contract = JSON.parse(readFileSync('src/contract.json', 'utf8'));
        expect(contract.components).toContain('chip-combo');
        const catalog = readFileSync('docs/specs/components.md', 'utf8');
        expect(catalog).toMatch(/^\| `chip-combo` +\| Chip combo box/m);
        expect(catalog).toMatch(/^### chip-combo$/m);
    });
});
