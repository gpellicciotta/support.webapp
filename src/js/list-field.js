/**
 * List field: edits a list setting one item at a time, promoted from modernize.server's profile view (commit `ba7a8ae9`).
 *
 * The add row comes first, a text input or a select of choices with a secondary `Add` button, then one sunken row
 * per item in insertion order, each ending in a remove button. Enter adds; a blank input keeps `Add` disabled;
 * a duplicate, as `keyOf` decides, or an item `validate` refuses shows an error line under the add row.
 * The opt-in `reorderable` mode gives each row Move up and Move down buttons; moves keep focus and are announced.
 * An empty list shows a muted empty line. Escape restores the add input to its value on focus, with its error.
 * `get()` returns `{value}` with a string array, the shape of a JSON list setting, plus `error` while text is left unadded.
 * The editor dispatches one bubbling `change` per add, remove, or move; the add row's own events stop at the editor.
 */

import { announce } from './live-region.js';
import { addButton, breakable, buildShell, contain, iconButton, make, restoreOnEscape, showError } from './editor-parts.js';

const DEFAULT_MESSAGES = {
    add: 'Add',
    addLabel: (itemName) => `Add ${itemName}`,
    newItem: (itemName) => `New ${itemName}`,
    remove: (item) => `Remove ${item}`,
    up: (item) => `Move ${item} up`,
    down: (item) => `Move ${item} down`,
    moved: (item, position, total) => `${item} moved to ${position} of ${total}.`,
    duplicate: (item) => `“${item}” is already in the list.`,
    pending: (itemName) => `Add or clear the new ${itemName}.`
};
let instances = 0;

/**
 * Create a list field.
 * @param {Document} doc the document
 * @param {object} options list field options
 * @param {string} [options.label] the label text; without it, only the editor is built, named by `labelledBy`
 * @param {string} [options.labelledBy] the ids naming an editor built without a label, such as a table name cell
 * @param {string} [options.describedBy] the ids describing an editor built without a label
 * @param {string} [options.id] the id prefix; a unique `list-field-{{n}}` by default
 * @param {string} [options.name] the form name of a hidden input holding the JSON value
 * @param {string} [options.hint] hint text below the editor
 * @param {string} [options.help] help text behind a help toggle
 * @param {string} [options.helpLabel] accessible name of the help toggle; "Help for {{label}}" by default
 * @param {string} [options.itemName] the noun for one item, such as "project root"; "item" by default
 * @param {string} [options.itemsLabel] the accessible name of the items list; the label by default
 * @param {string} [options.placeholder] the add input placeholder, or the first option of the choices select
 * @param {string} [options.empty] the muted line of an empty list; "None" by default
 * @param {string[]} [options.choices] offer these items in a select instead of a text input
 * @param {(item: string) => string} [options.keyOf] the comparison key of an item; the item itself by default
 * @param {(item: string) => (string|null|undefined)} [options.validate] returns why an item cannot be added
 * @param {boolean} [options.reorderable] give each item Move up and Move down buttons
 * @param {boolean} [options.readOnly] show the items only
 * @param {string[]} [options.value] the initial items
 * @param {Partial<typeof DEFAULT_MESSAGES>} [options.messages] texts that replace the English defaults
 * @param {(message: string) => void} [options.announce] reads a message aloud; a shared live region by default
 * @returns {{element: HTMLElement, editor: HTMLElement, control: HTMLInputElement|HTMLSelectElement|null,
 *   get: () => {value: string[], error?: string}, set: (value: string[]) => void,
 *   report: () => (HTMLElement|null), destroy: () => void}} the controller
 */
