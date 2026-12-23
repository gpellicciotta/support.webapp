/**
 * Chip combo: a field whose combobox input adds values from a candidate list as removable chips under the input.
 *
 * Follows the WAI-ARIA combobox pattern with a listbox popup and list autocomplete: focus stays in the input,
 * and `aria-activedescendant` names the active option. Clicking or tapping the input opens the full list;
 * typing narrows the candidates by label and value. Down and Up move the active option, Enter adds it, Escape closes
 * the list, and Backspace in an empty input removes the last chip. Candidates come from an array or from an async
 * function, debounced and aborted when overtaken. Chosen values leave the list, `exclude` hides more, and each value
 * submits as a hidden input.
 * Typed text that names a chosen or excluded value shows and announces why it cannot be chosen, also on Enter.
 * The opt-in `reorderable` mode stacks the chips one per row, adds Move up and Move down buttons, and lets a mouse drag chips.
 * The field parts, help toggle, and validation states come from `attachField` in `field.js`.
 */

import { anchorPanel } from './anchor.js';
import { attachField } from './field.js';
import { createIcon } from './icon.js';
import { announce } from './live-region.js';

const DEFAULT_MESSAGES = {
    loading: 'Loading…',
    empty: 'No matches.',
    error: 'Could not load the choices.',
    more: (count) => `And ${count} more. Type more to narrow the list.`,
    count: (count) => `${count} ${count === 1 ? 'match' : 'matches'}.`,
    added: (label) => `Added ${label}.`,
    removed: (label) => `Removed ${label}.`,
    moved: (label, position, total) => `Moved ${label} to position ${position} of ${total}.`,
    remove: (label) => `Remove ${label}`,
    up: (label) => `Move ${label} up`,
    down: (label) => `Move ${label} down`,
    first: (label) => `${label} is already first.`,
    last: (label) => `${label} is already last.`,
    chips: (label) => `${label} chosen`,
    chosen: (label) => `${label} is already chosen.`,
    refused: (label) => `${label} cannot be chosen.`,
    required: 'Choose at least one.',
    pending: 'Choose a match or clear the typed text.',
    pendingNew: 'Press Enter to add the typed text, or clear it.',
    none: 'None'
};
// The fallback gap between the input and the list, the --space-1 token at 100% text, matching the other anchored panels.
const GAP = 4;
let instances = 0;

/**
 * Turn a candidate, a string or a `{value, label}` object, into a `{value, label}` pair of strings.
 * @param {string|{value: *, label?: string}} choice the candidate
 * @returns {{value: string, label: string}} the pair; the label defaults to the value
 */
function normalize(choice) {
    if (typeof choice === 'string') {
        return { value: choice, label: choice };
    }
    const value = String(choice.value);
    return { value, label: choice.label === undefined || choice.label === null || choice.label === '' ? value : String(choice.label) };
}

/**
 * Tell whether a label already starts with its value as a whole word, as in "T0102 Draw the queue" for "T0102".
 * @param {{value: string, label: string}} candidate the candidate
 * @returns {boolean} whether a value line would repeat the start of the label
 */
function labelShowsValue(candidate) {
    const { value, label } = candidate;
    return label === value || (label.startsWith(value) && !/^[\p{L}\p{N}]/u.test(label.slice(value.length)));
}

