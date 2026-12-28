/* Look and theme switchers, live token values, and live field and form specimens of the visual style gallery. */

import { attachField } from '../js/field.js';
import { createChipCombo } from '../js/chip-combo.js';
import { createListField } from '../js/list-field.js';
import { createMapField } from '../js/map-field.js';
import { attachForm, fitColumnLabels } from '../js/form.js';
import { createIcon, setSpriteUrl } from '../js/icon.js';
import { createTable, createTimeCell } from '../js/table.js';
import { attachAccountMenu } from '../js/account-menu.js';
import { attachCollapsible } from '../js/collapsible.js';
import { attachHelpPage } from '../js/help-page.js';
import { renderMarkdown } from '../js/markdown.js';
import { attachReleaseNotes } from '../js/release-notes.js';
import { attachTabs } from '../js/tabs.js';
import { attachSelection } from '../js/selection.js';
import { confirmDialog, openDialog } from '../js/dialog.js';
import { attachInlineConfirm } from '../js/inline-confirm.js';
import { attachMenu } from '../js/menu.js';
import { attachPopover } from '../js/popover.js';
import { attachLabelTooltips, attachTooltip } from '../js/tooltip.js';
import { createLiveRegion } from '../js/live-region.js';
import { downloadAction, downloadJson } from '../js/file-download.js';
import { createToast } from '../js/toast.js';
import { attachThemeSwitch } from '../js/theme-switch.js';
export { applyTheme, themes } from '../js/theme-switch.js';

// Add each new look here and as an option of the look select.
export const looks = ['neutral', 'warm', 'bright'];

// Markdown samples of the gallery's Markdown section, with example data only.
const markdownSamples = {
    help: {
        options: { headingOffset: 3 },
        markdown: [
            '# Start the work loop',
            '',
            'The work loop picks the **next ready task**, runs it in its own *worktree*, and ~~waits for you~~ asks for review only when the task needs one.',
            'Run `plan work` from the project folder, or read [the work loop guide](#markdown).',
            '',
            '## Before you start',
            '',
            '1. Install the agents you want to use.',
            '2. Check each agent:',
            '   - `plan agents list` shows its name.',
            '   - Its usage stays under the limit.',
            '3. Stage the tasks.',
            '',
            '> The tasks and agents below are invented examples.',
            '',
            '| Task  | Agent  | Turns |  Status  |',
            '| :---- | :----- | ----: | :------: |',
            '| T0101 | claude |     3 |  active  |',
            '| T0102 | codex  |    12 | finished |',
            '',
            '---',
            '',
            '```sh',
            'plan work --section "Next Milestone" --max-usage 85',
            '```'
        ].join('\n')
    },
    answer: {
        options: {},
        markdown: [
            'The slowest step is the **Verify** run. These are the last two runs:',
            '',
            '| Run | Started          |   Duration | Tests | Failed | Workers |',
            '| :-- | :--------------- | ---------: | ----: | -----: | ------: |',
            '| 41  | 2026-12-27 09:14 | 6 min 12 s |  1204 |      0 |       4 |',
            '| 42  | 2026-12-28 08:02 | 9 min 40 s |  1211 |      3 |       4 |',
            '',
            'To rerun only the failed tests:',
            '',
            '```sh',
            'npx playwright test --last-failed --workers=4 --reporter=line tests/e2e/example.spec.js',
            '```',
            '',
            'A code block without a language keeps its Copy button:',
            '',
            '```',
            '3 failed',
            '1208 passed',
            '```'
        ].join('\n')
    },
    unsafe: {
        options: { link: href => (href.startsWith('https://intranet.example/') ? null : href) },
        markdown: [
            'Click <b onclick="alert(1)">here</b> or [this link](javascript:alert(1)).',
            '',
            '<script>alert(\'hi\')</script>',
            '',
            'See [the intranet page](https://intranet.example/x) for details.'
        ].join('\n')
    }
};

const accents = { warm: ['spring', 'summer', 'autumn', 'winter'], bright: ['blue', 'yellow', 'red'] };

function configureAccents(doc, look) {
    const select = doc.getElementById('accent-select');
    const values = accents[look] || [];
    select.disabled = values.length === 0;
    select.replaceChildren(...['', ...values].map(value => {
        const option = doc.createElement('option');
        option.value = value;
        option.textContent = value ? value[0].toUpperCase() + value.slice(1) : 'Default';
        return option;
    }));
}

/**
 * Return the gallery-relative entry stylesheet of a look.
 * @param {string} look look name
 * @returns {string} the look's `index.css` path
 */
export function lookHref(look) {
    return `../looks/${look}/index.css`;
}

/**
 * Return the gallery-relative icon sprite of a look.
 * @param {string} look look name
 * @returns {string} the look's `icons.svg` path
 */
export function spriteHref(look) {
    return `../looks/${look}/icons.svg`;
}

/**
 * Swap the look stylesheet link and every gallery icon's sprite to another look.
 * @param {Document} doc gallery document
 * @param {string} look one of `looks`
 */
export function applyLook(doc, look) {
    if (!looks.includes(look)) {
        throw new RangeError(`Unknown look: ${look}`);
    }
    doc.getElementById('look-stylesheet').setAttribute('href', lookHref(look));
    setSpriteUrl(spriteHref(look));
    doc.documentElement.removeAttribute('data-accent');
    const accent = doc.getElementById('accent-select');
    if (accent) {
        configureAccents(doc, look);
        accent.value = '';
    }
    for (const use of doc.querySelectorAll('svg.icon use')) {
        use.setAttribute('href', `${spriteHref(look)}#${use.getAttribute('href').split('#')[1]}`);
    }
}


