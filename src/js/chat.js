/**
 * Chat panel for an assistant (ADR-0003): messages, a growing message box, streamed Markdown answers, and open questions.
 *
 * - Talks to its app only through `options.source`; the component never calls `fetch` and knows no route.
 * - Renders assistant text through `markdown.js` while it arrives; our own and system messages stay plain text.
 * - Follows the newest text at the bottom, and offers Jump to latest once we scrolled up.
 * - Turns Send into Stop while an answer runs, and into Retry after a failed send.
 * - Lists open questions in place of the chat, each with its own answer box and kept draft.
 * - Loads older messages near the top while the text in view keeps its place.
 * - Searches the conversation in place of the chat, and jumps to a found message.
 * - Builds all nodes with `createElement`, never with `innerHTML`.
 */

import { createIcon } from './icon.js';
import { attachInlineConfirm } from './inline-confirm.js';
import { renderMarkdown } from './markdown.js';
import { attachLabelTooltips } from './tooltip.js';

const DEFAULT_LABELS = {
    title: 'Assistant',
    questionsTitle: 'Open questions',
    back: 'Back to the chat',
    newConversation: 'New conversation',
    confirmGroup: 'Confirm new conversation',
    confirmQuestion: 'Start a new conversation?',
    confirmDetail: 'This clears the current messages.',
    confirmYes: 'New conversation',
    confirmNo: 'Cancel',
    messages: 'Messages',
    loading: 'Loading the messages',
    emptyTitle: 'No messages yet',
    emptyText: 'Ask a question to start the conversation.',
    loadErrorTitle: 'Messages did not load',
    loadErrorText: reason => reason || 'The server did not answer.',
    retry: 'Retry',
    jump: 'Jump to latest',
    input: 'Message to the assistant',
    placeholder: 'Ask a question',
    hint: 'Enter sends, Shift+Enter adds a line.',
    unavailable: 'The assistant is not available. You can still write a draft.',
    send: 'Send',
    stop: 'Stop',
    stopName: 'Stop the answer',
    sendFailed: reason => `The message was not sent${reason ? `: ${reason}` : '.'}`,
    answerInterrupted: reason => `The answer stopped early${reason ? `: ${reason}` : '.'}`,
    stopFailed: reason => `The answer could not be stopped${reason ? `: ${reason}` : '.'}`,
    resetFailed: reason => `The new conversation did not start${reason ? `: ${reason}` : '.'}`,
    you: 'You',
    assistant: 'Assistant',
    thinking: 'Thinking',
    steps: count => (count === 1 ? '1 step' : `${count} steps`),
    stopped: 'Stopped',
    failed: 'Failed',
    answering: author => `${author} is answering.`,
    answered: (author, text) => `${author} answered: ${text}`,
    note: (author, text) => (author ? `${author}: ${text}` : text),
    stoppedStatus: 'Stopped the answer.',
    resetDone: 'Started a new conversation.',
    questionsButton: count => (count === 0 ? 'Open questions' : `${count} open question${count === 1 ? '' : 's'}`),
    questionsRegion: 'Open questions',
    questionsNote: 'The assistant is not available, so answers cannot be sent.',
    questionsEmptyTitle: 'No open questions',
    questionsEmptyText: 'Questions from the assistant show here.',
    questionsFailed: reason => `The open questions did not load${reason ? `: ${reason}` : '.'}`,
    answer: 'Answer',
    draft: 'Draft',
    answerInput: text => `Answer to: ${text}`,
    cancel: 'Cancel',
    sendAnswer: 'Send answer',
    answerFailed: reason => `The answer was not sent${reason ? `: ${reason}` : '.'}`,
    answerSent: count => `Sent the answer. ${count === 0 ? 'No' : count} open question${count === 1 ? '' : 's'} left.`,
    newQuestion: 'New question.',
    showQuestion: 'Show the question',
    questionAnswered: 'Answered.',
    newQuestionStatus: author => (author ? `New question from ${author}.` : 'New question.'),
    loadingOlder: 'Loading older messages',
    olderFailed: 'Older messages did not load.',
    start: 'Start of conversation',
    loadingNewer: 'Loading newer messages',
    newerFailed: 'Newer messages did not load.',
    search: 'Search messages',
    searchTitle: 'Search messages',
    searchPlaceholder: 'Search messages',
    searchHint: count => `Type at least ${count} letters to search this conversation.`,
    searching: 'Searching',
    found: (count, more) => `${count}${more ? ' or more' : ''} message${count === 1 && !more ? '' : 's'} found`,
    noneFound: 'No messages found',
    searchFailed: reason => `The search failed${reason ? `: ${reason}` : '.'}`,
    moreMatches: 'Loading more matches',
    resultsLabel: 'Messages found',
    opening: 'Loading the message',
    openFailed: reason => `The message did not load${reason ? `: ${reason}` : '.'}`,
    shown: (author, time) => `Showing the message${author ? ` of ${author}` : ''}${time ? `, ${time}` : ''}.`
};

const DEFAULT_ICONS = {
    back: 'back',
    search: 'search',
    questions: 'help',
    newConversation: 'plus'
};

const ROLES = ['user', 'assistant', 'system'];
const MARKDOWN_LABELS = ['copy', 'copyDone', 'copied', 'copyFailed'];
// Within this distance from the bottom, in px, the view counts as following the newest text.
const FOLLOW_SLACK = 8;
// Within this distance from an edge of a scrolling list, in px, the next page loads.
const NEAR_EDGE = 80;
// How long a found message stays lit after a jump, in ms; chat.css fades it over the same time.
const FOUND_MS = 2400;
// Longest text before and after the found text in an excerpt, in characters.
const EXCERPT_BEFORE = 30;
const EXCERPT_AFTER = 50;

let instances = 0;

/**
 * Build an element with properties, attributes, and children.
 * @param {Document} doc document that creates the element
 * @param {string} tag element name
 * @param {object} [settings] `className`, `text`, `hidden`, `attributes`, and `dataset`
 * @param {...(Node|string|null|undefined)} children child nodes and texts; empty ones are skipped
 * @returns {HTMLElement} the element
 */
function build(doc, tag, settings = {}, ...children) {
    const element = doc.createElement(tag);
    if (settings.className) {
        element.className = settings.className;
    }
    if (settings.text !== undefined) {
        element.textContent = settings.text;
    }
    if (settings.hidden) {
        element.hidden = true;
    }
    for (const [name, value] of Object.entries(settings.attributes ?? {})) {
        if (value !== undefined && value !== null) {
            element.setAttribute(name, value);
        }
    }
    for (const [name, value] of Object.entries(settings.dataset ?? {})) {
        element.dataset[name] = value;
    }
    element.append(...children.filter(child => child !== null && child !== undefined));
    return element;
}

/**
 * Read the reason of a failure as one sentence.
 * @param {unknown} error rejection value
 * @returns {string} the reason ending in a period, or an empty string
 */
function reasonOf(error) {
    const reason = String(error?.message ?? error ?? '').trim();
    return reason && !/[.!?]$/.test(reason) ? `${reason}.` : reason;
}

/**
 * Format a timestamp as the local time of day, with the date for another day and the year for another year.
 * @param {string|undefined} value ISO 8601 timestamp
 * @returns {string} the time, or an empty string for a missing or invalid timestamp
 */
function timeOfDay(value) {
    const date = new Date(value ?? NaN);
    if (Number.isNaN(date.getTime())) {
        return '';
    }
    const today = new Date();
    const time = { hour: '2-digit', minute: '2-digit' };
    if (date.toDateString() === today.toDateString()) {
        return date.toLocaleTimeString([], time);
    }
    const year = date.getFullYear() === today.getFullYear() ? {} : { year: 'numeric' };
    return date.toLocaleString([], { month: 'short', day: 'numeric', ...year, ...time });
}

