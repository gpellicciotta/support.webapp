import { openDialog } from './dialog.js';
import { attachCollapsible } from './collapsible.js';
import { createToast } from './toast.js';

const defaults = {
    heading: 'Report an Issue', title: 'Title (optional)', text: 'What went wrong or could be better?',
    readonlyHint: 'Leave out passwords and access tokens.',
    hint: 'Required. Leave out passwords and access tokens.', include: 'Include context',
    details: 'Show context details', cancel: 'Cancel', send: 'Send', retry: 'Retry', close: 'Close',
    question: 'Discard your report?', keep: 'Keep editing', discard: 'Discard',
    sending: 'Sending report…', readonly: 'This report is read-only.', error: 'Could not send the report.',
    sent: 'The issue (with ID #{{id}}) has been reported.',
    screen: 'Screen', address: 'Address', version: 'App version', browser: 'Browser',
    size: 'Window size', theme: 'Theme', time: 'Time', lastError: 'Last error'
};
let sequence = 0;

function lines(message) {
    return message.replace(/([.!?]) +/g, '$1\n');
}

function screenAddress(location, address) {
    if (address != null) {
        if (typeof address !== 'string' || !address.trim()) {
            return '';
        }
        try {
            const url = new URL(address, location.href);
            return ['http:', 'https:'].includes(url.protocol) ? url.pathname : '';
        }
        catch {
            return '';
        }
    }
    const path = location.pathname;
    // Keep only short, human-readable route names. Drop encoded segments and opaque identifiers.
    return path.replace(/\.html$/, '').split('/').every(part => !part || /^[a-z]{1,16}(-[a-z]{1,16})*$/.test(part))
        && !/token|secret|password|reset|invite|auth|key|session|code|verify|login/.test(path) ? path : '';
}