/**
 * Create a chip combo field.
 * @param {Document} doc the document
 * @param {object} options chip combo options
 * @param {string} options.label the label text
 * @param {string} [options.name] the form name; each chosen value submits as a hidden input of that name
 * @param {string} [options.id] the input id; a unique `chip-combo-{{n}}` by default
 * @param {string} [options.hint] hint text below the chips
 * @param {string} [options.help] help text behind a help toggle
 * @param {string} [options.helpLabel] accessible name of the help toggle; "Help for {{label}}" by default
 * @param {string} [options.placeholder] the input placeholder
 * @param {Array<string|{value: string, label?: string}>|((query: string, context: {signal: AbortSignal}) =>
 *   Promise<Array<string|{value: string, label?: string}>>)} [options.choices] the candidates, or a lookup of them
 * @param {string[]} [options.value] the initial values, in chip order
 * @param {(value: string) => (string|undefined)} [options.labelOf] the label of a value without a known candidate
 * @param {(value: string) => (boolean|string)} [options.exclude] hides candidates beyond the chosen ones; a string
 *   return is the reason shown when the typed text names that candidate
 * @param {boolean} [options.allowNew] let Enter add typed text that matches no candidate
 * @param {boolean} [options.reorderable] stack chips one per row, give them Move up and Move down buttons, and let a mouse drag them
 * @param {boolean} [options.required] report an error while no value is chosen
 * @param {(values: string[]) => (string|null)} [options.validate] an extra synchronous check of the values
 * @param {boolean} [options.readOnly] show the chips only
 * @param {boolean} [options.disabled] disable the input, the chip buttons, and the form inputs
 * @param {number} [options.limit] the most candidates the list shows, 50 by default
 * @param {number} [options.delay] milliseconds an async lookup waits for typing to pause, 200 by default
 * @param {Partial<typeof DEFAULT_MESSAGES>} [options.messages] texts that replace the English defaults
 * @param {(message: string) => void} [options.announce] reads a message aloud; a shared live region by default
 * @returns {{element: HTMLElement, control: HTMLInputElement, readonly error: string|null,
 *   get: () => {value: string[], error?: string}, set: (values: string[]) => void, setChoices: Function,
 *   setDisabled: (flag: boolean) => void, setReadOnly: (flag: boolean) => void, setError: Function,
 *   validate: () => Promise<boolean>, clear: Function, close: () => void, destroy: () => void}} the controller
 */
