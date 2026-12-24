/**
 * Map field: edits a per-key setting as rows of a key select and a value input, promoted from modernize.server's
 * profile view (commit `ba7a8ae9`).
 *
 * Each row has a key select, a value input, optional note and error lines, and a remove button last.
 * Each select lists its own key plus the keys no other row uses, so duplicate keys cannot be chosen;
 * two stored rows for one key, as `keyOf` decides, raise a row error. `Add` at the field end appends the first unused key,
 * prefilled by `defaultValue`, and focuses its select. `keyOf` names the key a stored spelling means, such as an alias;
 * a row keeps its stored spelling, with a note, until its key changes. An unknown stored key keeps its own option and note.
 * Rows the user touched are checked with `validate`; untouched stored rows are left to the server, whose errors
 * `setError(key, message)` shows on the key's row. Escape restores a value input, and its error state, from focus.
 * `get()` returns `{value}` with an object in stored key order, the shape of a JSON map setting, plus `error` while a row is invalid.
 * The editor dispatches one bubbling `change` per add, remove, or key change; value inputs report their own events.
 */

import { addButton, breakable, buildShell, contain, iconButton, make, restoreOnEscape, showError } from './editor-parts.js';

const DEFAULT_MESSAGES = {
    add: 'Add',
    addLabel: (keyName) => `Add ${keyName}`,
    key: (keyLabel, position) => `${keyLabel} ${position}`,
    value: (valueLabel, key) => `${valueLabel} for ${key}`,
    remove: (key) => `Remove ${key}`,
    duplicate: (key) => `Another row already sets ${key}.`,
    blank: (valueName, key) => `Enter ${valueName} for ${key}.`,
    storedCase: (stored) => `Stored as ${stored}.`,
    storedAlias: (stored, key) => `Stored as ${stored}, a name of ${key}.`,
    unknown: (key, keyName, readOnly) => `${key} is not a known ${keyName}; its value is kept${readOnly ? '' : ' until you remove it'}.`
};
let instances = 0;

/**
 * Create a map field.
 * @param {Document} doc the document
 * @param {object} options map field options
 * @param {string[]} options.keys the keys a row may set, in select order
 * @param {string} [options.label] the label text; without it, only the editor is built, named by `labelledBy`
 * @param {string} [options.labelledBy] the ids naming an editor built without a label, such as a table name cell
 * @param {string} [options.describedBy] the ids describing an editor built without a label
 * @param {string} [options.id] the id prefix; a unique `map-field-{{n}}` by default
 * @param {string} [options.name] the form name of a hidden input holding the JSON value
 * @param {string} [options.hint] hint text below the editor
 * @param {string} [options.help] help text behind a help toggle
 * @param {string} [options.helpLabel] accessible name of the help toggle; "Help for {{label}}" by default
 * @param {string} [options.rowsLabel] the accessible name of the rows list; the label by default
 * @param {string} [options.keyName] the noun for one key, such as "agent"; "key" by default
 * @param {string} [options.keyLabel] the key select's name before its row number, such as "Agent"; "Key" by default
 * @param {string} [options.valueLabel] the value input's name before its key, such as "Model"; "Value" by default
 * @param {string} [options.valueName] the value noun in the blank error, such as "a model"; "a value" by default
 * @param {string} [options.placeholder] the value input placeholder
 * @param {string} [options.empty] the muted line of an empty map; "None" by default
 * @param {(key: string) => string} [options.keyOf] the key a stored spelling means; the spelling itself by default
 * @param {(key: string) => string} [options.defaultValue] the value of a row that `Add` appends
 * @param {(key: string) => string[]} [options.suggest] value suggestions for a key, offered in a datalist
 * @param {(value: string) => (string|null|undefined)} [options.validate] returns why a trimmed value is refused
 * @param {(key: string, readOnly: boolean) => string} [options.unknownNote] the note of a stored key outside `keys`
 * @param {boolean} [options.readOnly] show the rows as text only
 * @param {Object<string, string>} [options.value] the initial map
 * @param {Partial<typeof DEFAULT_MESSAGES>} [options.messages] texts that replace the English defaults
 * @returns {{element: HTMLElement, editor: HTMLElement, get: () => {value: Object<string, string>, error?: string},
 *   set: (value: Object<string, string>) => void, report: () => (HTMLElement|null),
 *   setError: (key: string, message: string) => (HTMLInputElement|null), destroy: () => void}} the controller
 */