/**
 * Fill an element with the chat and attach its behavior.
 * @param {HTMLElement} element element that becomes the `.chat`; its content is replaced
 * @param {object} options chat options
 * @param {object} options.source the app's source object: `loadMessages` and `sendMessage`, and optionally
 *   `stopMessage`, `reset`, `loadQuestions`, `answerQuestion`, and `searchMessages` with `loadAround`
 * @param {Partial<typeof DEFAULT_LABELS>} [options.labels] replacements of visible texts; functions take the same arguments
 * @param {(href: string) => string|null|undefined} [options.link] link policy passed to the Markdown renderer
 * @param {object} [options.markdown] further options of `renderMarkdown`, such as `clipboard` and `announce`
 * @param {Node[]} [options.actions] app controls for the header slot, such as a Close button
 * @param {Partial<typeof DEFAULT_ICONS>} [options.icons] sprite icon names of the header buttons
 * @param {number} [options.headingLevel] level of the title heading, 2 by default
 * @param {number} [options.pageSize] number of messages asked from `loadMessages`, 50 by default
 * @param {number} [options.searchPageSize] number of matches asked from `searchMessages`, 20 by default
 * @param {number} [options.searchDelay] pause after typing before a search starts, 300 ms by default
 * @param {number} [options.searchMinLength] letters needed before a search starts, 2 by default
 * @param {(value: string|undefined) => string} [options.formatTime] formats `created-at`;
 *   by default the local time of day, with the date for another day
 * @param {() => string} [options.now] timestamp of messages the component adds itself, the current time by default
 * @param {boolean} [options.available] whether the assistant takes messages, `true` by default
 * @param {string} [options.unavailableReason] hint shown while the assistant is unavailable
 * @returns {{element: HTMLElement, destroy: () => void, reload: () => Promise<void>, focus: () => void,
 *   setAvailable: (available: boolean, reason?: string) => void, addMessage: (message: object) => void,
 *   refreshQuestions: () => Promise<void>, showMessage: (id: string) => Promise<void>}} the chat controller
 */
