/**
 * Shared parts of the list and map editor fields: the `.field` shell around an editor group, breakable text,
 * error lines, Escape restore, and event containment. The public modules are `list-field.js` and `map-field.js`.
 */

import { attachHelpToggle } from './field.js';
import { createIcon } from './icon.js';

/**
 * Build an element with a class and optional text.
 * @param {Document} doc the document
 * @param {string} tagName the tag
 * @param {string} [className] the classes
 * @param {string} [text] the text content
 * @returns {HTMLElement} the element
 */
export function make(doc, tagName, className, text) {
    const node = doc.createElement(tagName);
    if (className) {
        node.className = className;
    }
    if (text !== undefined) {
        node.textContent = text;
    }
    return node;
}

/**
 * Fill a node with text that may wrap after `/`, `:`, `=`, and `-`, and after `.` or `,` not followed by a digit.
 * Version numbers and decimals stay whole; a path or URL wraps between its parts before it breaks inside a name.
 * @param {HTMLElement} node the node to fill
 * @param {string} text the text
 * @returns {HTMLElement} the node
 */
export function breakable(node, text) {
    const doc = node.ownerDocument;
    String(text).split(/(?<=[/:=-])|(?<=[.,])(?!\d)/).forEach((part, at) => {
        node.append(...(at > 0 ? [doc.createElement('wbr'), part] : [part]));
    });
    return node;
}

/**
 * Show a message in an error line beside the alert icon, or empty and hide the line.
 * The message sits in its own span, so a long path wraps inside the line.
 * @param {HTMLElement} line the `.field__error` line
 * @param {HTMLElement|null} control the control the line describes, marked `aria-invalid` while it shows a message
 * @param {string} message the message, or an empty string
 * @param {string} textClass the class of the message span, such as `list-field__error-text`
 */
export function showError(line, control, message, textClass) {
    const doc = line.ownerDocument;
    line.replaceChildren(...(message ? [createIcon(doc, 'alert'), breakable(make(doc, 'span', textClass), message)] : []));
    line.hidden = !message;
    if (!control) {
        return;
    }
    if (message) {
        control.setAttribute('aria-invalid', 'true');
    }
    else {
        control.removeAttribute('aria-invalid');
    }
}

/**
 * Let Escape restore a text control to its value on focus.
 * @param {HTMLInputElement} input the control
 * @param {() => void} onRestore runs after a restore
 * @param {() => boolean} [active] whether the editor still reacts
 * @returns {() => void} rebases the value on focus to the current value, as after an add
 */
export function restoreOnEscape(input, onRestore, active = () => true) {
    let onFocus = input.value;
    input.addEventListener('focus', () => {
        onFocus = input.value;
    });
    input.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && active() && input.value !== onFocus) {
            event.preventDefault();
            input.value = onFocus;
            onRestore();
        }
    });
    return () => {
        onFocus = input.value;
    };
}

/**
 * Stop `input` and `change` events of inner controls at the editor, which reports its own change per edit.
 * @param {HTMLElement} editor the editor
 * @param {HTMLElement} control the control, or a container of controls
 */
export function contain(editor, control) {
    for (const type of ['input', 'change']) {
        editor.addEventListener(type, (event) => {
            if (control === event.target || control.contains(event.target)) {
                event.stopPropagation();
            }
        });
    }
}

/**
 * Build a secondary `Add` button with the plus icon.
 * @param {Document} doc the document
 * @param {string} className the class after the button classes
 * @param {string} text the visible text
 * @param {string} label the accessible name
 * @returns {HTMLButtonElement} the button
 */
export function addButton(doc, className, text, label) {
    const button = make(doc, 'button', `button button--secondary ${className}`);
    button.type = 'button';
    button.setAttribute('aria-label', label);
    button.append(createIcon(doc, 'plus'), text);
    return button;
}

/**
 * Build an icon button.
 * @param {Document} doc the document
 * @param {string} className the classes after `icon-button`
 * @param {string} icon the glyph name
 * @param {string} label the accessible name
 * @returns {HTMLButtonElement} the button
 */
export function iconButton(doc, className, icon, label) {
    const button = make(doc, 'button', `icon-button${className ? ` ${className}` : ''}`);
    button.type = 'button';
    button.setAttribute('aria-label', label);
    button.append(createIcon(doc, icon));
    return button;
}

/**
 * Build the editor group, and around it a `.field` with a label, an optional help toggle, and a hint when a label is given.
 * The group is named by the label and described by the hint and help; without a label, by `labelledBy` and `describedBy`.
 * A `name` adds a hidden input that holds the JSON value, so `FormData` carries it.
 * @param {Document} doc the document
 * @param {string} className the editor classes
 * @param {object} options the field options
 * @param {string} options.id the id prefix
 * @param {string} [options.label] the label text
 * @param {string} [options.help] help text behind a help toggle
 * @param {string} [options.helpLabel] accessible name of the help toggle; "Help for {{label}}" by default
 * @param {string} [options.hint] hint text below the editor
 * @param {string} [options.labelledBy] the ids naming a bare editor
 * @param {string} [options.describedBy] the ids describing a bare editor
 * @param {string} [options.name] the form name of the hidden input
 * @returns {{element: HTMLElement, editor: HTMLElement, hidden: HTMLInputElement|null, destroy: () => void}} the parts
 */
export function buildShell(doc, className, options) {
    const { id, label, help, hint, name } = options;
    const editor = make(doc, 'div', className);
    editor.setAttribute('role', 'group');
    const hidden = name ? make(doc, 'input') : null;
    if (hidden) {
        hidden.type = 'hidden';
        hidden.name = name;
    }
    if (label === undefined || label === null) {
        for (const [attribute, value] of [['aria-labelledby', options.labelledBy], ['aria-describedby', options.describedBy]]) {
            if (value) {
                editor.setAttribute(attribute, value);
            }
        }
        return { element: editor, editor, hidden, destroy: () => {} };
    }
    const element = make(doc, 'div', 'field');
    const caption = make(doc, 'span', 'field__label', label);
    caption.id = `${id}-label`;
    editor.setAttribute('aria-labelledby', caption.id);
    element.append(caption);
    const described = [];
    if (help) {
        const toggle = make(doc, 'button', 'field__help-toggle');
        toggle.type = 'button';
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-controls', `${id}-help`);
        toggle.setAttribute('aria-label', options.helpLabel ?? `Help for ${label}`);
        toggle.append(createIcon(doc, 'help'));
        const text = breakable(make(doc, 'p', 'field__help'), help);
        text.id = `${id}-help`;
        text.hidden = true;
        element.append(toggle, text);
    }
    element.append(editor);
    if (hint) {
        const line = breakable(make(doc, 'p', 'field__hint'), hint);
        line.id = `${id}-hint`;
        element.append(line);
        described.push(line.id);
    }
    if (help) {
        described.push(`${id}-help`);
    }
    if (described.length) {
        editor.setAttribute('aria-describedby', described.join(' '));
    }
    const helpToggle = attachHelpToggle(element, { document: doc });
    return { element, editor, hidden, destroy: () => helpToggle?.destroy() };
}