export function createMapField(doc, options) {
    const id = options.id ?? `map-field-${(instances += 1)}`;
    const messages = { ...DEFAULT_MESSAGES, ...options.messages };
    const keys = options.keys.map(String);
    const keyOf = options.keyOf ?? ((key) => key);
    const keyName = options.keyName ?? 'key';
    const keyLabel = options.keyLabel ?? 'Key';
    const valueLabel = options.valueLabel ?? 'Value';
    const valueName = options.valueName ?? 'a value';
    const unknownNote = options.unknownNote ?? ((key, locked) => messages.unknown(key, keyName, locked));
    const readOnly = Boolean(options.readOnly);
    let rows = [];
    let storedOrder = [];
    let destroyed = false;
    const live = () => !destroyed;

    const shell = buildShell(doc, readOnly ? 'map-field map-field--read-only' : 'map-field', { ...options, id });
    const { element, editor, hidden } = shell;
    const list = make(doc, 'ul', 'map-field__rows');
    list.setAttribute('role', 'list');
    list.setAttribute('aria-label', options.rowsLabel ?? options.label ?? keyName);
    const emptyLine = make(doc, 'p', 'map-field__empty', options.empty ?? 'None');
    editor.append(list, emptyLine);
    const add = readOnly ? null : addButton(doc, 'map-field__add', messages.add, messages.addLabel(keyName));
    if (add) {
        editor.append(add);
    }
    if (hidden) {
        editor.append(hidden);
    }

    /**
     * Return a row's problem: a duplicate key, a blank or refused touched value, or a server error.
     * @param {object} row the row
     * @returns {string} the message, or an empty string
     */
    function problem(row) {
        const canonical = keyOf(row.key);
        const index = rows.indexOf(row);
        if (rows.some((other, at) => at < index && keyOf(other.key) === canonical)) {
            return messages.duplicate(canonical);
        }
        if (row.touched) {
            if (!row.value.trim()) {
                return messages.blank(valueName, canonical);
            }
            const refused = options.validate?.(row.value.trim());
            if (refused) {
                return refused;
            }
        }
        return row.serverError || '';
    }

    /**
     * Return the problem a row shows: once reported, committed, or refused by the server; duplicate keys show at once.
     * @param {object} row the row
     * @returns {string} the message, or an empty string
     */
    function shownProblem(row) {
        const message = problem(row);
        const canonical = keyOf(row.key);
        return row.shown || row.serverError || message === messages.duplicate(canonical) ? message : '';
    }

    /**
     * Return a row's note: an unknown key, or a stored spelling other than its canonical key.
     * @param {object} row the row
     * @returns {string} the note, or an empty string
     */
    function note(row) {
        const canonical = keyOf(row.key);
        if (!keys.includes(canonical)) {
            return unknownNote(row.key, readOnly);
        }
        if (canonical === row.key) {
            return '';
        }
        return canonical.toLowerCase() === row.key.toLowerCase() ? messages.storedCase(row.key) : messages.storedAlias(row.key, canonical);
    }

    /**
     * Read the map in stored key order, new keys after it, with any first row problem.
     * @returns {{value: Object<string, string>, error?: string}} the value
     */
    function read() {
        const position = (row) => {
            const at = storedOrder.indexOf(keyOf(row.key));
            return at < 0 ? Infinity : at;
        };
        const ordered = [...rows].sort((a, b) => position(a) - position(b) || rows.indexOf(a) - rows.indexOf(b));
        const invalid = rows.find((row) => problem(row));
        const value = Object.fromEntries(ordered.map((row) => [row.key, row.value.trim()]));
        return invalid ? { value, error: problem(invalid) } : { value };
    }

    /** Copy the value into the hidden input. */
    function sync() {
        if (hidden) {
            hidden.value = JSON.stringify(read().value);
        }
    }

    /** Sync the hidden input and dispatch the editor's change event. */
    function changed() {
        sync();
        editor.dispatchEvent(new Event('change', { bubbles: true }));
    }

    /**
     * Build a row's key: text when read-only, otherwise a select of its own key and the keys no other row uses.
     * @param {object} row the row
     * @param {number} index the row index
     * @returns {HTMLElement} the key part
     */
    function keyPart(row, index) {
        const canonical = keyOf(row.key);
        if (readOnly) {
            return breakable(make(doc, 'span', 'map-field__key map-field__key-text'), canonical);
        }
        const select = make(doc, 'select', 'field__control map-field__key');
        select.setAttribute('aria-label', messages.key(keyLabel, index + 1));
        const taken = rows.filter((other) => other !== row).map((other) => keyOf(other.key));
        const offered = keys.filter((choice) => choice === canonical || !taken.includes(choice));
        if (!keys.includes(canonical)) {
            offered.unshift(row.key);
        }
        for (const choice of offered) {
            const option = make(doc, 'option', '', choice);
            option.value = choice;
            select.append(option);
        }
        select.value = keys.includes(canonical) ? canonical : row.key;
        contain(select, select);
        select.addEventListener('change', () => {
            if (!live() || keyOf(select.value) === keyOf(row.key)) {
                return;
            }
            row.key = select.value;
            row.serverError = '';
            render({ index, part: '.map-field__key' });
            changed();
        });
        return select;
    }

    /**
     * Build a row's value input, wired for validation and Escape, or read-only text with a hidden value label.
     * @param {object} row the row
     * @param {number} index the row index
     * @param {HTMLElement} error the row's error line
     * @param {string} describedBy the ids describing the input
     * @returns {HTMLElement[]} the value part, and a datalist of suggestions when the key has some
     */
    function valuePart(row, index, error, describedBy) {
        const canonical = keyOf(row.key);
        if (readOnly) {
            const text = make(doc, 'span', 'map-field__value map-field__value-text');
            text.append(make(doc, 'span', 'visually-hidden', `${valueLabel}: `));
            return [breakable(text, row.value)];
        }
        const input = make(doc, 'input', 'field__control map-field__value');
        input.type = 'text';
        input.autocomplete = 'off';
        input.spellcheck = false;
        input.placeholder = options.placeholder ?? '';
        input.setAttribute('aria-label', messages.value(valueLabel, canonical));
        input.setAttribute('aria-describedby', describedBy);
        input.value = row.value;
        if (row.committed === undefined) {
            row.committed = row.value;
        }
        const parts = [input];
        const suggestions = options.suggest?.(canonical) ?? [];
        if (suggestions.length) {
            const datalist = make(doc, 'datalist');
            datalist.id = `${id}-row-${index}-suggestions`;
            datalist.append(...suggestions.map((text) => {
                const option = make(doc, 'option');
                option.value = text;
                return option;
            }));
            input.setAttribute('list', datalist.id);
            parts.push(datalist);
        }
        input.addEventListener('input', () => {
            if (!live()) {
                return;
            }
            row.value = input.value;
            row.touched = true;
            row.serverError = '';
            if (!error.hidden) {
                showError(error, input, problem(row), 'map-field__error-text');
            }
            sync();
        });
        input.addEventListener('change', () => {
            if (!live()) {
                return;
            }
            row.committed = row.value;
            row.shown = true;
            showError(error, input, problem(row), 'map-field__error-text');
        });
        // Escape also brings back the row state on focus, so a restored invalid value keeps its error.
        let onFocus = { touched: row.touched, serverError: row.serverError };
        input.addEventListener('focus', () => {
            onFocus = { touched: row.touched, serverError: row.serverError };
        });
        restoreOnEscape(input, () => {
            row.value = input.value;
            row.touched = onFocus.touched;
            row.serverError = onFocus.serverError;
            showError(error, input, shownProblem(row), 'map-field__error-text');
            if (row.value !== row.committed) {
                row.committed = row.value;
                changed();
            }
            else {
                // Typing already updated the form data; the restored value takes it back without a form change.
                sync();
                editor.dispatchEvent(new Event('input', { bubbles: true }));
            }
        }, live);
        return parts;
    }

    /**
     * Draw the rows, the empty line, and Add's state.
     * @param {{index?: number, part?: string, add?: boolean}} [focus] what to focus afterwards
     */
    function render(focus) {
        list.replaceChildren(...rows.map((row, index) => {
            const item = make(doc, 'li', 'map-field__row');
            const error = make(doc, 'p', 'field__error map-field__error');
            error.id = `${id}-row-${index}-error`;
            error.hidden = true;
            const noteText = note(row);
            let noteLine = null;
            if (noteText) {
                noteLine = breakable(make(doc, 'p', 'field__hint map-field__note'), noteText);
                noteLine.id = `${id}-row-${index}-note`;
            }
            const value = valuePart(row, index, error, noteLine ? `${noteLine.id} ${error.id}` : error.id);
            showError(error, readOnly ? null : value[0], shownProblem(row), 'map-field__error-text');
            item.append(keyPart(row, index), ...value, ...(noteLine ? [noteLine] : []), error);
            if (!readOnly) {
                const remove = iconButton(doc, 'map-field__remove', 'close', messages.remove(keyOf(row.key)));
                remove.addEventListener('click', () => {
                    if (!live()) {
                        return;
                    }
                    rows = rows.filter((other) => other !== row);
                    render(rows.length ? { index: Math.min(index, rows.length - 1), part: '.map-field__remove' } : { add: true });
                    changed();
                });
                item.append(remove);
            }
            return item;
        }));
        emptyLine.hidden = rows.length > 0;
        if (add) {
            const used = rows.map((row) => keyOf(row.key));
            add.disabled = keys.every((key) => used.includes(key));
        }
        sync();
        if (focus) {
            const target = focus.add ? add : list.children[focus.index]?.querySelector(focus.part);
            target?.focus();
        }
    }

    add?.addEventListener('click', () => {
        if (!live()) {
            return;
        }
        const used = rows.map((row) => keyOf(row.key));
        const free = keys.find((key) => !used.includes(key));
        if (free !== undefined) {
            rows = [...rows, { key: free, value: options.defaultValue ? String(options.defaultValue(free)) : '', touched: true }];
            render({ index: rows.length - 1, part: '.map-field__key' });
            changed();
        }
    });

    /**
     * Replace the rows with a stored map, whose key order later reads keep.
     * @param {Object<string, string>} value the map
     */
    function set(value) {
        const entries = Object.entries(value && typeof value === 'object' && !Array.isArray(value) ? value : {});
        storedOrder = entries.map(([key]) => keyOf(key));
        rows = entries.map(([key, text]) => ({ key, value: String(text), touched: false }));
        render();
    }

    set(options.value);

    return {
        element, editor,
        get: read,
        set,

        /**
         * Show every row's problem.
         * @returns {HTMLElement|null} the first invalid value input, or null
         */
        report() {
            for (const row of rows) {
                row.shown = true;
            }
            render();
            return list.querySelector('[aria-invalid="true"]');
        },

        /**
         * Show a server error on a key's row.
         * @param {string} key the key, in any spelling `keyOf` resolves
         * @param {string} message the error
         * @returns {HTMLInputElement|null} the row's value input, or null without a row for the key
         */
        setError(key, message) {
            const index = rows.findIndex((row) => keyOf(row.key) === keyOf(key));
            if (index < 0) {
                return null;
            }
            rows[index].serverError = message;
            render();
            return list.children[index].querySelector('input.map-field__value');
        },

        /** Stop reacting to edits; the markup keeps its current state. */
        destroy() {
            destroyed = true;
            shell.destroy();
        }
    };
}