export function attachChat(element, options = {}) {
    const doc = element.ownerDocument;
    const view = doc.defaultView;
    const source = options.source;
    if (typeof source?.loadMessages !== 'function' || typeof source?.sendMessage !== 'function') {
        throw new TypeError('The chat source needs loadMessages and sendMessage.');
    }
    const labels = { ...DEFAULT_LABELS, ...options.labels };
    const icons = { ...DEFAULT_ICONS, ...options.icons };
    const formatTime = options.formatTime ?? timeOfDay;
    const now = options.now ?? (() => new Date().toISOString());
    const prefix = `chat-${++instances}`;
    const markdownLabels = Object.fromEntries(MARKDOWN_LABELS.filter(name => labels[name] !== undefined).map(name => [name, labels[name]]));
    const markdownOptions = { document: doc, link: options.link, labels: markdownLabels, ...options.markdown };
    const canStop = () => typeof source.stopMessage === 'function';
    const canReset = typeof source.reset === 'function';
    const hasQuestions = typeof source.loadQuestions === 'function';
    const hasSearch = typeof source.searchMessages === 'function';
    const canJump = typeof source.loadAround === 'function';
    if (hasSearch && !canJump) {
        throw new TypeError('A chat source with searchMessages needs loadAround.');
    }
    const pageSize = options.pageSize ?? 50;
    const searchPageSize = options.searchPageSize ?? 20;
    const searchDelay = options.searchDelay ?? 300;
    const searchMinLength = options.searchMinLength ?? 2;

    /**
     * Resolve a label, calling it with the arguments when it is a function.
     * @param {string} name label key
     * @param {...unknown} values label arguments
     * @returns {string} the visible text
     */
    const label = (name, ...values) => {
        const value = labels[name];
        return String(typeof value === 'function' ? value(...values) : value);
    };
    const el = (tag, settings, ...children) => build(doc, tag, settings, ...children);
    const iconButton = (className, name, icon, extra = {}) => el('button', {
        className: `icon-button ${className}`,
        attributes: { type: 'button', 'aria-label': name, title: name, ...extra }
    }, createIcon(doc, icon));

    // Header: Back, the title, the open questions button, New conversation, the app's slot, and the question asked in place.
    const back = iconButton('chat__back', label('back'), icons.back);
    back.hidden = true;
    const headingLevel = Math.min(6, Math.max(1, Math.floor(options.headingLevel ?? 2)));
    const title = el('h' + headingLevel, { className: 'chat__title', text: label('title'), attributes: { id: `${prefix}-title`, tabindex: '-1' } });
    const count = el('span', { className: 'badge badge--count chat__questions-count', hidden: true, attributes: { 'aria-hidden': 'true' } });
    const searchButton = iconButton('chat__search-button', label('search'), icons.search);
    searchButton.hidden = !hasSearch;
    const questionsButton = iconButton('chat__questions-button', label('questionsButton', 0), icons.questions);
    questionsButton.append(count);
    questionsButton.hidden = !hasQuestions;
    const newButton = iconButton('chat__new', label('newConversation'), icons.newConversation, {
        'data-inline-confirm-content': '',
        'data-inline-confirm-trigger': ''
    });
    const appActions = el('div', { className: 'chat__app-actions' }, ...(options.actions ?? []));
    const confirm = el('div', {
        className: 'inline-confirm chat__confirm',
        hidden: true,
        attributes: { 'data-inline-confirm': '', role: 'group', 'aria-label': label('confirmGroup'), tabindex: '-1' }
    },
    // Each sentence starts on its own line; Cancel comes before the action, both at the end edge.
    el('p', { className: 'inline-confirm__question chat__confirm-question' },
        el('span', { className: 'chat__confirm-line', text: label('confirmQuestion') }),
        ' ',
        el('span', { className: 'chat__confirm-line', text: label('confirmDetail') })),
    el('button', { className: 'button button--secondary button--small', text: label('confirmNo'), attributes: { type: 'button', 'data-inline-confirm-answer': 'no' } }),
    el('button', { className: 'button button--danger button--small', text: label('confirmYes'), attributes: { type: 'button', 'data-inline-confirm-answer': 'yes' } }));
    const header = el('header', { className: 'chat__header' }, back, title, searchButton, questionsButton, newButton, appActions, confirm);

    // Open questions view: a note while answers cannot be sent, the list, and its empty state.
    const questionsNote = el('p', { className: 'chat__questions-note', hidden: true, text: label('questionsNote'), attributes: { id: `${prefix}-note` } });
    const questionList = el('ol', { className: 'chat__question-list' });
    const questionsEmpty = el('div', { className: 'empty-state chat__questions-empty', hidden: true },
        el('p', { className: 'empty-state__title', text: label('questionsEmptyTitle') }),
        el('p', { className: 'empty-state__text', text: label('questionsEmptyText') }));
    const questionsView = el('div', {
        className: 'chat__questions',
        hidden: true,
        attributes: { role: 'region', 'aria-label': label('questionsRegion') }
    }, questionsNote, questionList, questionsEmpty);

    // Messages: the list, and its loading, empty, and failed states; Jump to latest floats at the bottom.
    const list = el('ol', { className: 'chat__messages' });
    const loading = el('section', { className: 'loading chat__loading', hidden: true, attributes: { 'aria-label': label('messages') } },
        el('p', { className: 'loading__status', text: label('loading'), attributes: { role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' } }),
        el('div', { className: 'loading__content', attributes: { 'aria-busy': 'true' } },
            el('div', { className: 'loading__skeleton', attributes: { 'aria-hidden': 'true' } },
                el('div', { className: 'loading__placeholder' }),
                el('div', { className: 'loading__placeholder' }),
                el('div', { className: 'loading__placeholder' }))));
    const empty = el('div', { className: 'empty-state chat__empty', hidden: true },
        el('p', { className: 'empty-state__title', text: label('emptyTitle') }),
        el('p', { className: 'empty-state__text', text: label('emptyText') }));
    const loadErrorText = el('p', { className: 'empty-state__text' });
    const loadRetry = el('button', { className: 'button', text: label('retry'), attributes: { type: 'button' } });
    const loadError = el('div', { className: 'empty-state chat__load-error', hidden: true },
        el('p', { className: 'empty-state__title', text: label('loadErrorTitle') }),
        loadErrorText,
        el('div', { className: 'empty-state__actions' }, loadRetry));
    const jump = el('button', { className: 'button button--secondary button--small chat__jump', hidden: true, text: label('jump'), attributes: { type: 'button' } });
    // A row at each edge of the messages says that a page loads or failed, or that the conversation starts here.
    const olderRow = el('p', { className: 'chat__edge chat__edge--older', hidden: true });
    const newerRow = el('p', { className: 'chat__edge chat__edge--end', hidden: true });
    const retryButton = () => el('button', { className: 'button button--secondary button--small', text: label('retry'), attributes: { type: 'button' } });
    const olderRetry = retryButton();
    const newerRetry = retryButton();
    const log = el('div', { className: 'chat__log', attributes: { role: 'region', 'aria-label': label('messages'), tabindex: '0' } },
        olderRow, list, newerRow, loading, empty, loadError, jump);

    // Search view: the field, a status line that starts where the typed text starts, and the scrolling matches.
    const searchStatus = el('p', { className: 'chat__search-status', text: label('searchHint', searchMinLength), attributes: { id: `${prefix}-search-status` } });
    const searchInput = el('input', {
        className: 'field__control chat__search-input',
        attributes: { type: 'search', autocomplete: 'off', 'aria-label': label('search'), 'aria-describedby': searchStatus.id, placeholder: label('searchPlaceholder') }
    });
    const results = el('ol', { className: 'chat__results', attributes: { 'aria-label': label('resultsLabel') } });
    const resultsEdge = el('p', { className: 'chat__edge', hidden: true });
    const searchRetry = retryButton();
    const resultsBox = el('div', { className: 'chat__results-box' }, results, resultsEdge);
    const searchView = el('div', { className: 'chat__search', hidden: true, attributes: { role: 'search', 'aria-label': label('search') } },
        el('div', { className: 'chat__search-bar' }, searchInput), searchStatus, resultsBox);

    // Message box: the alert of a failed send, the bar of a running answer, the box with Send, and the hint.
    const alert = el('div', { className: 'chat__error', hidden: true, attributes: { role: 'alert' } });
    const bar = el('div', { className: 'chat__bar', hidden: true, attributes: { 'aria-hidden': 'true' } });
    const hint = el('p', { className: 'chat__hint', text: label('hint'), attributes: { id: `${prefix}-hint` } });
    const input = el('textarea', {
        className: 'chat__input',
        attributes: { rows: '1', 'aria-label': label('input'), 'aria-describedby': hint.id, placeholder: label('placeholder') }
    });
    const send = el('button', { className: 'button button--small chat__send', text: label('send'), attributes: { type: 'submit' } });
    const composer = el('form', { className: 'chat__composer', attributes: { novalidate: '' } },
        bar, el('div', { className: 'chat__box' }, input, send), hint);
    const status = el('p', { className: 'visually-hidden chat__status', attributes: { role: 'status', 'aria-live': 'polite' } });

    element.classList.add('chat');
    element.setAttribute('aria-labelledby', title.id);
    if (element.localName !== 'section' && !element.hasAttribute('role')) {
        element.setAttribute('role', 'region');
    }
    element.replaceChildren(header, questionsView, searchView, log, alert, composer, status);

    /** @type {{message: object, item: HTMLElement}[]} */
    let entries = [];
    /** @type {{abort: AbortController, text: string, user: object, entry: object, started: boolean}|null} */
    let run = null;
    let following = true;
    let available = options.available !== false;
    let unavailableReason = options.unavailableReason;
    let failure = null;
    let destroyed = false;
    let loads = 0;
    let questions = [];
    /** Ids of the questions seen so far; `null` until the first load, so that load adds no New question line. */
    let known = null;
    const drafts = new Map();
    let openId = null;
    let savedScroll = 0;
    let hasOlder = false;
    /** The latest messages we left after a jump far back, as `{entries, hasOlder}`; `null` while they are on show. */
    let latest = null;
    /** State of the page above and below the messages: `idle`, `loading`, or `failed`. */
    let older = 'idle';
    let newer = 'idle';
    /** Rises on every reset, reload, and jump, so a page that answers late is dropped. */
    let pages = 0;
    let foundTimer = null;
    let searchRun = 0;
    let searchTimer = null;
    let matches = [];
    let matchesMore = false;
    let moreMatchesState = 'idle';
    let opening = false;

    const say = (text) => {
        status.textContent = text;
    };
    const inQuestions = () => element.classList.contains('chat--questions');
    const inSearch = () => element.classList.contains('chat--search');
    const atBottom = () => log.scrollHeight - log.scrollTop - log.clientHeight < FOLLOW_SLACK;
    // Changes above the text in view keep that text where it is: its distance from the bottom stays the same.
    const keepPlace = (change) => {
        const rest = log.scrollHeight - log.scrollTop;
        change();
        log.scrollTop = log.scrollHeight - rest;
    };
    // Rewrites an edge row only when its state changed, so a focused Retry keeps the focus.
    const setEdge = (row, state, parts) => {
        row.hidden = list.hidden || state === 'hidden';
        if (row.dataset.state !== state) {
            row.dataset.state = state;
            row.replaceChildren(...parts);
        }
    };
    function showEdges() {
        const top = older !== 'idle' ? older : (!hasOlder && entries.length > 0 ? 'start' : 'hidden');
        keepPlace(() => setEdge(olderRow, top, top === 'failed' ? [label('olderFailed'), olderRetry] : [top === 'hidden' ? '' : label(top === 'loading' ? 'loadingOlder' : 'start')]));
        const bottom = newer === 'idle' ? 'hidden' : newer;
        setEdge(newerRow, bottom, bottom === 'failed' ? [label('newerFailed'), newerRetry] : [bottom === 'hidden' ? '' : label('loadingNewer')]);
    }
    // Returns from a page far back to the latest messages we left.
    const rejoinLatest = () => {
        pages += 1;
        older = 'idle';
        newer = 'idle';
        entries = latest.entries;
        hasOlder = latest.hasOlder;
        latest = null;
        list.replaceChildren(...entries.map(entry => entry.item));
    };
    const toLatest = () => {
        if (latest) {
            rejoinLatest();
            showOnly(entries.length ? list : empty);
        }
        log.scrollTop = log.scrollHeight;
        following = true;
        jump.hidden = true;
    };
    // Keeps the newest text in view while we follow, and offers Jump to latest once we scrolled up.
    const grew = () => {
        if (following) {
            toLatest();
        }
        else {
            jump.hidden = false;
        }
    };
    // Scrolls a box so a part shows in full, or from its first line when it is taller than the box.
    const reveal = (box, part) => {
        const frame = box.getBoundingClientRect();
        const at = part.getBoundingClientRect();
        if (at.top < frame.top || at.height > frame.height) {
            box.scrollTop += at.top - frame.top;
        }
        else if (at.bottom > frame.bottom) {
            box.scrollTop += at.bottom - frame.bottom;
        }
    };
    function showOnly(part) {
        list.hidden = part !== list;
        for (const other of [loading, empty, loadError]) {
            other.hidden = part !== other;
        }
        showEdges();
    }
    // Grows a box with its text up to its maximum height, then lets it scroll inside itself.
    const autosize = (box) => {
        box.style.blockSize = 'auto';
        const max = parseFloat(view.getComputedStyle(box).maxBlockSize);
        const height = box.scrollHeight;
        const full = Number.isFinite(max) && height > max;
        box.classList.toggle('chat__input--full', full);
        box.style.blockSize = height > 0 ? `${full ? max : height}px` : '';
    };

    // Send reads Stop while an answer runs and Retry after a failed send; without Stop in the source it waits for the end.
    const updateSend = () => {
        const stopping = Boolean(run) && canStop();
        send.textContent = label(stopping ? 'stop' : failure?.retry ? 'retry' : 'send');
        send.classList.toggle('button--secondary', stopping);
        if (stopping) {
            send.setAttribute('aria-label', label('stopName'));
        }
        else {
            send.removeAttribute('aria-label');
        }
        bar.hidden = !run;
        send.disabled = !available || (Boolean(run) && !canStop());
    };
    // Shows or clears the alert above the message box; `retry` makes Send read Retry until the text changes.
    const setFailure = (text, retry = false) => {
        failure = text ? { retry } : null;
        alert.textContent = text ?? '';
        alert.hidden = !text;
        updateSend();
    };

    const authorOf = message => message.author ?? (message.role === 'user' ? label('you') : message.role === 'assistant' ? label('assistant') : '');
    const metaOf = (author, createdAt) => el('p', { className: 'chat__meta', text: [author, formatTime(createdAt)].filter(Boolean).join(' · ') });
    const isOpen = id => questions.some(question => String(question.id) === String(id));
    const progressText = (message) => {
        const latest = message.activities?.at(-1);
        return el('span', { className: `chat__progress-text${latest ? '' : ' chat__progress-text--thinking'}`, text: latest ?? label('thinking') });
    };

    /**
     * Build the list item of one message.
     * @param {object} message message of the source, or one the component added
     * @returns {HTMLElement} the `.chat__message` item
     */
    const messageItem = (message) => {
        const role = ROLES.includes(message.role) ? message.role : 'system';
        const item = el('li', { className: `chat__message chat__message--${role}` }, metaOf(authorOf({ ...message, role }), message['created-at']));
        if (message.id !== undefined && message.id !== null) {
            item.dataset.id = String(message.id);
        }
        const questionId = message['question-id'];
        if (role === 'system' && questionId !== undefined && questionId !== null) {
            item.classList.add('chat__message--question');
            const link = isOpen(questionId)
                ? el('button', { className: 'link-button chat__link', text: label('showQuestion'), attributes: { type: 'button' }, dataset: { question: String(questionId) } })
                : label('questionAnswered');
            item.append(el('p', { className: 'chat__text' }, `${label('newQuestion')} `, link));
            return item;
        }
        if (role === 'system') {
            item.append(el('p', { className: 'chat__text', text: message.text ?? '' }));
            return item;
        }
        if (message.question) {
            item.classList.add('chat__message--answer');
            item.append(el('blockquote', { className: 'chat__quote' },
                el('p', { className: 'chat__meta', text: message.question.author ?? '' }),
                el('p', { className: 'chat__text', text: message.question.text ?? '' })));
        }
        if (role === 'user') {
            item.append(el('p', { className: 'chat__text', text: message.text ?? '' }));
            return item;
        }
        item.append(el('div', { className: 'markdown chat__body' }, ...renderMarkdown(message.text ?? '', markdownOptions)));
        if (message.state === 'running') {
            item.append(el('p', { className: 'chat__progress' }, progressText(message)));
            return item;
        }
        if (message.activities?.length) {
            item.append(el('details', { className: 'chat__activities' },
                el('summary', { text: label('steps', message.activities.length) }),
                el('ul', {}, ...message.activities.map(line => el('li', { text: line })))));
        }
        if (message.state === 'stopped' || message.state === 'failed') {
            const failed = message.state === 'failed';
            item.append(el('p', { className: 'chat__state' },
                el('span', { className: `badge${failed ? ' badge--danger' : ''}`, text: label(failed ? 'failed' : 'stopped') })));
        }
        return item;
    };

    const sameId = (entry, id) => String(entry.message.id) === String(id);
    const findEntry = id => (id === undefined || id === null ? undefined : [...entries, ...(latest?.entries ?? [])].find(entry => sameId(entry, id)));
    const toEntries = messages => messages.map(message => ({ message, item: messageItem(message) }));
    // The id the server knows a message by; lines the component added itself and unsent messages have none.
    const serverId = entry => (entry.local || entry.message.id === undefined || entry.message.id === null ? null : String(entry.message.id));
    // A message that arrives while we read far back joins the latest messages we left.
    const append = (message, local = false) => {
        const entry = { message, item: messageItem(message), local };
        if (latest) {
            latest.entries.push(entry);
        }
        else {
            entries.push(entry);
            showOnly(list);
            list.append(entry.item);
        }
        grew();
        return entry;
    };
    const redraw = (entry, message = entry.message) => {
        const item = messageItem(message);
        entry.item.replaceWith(item);
        entry.message = message;
        entry.item = item;
    };
    const remove = (entry) => {
        entry.item.remove();
        entries = entries.filter(other => other !== entry);
        if (latest) {
            latest.entries = latest.entries.filter(other => other !== entry);
        }
        else if (entries.length === 0) {
            showOnly(empty);
        }
        else {
            showEdges();
        }
    };
    // Adds a message, or replaces the one with the same id.
    const upsert = (message) => {
        const entry = findEntry(message.id);
        if (entry) {
            redraw(entry, message);
            grew();
            return entry;
        }
        return append(message);
    };

    // Ends the running answer with its final message, and tells screen readers the answer.
    const endRun = (current, message) => {
        if (run !== current) {
            return;
        }
        run = null;
        const final = { ...(message ?? current.entry.message) };
        if (!final.state || final.state === 'running') {
            final.state = 'done';
        }
        redraw(current.entry, final);
        updateSend();
        grew();
        if (final.state === 'done') {
            say(label('answered', authorOf(final), current.entry.item.querySelector('.chat__body').textContent));
        }
    };
    // A send that failed before any answer returns our text to the box; a broken answer keeps what arrived.
    const failRun = (current, error) => {
        if (run !== current) {
            return;
        }
        run = null;
        if (!current.started && !current.entry.message.text) {
            remove(current.entry);
            remove(current.user);
            input.value = input.value ? `${current.text}\n${input.value}` : current.text;
            autosize(input);
            setFailure(label('sendFailed', reasonOf(error)), true);
        }
        else {
            redraw(current.entry, { ...current.entry.message, state: 'failed' });
            setFailure(label('answerInterrupted', reasonOf(error)));
        }
        following = true;
        toLatest();
    };
    const onEvent = (current, event) => {
        if (run !== current || !event) {
            return;
        }
        const message = current.entry.message;
        if (event.type === 'message-start') {
            current.started = true;
            redraw(current.entry, { ...message, ...event.message, text: event.message?.text ?? message.text, activities: [...(event.message?.activities ?? message.activities)], state: 'running' });
            say(label('answering', authorOf(current.entry.message)));
            grew();
        }
        else if (event.type === 'text-delta') {
            message.text += event.text ?? '';
            current.entry.item.querySelector('.chat__body').replaceChildren(...renderMarkdown(message.text, markdownOptions));
            grew();
        }
        else if (event.type === 'activity') {
            message.activities.push(event.text);
            current.entry.item.querySelector('.chat__progress').replaceChildren(progressText(message));
            grew();
        }
        else if (event.type === 'message-end') {
            endRun(current, event.message);
        }
    };
    // Marks the running answer stopped at once, asks the server to end it, and aborts the send.
    const stop = () => {
        const current = run;
        if (!current) {
            return;
        }
        run = null;
        redraw(current.entry, { ...current.entry.message, state: 'stopped' });
        updateSend();
        grew();
        say(label('stoppedStatus'));
        const id = current.entry.message.id;
        if (canStop() && id !== undefined && id !== null) {
            Promise.resolve().then(() => source.stopMessage(id)).catch((error) => {
                if (!destroyed) {
                    setFailure(label('stopFailed', reasonOf(error)));
                }
            });
        }
        current.abort.abort();
    };
    const submit = () => {
        if (destroyed) {
            return;
        }
        if (run) {
            if (canStop()) {
                stop();
            }
            return;
        }
        const text = input.value.trim();
        if (!text || !available) {
            return;
        }
        setFailure(null);
        const user = append({ role: 'user', text, 'created-at': now() });
        input.value = '';
        autosize(input);
        const current = { abort: new AbortController(), text, user, entry: null, started: false };
        current.entry = append({ role: 'assistant', text: '', state: 'running', activities: [], 'created-at': now() });
        run = current;
        updateSend();
        toLatest();
        let pending;
        try {
            pending = Promise.resolve(source.sendMessage(text, { onEvent: event => onEvent(current, event), signal: current.abort.signal }));
        }
        catch (error) {
            pending = Promise.reject(error);
        }
        pending.then(message => endRun(current, message), error => failRun(current, error));
    };

    // Open questions: the header button carries their number and opens their list in place of the chat.
    const questionOf = id => questions.find(question => String(question.id) === String(id));
    const itemOf = id => [...questionList.children].find(item => item.dataset.id === String(id));
    const answerTarget = item => item?.querySelector('.chat__answer-button:not([hidden]), textarea');
    const updateCount = () => {
        const total = questions.length;
        const name = label('questionsButton', total);
        count.textContent = total > 99 ? '99+' : String(total);
        count.hidden = total === 0;
        questionsButton.setAttribute('aria-label', name);
        questionsButton.setAttribute('title', name);
        questionList.hidden = total === 0;
        questionsEmpty.hidden = total > 0;
    };
    const setAnswerable = (button) => {
        button.disabled = !available;
        if (available) {
            button.removeAttribute('aria-describedby');
        }
        else {
            button.setAttribute('aria-describedby', questionsNote.id);
        }
    };
    // One question: who asks and when, its full text, a Draft badge for an unsent answer, and its own Answer button.
    const questionItem = (question) => {
        const answer = el('button', {
            className: 'button button--secondary button--small chat__answer-button',
            text: label('answer'),
            attributes: { type: 'button' },
            dataset: { action: 'answer' }
        });
        setAnswerable(answer);
        const draft = el('span', { className: 'badge chat__draft', text: label('draft'), hidden: !drafts.get(String(question.id))?.trim() });
        return el('li', { className: 'chat__question', dataset: { id: String(question.id) } },
            el('p', { className: 'chat__meta' }, `${[question.author, formatTime(question['created-at'])].filter(Boolean).join(' · ')} `, draft),
            el('p', { className: 'chat__question-text', text: question.text ?? '' }),
            answer);
    };
    // As in the chat: a failed answer shows its alert, and Send answer reads Retry until the text changes.
    const setAnswerFailure = (form, text) => {
        const error = form.querySelector('.chat__answer-error');
        error.textContent = text ?? '';
        error.hidden = !text;
        form.querySelector('[type="submit"]').textContent = label(text ? 'retry' : 'sendAnswer');
    };
    // Closing a box keeps its text as the question's draft, so nothing typed is lost.
    const closeAnswer = (focusButton) => {
        const item = openId === null ? undefined : itemOf(openId);
        const id = openId;
        openId = null;
        if (!item) {
            return;
        }
        const form = item.querySelector('.chat__answer');
        drafts.set(id, form.querySelector('textarea').value);
        form.remove();
        item.querySelector('.chat__draft').hidden = !drafts.get(id).trim();
        const button = item.querySelector('.chat__answer-button');
        button.hidden = false;
        if (focusButton) {
            button.focus();
        }
    };
    // Only one box is open at a time; opening another keeps the first one's text as its draft.
    const openAnswer = (id) => {
        if (openId === id || !available) {
            return;
        }
        closeAnswer(false);
        const item = itemOf(id);
        const question = questionOf(id);
        if (!item || !question) {
            return;
        }
        const box = el('textarea', { className: 'chat__input', attributes: { rows: '2', 'aria-label': label('answerInput', String(question.text ?? '').slice(0, 60)) } });
        box.value = drafts.get(id) ?? '';
        item.querySelector('.chat__answer-button').hidden = true;
        item.append(el('form', { className: 'chat__answer', attributes: { novalidate: '' } },
            el('div', { className: 'chat__box' }, box),
            el('p', { className: 'chat__answer-error', hidden: true, attributes: { role: 'alert' } }),
            el('div', { className: 'chat__answer-actions' },
                el('button', { className: 'button button--secondary button--small', text: label('cancel'), attributes: { type: 'button' }, dataset: { action: 'cancel' } }),
                el('button', { className: 'button button--small', text: label('sendAnswer'), attributes: { type: 'submit' } }))));
        openId = id;
        autosize(box);
        box.focus();
        reveal(questionsView, item);
        box.setSelectionRange(box.value.length, box.value.length);
    };
    // Redraws the New question lines, so the link of a question that left the list reads Answered.
    const redrawQuestionLines = () => {
        for (const entry of [...entries, ...(latest?.entries ?? [])]) {
            if (entry.message['question-id'] !== undefined && entry.message['question-id'] !== null) {
                redraw(entry);
            }
        }
    };
    // The question leaves the list; when it held the focus, the next one, else Back, gets it.
    const removeQuestion = (id, moveFocus) => {
        const item = itemOf(id);
        questions = questions.filter(question => String(question.id) !== String(id));
        drafts.delete(String(id));
        if (openId === String(id)) {
            openId = null;
        }
        const next = item?.nextElementSibling ?? item?.previousElementSibling;
        const hadFocus = Boolean(item?.contains(doc.activeElement));
        item?.remove();
        updateCount();
        if ((moveFocus || hadFocus) && inQuestions()) {
            (answerTarget(next) ?? back).focus();
        }
    };
    /**
     * Take over the open questions of the server: new ones join the list and the chat, answered ones leave the list.
     * @param {object[]} loaded open questions of the source
     */
    const applyQuestions = (loaded) => {
        const sorted = [...loaded].sort((a, b) => String(a['created-at'] ?? '').localeCompare(String(b['created-at'] ?? '')));
        const ids = new Set(sorted.map(question => String(question.id)));
        for (const question of [...questions]) {
            if (!ids.has(String(question.id))) {
                removeQuestion(String(question.id), false);
            }
        }
        const fresh = sorted.filter(question => !questionOf(question.id));
        questions = [...questions, ...fresh];
        questionList.append(...fresh.map(questionItem));
        updateCount();
        for (const question of fresh) {
            if (known && !known.has(String(question.id))) {
                append({ id: `question-${question.id}`, role: 'system', author: question.author, 'created-at': question['created-at'], 'question-id': question.id }, true);
                say(label('newQuestionStatus', question.author));
            }
        }
        known = new Set([...(known ?? []), ...ids]);
        redrawQuestionLines();
    };
    const sendAnswer = (form) => {
        const id = form.closest('.chat__question').dataset.id;
        const question = questionOf(id);
        const text = form.querySelector('textarea').value.trim();
        if (!text || !available || !question || typeof source.answerQuestion !== 'function') {
            return;
        }
        setAnswerFailure(form, null);
        const buttons = [...form.querySelectorAll('button')];
        for (const button of buttons) {
            button.disabled = true;
        }
        Promise.resolve().then(() => source.answerQuestion(question.id, text)).then((message) => {
            if (destroyed) {
                return;
            }
            // Our own answer counts as a send: Back shows it at the bottom of the chat.
            following = true;
            removeQuestion(id, true);
            upsert(message ?? { role: 'user', text, 'created-at': now(), question: { author: question.author, text: question.text } });
            redrawQuestionLines();
            say(label('answerSent', questions.length));
        }, (error) => {
            if (destroyed || !form.isConnected) {
                return;
            }
            for (const button of buttons) {
                button.disabled = false;
            }
            setAnswerFailure(form, label('answerFailed', reasonOf(error)));
            reveal(questionsView, form);
        });
    };
    const showQuestions = (targetId) => {
        confirm.hidden = true;
        if (!inQuestions()) {
            savedScroll = log.scrollTop;
        }
        element.classList.add('chat--questions');
        searchButton.hidden = true;
        questionsButton.hidden = true;
        newButton.hidden = true;
        back.hidden = false;
        questionsView.hidden = false;
        title.textContent = label('questionsTitle');
        const item = targetId === null ? undefined : itemOf(targetId);
        if (item) {
            reveal(questionsView, item);
            answerTarget(item).focus();
        }
        else {
            questionsView.scrollTop = 0;
            title.focus();
        }
    };
    // Back shows the chat where we left it, with the drafted message still in the box.
    const showChat = () => {
        element.classList.remove('chat--questions');
        questionsView.hidden = true;
        back.hidden = true;
        searchButton.hidden = !hasSearch;
        questionsButton.hidden = !hasQuestions;
        newButton.hidden = !canReset;
        title.textContent = label('title');
        if (following) {
            toLatest();
        }
        else {
            log.scrollTop = savedScroll;
        }
        autosize(input);
        (hasQuestions ? questionsButton : input).focus();
    };

    const refreshQuestions = () => {
        if (!hasQuestions) {
            return Promise.resolve();
        }
        return Promise.resolve().then(() => source.loadQuestions()).then((loaded) => {
            if (!destroyed) {
                applyQuestions(loaded ?? []);
            }
        }, (error) => {
            if (!destroyed) {
                say(label('questionsFailed', reasonOf(error)));
            }
        });
    };
    const loadMessages = () => {
        const load = ++loads;
        pages += 1;
        older = 'idle';
        newer = 'idle';
        latest = null;
        showOnly(loading);
        return Promise.resolve().then(() => source.loadMessages({ before: undefined, limit: pageSize })).then((page) => {
            if (destroyed || load !== loads) {
                return;
            }
            hasOlder = Boolean(page?.hasOlder);
            // A send that started during the load keeps its own two messages at the end.
            const own = run ? [run.user, run.entry] : [];
            const loaded = (page?.messages ?? []).filter(message => !own.some(entry => entry.message.id !== undefined && String(entry.message.id) === String(message.id)));
            entries = [...toEntries(loaded), ...own];
            list.replaceChildren(...entries.map(entry => entry.item));
            showOnly(entries.length ? list : empty);
            toLatest();
        }, (error) => {
            if (destroyed || load !== loads) {
                return;
            }
            loadErrorText.textContent = label('loadErrorText', reasonOf(error));
            showOnly(loadError);
        });
    };
    const reload = () => Promise.all([loadMessages(), refreshQuestions()]).then(() => undefined);

    // Only one older page loads at a time; a failed page waits for Retry and loads nothing by itself.
    const loadOlder = () => {
        const first = entries.find(entry => serverId(entry) !== null);
        if (destroyed || older !== 'idle' || !hasOlder || list.hidden || !first) {
            return;
        }
        older = 'loading';
        showEdges();
        const mine = pages;
        Promise.resolve().then(() => source.loadMessages({ before: serverId(first), limit: pageSize })).then((page) => {
            if (destroyed || mine !== pages) {
                return;
            }
            older = 'idle';
            const added = toEntries((page?.messages ?? []).filter(message => !findEntry(message.id)));
            hasOlder = Boolean(page?.hasOlder) && added.length > 0;
            entries = [...added, ...entries];
            keepPlace(() => list.prepend(...added.map(entry => entry.item)));
            showEdges();
            fillView();
        }, (error) => {
            if (destroyed || mine !== pages) {
                return;
            }
            older = 'failed';
            showEdges();
            say(label('olderFailed', reasonOf(error)));
        });
    };
    // A view too short to scroll, such as a tall screen with few messages, loads older pages until it can.
    function fillView() {
        if (log.clientHeight > 0 && log.scrollTop < NEAR_EDGE) {
            loadOlder();
        }
    }
    // After a jump far back, scrolling down loads newer pages until they meet the latest messages we left.
    const loadNewer = () => {
        const last = entries.findLast(entry => serverId(entry) !== null);
        if (destroyed || !latest || newer !== 'idle' || !last) {
            return;
        }
        newer = 'loading';
        showEdges();
        const mine = pages;
        Promise.resolve().then(() => source.loadMessages({ after: serverId(last), limit: pageSize })).then((page) => {
            if (destroyed || mine !== pages) {
                return;
            }
            newer = 'idle';
            const added = toEntries((page?.messages ?? []).filter(message => !entries.some(entry => sameId(entry, message.id))));
            entries = [...entries, ...added];
            list.append(...added.map(entry => entry.item));
            if (!page?.hasNewer || added.length === 0) {
                // The latest messages keep their own entries, since a running answer still writes into one of them.
                const kept = new Set(latest.entries.map(serverId).filter(id => id !== null));
                for (const entry of entries.filter(other => kept.has(serverId(other)))) {
                    entry.item.remove();
                }
                entries = [...entries.filter(entry => !kept.has(serverId(entry))), ...latest.entries];
                list.append(...latest.entries.map(entry => entry.item));
                latest = null;
            }
            showEdges();
        }, (error) => {
            if (destroyed || mine !== pages) {
                return;
            }
            newer = 'failed';
            showEdges();
            say(label('newerFailed', reasonOf(error)));
        });
    };

    // Scrolls a message to the middle of the view, lights it up briefly, and gives it the focus.
    const highlight = (entry) => {
        view.clearTimeout(foundTimer);
        list.querySelector('.chat__message--found')?.classList.remove('chat__message--found');
        const frame = log.getBoundingClientRect();
        const at = entry.item.getBoundingClientRect();
        log.scrollTop += at.top - frame.top - Math.max(0, (frame.height - at.height) / 2);
        following = !latest && atBottom();
        jump.hidden = following;
        entry.item.classList.add('chat__message--found');
        entry.item.setAttribute('tabindex', '-1');
        entry.item.focus({ preventScroll: true });
        foundTimer = view.setTimeout(() => entry.item.classList.remove('chat__message--found'), FOUND_MS);
        say(label('shown', authorOf(entry.message), formatTime(entry.message['created-at'])));
    };
    /**
     * Put one message among the messages on show: a loaded one stays, another one comes with its own page.
     * @param {string} id message id
     * @returns {Promise<object|undefined>} the entry of the message, or `undefined` when the source does not return it
     */
    const locate = (id) => {
        const shown = entries.find(entry => sameId(entry, id));
        if (shown) {
            return Promise.resolve(shown);
        }
        if (latest?.entries.some(entry => sameId(entry, id))) {
            rejoinLatest();
            showOnly(list);
            return Promise.resolve(entries.find(entry => sameId(entry, id)));
        }
        if (!canJump) {
            return Promise.resolve(undefined);
        }
        pages += 1;
        older = 'idle';
        newer = 'idle';
        showEdges();
        const mine = pages;
        return Promise.resolve().then(() => source.loadAround(id)).then((page) => {
            if (destroyed || mine !== pages) {
                return undefined;
            }
            const current = latest ?? { entries, hasOlder };
            const loaded = toEntries(page?.messages ?? []);
            if (page?.hasNewer) {
                latest = current;
                entries = loaded;
            }
            else {
                // The page reaches the latest messages, which keep their own entries.
                const kept = new Set(current.entries.map(serverId).filter(other => other !== null));
                entries = [...loaded.filter(entry => !kept.has(serverId(entry))), ...current.entries];
                latest = null;
            }
            hasOlder = Boolean(page?.hasOlder);
            list.replaceChildren(...entries.map(entry => entry.item));
            showOnly(entries.length ? list : empty);
            return entries.find(entry => sameId(entry, id));
        });
    };

    // Search: the header button opens a field in place of the chat; typing searches after a short pause.
    const plainOf = message => String(message.text ?? '').replace(/```\w*|[*`]|^\s*(?:#+|>|[-+] )\s*/gm, '').replace(/\s+/g, ' ').trim();
    // A short excerpt around the first match, with the found text marked; without a literal match, the start of the text.
    const excerptOf = (text, query) => {
        const at = text.toLowerCase().indexOf(query.toLowerCase());
        if (at < 0) {
            const cut = text.length > EXCERPT_BEFORE + EXCERPT_AFTER ? text.lastIndexOf(' ', EXCERPT_BEFORE + EXCERPT_AFTER) : -1;
            return el('span', { className: 'chat__excerpt', text: cut > 0 ? `${text.slice(0, cut)} …` : text });
        }
        const start = at <= EXCERPT_BEFORE ? 0 : Math.max(0, text.lastIndexOf(' ', at - EXCERPT_BEFORE));
        const cut = text.indexOf(' ', at + query.length + EXCERPT_AFTER);
        const end = cut < 0 ? text.length : cut;
        return el('span', { className: 'chat__excerpt' },
            `${start > 0 ? '… ' : ''}${text.slice(start, at).trimStart()}`,
            el('mark', { text: text.slice(at, at + query.length) }),
            `${text.slice(at + query.length, end)}${end < text.length ? ' …' : ''}`);
    };
    const resultItem = (message, query) => el('li', {},
        el('button', { className: 'chat__result', attributes: { type: 'button' }, dataset: { id: String(message.id) } },
            el('span', { className: 'chat__meta', text: [authorOf(message), formatTime(message['created-at'])].filter(Boolean).join(' · ') }),
            excerptOf(plainOf(message), query)));
    const askMatches = (query, before) => Promise.resolve().then(() => source.searchMessages({ query, before, limit: searchPageSize }));
    const showMatches = (page, query) => {
        const fresh = page?.messages ?? [];
        matches.push(...fresh);
        results.append(...fresh.map(message => resultItem(message, query)));
        matchesMore = Boolean(page?.hasOlder) && fresh.length > 0;
    };
    const searchFailure = (error) => {
        const text = label('searchFailed', reasonOf(error));
        resultsEdge.replaceChildren(text, searchRetry);
        resultsEdge.hidden = false;
        say(text);
    };
    // More matches load near the end of the list, a page at a time.
    const moreMatches = () => {
        if (!matchesMore || moreMatchesState !== 'idle' || matches.length === 0) {
            return;
        }
        moreMatchesState = 'loading';
        resultsEdge.replaceChildren(label('moreMatches'));
        resultsEdge.hidden = false;
        const mine = searchRun;
        const query = searchInput.value.trim();
        askMatches(query, matches.at(-1).id).then((page) => {
            if (destroyed || mine !== searchRun) {
                return;
            }
            moreMatchesState = 'idle';
            resultsEdge.hidden = true;
            showMatches(page, query);
            fillResults();
        }, (error) => {
            if (destroyed || mine !== searchRun) {
                return;
            }
            moreMatchesState = 'failed';
            searchFailure(error);
        });
    };
    function fillResults() {
        if (resultsBox.clientHeight > 0 && resultsBox.scrollHeight - resultsBox.scrollTop - resultsBox.clientHeight < NEAR_EDGE) {
            moreMatches();
        }
    }
    // A newer search replaces an older one that answers late.
    const search = () => {
        const query = searchInput.value.trim();
        searchRun += 1;
        const mine = searchRun;
        view.clearTimeout(searchTimer);
        results.replaceChildren();
        resultsEdge.hidden = true;
        matches = [];
        matchesMore = false;
        moreMatchesState = 'idle';
        if (query.length < searchMinLength) {
            searchStatus.textContent = label('searchHint', searchMinLength);
            return;
        }
        searchStatus.textContent = label('searching');
        searchTimer = view.setTimeout(() => {
            askMatches(query, undefined).then((page) => {
                if (destroyed || mine !== searchRun) {
                    return;
                }
                showMatches(page, query);
                const text = matches.length === 0
                    ? label('noneFound')
                    : label('found', page?.total ?? matches.length, page?.total === undefined && matchesMore);
                searchStatus.textContent = text;
                say(text);
                fillResults();
            }, (error) => {
                if (destroyed || mine !== searchRun) {
                    return;
                }
                searchStatus.textContent = '';
                searchFailure(error);
            });
        }, searchDelay);
    };
    const openSearch = () => {
        confirm.hidden = true;
        savedScroll = log.scrollTop;
        element.classList.add('chat--search');
        searchButton.hidden = true;
        questionsButton.hidden = true;
        newButton.hidden = true;
        back.hidden = false;
        searchView.hidden = false;
        title.textContent = label('searchTitle');
        searchInput.focus();
        searchInput.select();
    };
    // Closing shows the chat where we left it; a chosen match shows that message instead.
    const closeSearch = (restore = true) => {
        element.classList.remove('chat--search');
        searchView.hidden = true;
        back.hidden = true;
        searchButton.hidden = !hasSearch;
        questionsButton.hidden = !hasQuestions;
        newButton.hidden = !canReset;
        title.textContent = label('title');
        autosize(input);
        if (!restore) {
            return;
        }
        if (following) {
            toLatest();
        }
        else {
            log.scrollTop = savedScroll;
        }
        searchButton.focus();
    };
    // Loads the chosen match while the search stays open, then shows it in the chat.
    const openMatch = (id) => {
        if (opening) {
            return;
        }
        opening = true;
        const mine = searchRun;
        searchStatus.textContent = label('opening');
        locate(id).then((entry) => {
            opening = false;
            if (destroyed || !entry) {
                return;
            }
            if (inSearch()) {
                closeSearch(false);
            }
            highlight(entry);
        }, (error) => {
            opening = false;
            if (!destroyed && mine === searchRun) {
                const text = label('openFailed', reasonOf(error));
                searchStatus.textContent = text;
                say(text);
            }
        });
    };

    const setAvailable = (value, reason) => {
        available = Boolean(value);
        unavailableReason = reason;
        hint.textContent = available ? label('hint') : (unavailableReason ?? label('unavailable'));
        questionsNote.hidden = available;
        for (const button of questionList.querySelectorAll('.chat__answer-button')) {
            setAnswerable(button);
        }
        for (const button of questionList.querySelectorAll('.chat__answer [type="submit"]')) {
            button.disabled = !available;
        }
        updateSend();
    };

    // New conversation asks once in place; only Yes stops a running answer, resets the source, and empties the chat.
    const startNew = () => {
        stop();
        Promise.resolve().then(() => source.reset()).then(() => {
            if (destroyed) {
                return;
            }
            pages += 1;
            older = 'idle';
            newer = 'idle';
            latest = null;
            hasOlder = false;
            entries = [];
            list.replaceChildren();
            setFailure(null);
            showOnly(empty);
            following = true;
            jump.hidden = true;
            say(label('resetDone'));
            input.focus();
        }, (error) => {
            if (!destroyed) {
                setFailure(label('resetFailed', reasonOf(error)));
            }
        });
    };
    const confirmNew = canReset ? attachInlineConfirm(header, { onConfirm: startNew }) : null;
    newButton.hidden = !canReset;

    const cleanups = [];
    const listen = (target, type, handler, capture = false) => {
        target.addEventListener(type, handler, capture);
        cleanups.push(() => target.removeEventListener(type, handler, capture));
    };
    // Enter sends, Shift+Enter adds a line, and Enter that ends an IME composition never sends.
    const sendsOnEnter = event => event.key === 'Enter' && !event.shiftKey && !event.isComposing && event.keyCode !== 229;

    listen(composer, 'submit', (event) => {
        event.preventDefault();
        submit();
    });
    listen(input, 'keydown', (event) => {
        if (!sendsOnEnter(event)) {
            return;
        }
        event.preventDefault();
        if (!run) {
            submit();
        }
    });
    listen(input, 'input', () => {
        autosize(input);
        if (failure) {
            setFailure(null);
        }
    });
    listen(log, 'scroll', () => {
        following = !latest && atBottom();
        if (following) {
            jump.hidden = true;
        }
        if (latest) {
            // Far back, Jump to latest stays on offer, and the bottom loads the next newer page.
            jump.hidden = false;
            if (log.scrollHeight - log.scrollTop - log.clientHeight < NEAR_EDGE) {
                loadNewer();
            }
        }
        if (log.scrollTop < NEAR_EDGE) {
            loadOlder();
        }
    });
    listen(olderRetry, 'click', () => {
        older = 'idle';
        log.focus();
        loadOlder();
    });
    listen(newerRetry, 'click', () => {
        newer = 'idle';
        log.focus();
        loadNewer();
    });
    listen(searchButton, 'click', openSearch);
    listen(searchInput, 'input', search);
    listen(searchRetry, 'click', () => {
        searchInput.focus();
        if (moreMatchesState === 'failed') {
            moreMatchesState = 'idle';
            moreMatches();
        }
        else {
            search();
        }
    });
    listen(resultsBox, 'scroll', fillResults);
    listen(results, 'click', (event) => {
        const row = event.target.closest?.('.chat__result');
        if (row) {
            openMatch(row.dataset.id);
        }
    });
    // Arrow keys move from the field into the matches and between them.
    listen(searchView, 'keydown', (event) => {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') {
            return;
        }
        const rows = [...results.querySelectorAll('.chat__result')];
        const at = rows.indexOf(doc.activeElement);
        const next = event.key === 'ArrowDown' ? rows[at + 1] : at === 0 ? searchInput : rows[at - 1];
        if (next && (at >= 0 || event.key === 'ArrowDown')) {
            event.preventDefault();
            next.focus();
        }
    });
    // An opened steps part scrolls into view; that of the newest message keeps the chat at its bottom.
    listen(log, 'toggle', (event) => {
        if (!event.target.open || !event.target.classList?.contains('chat__activities')) {
            return;
        }
        if (event.target.closest('.chat__message') === list.lastElementChild) {
            toLatest();
        }
        reveal(log, event.target);
    }, true);
    listen(log, 'click', (event) => {
        const link = event.target.closest?.('[data-question]');
        if (link) {
            showQuestions(link.dataset.question);
        }
    });
    listen(jump, 'click', () => {
        toLatest();
        input.focus();
    });
    listen(loadRetry, 'click', () => {
        loadMessages();
    });
    listen(questionsButton, 'click', () => showQuestions(null));
    listen(back, 'click', () => (inSearch() ? closeSearch() : showChat()));
    listen(questionList, 'click', (event) => {
        const button = event.target.closest?.('button[data-action]');
        if (!button) {
            return;
        }
        if (button.dataset.action === 'answer') {
            openAnswer(button.closest('.chat__question').dataset.id);
        }
        else {
            closeAnswer(true);
        }
    });
    listen(questionList, 'submit', (event) => {
        event.preventDefault();
        sendAnswer(event.target);
    });
    listen(questionList, 'input', (event) => {
        if (event.target.localName !== 'textarea') {
            return;
        }
        autosize(event.target);
        setAnswerFailure(event.target.closest('.chat__answer'), null);
    });
    // In an answer box, Enter sends and Shift+Enter adds a line, as in the message box.
    listen(questionList, 'keydown', (event) => {
        if (event.target.localName !== 'textarea' || !sendsOnEnter(event)) {
            return;
        }
        event.preventDefault();
        sendAnswer(event.target.closest('.chat__answer'));
    });
    // Escape closes the search; in an answer box it cancels the answer, elsewhere in the list view it goes back to the chat.
    listen(element, 'keydown', (event) => {
        if (event.key !== 'Escape' || event.defaultPrevented || !(inQuestions() || inSearch())) {
            return;
        }
        event.preventDefault();
        if (inSearch()) {
            closeSearch();
            return;
        }
        if (event.target.closest?.('.chat__answer')) {
            closeAnswer(true);
        }
        else {
            showChat();
        }
    });
    // The alert and a growing message box shrink the messages area; while we follow, its bottom stays in view.
    const observer = typeof view?.ResizeObserver === 'function'
        ? new view.ResizeObserver(() => {
            if (following && !inQuestions() && !inSearch()) {
                toLatest();
            }
            fillView();
        })
        : null;
    observer?.observe(log);
    const tooltips = attachLabelTooltips(header);

    setAvailable(available, unavailableReason);
    autosize(input);
    reload();

    return {
        element,
        reload,
        refreshQuestions,
        setAvailable,
        focus() {
            (inSearch() ? searchInput : inQuestions() ? title : input).focus();
        },
        showMessage(id) {
            return locate(id).then((entry) => {
                if (destroyed || !entry) {
                    return;
                }
                if (inSearch()) {
                    closeSearch(false);
                }
                else if (inQuestions()) {
                    showChat();
                }
                highlight(entry);
            });
        },
        addMessage(message) {
            if (destroyed || !message) {
                return;
            }
            const current = run;
            if (current && message.id !== undefined && String(message.id) === String(current.entry.message.id) && message.state !== 'running') {
                endRun(current, message);
                return;
            }
            upsert(message);
            if (message.role !== 'user' && message.text) {
                say(label('note', authorOf(message), message.text));
            }
        },
        destroy() {
            if (destroyed) {
                return;
            }
            destroyed = true;
            run?.abort.abort();
            run = null;
            view.clearTimeout(searchTimer);
            view.clearTimeout(foundTimer);
            observer?.disconnect();
            tooltips.destroy();
            confirmNew?.destroy();
            for (const cleanup of cleanups) {
                cleanup();
            }
        }
    };
}

/**
 * Create a `.chat` section and attach the chat controller to it.
 * @param {Document} doc document that creates the elements
 * @param {object} options options accepted by `attachChat`
 * @returns {ReturnType<typeof attachChat>} the chat controller, with `element`
 */
export function createChat(doc, options = {}) {
    return attachChat(doc.createElement('section'), options);
}