export function createChipCombo(doc, options) {
    const {
        label, name, hint, help, placeholder = '', allowNew = false, reorderable = false, required = false,
        exclude = () => false, labelOf = () => undefined, limit = 50, delay = 200, validate: check
    } = options;
    const messages = { ...DEFAULT_MESSAGES, ...options.messages };
    const say = options.announce ?? ((message) => announce(doc, message));
    const view = doc.defaultView;
    const id = options.id ?? `chip-combo-${(instances += 1)}`;
    let readOnly = Boolean(options.readOnly);
    let disabled = Boolean(options.disabled);
    let source = [];
    let values = [];
    // Labels of every value seen, and stored or typed values that the candidate array lacks, so they can return.
    const known = new Map();
    let extras = [];
    let results = [];
    let more = 0;
    // The candidates of the last answer, so the typed text can name an excluded one and show why.
    let answered = [];
    let active = -1;
    let state = 'idle';
    let isOpen = false;
    let timer = 0;
    let lookup = 0;
    let controller = null;
    let dragged = -1;
    let destroyed = false;

    const make = (tagName, className, text) => {
        const node = doc.createElement(tagName);
        if (className) {
            node.className = className;
        }
        if (text !== undefined) {
            node.textContent = text;
        }
        return node;
    };

    const element = make('div', 'field chip-combo');
    element.setAttribute('data-chip-combo', '');
    const caption = make('label', 'field__label', label);
    caption.id = `${id}-label`;
    caption.htmlFor = id;
    element.append(caption);
    if (help) {
        const toggle = make('button', 'field__help-toggle');
        toggle.type = 'button';
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-controls', `${id}-help`);
        toggle.setAttribute('aria-label', options.helpLabel ?? `Help for ${label}`);
        toggle.append(createIcon(doc, 'help'));
        const text = make('p', 'field__help', help);
        text.id = `${id}-help`;
        text.hidden = true;
        element.append(toggle, text);
    }
    const input = make('input', 'field__control chip-combo__input');
    input.id = id;
    input.type = 'text';
    input.placeholder = placeholder;
    input.autocomplete = 'off';
    input.spellcheck = false;
    for (const [attribute, value] of [['role', 'combobox'], ['aria-autocomplete', 'list'], ['aria-expanded', 'false'],
        ['aria-controls', `${id}-listbox`], ['autocomplete', 'off']]) {
        input.setAttribute(attribute, value);
    }
    const popup = make('div', 'chip-combo__popup');
    popup.id = `${id}-popup`;
    // The top layer keeps the list above dialogs and outside clipping containers; older engines fall back to `hidden`.
    const topLayer = typeof popup.showPopover === 'function';
    if (topLayer) {
        popup.setAttribute('popover', 'manual');
    }
    else {
        popup.hidden = true;
    }
    const listbox = make('ul', 'chip-combo__listbox');
    listbox.id = `${id}-listbox`;
    listbox.setAttribute('role', 'listbox');
    listbox.setAttribute('aria-labelledby', caption.id);
    const note = make('div', 'chip-combo__message');
    popup.append(listbox, note);
    const chips = make('ul', reorderable ? 'chip-combo__chips chip-combo__chips--stacked' : 'chip-combo__chips');
    chips.setAttribute('role', 'list');
    chips.setAttribute('aria-label', messages.chips(label));
    const none = make('p', 'chip-combo__none', messages.none);
    none.hidden = true;
    element.append(input, popup, chips, none);
    if (hint) {
        element.append(make('p', 'field__hint', hint));
    }
    const status = make('p', 'field__status');
    status.hidden = true;
    const error = make('p', 'field__error');
    error.hidden = true;
    element.append(status, error);

    /**
     * Fill a node with text that may wrap after each slash, after a dot before a letter, and before each #.
     * The text content stays the same. A path, host, or project#ID value then wraps between its parts before it must break inside a name.
     * @param {HTMLElement} node the node to fill
     * @param {string} text the text
     * @returns {HTMLElement} the node
     */
    const breakable = (node, text) => {
        text.split(/(?<=[/\\])|(?<=\.)(?=\p{L})|(?=#)/u).forEach((part, at) => {
            node.append(...(at > 0 ? [make('wbr'), part] : [part]));
        });
        return node;
    };

    const labelFor = (value) => known.get(value) ?? labelOf(value) ?? value;
    const editable = () => !readOnly && !disabled && !destroyed;

    /**
     * Return the error of the current state, or null.
     * @param {boolean} withText whether text left in the input counts as an error
     * @returns {string|null} the message
     */
    function problem(withText) {
        if (withText && !readOnly && !disabled && input.value.trim()) {
            return allowNew ? messages.pendingNew : messages.pending;
        }
        if (required && values.length === 0) {
            return messages.required;
        }
        return check ? check([...values]) || null : null;
    }

    // Text still being typed is no error yet; leaving the field, or a form check, counts it.
    const field = attachField(element, { document: doc, announce: say, validate: () => problem(doc.activeElement !== input) });

    /**
     * Keep the candidates that are not chosen, not excluded, and match the query.
     * @param {{value: string, label: string}[]} list the candidates
     * @param {string} query the typed text
     * @returns {{value: string, label: string}[]} the matches, extras that match appended without duplicates
     */
    function matching(list, query) {
        const text = query.trim().toLowerCase();
        const seen = new Set();
        const pool = [...list, ...extras.map((value) => ({ value, label: labelFor(value) }))];
        return pool.filter((candidate) => {
            if (seen.has(candidate.value) || values.includes(candidate.value) || exclude(candidate.value)) {
                return false;
            }
            seen.add(candidate.value);
            return !text || candidate.label.toLowerCase().includes(text) || candidate.value.toLowerCase().includes(text);
        });
    }

    /**
     * Return why the typed text cannot be chosen: it names a chosen value, or an excluded candidate, by value or label.
     * With allowNew, the typed text itself is a candidate that exclude may refuse.
     * @param {string} query the typed text
     * @returns {string} the reason, or an empty string
     */
    function refusal(query) {
        const typed = query.trim();
        const text = typed.toLowerCase();
        if (!text) {
            return '';
        }
        const names = (candidate) => candidate.value.toLowerCase() === text || candidate.label.toLowerCase() === text;
        const chosen = values.map((value) => ({ value, label: labelFor(value) })).find(names);
        if (chosen) {
            return messages.chosen(chosen.label, chosen.value);
        }
        const pool = [...answered, ...extras.map((value) => ({ value, label: labelFor(value) }))];
        if (allowNew) {
            pool.push({ value: typed, label: labelFor(typed) });
        }
        for (const candidate of pool.filter(names)) {
            const reason = exclude(candidate.value);
            if (reason) {
                return typeof reason === 'string' ? reason : messages.refused(candidate.label, candidate.value);
            }
        }
        return '';
    }

    /**
     * Draw the options and the message line, and point `aria-activedescendant` at the active option.
     * @returns {string} the refusal reason the message line shows, or an empty string
     */
    function renderList() {
        listbox.replaceChildren(...results.map((candidate, index) => {
            const option = make('li', 'chip-combo__option');
            option.id = `${id}-option-${index}`;
            option.setAttribute('role', 'option');
            option.setAttribute('aria-selected', String(index === active));
            option.dataset.index = String(index);
            option.append(breakable(make('span', 'chip-combo__option-label'), candidate.label));
            if (!labelShowsValue(candidate)) {
                option.append(breakable(make('span', 'chip-combo__option-value'), candidate.value));
            }
            return option;
        }));
        if (state === 'loading') {
            listbox.setAttribute('aria-busy', 'true');
        }
        else {
            listbox.removeAttribute('aria-busy');
        }
        const reason = state === 'idle' ? refusal(input.value) : '';
        note.textContent = state === 'loading' ? messages.loading
            : state === 'error' ? messages.error
                : reason || (results.length === 0 ? messages.empty
                    : more > 0 ? messages.more(more) : '');
        note.classList.toggle('chip-combo__message--refusal', Boolean(reason));
        if (active >= 0) {
            input.setAttribute('aria-activedescendant', `${id}-option-${active}`);
            listbox.children[active].scrollIntoView?.({ block: 'nearest' });
        }
        else {
            input.removeAttribute('aria-activedescendant');
        }
        return reason;
    }

    /**
     * Place the open list under the input, as wide as the input, flipping above when it lacks room below.
     * The list's height is capped at the larger room above or below the input, so it never runs past the viewport.
     * Call it again whenever the list's content changes, since its height decides the side.
     * @param {boolean} [makeRoom] scroll a cramped input to the viewport top; false while following the page's own scrolling
     */
    function place(makeRoom = true) {
        if (!isOpen) {
            return;
        }
        // The popup's padding is the --space-1 step, so the gap grows with the text size like the field's own gaps.
        const gap = Number.parseFloat(view.getComputedStyle(popup).paddingTop) || GAP;
        const roomBeside = (rect) => Math.max(view.innerHeight - rect.bottom, rect.top) - 2 * gap;
        let box = input.getBoundingClientRect();
        // A list shorter than the input shows too little, so scroll the input to the top to give the list room below.
        if (makeRoom && roomBeside(box) < box.height) {
            input.scrollIntoView?.({ block: 'start' });
            box = input.getBoundingClientRect();
        }
        popup.style.maxBlockSize = `${Math.max(0, roomBeside(box))}px`;
        popup.style.width = `${box.width}px`;
        anchorPanel(popup, input, gap);
    }

    /** Keep the open list beside its input while the page scrolls or resizes, without scrolling the page back. */
    const follow = () => place(false);

    /** Open the list in the top layer and keep it placed while the page scrolls or resizes. */
    function show() {
        if (!isOpen) {
            isOpen = true;
            input.setAttribute('aria-expanded', 'true');
            if (topLayer) {
                popup.showPopover();
            }
            else {
                popup.hidden = false;
            }
            view?.addEventListener('scroll', follow, true);
            view?.addEventListener('resize', follow);
        }
        place();
    }

    /** Close the list, dropping the active option and any running lookup. */
    function close() {
        view?.clearTimeout(timer);
        controller?.abort();
        controller = null;
        lookup += 1;
        state = 'idle';
        active = -1;
        input.removeAttribute('aria-activedescendant');
        if (!isOpen) {
            return;
        }
        isOpen = false;
        input.setAttribute('aria-expanded', 'false');
        if (topLayer) {
            popup.hidePopover();
        }
        else {
            popup.hidden = true;
        }
        view?.removeEventListener('scroll', follow, true);
        view?.removeEventListener('resize', follow);
    }

    /**
     * Pick the active option for new results.
     * @param {string} query the typed text
     * @param {'auto'|'first'|'last'|'none'} intent how the list was opened
     * @returns {number} the active index, or -1
     */
    function activeFor(query, intent) {
        if (results.length === 0 || intent === 'none') {
            return -1;
        }
        if (intent === 'first') {
            return 0;
        }
        if (intent === 'last') {
            return results.length - 1;
        }
        const text = query.trim().toLowerCase();
        if (!text) {
            return -1;
        }
        // With allowNew, Enter should add the typed text unless a candidate is exactly that text.
        return allowNew ? results.findIndex((candidate) => candidate.label.toLowerCase() === text || candidate.value.toLowerCase() === text) : 0;
    }

    /**
     * Show new results, choosing the active option, and announce how many match.
     * @param {{value: string, label: string}[]} matches the matching candidates
     * @param {string} query the typed text
     * @param {'auto'|'first'|'last'|'none'} intent how the list was opened
     */
    function settle(matches, query, intent) {
        state = 'idle';
        more = Math.max(0, matches.length - limit);
        results = matches.slice(0, limit);
        active = activeFor(query, intent);
        const reason = renderList();
        say([results.length ? messages.count(matches.length) : reason ? '' : messages.empty, reason].filter(Boolean).join(' '));
    }

    /**
     * Find the candidates for the typed text and open the list.
     * @param {'auto'|'first'|'last'|'none'} intent how the list was opened
     */
    function update(intent) {
        const query = input.value;
        show();
        if (typeof source !== 'function') {
            answered = source;
            settle(matching(source, query), query, intent);
            place();
            return;
        }
        // A new query overtakes the running lookup at once, so a late answer never shows while this one waits.
        view.clearTimeout(timer);
        controller?.abort();
        controller = null;
        lookup += 1;
        state = 'loading';
        results = [];
        answered = [];
        active = -1;
        renderList();
        place();
        timer = view.setTimeout(() => {
            controller = new AbortController();
            const current = (lookup += 1);
            const { signal } = controller;
            Promise.resolve()
                .then(() => source(query, { signal }))
                .then((list) => {
                    if (current !== lookup || destroyed) {
                        return;
                    }
                    const candidates = (list ?? []).map(normalize);
                    for (const candidate of candidates) {
                        known.set(candidate.value, candidate.label);
                    }
                    answered = candidates;
                    settle(matching(candidates, query), query, intent);
                    place();
                }, () => {
                    if (current !== lookup || destroyed) {
                        return;
                    }
                    state = 'error';
                    results = [];
                    active = -1;
                    renderList();
                    place();
                    say(messages.error);
                });
        }, delay);
    }

    /** Fire the field's change event after the user changed the chosen values. */
    function changed() {
        element.dispatchEvent(new Event('change', { bubbles: true }));
        // A shown error belongs to the old values, so check again; a clean field stays quiet until it is left.
        if (field.error) {
            field.validate();
        }
    }

    /**
     * Remember a value outside the candidate array, so it is offered again after removal.
     * @param {string} value the value
     */
    function keep(value) {
        if (!extras.includes(value) && !(Array.isArray(source) && source.some((candidate) => candidate.value === value))) {
            extras.push(value);
        }
    }

    /**
     * Create a chip button.
     * @param {string} className the button class
     * @param {string} text the accessible name
     * @param {string} glyph the icon name
     * @returns {HTMLButtonElement} the button
     */
    function chipButton(className, text, glyph) {
        const button = make('button', className);
        button.type = 'button';
        button.disabled = disabled;
        button.setAttribute('aria-label', text);
        button.append(createIcon(doc, glyph));
        return button;
    }

    /**
     * Create a Move up or Move down button; at its end of the list it is disabled, and its title and description say why.
     * @param {'up'|'down'} direction the move direction
     * @param {string} text the chip label
     * @param {boolean} atEnd whether the chip is already first, for up, or last, for down
     * @returns {HTMLButtonElement} the button
     */
    function moveButton(direction, text, atEnd) {
        const button = chipButton('chip-combo__move', messages[direction](text), `chevron-${direction}`);
        button.dataset.chipComboMove = direction;
        button.disabled = disabled || atEnd;
        if (atEnd && !disabled) {
            const reason = messages[direction === 'up' ? 'first' : 'last'](text);
            button.title = reason;
            button.setAttribute('aria-description', reason);
        }
        return button;
    }

    /** Draw the chips and the hidden form inputs in value order. */
    function renderChips() {
        chips.replaceChildren(...values.map((value, index) => {
            const text = labelFor(value);
            const chip = make('li', readOnly ? 'chip chip-combo__chip' : 'chip chip--removable chip-combo__chip');
            chip.dataset.value = value;
            chip.append(breakable(make('span', 'chip-combo__chip-label'), text));
            if (!readOnly) {
                const actions = make('span', 'chip-combo__chip-actions');
                if (reorderable) {
                    actions.append(moveButton('up', text, index === 0), moveButton('down', text, index === values.length - 1));
                    if (!disabled) {
                        chip.draggable = true;
                        chip.setAttribute('draggable', 'true');
                    }
                }
                const remove = chipButton('chip__remove', messages.remove(text), 'close');
                remove.dataset.chipComboRemove = '';
                actions.append(remove);
                chip.append(actions);
            }
            return chip;
        }));
        none.hidden = !(readOnly && values.length === 0);
        for (const old of element.querySelectorAll(':scope > input[type="hidden"]')) {
            old.remove();
        }
        if (name) {
            element.append(...values.map((value) => {
                const hidden = make('input');
                hidden.type = 'hidden';
                hidden.name = name;
                hidden.value = value;
                hidden.disabled = disabled;
                return hidden;
            }));
        }
    }

    /**
     * Add a candidate as the last chip, clear the text, and close the list.
     * @param {{value: string, label: string}} candidate the candidate
     */
    function add(candidate) {
        if (values.includes(candidate.value)) {
            return;
        }
        known.set(candidate.value, candidate.label);
        keep(candidate.value);
        values = [...values, candidate.value];
        input.value = '';
        close();
        renderChips();
        say(messages.added(candidate.label));
        changed();
    }

    /**
     * Remove the chip at an index.
     * @param {number} index the chip index
     * @param {boolean} fromButton whether its remove button was pressed, which moves focus to a neighbor
     */
    function remove(index, fromButton) {
        const value = values[index];
        values = values.filter((_, at) => at !== index);
        renderChips();
        if (fromButton) {
            const neighbor = chips.children[index] ?? chips.children[index - 1];
            (neighbor?.querySelector('[data-chip-combo-remove]') ?? input).focus();
        }
        say(messages.removed(labelFor(value)));
        changed();
    }

    /**
     * Move a chip to another position and announce it.
     * @param {number} from the chip index
     * @param {number} to the new index
     * @param {'up'|'down'} [direction] the pressed move button, which keeps focus when it is still enabled
     */
    function move(from, to, direction) {
        if (to < 0 || to >= values.length || to === from) {
            return;
        }
        const next = [...values];
        const [value] = next.splice(from, 1);
        next.splice(to, 0, value);
        values = next;
        renderChips();
        if (direction) {
            const chip = chips.children[to];
            const same = chip.querySelector(`[data-chip-combo-move="${direction}"]`);
            (same.disabled ? chip.querySelector(`[data-chip-combo-move="${direction === 'down' ? 'up' : 'down'}"]`) : same).focus();
        }
        say(messages.moved(labelFor(value), to + 1, values.length));
        changed();
    }

    /** Show and announce why the typed text cannot be chosen, opening the list when it is closed. */
    function refuse() {
        if (!isOpen) {
            update('none');
            return;
        }
        const reason = renderList();
        place();
        if (reason) {
            say(reason);
        }
    }

    const onInput = () => {
        if (editable()) {
            update('auto');
        }
    };

    const onKeydown = (event) => {
        if (!editable()) {
            return;
        }
        const text = input.value.trim();
        switch (event.key) {
            case 'ArrowDown':
            case 'ArrowUp': {
                event.preventDefault();
                const down = event.key === 'ArrowDown';
                if (event.altKey) {
                    if (down && !isOpen) {
                        update('none');
                    }
                    else if (!down) {
                        close();
                    }
                }
                else if (!isOpen) {
                    update(down ? 'first' : 'last');
                }
                else if (results.length > 0) {
                    active = down ? (active + 1) % results.length : (active <= 0 ? results.length : active) - 1;
                    renderList();
                }
                break;
            }
            case 'Enter':
                if (isOpen && active >= 0) {
                    event.preventDefault();
                    add(results[active]);
                }
                else if (text) {
                    event.preventDefault();
                    if (refusal(text)) {
                        refuse();
                    }
                    else if (allowNew && state !== 'loading') {
                        add({ value: text, label: labelFor(text) });
                    }
                }
                else if (isOpen) {
                    event.preventDefault();
                    close();
                }
                break;
            case 'Escape':
                if (isOpen) {
                    event.preventDefault();
                    close();
                }
                else if (input.value) {
                    // Clearing directly, not through an input event, keeps the list closed and silent.
                    event.preventDefault();
                    input.value = '';
                    if (field.error) {
                        field.validate();
                    }
                }
                break;
            case 'Tab':
                close();
                break;
            case 'Backspace':
                if (!input.value && values.length > 0) {
                    event.preventDefault();
                    remove(values.length - 1, false);
                }
                break;
            default:
                break;
        }
    };

    // An option press must not blur the input, so the list stays open until the click adds the option.
    const onListPress = (event) => event.preventDefault();
    const onListClick = (event) => {
        const option = event.target.closest('[role="option"]');
        if (option && editable()) {
            add(results[Number(option.dataset.index)]);
            input.focus();
        }
    };
    const onChipClick = (event) => {
        const button = event.target.closest('button');
        if (!button || button.disabled || !editable()) {
            return;
        }
        const index = [...chips.children].indexOf(button.closest('.chip-combo__chip'));
        if (button.hasAttribute('data-chip-combo-remove')) {
            remove(index, true);
        }
        else if (button.dataset.chipComboMove) {
            const direction = button.dataset.chipComboMove;
            move(index, index + (direction === 'down' ? 1 : -1), direction);
        }
    };
    const chipIndex = (event) => [...chips.children].indexOf(event.target.closest?.('.chip-combo__chip'));
    const onDragStart = (event) => {
        dragged = chipIndex(event);
        if (dragged < 0 || !editable()) {
            return;
        }
        event.dataTransfer?.setData('text/plain', values[dragged]);
        if (event.dataTransfer) {
            event.dataTransfer.effectAllowed = 'move';
        }
    };
    const onDragOver = (event) => {
        if (dragged >= 0 && chipIndex(event) >= 0) {
            event.preventDefault();
            if (event.dataTransfer) {
                event.dataTransfer.dropEffect = 'move';
            }
        }
    };
    // A dropped chip takes the place of the chip it lands on.
    const onDrop = (event) => {
        const to = chipIndex(event);
        if (dragged >= 0 && to >= 0) {
            event.preventDefault();
            move(dragged, to);
        }
        dragged = -1;
    };
    const onDragEnd = () => {
        dragged = -1;
    };
    // Clicking or tapping a closed input opens the full list without activating an option, so touch users see every choice.
    const onInputClick = () => {
        if (editable() && !isOpen) {
            update('none');
        }
    };
    // The native change of the text input is no change of the chosen values, so the field keeps it inside.
    const onNativeChange = (event) => event.stopPropagation();

    const listeners = [
        [input, 'click', onInputClick], [input, 'input', onInput], [input, 'keydown', onKeydown], [input, 'focusout', close],
        [input, 'change', onNativeChange],
        [listbox, 'mousedown', onListPress], [listbox, 'click', onListClick], [chips, 'click', onChipClick],
        [chips, 'dragstart', onDragStart], [chips, 'dragover', onDragOver], [chips, 'drop', onDrop], [chips, 'dragend', onDragEnd]
    ];
    for (const [target, type, listener] of listeners) {
        target.addEventListener(type, listener);
    }

    /**
     * Replace the candidates.
     * @param {Array<string|{value: string, label?: string}>|Function} choices the candidates, or a lookup of them
     */
    function setChoices(choices) {
        source = typeof choices === 'function' ? choices : (choices ?? []).map(normalize);
        if (Array.isArray(source)) {
            for (const candidate of source) {
                known.set(candidate.value, candidate.label);
            }
            extras = extras.filter((value) => !source.some((candidate) => candidate.value === value));
        }
        if (isOpen) {
            update('auto');
        }
    }

    /**
     * Replace the chosen values without firing change.
     * @param {string[]} next the values, in chip order
     */
    function set(next) {
        values = [...new Set((next ?? []).map(String))];
        values.forEach(keep);
        renderChips();
    }

    /**
     * Show the input or only the chips.
     * @param {boolean} flag whether the field is read-only
     */
    function setReadOnly(flag) {
        readOnly = Boolean(flag);
        close();
        input.hidden = readOnly;
        renderChips();
    }

    /**
     * Enable or disable the input, the chip buttons, and the form inputs.
     * @param {boolean} flag whether the field is disabled
     */
    function setDisabled(flag) {
        disabled = Boolean(flag);
        close();
        input.disabled = disabled;
        renderChips();
    }

    setChoices(options.choices);
    input.hidden = readOnly;
    input.disabled = disabled;
    set(options.value);

    return {
        element,
        control: input,
        get error() {
            return field.error;
        },

        /**
         * Read the chosen values, with the error that blocks them, if any; the screen does not change.
         * @returns {{value: string[], error?: string}} the values in chip order, and the error
         */
        get() {
            const message = problem(true);
            return message ? { value: [...values], error: message } : { value: [...values] };
        },
        set, setChoices, setReadOnly, setDisabled, close,
        setError: field.setError,
        validate: field.validate,
        clear: field.clear,

        /** Close the list and remove the listeners; the markup keeps its current state. */
        destroy() {
            close();
            destroyed = true;
            for (const [target, type, listener] of listeners) {
                target.removeEventListener(type, listener);
            }
            field.destroy();
        }
    };
}