/**
 * Show each token's computed value, and flag tokens the current look leaves undefined.
 * @param {Document} doc gallery document
 * @param {Window} view window that computes styles
 */
export function showTokenValues(doc, view) {
    const style = view.getComputedStyle(doc.documentElement);
    for (const item of doc.querySelectorAll('[data-token]')) {
        const value = style.getPropertyValue(item.dataset.token).trim();
        item.classList.toggle('is-undefined', !value);
        item.querySelector('.token__value').textContent = value || 'Not defined by this look';
    }
}

// Example data only: invented agents, tasks, and folders for the chip combo specimens.
const GALLERY_AGENTS = ['claude', 'codex', 'gemini', 'copilot'];
const GALLERY_MODELS = ['claude=opus', 'claude=sonnet', 'codex=gpt-5', 'codex=gpt-5-mini', 'gemini=pro'];
const GALLERY_TASKS = [
    ['support.webapp#T0367', 'T0367 Add a sortable and filterable table'],
    ['support.webapp#T0368', 'T0368 Add list and map editor fields'],
    ['support.webapp#T0369', 'T0369 Anchor every Actions menu under its button'],
    ['support.webapp#T0370', 'T0370 Keep content in place while a view refreshes'],
    ['plan#T0312', 'T0312 Show the review queue'],
    ['plan#T0926', 'T0926 Pick needs, agents, and models on the task pages'],
    ['modernize.server#T0201', 'T0201 Promote the profile view pickers'],
    // Same-project tasks of the edited task T0104 have bare IDs, and their labels start with the ID.
    ['T0104', 'T0104 Pick the needs of a task'],
    ['T0105', 'T0105 Draw the review queue'],
    ['T0106', 'T0106 Show refusal reasons']
].map(([value, label]) => ({ value, label }));

/**
 * Build the live chip combo specimens: reorderable agents, async tasks, agent models, typed folders, and the invalid,
 * disabled, and read-only states.
 * @param {Document} doc gallery document
 * @param {Window} view window whose timers the fake lookup uses
 */
export function initChipCombos(doc, view) {
    const slot = (name) => doc.querySelector(`#chip-combo [data-gallery-chip-combo="${name}"]`);
    let models = null;
    const chosenModels = () => models?.get().value ?? ['claude=opus'];
    const specimens = {
        agents: { label: 'Agents', name: 'agents', choices: GALLERY_AGENTS, value: ['claude', 'codex'], reorderable: true,
            placeholder: 'Add an agent…', hint: 'In order of preference.' },
        needs: {
            label: 'Needs', name: 'needs', placeholder: 'Add a task by ID or title…', value: ['support.webapp#T0367', 'T0105'],
            hint: 'Editing T0104, which cannot need itself.',
            labelOf: (value) => GALLERY_TASKS.find((task) => task.value === value)?.label,
            exclude: (value) => (value === 'T0104' ? 'T0104 cannot need itself.' : false),
            // A fake lookup that answers after 400 ms, so the loading line shows.
            choices: (query, { signal }) => new Promise((resolve, reject) => {
                const timer = view.setTimeout(() => resolve(GALLERY_TASKS.filter((task) =>
                    `${task.value} ${task.label}`.toLowerCase().includes(query.trim().toLowerCase()))), 400);
                signal.addEventListener('abort', () => {
                    view.clearTimeout(timer);
                    reject(signal.reason);
                });
            })
        },
        folders: { label: 'Copybook libraries', name: 'folders', allowNew: true, placeholder: 'Add a folder…',
            choices: ['copylib', 'src/copy', 'shared/copybooks'], value: ['copylib', 'src/main/cobol/copy-books-from-the-old-mainframe'] },
        models: {
            label: 'Agent models', name: 'models', placeholder: 'Add an agent and model…', value: ['claude=opus'],
            choices: GALLERY_MODELS.map((value) => ({ value, label: value.replace('=', ' · ') })),
            // An agent with a model leaves the list, so each agent gets at most one model.
            exclude: (value) => chosenModels().some((chosen) => chosen.split('=')[0] === value.split('=')[0])
        },
        invalid: { label: 'Reviewers', choices: GALLERY_AGENTS, required: true, placeholder: 'Add a reviewer…' },
        disabled: { label: 'Disabled', choices: GALLERY_AGENTS, value: ['claude', 'codex'], reorderable: true, disabled: true },
        readonly: { label: 'Read-only', choices: GALLERY_AGENTS, value: ['claude', 'gemini'], readOnly: true }
    };
    for (const [name, options] of Object.entries(specimens)) {
        const target = slot(name);
        if (!target) {
            continue;
        }
        const combo = createChipCombo(doc, { ...options, id: `chip-combo-${name}` });
        target.append(combo.element);
        if (name === 'models') {
            models = combo;
        }
        if (name === 'invalid') {
            combo.validate();
        }
    }
}

// Example data only: invented folders, origins, agents, aliases, models, and programs for the list and map field specimens.
const GALLERY_MAP_AGENTS = ['claude-code', 'antigravity', 'codex', 'copilot'];
const GALLERY_AGENT_ALIASES = { claude: 'claude-code', gemini: 'antigravity', agy: 'antigravity' };
const GALLERY_AGENT_MODELS = { 'claude-code': ['claude-sonnet-4-5', 'claude-opus-4-1'], antigravity: ['gemini-2.5-pro'], codex: ['gpt-5', 'gpt-5-codex'] };
const galleryAgentOf = (name) => {
    const text = name.trim().toLowerCase();
    return GALLERY_AGENT_ALIASES[text] ?? (GALLERY_MAP_AGENTS.includes(text) ? text : name);
};
const javaName = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

