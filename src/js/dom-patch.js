/**
 * Light-DOM child patching and recorded event listeners (ADR-0003).
 *
 * - `patchChildren(container, nodes)` reuses DOM nodes matched by `data-key`, else by position and tag,
 *   syncing attributes and text so focus, user-edited drafts, checks, selections, and scroll survive refreshes.
 * - `listen(node, type, handler, options)` records attached listeners so `patchChildren` moves fresh handlers
 *   onto reused nodes while leaving unrecorded `addEventListener` listeners untouched.
 * - Subtrees marked with `[data-patch-keep]` are skipped so nested loaders manage their own DOM.
 */

const LISTENERS = new WeakMap();

/**
 * Tell whether a value is a DOM `Node`, working across realms and injected documents.
 * @param {unknown} value candidate value
 * @returns {boolean} `true` when `value` is a DOM node
 */
function isNode(value) {
    return typeof value === 'object' && value !== null && typeof value.nodeType === 'number';
}

/**
 * Read the non-empty `data-key` of an element node, or `null` otherwise.
 * @param {Node} node candidate node
 * @returns {string|null} key string or `null`
 */
function keyOf(node) {
    if (node.nodeType !== 1) {
        return null;
    }
    const key = node.getAttribute('data-key');
    return key ? key : null;
}

/**
 * Tell whether two nodes share node type, tag name, and namespace so `a` can be reused for `b`.
 * @param {Node} a existing node
 * @param {Node} b replacement node
 * @returns {boolean} `true` when `a` can be patched into `b`
 */
function sameKind(a, b) {
    if (a.nodeType !== b.nodeType) {
        return false;
    }
    if (a.nodeType !== 1) {
        return true;
    }
    return a.tagName === b.tagName && a.namespaceURI === b.namespaceURI;
}

/**
 * Flatten and normalize replacement children into an array of DOM nodes.
 * @param {Document} doc document used for text nodes
 * @param {unknown} nodes single node, primitive, DocumentFragment, or nested array
 * @returns {Node[]} normalized DOM nodes
 */
function normalizeNodes(doc, nodes) {
    const raw = Array.isArray(nodes) ? nodes.flat(Infinity) : [nodes];
    const out = [];
    for (const item of raw) {
        if (item === null || item === undefined || item === false) {
            continue;
        }
        if (isNode(item)) {
            if (item.nodeType === 11) {
                out.push(...item.childNodes);
            }
            else {
                out.push(item);
            }
        }
        else {
            out.push(doc.createTextNode(String(item)));
        }
    }
    return out;
}

/**
 * Copy attributes and recorded listeners from `next` onto `current`.
 * @param {Element} current reused element
 * @param {Element} next replacement element
 */
function patchAttributes(current, next) {
    for (const { name, value } of [...next.attributes]) {
        if (current.getAttribute(name) !== value) {
            current.setAttribute(name, value);
        }
    }
    for (const { name } of [...current.attributes]) {
        if (!next.hasAttribute(name)) {
            current.removeAttribute(name);
        }
    }

    const previous = LISTENERS.get(current);
    if (previous) {
        for (const entry of previous) {
            current.removeEventListener(entry.type, entry.handler, entry.options);
        }
    }
    const fresh = LISTENERS.get(next);
    if (fresh && fresh.length > 0) {
        for (const entry of fresh) {
            current.addEventListener(entry.type, entry.handler, entry.options);
        }
        LISTENERS.set(current, [...fresh]);
    }
    else if (previous) {
        LISTENERS.delete(current);
    }
}

/**
 * Attach an event listener to `node` and record it so `patchChildren` moves fresh handlers onto reused nodes.
 * @param {EventTarget} node target DOM node
 * @param {string} type event type name
 * @param {EventListenerOrEventListenerObject} handler event handler
 * @param {boolean|AddEventListenerOptions} [options] optional listener options
 * @returns {EventTarget} `node`
 */
export function listen(node, type, handler, options) {
    node.addEventListener(type, handler, options);
    const list = LISTENERS.get(node) ?? [];
    list.push({ type, handler, options });
    LISTENERS.set(node, list);
    return node;
}

/**
 * Patch an existing node in place to match `next`, leaving `[data-patch-keep]` subtrees untouched.
 * @param {Node} current existing node
 * @param {Node} next replacement node of the same kind
 * @returns {Node} `current`
 */
export function patchNode(current, next) {
    if (current === next) {
        return current;
    }
    if (current.nodeType !== 1) {
        if (current.data !== next.data) {
            current.data = next.data;
        }
        return current;
    }
    if (current.hasAttribute('data-patch-keep')) {
        return current;
    }
    patchAttributes(current, next);
    patchChildren(current, [...next.childNodes]);
    return current;
}

/**
 * Patch `container`'s children in place to match `nodes`, reusing keyed and positional nodes.
 * @param {Node} container target parent element
 * @param {unknown} nodes replacement child node, primitive, fragment, or nested array
 * @returns {Node} `container`
 */
export function patchChildren(container, nodes) {
    const doc = container.ownerDocument ?? globalThis.document;
    const prevActive = doc?.activeElement ?? null;
    const hadFocusInside = Boolean(prevActive && container.contains(prevActive));

    const incoming = normalizeNodes(doc, nodes);
    const old = [...container.childNodes];
    const keyed = new Map();
    for (const node of old) {
        const key = keyOf(node);
        if (key && !keyed.has(key)) {
            keyed.set(key, node);
        }
    }

    const used = new Set();
    let cursor = 0;
    const result = incoming.map((next) => {
        let match = null;
        const key = keyOf(next);
        if (key) {
            const candidate = keyed.get(key);
            if (candidate && sameKind(candidate, next) && !used.has(candidate)) {
                match = candidate;
            }
        }
        else {
            while (cursor < old.length && (used.has(old[cursor]) || keyOf(old[cursor]))) {
                cursor += 1;
            }
            if (cursor < old.length && sameKind(old[cursor], next)) {
                match = old[cursor];
                cursor += 1;
            }
        }
        if (!match) {
            return next;
        }
        used.add(match);
        patchNode(match, next);
        return match;
    });

    for (const node of old) {
        if (!used.has(node)) {
            node.remove();
        }
    }

    result.forEach((node, index) => {
        if (container.childNodes[index] !== node) {
            container.insertBefore(node, container.childNodes[index] ?? null);
        }
    });

    if (hadFocusInside && prevActive.isConnected && container.contains(prevActive) && doc.activeElement !== prevActive) {
        prevActive.focus?.();
    }

    return container;
}