function snapshot(doc, context, labels) {
    const win = doc.defaultView;
    const now = new Date();
    const pad = number => String(number).padStart(2, '0');
    const time = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const address = screenAddress(win.location, context.address);
    const browser = win.navigator.userAgent.match(/Edg|Firefox|Chrome|Safari/g) ?? [];
    const theme = doc.documentElement.dataset.theme || (win.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const extra = Array.isArray(context.extra) ? context.extra.map(({ label, value }) => [label, value]) : Object.entries(context.extra ?? {});
    const pairs = [
        [labels.screen, context.screen], [labels.address, address], [labels.version, context.version],
        [labels.browser, browser.includes('Edg') ? 'Edge' : browser[0] ?? 'Unknown'],
        [labels.size, `${win.innerWidth} × ${win.innerHeight}`], [labels.theme, theme],
        [labels.time, time], [labels.lastError, context.lastError], ...extra
    ];
    return pairs.filter(([label, value]) => label && value != null && value !== ''
        && !/bearer\s|token|password|secret|:\/\/|[?#]|eyJ[\w-]+\./i.test(label + ' ' + value))
        .map(([label, value]) => ({ label: String(label), value: String(value) }));
}

function contextRows(doc, context, labels) {
    try {
        return snapshot(doc, (typeof context === 'function' ? context() : context) ?? {}, labels);
    }
    catch {
        // A failing app must still be able to report the problem.
        return snapshot(doc, {}, labels);
    }
}

export function createIssueReport(doc, options) {
    const root = doc.createElement('dialog');
    const id = 'issue-report-' + ++sequence;
    root.className = 'dialog issue-report';
    root.setAttribute('aria-labelledby', id);
    root.innerHTML = `
        <div class="detail-panel">
            <header class="detail-panel__header"><h2 class="detail-panel__title" id="${id}" data-label="heading"></h2></header>
            <div class="detail-panel__body">
                <p role="status"></p>
                <form>
                    <div class="field">
                        <label class="field__label" for="${id}-title" data-label="title"></label>
                        <input class="field__control" id="${id}-title" name="title" maxlength="100">
                    </div>
                    <div class="field">
                        <label class="field__label" for="${id}-text" data-label="text"></label>
                        <textarea class="field__control" id="${id}-text" name="text" rows="4" required aria-describedby="${id}-hint"></textarea>
                        <p class="field__hint" id="${id}-hint" data-label="hint"></p>
                    </div>
                    <label class="switch"><input class="switch__control" type="checkbox" role="switch" checked>
                        <span class="switch__label" data-label="include"></span></label>
                    <div class="collapsible">
                        <button class="collapsible__toggle" type="button" aria-controls="${id}-context" aria-expanded="false">
                            <span aria-hidden="true"></span><span data-label="details"></span>
                        </button>
                        <dl class="card" id="${id}-context" hidden></dl>
                    </div>
                    <div class="banner banner--danger" role="alert" hidden></div>
                    <div class="dialog__actions issue-report__actions">
                        <button class="button button--secondary" type="button" data-label="cancel"></button>
                        <button class="button" type="submit" disabled></button>
                    </div>
                </form>
                <div data-confirm hidden role="group" aria-labelledby="${id}-question">
                    <p id="${id}-question" data-label="question"></p>
                    <div class="dialog__actions issue-report__actions">
                        <button class="button button--secondary" type="button" data-label="keep"></button>
                        <button class="button button--danger" type="button" data-label="discard"></button>
                    </div>
                </div>
            </div>
        </div>`;
    return attachIssueReport(root, options);
}

export function attachIssueReport(root, { context = {}, onSubmit, toaster, labels: overrides } = {}) {
    const labels = { ...defaults, ...overrides };
    if (!onSubmit) {
        labels.hint = labels.readonlyHint;
    }
    const doc = root.ownerDocument;
    const find = selector => root.querySelector(selector);
    for (const node of root.querySelectorAll('[data-label]')) {
        node.textContent = lines(labels[node.dataset.label]);
    }
    const form = find('form');
    const title = find('[name=title]');
    const text = find('textarea');
    text.required = Boolean(onSubmit);
    const include = find('[role=switch]');
    const send = find('[type=submit]');
    const cancel = find('[data-label=cancel]');
    const confirm = find('[data-confirm]');
    const keep = find('[data-label=keep]');
    const error = find('[role=alert]');
    const status = find('[role=status]');
    const list = find('dl');
    const events = new doc.defaultView.AbortController();
    const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: events.signal });
    let details;
    let ownToaster;
    let busy = false;
    let rows = [];

    function update() {
        title.readOnly = text.readOnly = include.disabled = busy || !onSubmit;
        cancel.disabled = busy;
        send.hidden = !onSubmit;
        send.disabled = !onSubmit || busy || !text.value.trim();
        send.textContent = error.hidden ? labels.send : labels.retry;
        cancel.textContent = onSubmit ? labels.cancel : labels.close;
        status.textContent = busy ? lines(labels.sending) : onSubmit ? '' : lines(labels.readonly);
    }

    function clear() {
        form.reset();
        title.value = text.value = '';
        include.checked = true;
        confirm.hidden = error.hidden = true;
        error.textContent = '';
        rows = [];
        list.replaceChildren();
        details?.collapse();
        update();
    }

    function open(trigger = doc.activeElement) {
        if (root.open || events.signal.aborted) {
            return;
        }
        details ??= attachCollapsible(find('.collapsible'));
        clear();
        rows = contextRows(doc, context, labels);
        for (const { label, value } of rows) {
            const term = doc.createElement('dt');
            const definition = doc.createElement('dd');
            term.textContent = label;
            definition.textContent = value;
            list.append(term, definition);
        }
        openDialog(root, { opener: trigger, initialFocus: text });
    }

    function finish() {
        root.close();
        clear();
    }

    function close() {
        if (busy || !root.open) {
            return;
        }
        if (!confirm.hidden) {
            confirm.hidden = true;
            cancel.focus();
        }
        else if (onSubmit && (title.value || text.value)) {
            confirm.hidden = false;
            keep.focus();
        }
        else {
            finish();
        }
    }

    async function submit(event) {
        event.preventDefault();
        if (!onSubmit || busy || !text.value.trim() || !confirm.hidden) {
            return;
        }
        busy = true;
        error.hidden = true;
        update();
        try {
            const answer = await onSubmit({ title: title.value.trim(), text: text.value, context: include.checked ? rows : [] });
            const id = answer?.id;
            if (events.signal.aborted) {
                return;
            }
            if (typeof id !== 'string' || !id.trim()) {
                throw new Error(labels.error);
            }
            finish();
            const receipt = toaster ?? (ownToaster ??= createToast({ document: doc }));
            receipt.show(lines(labels.sent).replace('{{id}}', () => id), {
                persistent: true, actionLabel: labels.close, onAction: () => {}
            });
        }
        catch (reason) {
            if (!events.signal.aborted) {
                error.textContent = lines(reason?.message || (typeof reason === 'string' && reason) || labels.error);
                error.hidden = false;
            }
        }
        finally {
            busy = false;
            update();
        }
    }

    listen(form, 'input', update);
    listen(form, 'submit', submit);
    listen(cancel, 'click', close);
    listen(keep, 'click', close);
    listen(find('[data-label=discard]'), 'click', finish);
    listen(root, 'keydown', event => {
        if (event.key === 'Escape') {
            event.preventDefault();
            close();
        }
    });
    listen(root, 'cancel', event => {
        event.preventDefault();
        event.stopImmediatePropagation();
        close();
    });
    function destroy() {
        events.abort();
        if (root.open) {
            root.close();
        }
        clear();
        details?.destroy();
        ownToaster?.destroy();
    }
    return { element: root, open, close, destroy };
}