/**
 * Turn a COBOL program name into a Java class name, such as CUST-MAINT into CustMaint.
 * @param {string} name the program name
 * @returns {string} the Java name
 */
function galleryJavaName(name) {
    return javaName.test(name) ? name : name.split(/[^A-Za-z0-9_$]+/).filter(Boolean)
        .map((part) => part[0].toUpperCase() + part.slice(1).toLowerCase()).join('');
}

/**
 * Build the live list and map field specimens in their column forms and settings table, and show each sent value.
 * @param {Document} doc gallery document
 * @param {Window} view window whose events the specimens dispatch
 */
export function initListMapFields(doc, view) {
    const listSpecimens = {
        roots: {
            label: 'Project roots', name: 'project-roots', itemName: 'project root', placeholder: 'Add a directory…', reorderable: true,
            empty: 'No roots; any directory is accepted.', help: 'Directories under which new projects may be registered.',
            hint: 'Paths compare exactly, so Test-Data and test-data are two roots.',
            value: ['/srv/example-team/repositories/modernization-reference-software-options/checkouts', '/srv/example-team/tools']
        },
        origins: {
            label: 'Embed origins', name: 'embed-origins', itemName: 'origin', placeholder: 'https://example.com', keyOf: (item) => item.toLowerCase(),
            empty: 'No origins may embed the pages.', hint: 'Origins compare without case.', value: ['https://intranet.example.com:8443'],
            validate: (item) => (/^https?:\/\/[^/?#\s]+$/i.test(item) ? '' : 'Enter an origin such as https://example.com, without a path.')
        },
        libraries: {
            label: 'Copybook libraries', name: 'copybook-libraries', itemName: 'copybook library', placeholder: 'Choose a folder…', reorderable: true,
            choices: ['copybooks', 'copybooks/shared', 'legacy/copy'], value: ['copybooks', 'old/removed-folder'],
            hint: 'Folders found by the analysis, and stored folders it no longer finds.'
        },
        empty: { label: 'Allowed hosts', itemName: 'host', placeholder: 'Add a host…', empty: 'No hosts; every host is allowed.' },
        invalid: { label: 'Mirrors', itemName: 'mirror', placeholder: 'Add a mirror…', value: ['/srv/mirror-a'] },
        readonly: { label: 'Read-only', itemName: 'root', readOnly: true, value: ['/srv/example-team/tools', '/srv/archive'] },
        table: { labelledBy: 'list-map-table-roots', itemName: 'project root', placeholder: 'Add a directory…', value: ['/srv/example-team/tools'] }
    };
    const mapCommon = { keys: GALLERY_MAP_AGENTS, keyOf: galleryAgentOf, keyName: 'agent', keyLabel: 'Agent' };
    const mapSpecimens = {
        models: {
            ...mapCommon, label: 'Agent default models', name: 'agent-default-models', valueLabel: 'Model', valueName: 'a model',
            placeholder: 'Model identifier', empty: 'No default models; each agent picks its own.', help: 'Default model identifiers per agent.',
            hint: 'The list suggests the models each agent reports. Names and aliases match without case.',
            suggest: (agent) => GALLERY_AGENT_MODELS[agent] ?? [],
            value: { 'claude-code': 'claude-sonnet-4-5', gemini: 'gemini-2.5-pro', Codex: 'gpt-5' }
        },
        limits: {
            ...mapCommon, label: 'Agent usage limits', name: 'agent-usage-limits', valueLabel: 'Usage limit', valueName: 'a usage limit',
            placeholder: '80%', empty: 'No agent limits.', hint: 'A percent from 0 to 100.',
            validate: (text) => (/^(100|\d{1,2})%$/.test(text) ? '' : 'Use a percent from 0 to 100, such as 80%.'),
            unknownNote: (key) => `${key} is not a configured agent; its limit is kept until you remove it.`,
            value: { antigravity: '80%', codex: '100%', 'old-agent': '90%' }
        },
        programs: {
            label: 'Program names', name: 'program-names', keys: ['CUST-MAINT', 'PAYROLL-RUN', 'ORDER-ENTRY'], keyName: 'program',
            keyLabel: 'Program', valueLabel: 'Java name', valueName: 'a Java name', placeholder: 'JavaName', defaultValue: galleryJavaName,
            hint: 'Add fills in a Java name from the program name.', value: { 'CUST-MAINT': 'CustMaint' },
            validate: (text) => (javaName.test(text) ? '' : 'Use a Java name: letters, digits, _ or $, not starting with a digit.')
        },
        empty: { ...mapCommon, label: 'Agent timeouts', valueLabel: 'Timeout', placeholder: '30m', empty: 'No timeouts; agents run until done.' },
        readonly: { ...mapCommon, label: 'Read-only', valueLabel: 'Model', readOnly: true, value: { codex: 'gpt-5', antigravity: 'gemini-2.5-pro/preview' } },
        table: { ...mapCommon, labelledBy: 'list-map-table-models', valueLabel: 'Model', placeholder: 'Model identifier', value: { codex: 'gpt-5' } }
    };
    const fields = [];
    const build = (kind, specimens, create) => {
        for (const [name, options] of Object.entries(specimens)) {
            const slot = doc.querySelector(`[data-gallery-${kind}="${name}"]`);
            if (!slot) {
                continue;
            }
            const field = create(doc, { ...options, id: `${kind}-${name}` });
            // A table cell slot keeps its place and holds the editor; other slots give way to the field.
            if (slot.tagName === 'TD') {
                slot.append(field.element);
            }
            else {
                slot.replaceWith(field.element);
            }
            fields.push({ kind, name, label: options.label ?? name, field });
        }
    };
    build('list-field', listSpecimens, createListField);
    build('map-field', mapSpecimens, createMapField);
    const find = (kind, name) => fields.find((entry) => entry.kind === kind && entry.name === name)?.field;
    const invalid = find('list-field', 'invalid');
    if (invalid) {
        invalid.control.value = '/srv/mirror-a';
        invalid.control.dispatchEvent(new view.Event('input', { bubbles: true }));
        invalid.editor.querySelector('.list-field__add-button').click();
    }
    // Below 40rem of form width, as on phones, a settings form drops its label column, and each label becomes a heading above its editor.
    for (const form of doc.querySelectorAll('[data-gallery-list-map-form]')) {
        const sync = () => {
            const rem = Number.parseFloat(view.getComputedStyle(doc.documentElement).fontSize);
            const narrow = form.clientWidth < 40 * rem;
            form.classList.toggle('form--columns', !narrow);
            form.classList.toggle('list-map-form--headings', narrow);
        };
        new view.ResizeObserver(sync).observe(form);
        sync();
        fitColumnLabels(form);
    }
    for (const [kind, attribute] of [['list-field', 'data-list-field-result'], ['map-field', 'data-map-field-result']]) {
        const status = doc.querySelector(`[${attribute}]`);
        const section = doc.getElementById(kind);
        let changes = 0;
        section?.addEventListener('change', (event) => {
            const entry = fields.find((candidate) => candidate.kind === kind && candidate.field.editor.contains(event.target));
            if (!entry || !status) {
                return;
            }
            changes += 1;
            const { value, error } = entry.field.get();
            const text = `Changes: ${changes}. ${entry.label} sends ${JSON.stringify(value)}${error ? `, with the error: ${error}` : '.'}`;
            // The JSON may wrap after each comma and colon, so a long value never widens the status bar.
            status.replaceChildren(...text.split(/(?<=[,:])/).flatMap((part, at) => (at > 0 ? [doc.createElement('wbr'), part] : [part])));
        });
    }
    doc.querySelector('[data-gallery-map-server-error]')?.addEventListener('click', () => {
        find('map-field', 'limits')?.setError('codex', 'The server refused this limit for codex.')?.focus();
    });
}

/**
 * Attach the live field, form, and column form field specimens, and set the states that markup cannot express.
 * The form fakes a unique-name check and a slow save, so its pending and busy states stay visible.
 * @param {Document} doc gallery document
 * @param {Window} view window whose timers the fake checks use
 */
export function initSpecimens(doc, view) {
    for (const input of doc.querySelectorAll('[data-gallery-indeterminate]')) {
        input.indeterminate = true;
    }
    initChipCombos(doc, view);
    initListMapFields(doc, view);
    for (const element of doc.querySelectorAll('#field [data-field]')) {
        attachField(element, { document: doc, messages: { valueMissing: 'Enter a name.' } });
    }
    // The column form stays a static layout specimen, so only its live fields get attached.
    for (const element of doc.querySelectorAll('#form .form--columns [data-field]')) {
        attachField(element, { document: doc });
    }
    for (const columns of doc.querySelectorAll('#form .form--columns')) {
        fitColumnLabels(columns);
    }
    const form = doc.querySelector('#form form[data-form]');
    if (!form) {
        return;
    }
    const wait = (ms) => new Promise((resolve) => view.setTimeout(resolve, ms));
    const saved = form.querySelector('.banner--success');
    const controller = attachForm(form, {
        document: doc,
        busyMessage: 'Saving.',
        fields: {
            name: {
                messages: { valueMissing: 'Enter a name.' },
                pendingMessage: 'Checking the name.',
                validMessage: 'Name is free.',
                validate: async (value) => {
                    await wait(600);
                    return value.trim().toLowerCase() === 'taken' ? 'That name is taken.' : null;
                }
            },
            url: { messages: { valueMissing: 'Enter an address.', typeMismatch: 'Enter an address that starts with https://.' } }
        },
        onSubmit: async () => {
            saved.hidden = true;
            await wait(800);
            saved.hidden = false;
        }
    });
    // The browser resets the values after the reset event, so the counters refresh on the next task.
    form.addEventListener('reset', () => view.setTimeout(() => {
        for (const field of controller.fields.values()) {
            field.clear();
            field.control.dispatchEvent(new view.Event('input'));
        }
        controller.setErrors({});
        saved.hidden = true;
    }));
}

/**
 * Wire the switchers and apply the choices the browser restored into the controls.
 * @param {Document} doc gallery document
 * @param {Window} view window that computes styles
 */
export function initGallery(doc, view) {
    const link = doc.getElementById('look-stylesheet');
    const select = doc.getElementById('look-select');
    const refresh = () => showTokenValues(doc, view);
    link.addEventListener('load', refresh);
    select.addEventListener('change', (event) => applyLook(doc, event.target.value));
    const accent = doc.getElementById('accent-select');
    accent?.addEventListener('change', (event) => {
        if (event.target.value) {
            doc.documentElement.setAttribute('data-accent', event.target.value);
        }
        else {
            doc.documentElement.removeAttribute('data-accent');
        }
        refresh();
    });
    if (accent) {
        configureAccents(doc, select.value);
    }
    const syncStatus = doc.querySelector('[data-theme-sync-status]');
    const themeSwitch = attachThemeSwitch(doc, {
        document: doc,
        appName: 'support-webapp-gallery',
        getStorage: () => view.localStorage,
        initialTheme: doc.querySelector('input[name="theme"]:checked')?.value || 'system',
        onChange: refresh,
        sync: syncStatus ? {
            save: (theme) => {
                syncStatus.textContent = `Saved account theme: ${theme}.`;
            }
        } : undefined
    });
    if (syncStatus) {
        const payloads = {
            dark: [{ name: 'theme', value: 'dark' }],
            default: { 'style-settings': { theme: 'default' } }
        };
        for (const button of doc.querySelectorAll('[data-theme-sync-demo]')) {
            button.addEventListener('click', async () => {
                const applied = await themeSwitch.sync(payloads[button.dataset.themeSyncDemo]);
                syncStatus.textContent = `Synced account theme at sign-in: ${applied}.`;
            });
        }
    }
    setSpriteUrl(spriteHref(select.value));
    if (link.getAttribute('href') !== lookHref(select.value)) {
        applyLook(doc, select.value);
    }
    refresh();
}

// The shell demo pages import the switchers from here and skip the gallery specimens.
if (typeof document !== 'undefined' && document.querySelector('.gallery-main')) {
    initGallery(document, window);
    attachLabelTooltips(document);
    initSpecimens(document, window);
    const liveRegion = createLiveRegion();
    const sortableHost = document.querySelector('[data-gallery-sortable-table-host]');
    const tableDemoResult = document.querySelector('[data-table-demo-result]');
    if (sortableHost) {
        // Generic example agent sessions, matching the approved #wf-table wireframe.
        const tableColumns = [
            { key: 'session', label: 'Session', type: 'text', filter: true },
            { key: 'status', label: 'Status', type: 'text', filter: true, nowrap: true },
            { key: 'started', label: 'Started', type: 'date', nowrap: true },
            { key: 'size', label: 'Log size', csvLabel: 'Log size (bytes)', type: 'bytes', numeric: true },
            { key: 'task', label: 'Task', type: 'text', filter: true },
            { key: 'actions', label: 'Actions', sortable: false }
        ];
        const tableBadges = { Completed: 'badge--success', Failed: 'badge--danger', Waiting: 'badge--warning', Running: '' };
        const tableRows = [
            ['iris-comet', 'Running', '2026-12-22T09:05:00Z', '256 KiB', 262144, 'T0098'],
            ['birch-lantern', 'Running', '2026-12-22T08:40:00Z', null, null, 'T0031'],
            ['ember-quartz', 'Waiting', '2026-12-22T07:55:00Z', '12 KiB', 12288, 'T0102'],
            ['granite-owl', 'Failed', '2026-12-21T19:45:00Z', '2.0 MiB', 2097152, 'T0012'],
            ['amber-falcon', 'Completed', '2026-12-21T09:15:00Z', '1.2 MiB', 1258291, 'T0012'],
            ['cobalt-river', 'Failed', '2026-12-20T17:05:00Z', '980 KiB', 1003520, 'T0007'],
            ['kelp-meadow', 'Waiting', '2026-12-20T08:25:00Z', null, null, 'T0110'],
            ['dune-sparrow', 'Completed', '2026-12-19T11:30:00Z', '3.4 MiB', 3565158, null],
            ['fjord-maple', 'Completed', '2026-12-18T15:20:00Z', '48 KiB', 49152, 'T0045'],
            ['harbor-lynx', 'Completed', '2026-12-17T10:10:00Z', '640 B', 640, null],
            ['juniper-wolf', 'Completed', '2026-12-16T13:00:00Z', '15.8 MiB', 16567500, 'T0003'],
            ['lumen-badger', 'Completed', '2026-12-15T16:45:00Z', '5.1 MiB', 5347737, 'T0020']
        ].map(([session, status, started, sizeText, size, task]) => ({ session, status, started, sizeText, size, task }));

        const sayTable = (message) => {
            if (tableDemoResult) {
                tableDemoResult.textContent = `Table status: ${message}`;
            }
        };

        const sortableTable = createTable(document, {
            idPrefix: 'gallery-sessions',
            caption: 'Example agent sessions',
            noun: ['session', 'sessions'],
            filterLabel: 'Filter sessions',
            filterHelp: 'Matches session, status, or task; every word must match.',
            columns: tableColumns,
            rows: tableRows,
            defaultSort: '-started',
            filters: {
                q: { default: '', trim: true },
                status: { default: '', values: ['', 'running', 'waiting', 'failed', 'completed'] }
            },
            extraFilters: [{
                key: 'status',
                label: 'Status',
                options: [
                    { value: '', label: 'All statuses' },
                    { value: 'running', label: 'Running' },
                    { value: 'waiting', label: 'Waiting' },
                    { value: 'failed', label: 'Failed' },
                    { value: 'completed', label: 'Completed' }
                ]
            }],
            announce: (message) => liveRegion.announce(message),
            renderRow: (row) => {
                const tr = document.createElement('tr');

                const th = document.createElement('th');
                th.setAttribute('scope', 'row');
                const link = document.createElement('a');
                link.href = '#table';
                const linkText = document.createElement('span');
                linkText.textContent = row.session;
                link.append(linkText);
                link.addEventListener('click', (event) => {
                    event.preventDefault();
                    sayTable(`opened session ${row.session}.`);
                });
                th.append(link);

                const statusTd = document.createElement('td');
                statusTd.className = 'table__nowrap';
                statusTd.setAttribute('data-label', 'Status');
                const badge = document.createElement('span');
                badge.className = `badge ${tableBadges[row.status] ?? ''}`.trim();
                badge.textContent = row.status;
                statusTd.append(badge);

                const startedTd = createTimeCell(document, row.started, { label: 'Started' });

                const sizeTd = document.createElement('td');
                sizeTd.className = 'table__numeric';
                sizeTd.setAttribute('data-label', 'Log size');
                sizeTd.textContent = row.sizeText ?? '—';

                const taskTd = document.createElement('td');
                taskTd.setAttribute('data-label', 'Task');
                taskTd.textContent = row.task ?? '—';

                const actionsTd = document.createElement('td');
                actionsTd.className = 'table__actions';
                const menuId = `gallery-table-menu-${row.session}`;
                const trigger = document.createElement('button');
                trigger.className = 'icon-button';
                trigger.type = 'button';
                trigger.setAttribute('popovertarget', menuId);
                trigger.setAttribute('aria-haspopup', 'menu');
                trigger.setAttribute('aria-expanded', 'false');
                trigger.setAttribute('aria-label', `Actions for ${row.session}`);
                trigger.dataset.menuAlign = 'end';
                trigger.append(createIcon(document, 'more'));

                const menu = document.createElement('div');
                menu.className = 'menu';
                menu.id = menuId;
                menu.setAttribute('role', 'menu');
                menu.setAttribute('aria-label', `Actions for ${row.session}`);
                menu.setAttribute('popover', '');

                const openItem = document.createElement('button');
                openItem.className = 'menu__item';
                openItem.type = 'button';
                openItem.setAttribute('role', 'menuitem');
                openItem.textContent = 'Open log';
                openItem.addEventListener('click', () => sayTable(`opened log for ${row.session}.`));

                const sep = document.createElement('div');
                sep.className = 'menu__separator';
                sep.setAttribute('role', 'separator');

                const running = row.status === 'Running' || row.status === 'Waiting';
                const dangerItem = document.createElement('button');
                dangerItem.className = 'menu__item menu__item--danger';
                dangerItem.type = 'button';
                dangerItem.setAttribute('role', 'menuitem');
                dangerItem.textContent = running ? 'Stop session' : 'Delete session';
                dangerItem.addEventListener('click', () => sayTable(`${running ? 'stopped' : 'deleted'} ${row.session}.`));

                menu.append(openItem, sep, dangerItem);
                actionsTd.append(trigger, menu);

                tr.append(th, statusTd, startedTd, sizeTd, taskTd, actionsTd);
                return tr;
            }
        });
        sortableTable.element.setAttribute('data-gallery-sortable-table', '');
        sortableHost.replaceWith(sortableTable.element);
    }
    const totalsHost = document.querySelector('[data-gallery-totals-table-host]');
    if (totalsHost) {
        // Generic example work logs, loaded six at a time like plan's Work Logs.
        const statuses = ['Done', 'Active', 'Done', 'Done', 'Active', 'Done', 'Done'];
        const logRows = Array.from({ length: 15 }, (_, index) => ({
            task: `T${String(101 + index).padStart(4, '0')}`,
            status: statuses[index % statuses.length],
            turns: 2 + ((index * 7) % 11),
            minutes: 12 + ((index * 23) % 90),
            tokens: 1800 + ((index * 3517) % 42000)
        }));
        const pageSize = 6;
        const formatCount = (value) => value.toLocaleString('en');
        const sumOf = (rows, key) => rows.reduce((total, row) => total + row[key], 0);
        const totalsTable = createTable(document, {
            idPrefix: 'gallery-work-logs',
            caption: 'Example work logs',
            noun: ['task', 'tasks'],
            filterLabel: 'Filter tasks',
            urlState: false,
            columns: [
                { key: 'task', label: 'Task', type: 'text', filter: true },
                { key: 'status', label: 'Status', type: 'text', filter: true, nowrap: true, href: '#table-status-help' },
                { key: 'turns', label: 'Turns', type: 'number', numeric: true, help: 'Agent turns the task took, across every session.' },
                { key: 'minutes', label: 'Minutes', type: 'number', numeric: true, href: '#table-minutes-help' },
                { key: 'tokens', label: 'Tokens', type: 'number', numeric: true, helpHref: '#table-tokens-help' }
            ],
            rows: logRows.slice(0, pageSize),
            defaultSort: 'task',
            filters: { q: { default: '', trim: true } },
            total: (rows) => ({
                turns: formatCount(sumOf(rows, 'turns')),
                minutes: formatCount(sumOf(rows, 'minutes')),
                tokens: formatCount(sumOf(rows, 'tokens'))
            }),
            renderCell: (row, column) => {
                if (column.key === 'status') {
                    const badge = document.createElement('span');
                    badge.className = row.status === 'Done' ? 'badge badge--success' : 'badge';
                    badge.textContent = row.status;
                    return badge;
                }
                return typeof row[column.key] === 'number' ? formatCount(row[column.key]) : row[column.key];
            },
            hasMore: true,
            onLoadMore: ({ loaded }) => new Promise((resolve) => {
                window.setTimeout(() => {
                    const next = logRows.slice(loaded, loaded + pageSize);
                    resolve({ rows: next, hasMore: loaded + next.length < logRows.length });
                }, 400);
            }),
            announce: (message) => liveRegion.announce(message)
        });
        totalsTable.element.setAttribute('data-gallery-totals-table', '');
        totalsHost.replaceWith(totalsTable.element);
    }
    for (const opener of document.querySelectorAll('[data-dialog-open]')) {
        opener.addEventListener('click', async () => {
            const dialog = document.getElementById(opener.dataset.dialogOpen);
            const input = dialog.querySelector('[data-dialog-word]');
            const action = dialog.querySelector('[data-dialog-typed]');
            if (input) {
                input.value = '';
                action.disabled = true;
            }
            const accepted = await confirmDialog(dialog, { opener, initialFocus: input ?? undefined });
            document.querySelector('[data-dialog-result]').textContent = accepted ? 'Sample action confirmed.' : 'Kept unchanged.';
        });
    }
    const typed = document.querySelector('[data-dialog-typed]');
    const word = document.querySelector('[data-dialog-word]');
    word?.addEventListener('input', () => {
        typed.disabled = word.value !== 'DELETE';
    });
    typed?.addEventListener('click', () => {
        if (word.value === 'DELETE') {
            typed.closest('dialog').close('erase');
        }
    });
    for (const row of document.querySelectorAll('[data-inline-confirm-row]')) {
        attachInlineConfirm(row, {
            onConfirm: () => {
                document.querySelector('[data-inline-confirm-result]').textContent = 'Sample note deletion confirmed.';
            }
        });
    }
    const menuResult = document.querySelector('[data-menu-result]');
    attachMenu(document.getElementById('menu-demo-trigger'), document.getElementById('menu-demo'), {
        onSelect: (item) => {
            menuResult.textContent = `Last action: ${item.textContent.trim()}`;
        }
    });
    for (const collapsible of document.querySelectorAll('[data-collapsible]')) {
        attachCollapsible(collapsible);
    }
    const sampleReleases = [
        {
            version: '1.3.0',
            isPreRelease: true,
            tag: 'in development',
            isLatest: true,
            entries: [
                { rawText: 'FrontEnd: **[breaking]** Moved settings to `theme-switch` with [migration notes](docs/upgrade.md).', text: 'Moved settings to `theme-switch` with [migration notes](docs/upgrade.md).', category: 'ux', isUserFacing: true, isBreaking: true },
                { rawText: 'DevEx: Updated `vitest` snapshots for dark mode.', text: 'Updated `vitest` snapshots for dark mode.', category: 'internal', isUserFacing: false, isBreaking: false }
            ]
        },
        {
            version: '1.2.0',
            isPreRelease: false,
            tag: 'released: 2026-11-23',
            isLatest: false,
            entries: [
                { rawText: 'BackEnd: Added `offline` export for saved notes.', text: 'Added `offline` export for saved notes.', category: 'feature', isUserFacing: true, isBreaking: false },
                { rawText: 'Fix: Restored keyboard focus after closing a panel.', text: 'Restored keyboard focus after closing a panel.', category: 'fix', isUserFacing: true, isBreaking: false }
            ]
        },
        {
            version: '1.1.1',
            isPreRelease: false,
            tag: '2026-11-18',
            isLatest: false,
            entries: [
                { rawText: 'Docs: Clarified `vendor` setup steps.', text: 'Clarified `vendor` setup steps.', category: 'internal', isUserFacing: false, isBreaking: false }
            ]
        },
        {
            version: '1.1.0',
            isPreRelease: false,
            tag: 'released: 2026-11-10 • broken',
            isLatest: false,
            entries: [
                { rawText: 'CLI: Added `check` integrity verification.', text: 'Added `check` integrity verification.', category: 'client', isUserFacing: true, isBreaking: false }
            ]
        }
    ];
    const highlightsDemo = document.querySelector('[data-release-notes-demo="highlights"]');
    if (highlightsDemo) {
        attachReleaseNotes(highlightsDemo, { releases: sampleReleases.slice(0, 3), idPrefix: 'gallery-release-notes-highlights' });
    }
    const groupedDemo = document.querySelector('[data-release-notes-demo="grouped"]');
    if (groupedDemo) {
        attachReleaseNotes(groupedDemo, { releases: sampleReleases, showFilter: false, groupByArea: true, showStatus: true, pageSize: 2, idPrefix: 'gallery-release-notes-grouped' });
    }
    const helpDemo = document.querySelector('[data-help-page-demo]');
    if (helpDemo) {
        attachHelpPage(helpDemo, {
            readLocation: false,
            feedback: { address: 'support@example.test', appName: 'Gallery', version: '0.4.1', user: { name: 'Alex North', email: 'alex@example.test' } }
        });
    }
    for (const root of document.querySelectorAll('[data-markdown-demo]')) {
        const { markdown, options } = markdownSamples[root.dataset.markdownDemo];
        root.replaceChildren(...renderMarkdown(markdown, { document, ...options }));
    }
    for (const tabs of document.querySelectorAll('[data-tabs-root]')) {
        attachTabs(tabs);
    }
    const accountResult = document.querySelector('[data-account-menu-result]');
    const session = document.querySelector('[data-account-menu-demo-session]');
    const sample = { name: 'Alex North' };
    const accountMenu = attachAccountMenu(document.getElementById('account-menu-demo-root'), {
        account: sample,
        route: '#/bin',
        onSelect: (item, event) => {
            if (item.hasAttribute('href')) {
                // The sample routes stay on the gallery page.
                event.preventDefault();
                const route = item.getAttribute('href');
                accountMenu.setRoute(route);
                accountResult.textContent = `Route: ${route}`;
            }
            else if (item === session) {
                const signedIn = session.textContent === 'Sign out';
                accountMenu.setAccount(signedIn ? null : sample);
                session.textContent = signedIn ? 'Sign in' : 'Sign out';
            }
        }
    });
    attachTooltip(document.getElementById('tooltip-demo-trigger'), document.getElementById('tooltip-demo'));
    const filter = document.getElementById('popover-demo-trigger');
    const panel = document.getElementById('popover-demo');
    const boxes = [...panel.querySelectorAll('input[type="checkbox"]')];
    const showFilter = () => {
        const checked = boxes.filter((box) => box.checked).map((box) => box.value);
        filter.querySelector('[data-popover-value]').textContent = checked.length > 0 ? `: ${checked.join(', ')}` : '';
    };
    attachPopover(filter, panel);
    panel.addEventListener('change', showFilter);
    panel.querySelector('[data-popover-clear]').addEventListener('click', () => {
        for (const box of boxes) {
            box.checked = false;
        }
        showFilter();
    });
    const toaster = createToast({
        region: document.getElementById('toast-demo-region'),
        liveRegion,
        undoShortcut: true
    });
    const toastResult = document.querySelector('[data-toast-result]');
    const selectionRoot = document.querySelector('[data-selection-root]');
    const selection = attachSelection(selectionRoot);
    selectionRoot.addEventListener('selection:action', event => {
        if (event.detail.action !== 'bin') {
            return;
        }
        const rows = [...selectionRoot.querySelectorAll('[data-selection-item]')]
            .filter(item => event.detail.values.includes(item.value)).map(item => item.closest('li'));
        selection.clear();
        for (const row of rows) {
            row.hidden = true;
        }
        selection.refresh();
        toaster.show(`${rows.length} sample tasks moved to the recycle bin.`, {
            onAction: () => {
                for (const row of rows) {
                    row.hidden = false;
                }
                selection.refresh();
                selectionRoot.querySelector('[data-selection-all]').focus();
            }
        });
    });
    const deleteSample = () => {
        toastResult.textContent = 'Sample task deleted.';
        toaster.show('Sample task moved to the recycle bin.', {
            onAction: () => {
                toastResult.textContent = 'Sample task restored.';
            }
        });
    };
    document.getElementById('toast-demo-delete').addEventListener('click', deleteSample);
    document.getElementById('toast-demo-update').addEventListener('click', () => {
        toaster.show('A new version is ready.', {
            actionLabel: 'Reload',
            persistent: true,
            onAction: () => {
                toastResult.textContent = 'Reload chosen.';
            }
        });
    });
    const toastModal = document.getElementById('toast-modal');
    document.getElementById('toast-demo-modal').addEventListener('click', () => openDialog(toastModal));
    toastModal.querySelector('[data-toast-modal-delete]').addEventListener('click', deleteSample);
    const downloadRegion = document.querySelector('[data-file-download-region]');
    const downloadResult = document.querySelector('[data-file-download-result]');
    if (downloadRegion) {
        const downloadToaster = createToast({ region: downloadRegion, liveRegion, undoShortcut: true });
        document.querySelector('[data-file-download-json]')?.addEventListener('click', (event) => {
            const filename = event.currentTarget.dataset.fileDownloadJson;
            downloadJson({ app: 'support.webapp', exportedAt: '2026-11-23T00:00:00Z' }, filename);
            downloadResult.textContent = `Download status: downloaded ${filename}.`;
        });
        // A download action runs from its menu item; the item reads "Preparing the file…" while it runs.
        const rawItem = document.querySelector('[data-file-download-action]');
        const rawLabel = rawItem.querySelector('.menu__label');
        const rawLog = downloadAction({
            id: 'sample-log.raw', title: 'Download raw', filename: () => 'session-s-0042-raw.log',
            source: async ({ progress }) => {
                progress('page 1 of 2');
                await new Promise((resolve) => setTimeout(resolve, 400));
                progress('page 2 of 2');
                return '2026-12-22T10:30:00Z INFO step 1 of 2 finished\n2026-12-22T10:30:20Z INFO step 2 of 2 finished\n';
            }
        }, {
            toast: downloadToaster,
            app: {
                disableAction: (id, reason) => {
                    rawItem.setAttribute('aria-disabled', 'true');
                    rawLabel.after(Object.assign(document.createElement('span'), { className: 'menu__hint', id: 'file-download-raw-hint', textContent: reason }));
                    rawItem.setAttribute('aria-describedby', 'file-download-raw-hint');
                },
                enableAction: () => {
                    rawItem.removeAttribute('aria-disabled');
                    rawItem.removeAttribute('aria-describedby');
                    rawItem.querySelector('.menu__hint')?.remove();
                    downloadResult.textContent = 'Download status: downloaded session-s-0042-raw.log from the Actions menu.';
                }
            }
        });
        attachMenu(document.querySelector('[popovertarget="file-download-actions"]'), document.getElementById('file-download-actions'), {
            onSelect: (item) => {
                if (item === rawItem) {
                    rawLog.run();
                }
            }
        });
        document.querySelector('[data-file-download-toast]')?.addEventListener('click', (event) => {
            const filename = event.currentTarget.dataset.fileDownloadToast;
            downloadToaster.show('Account export is ready.', {
                download: { json: { account: 'Alex North', exportedAt: '2026-11-23T00:00:00Z' }, filename },
                onAction: () => {
                    downloadResult.textContent = `Download status: downloaded ${filename} from toast.`;
                }
            });
        });
    }
}