export function createListField(doc, options = {}) {
    const id = options.id ?? `list-field-${(instances += 1)}`;
    const messages = { ...DEFAULT_MESSAGES, ...options.messages };
    const say = options.announce ?? ((message) => announce(doc, message));
    const keyOf = options.keyOf ?? ((item) => item);
    const itemName = options.itemName ?? 'item';
    const readOnly = Boolean(options.readOnly);
    const reorderable = Boolean(options.reorderable) && !readOnly;
    const choices = options.choices ? options.choices.map(String) : null;
    const known = [...(choices ?? [])];
    let items = [];
    let destroyed = false;
    const live = () => !destroyed;

    const shell = buildShell(doc, reorderable ? 'list-field list-field--reorderable' : 'list-field', { ...options, id });
    const { element, editor, hidden } = shell;
    const list = make(doc, 'ul', 'list-field__items');
    list.setAttribute('role', 'list');
    list.setAttribute('aria-label', options.itemsLabel ?? options.label ?? itemName);
    const emptyLine = make(doc, 'p', 'list-field__empty', options.empty ?? 'None');

    let input = null;
    let add = null;
    let addError = null;
    if (!readOnly) {
        input = make(doc, choices ? 'select' : 'input', 'field__control list-field__input');
        input.id = `${id}-add`;
        input.setAttribute('aria-label', messages.newItem(itemName));
        input.setAttribute('aria-describedby', `${id}-add-error`);
        if (!choices) {
            input.type = 'text';
            input.autocomplete = 'off';
            input.spellcheck = false;
            input.placeholder = options.placeholder ?? '';
        }
        add = addButton(doc, 'list-field__add-button', messages.add, messages.addLabel(itemName));
        addError = make(doc, 'p', 'field__error list-field__error');
        addError.id = `${id}-add-error`;
        addError.hidden = true;
        const addRow = make(doc, 'div', 'list-field__add');
        addRow.append(input, add);
        editor.append(addRow, addError);
        contain(editor, addRow);
    }
    editor.append(list, emptyLine);
    if (hidden) {
        editor.append(hidden);
    }

    const pending = () => (input ? input.value.trim() : '');
    let rebase = () => {};
    // The error shown now, and the one shown when the add input took focus, which Escape brings back.
    let shown = '';
    let shownDuplicate = false;
    let shownOnFocus = '';
    let shownOnFocusDuplicate = false;
    const isDuplicate = (item) => Boolean(item) && items.some((other) => keyOf(other) === keyOf(item));

    /**
     * Show or clear the add error.
     * @param {string} message the error, or an empty string
     * @param {boolean} [duplicate] whether it reports a duplicate, which a remove can make stale
     */
    function flag(message, duplicate = false) {
        if (!addError) {
            return;
        }
        shown = message;
        shownDuplicate = Boolean(message) && duplicate;
        showError(addError, input, message, 'list-field__error-text');
    }

    /** Clear a duplicate error, shown now or remembered for Escape, once the pending text is no longer a duplicate. */
    function clearStaleDuplicate() {
        if (shownDuplicate && !isDuplicate(pending())) {
            flag('');
        }
        if (shownOnFocusDuplicate && !isDuplicate(pending())) {
            shownOnFocus = '';
            shownOnFocusDuplicate = false;
        }
    }

    /** Dispatch the editor's change event. */
    function changed() {
        editor.dispatchEvent(new Event('change', { bubbles: true }));
    }

    /**
     * Swap two neighboring items, keep focus on the pressed button in the moved row, or on its other move button
     * once the pressed one is disabled, and announce the new position.
     * @param {number} index the item index
     * @param {'up'|'down'} direction the move direction
     */
    function move(index, direction) {
        const to = direction === 'up' ? index - 1 : index + 1;
        if (to < 0 || to >= items.length) {
            return;
        }
        const moved = [...items];
        [moved[index], moved[to]] = [moved[to], moved[index]];
        items = moved;
        render();
        const row = list.children[to];
        const same = row.querySelector(`[data-list-field-move="${direction}"]`);
        (same.disabled ? row.querySelector(`[data-list-field-move="${direction === 'up' ? 'down' : 'up'}"]`) : same).focus();
        say(messages.moved(items[to], to + 1, items.length));
        changed();
    }

    /**
     * Draw the items, the empty line, the free choices, and the hidden input.
     * @param {number} [focusIndex] focus this row's remove button afterwards, or the add input when it is gone
     */
    function render(focusIndex) {
        list.replaceChildren(...items.map((item, index) => {
            const row = make(doc, 'li', 'list-field__item');
            row.append(breakable(make(doc, 'span', 'list-field__text'), item));
            if (readOnly) {
                return row;
            }
            const actions = make(doc, 'span', 'list-field__actions');
            if (reorderable) {
                for (const [direction, disabled] of [['up', index === 0], ['down', index === items.length - 1]]) {
                    const button = iconButton(doc, 'list-field__move', direction === 'up' ? 'chevron-up' : 'chevron-down', messages[direction](item));
                    button.dataset.listFieldMove = direction;
                    button.disabled = disabled;
                    button.addEventListener('click', () => {
                        if (live()) {
                            move(index, direction);
                        }
                    });
                    actions.append(button);
                }
            }
            const remove = iconButton(doc, 'list-field__remove', 'close', messages.remove(item));
            remove.dataset.listFieldRemove = '';
            remove.addEventListener('click', () => {
                if (!live()) {
                    return;
                }
                items = items.filter((_, at) => at !== index);
                clearStaleDuplicate();
                render(Math.min(index, items.length - 1));
                changed();
            });
            actions.append(remove);
            row.append(actions);
            return row;
        }));
        emptyLine.hidden = items.length > 0;
        if (choices && input) {
            const free = known.filter((choice) => !items.some((item) => keyOf(item) === keyOf(choice)));
            const first = make(doc, 'option', '', options.placeholder ?? '');
            first.value = '';
            input.replaceChildren(first, ...free.map((choice) => {
                const option = make(doc, 'option', '', choice);
                option.value = choice;
                return option;
            }));
            input.disabled = free.length === 0;
        }
        if (add) {
            add.disabled = !pending();
        }
        if (hidden) {
            hidden.value = JSON.stringify(items);
        }
        if (focusIndex !== undefined) {
            (list.querySelectorAll('[data-list-field-remove]')[focusIndex] ?? input)?.focus();
        }
    }

    /** Add the pending item, or show why it cannot be added. */
    function addItem() {
        const item = pending();
        if (!item) {
            return;
        }
        const duplicate = isDuplicate(item);
        const problem = duplicate ? messages.duplicate(item) : (options.validate?.(item) || '');
        flag(problem, duplicate);
        if (problem) {
            return;
        }
        items = [...items, item];
        input.value = '';
        shownOnFocus = '';
        shownOnFocusDuplicate = false;
        rebase();
        render();
        input.focus();
        changed();
    }

    if (input) {
        input.addEventListener(choices ? 'change' : 'input', () => {
            if (!live()) {
                return;
            }
            add.disabled = !pending();
            flag('');
        });
        input.addEventListener('focus', () => {
            shownOnFocus = shown;
            shownOnFocusDuplicate = shownDuplicate;
        });
        if (!choices) {
            input.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' && live()) {
                    event.preventDefault();
                    addItem();
                }
            });
            rebase = restoreOnEscape(input, () => {
                add.disabled = !pending();
                const keep = Boolean(pending()) && (!shownOnFocusDuplicate || isDuplicate(pending()));
                flag(keep ? shownOnFocus : '', keep && shownOnFocusDuplicate);
            }, live);
        }
        add.addEventListener('click', () => {
            if (live()) {
                addItem();
            }
        });
    }

    /**
     * Replace the items; stored items outside the choices join them, so a removed one can be added back.
     * @param {string[]} value the items
     */
    function set(value) {
        items = Array.isArray(value) ? value.map(String) : [];
        for (const item of items) {
            if (!known.some((choice) => keyOf(choice) === keyOf(item))) {
                known.push(item);
            }
        }
        clearStaleDuplicate();
        render();
    }

    set(options.value);

    return {
        element, editor, control: input,

        /**
         * Return the items, plus an error while the add input holds text.
         * @returns {{value: string[], error?: string}} the value
         */
        get() {
            return pending() ? { value: [...items], error: messages.pending(itemName) } : { value: [...items] };
        },
        set,

        /**
         * Show the error of text left in the add input.
         * @returns {HTMLElement|null} the add input while it holds text, or null
         */
        report() {
            flag(pending() ? messages.pending(itemName) : '');
            return pending() ? input : null;
        },

        /** Stop reacting to edits; the markup keeps its current state. */
        destroy() {
            destroyed = true;
            shell.destroy();
        }
    };
}
