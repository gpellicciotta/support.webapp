// @vitest-environment happy-dom
// Covers chat.js: sending keys, the four stream events, Stop, New conversation, failed sends, open questions, and lifecycle.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { attachChat, createChat } from '../../src/js/chat.js';
import { setSpriteUrl } from '../../src/js/icon.js';

const TIME = '2026-12-28T10:04:00Z';

// Lets pending promise callbacks and zero-delay timers run.
const settle = () => new Promise(done => setTimeout(done, 0));

// Builds a source whose send stays open until the test resolves or rejects it.
function scriptedSource(overrides = {}) {
    const sends = [];
    const source = {
        loadMessages: vi.fn(async () => ({ messages: [], hasOlder: false })),
        sendMessage: vi.fn((text, context) => new Promise((done, fail) => {
            sends.push({ text, ...context, done, fail });
        })),
        stopMessage: vi.fn(async () => {}),
        reset: vi.fn(async () => {}),
        ...overrides
    };
    for (const [name, value] of Object.entries(source)) {
        if (value === undefined) {
            delete source[name];
        }
    }
    return { source, sends };
}

// Creates a chat in the page and waits for its first load.
async function openChat(overrides = {}, options = {}) {
    const scripted = scriptedSource(overrides);
    const chat = createChat(document, { source: scripted.source, ...options });
    document.body.append(chat.element);
    await settle();
    const $ = selector => chat.element.querySelector(selector);
    const $$ = selector => [...chat.element.querySelectorAll(selector)];
    return { chat, $, $$, ...scripted };
}

// Types text into a box as a user does, with its input event.
function type(box, text) {
    box.value = text;
    box.dispatchEvent(new Event('input', { bubbles: true }));
}

// Presses a key in a box and returns the event, so tests can read defaultPrevented.
function press(box, key, init = {}) {
    const { isComposing, ...rest } = init;
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...rest });
    if (isComposing) {
        Object.defineProperty(event, 'isComposing', { value: true });
    }
    box.dispatchEvent(event);
    return event;
}

const answerStart = { id: '17', role: 'assistant', author: 'AI engineer', text: '', 'created-at': TIME, state: 'running' };
const answerEnd = { ...answerStart, text: 'The conversion of **PAYROLL1** failed.\n\n- `balance` differs', state: 'done', activities: ['Read the report'] };

const questions = [
    { id: 'q1', author: 'AI engineer on T0405', text: 'Load 50 at a time?', 'created-at': '2026-12-28T09:12:00Z' },
    { id: 'q2', author: 'Work manager', text: 'Keep the test data?', 'created-at': '2026-12-28T09:30:00Z' }
];

beforeEach(() => {
    setSpriteUrl('icons.svg');
    document.body.innerHTML = '';
});

describe('message box keys', () => {
    it('sends on Enter, adds a line on Shift+Enter, and ignores Enter during composition', async () => {
        const { $, source } = await openChat();
        const input = $('.chat__input');
        type(input, 'Why did it fail?');

        const shifted = press(input, 'Enter', { shiftKey: true });
        expect(shifted.defaultPrevented).toBe(false);
        const composing = press(input, 'Enter', { isComposing: true });
        expect(composing.defaultPrevented).toBe(false);
        expect(source.sendMessage).not.toHaveBeenCalled();

        const sent = press(input, 'Enter');
        expect(sent.defaultPrevented).toBe(true);
        expect(source.sendMessage).toHaveBeenCalledTimes(1);
        expect(source.sendMessage.mock.calls[0][0]).toBe('Why did it fail?');
        expect(input.value).toBe('');
        expect($('.chat__message--user .chat__text').textContent).toBe('Why did it fail?');
    });

    it('sends nothing for blank text', async () => {
        const { $, source } = await openChat();
        type($('.chat__input'), '  \n ');
        press($('.chat__input'), 'Enter');
        expect(source.sendMessage).not.toHaveBeenCalled();
    });
});

describe('streaming', () => {
    it('builds one assistant message from the four events, with Markdown as elements', async () => {
        const { $, $$, sends } = await openChat();
        type($('.chat__input'), 'Why?');
        press($('.chat__input'), 'Enter');
        const { onEvent, done } = sends[0];

        onEvent({ type: 'message-start', message: answerStart });
        expect($('.chat__progress-text').textContent).toBe('Thinking');
        expect($('.chat__progress-text').classList.contains('chat__progress-text--thinking')).toBe(true);
        expect($('.chat__bar').hidden).toBe(false);

        onEvent({ type: 'activity', text: 'Read the report' });
        expect($('.chat__progress-text').textContent).toBe('Read the report');
        expect($('.chat__progress-text').classList.contains('chat__progress-text--thinking')).toBe(false);

        onEvent({ type: 'text-delta', text: 'The conversion of **PAY' });
        onEvent({ type: 'text-delta', text: 'ROLL1** failed.' });
        expect($('.chat__message--assistant .chat__body strong').textContent).toBe('PAYROLL1');

        onEvent({ type: 'message-end', message: answerEnd });
        done(answerEnd);
        await settle();

        expect($$('.chat__message--assistant')).toHaveLength(1);
        const answer = $('.chat__message--assistant');
        expect(answer.dataset.id).toBe('17');
        expect(answer.querySelector('.chat__body li code').textContent).toBe('balance');
        expect(answer.querySelector('.chat__progress')).toBeNull();
        expect(answer.querySelector('.chat__activities summary').textContent).toBe('1 step');
        expect($('.chat__bar').hidden).toBe(true);
        expect($('.chat__status').textContent).toContain('AI engineer answered');
    });

    it('shows the progress line, then the answer, for a source without deltas', async () => {
        const { $, sends } = await openChat();
        type($('.chat__input'), 'Why?');
        press($('.chat__input'), 'Enter');
        expect($('.chat__progress-text').textContent).toBe('Thinking');

        sends[0].onEvent({ type: 'message-start', message: answerStart });
        expect($('.chat__progress-text').textContent).toBe('Thinking');
        expect($('.chat__status').textContent).toBe('AI engineer is answering.');

        sends[0].onEvent({ type: 'message-end', message: answerEnd });
        sends[0].done(answerEnd);
        await settle();
        expect($('.chat__progress')).toBeNull();
        expect($('.chat__message--assistant .chat__body strong').textContent).toBe('PAYROLL1');
    });

    it('shows the resolved answer when the source sends no event at all', async () => {
        const { $, sends } = await openChat();
        type($('.chat__input'), 'Why?');
        press($('.chat__input'), 'Enter');
        sends[0].done(answerEnd);
        await settle();
        expect($('.chat__message--assistant').dataset.id).toBe('17');
        expect($('.chat__message--assistant .chat__body strong').textContent).toBe('PAYROLL1');
    });

    it('keeps our own and system messages as plain text', async () => {
        const { chat, $ } = await openChat({
            loadMessages: async () => ({ messages: [{ id: '1', role: 'user', text: '**not bold**', 'created-at': TIME }], hasOlder: false })
        });
        expect($('.chat__message--user strong')).toBeNull();
        expect($('.chat__message--user .chat__text').textContent).toBe('**not bold**');

        chat.addMessage({ id: '2', role: 'system', author: 'Work manager', text: 'T0405 moved to `review`.', 'created-at': TIME });
        const note = $('.chat__message--system');
        expect(note.querySelector('code')).toBeNull();
        expect(note.querySelector('.chat__meta').textContent).toContain('Work manager');
        expect(note.querySelector('.chat__text').textContent).toBe('T0405 moved to `review`.');
    });
});

describe('Stop', () => {
    it('turns Send into Stop, calls stopMessage with the running id, and marks the answer stopped', async () => {
        const { $, source, sends } = await openChat();
        const send = $('.chat__send');
        type($('.chat__input'), 'Why?');
        send.click();
        sends[0].onEvent({ type: 'message-start', message: answerStart });
        sends[0].onEvent({ type: 'text-delta', text: 'Starting' });
        expect(send.textContent).toBe('Stop');
        expect(send.disabled).toBe(false);

        type($('.chat__input'), 'A draft while it runs');
        press($('.chat__input'), 'Enter');
        expect(source.sendMessage).toHaveBeenCalledTimes(1);

        send.click();
        await settle();
        expect(source.stopMessage).toHaveBeenCalledWith('17');
        expect(sends[0].signal.aborted).toBe(true);
        expect($('.chat__message--assistant .chat__state').textContent).toBe('Stopped');
        expect($('.chat__message--assistant .chat__body').textContent).toContain('Starting');
        expect($('.chat__progress')).toBeNull();
        expect(send.textContent).toBe('Send');
        expect($('.chat__input').value).toBe('A draft while it runs');

        // Events of the stopped answer no longer change the chat.
        sends[0].onEvent({ type: 'text-delta', text: ' more' });
        expect($('.chat__message--assistant .chat__body').textContent).not.toContain('more');
    });

    it('shows no Stop without stopMessage and keeps Send disabled until the answer ends', async () => {
        const { $, sends } = await openChat({ stopMessage: undefined });
        const send = $('.chat__send');
        type($('.chat__input'), 'Why?');
        send.click();
        sends[0].onEvent({ type: 'message-start', message: answerStart });
        expect(send.textContent).toBe('Send');
        expect(send.disabled).toBe(true);

        sends[0].done(answerEnd);
        await settle();
        expect(send.disabled).toBe(false);
    });
});

describe('New conversation', () => {
    it('calls reset only after confirmation and empties the list', async () => {
        const { $, $$, source } = await openChat({
            loadMessages: async () => ({ messages: [{ id: '1', role: 'user', text: 'Hello', 'created-at': TIME }], hasOlder: false })
        });
        expect($$('.chat__message')).toHaveLength(1);

        $('.chat__new').click();
        expect($('.chat__confirm').hidden).toBe(false);
        expect($$('.chat__confirm-line').map(line => line.textContent)).toEqual(['Start a new conversation?', 'This clears the current messages.']);
        expect($$('.chat__confirm button').map(button => button.textContent)).toEqual(['Cancel', 'New conversation']);
        $('[data-inline-confirm-answer="no"]').click();
        expect(source.reset).not.toHaveBeenCalled();
        expect($$('.chat__message')).toHaveLength(1);

        $('.chat__new').click();
        $('[data-inline-confirm-answer="yes"]').click();
        await settle();
        expect(source.reset).toHaveBeenCalledTimes(1);
        expect($$('.chat__message')).toHaveLength(0);
        expect($('.chat__empty').hidden).toBe(false);
    });

    it('has no New conversation button without reset', async () => {
        const { $ } = await openChat({ reset: undefined });
        expect($('.chat__new').hidden).toBe(true);
    });
});

describe('failures', () => {
    it('keeps the typed text after a rejected send and reads Retry, with no button in the alert', async () => {
        const { $, $$, sends, source } = await openChat();
        const send = $('.chat__send');
        type($('.chat__input'), 'Why did it fail?');
        send.click();
        sends[0].fail(new Error('the server did not answer'));
        await settle();

        expect($('.chat__input').value).toBe('Why did it fail?');
        expect($$('.chat__message')).toHaveLength(0);
        const alert = $('.chat__error');
        expect(alert.hidden).toBe(false);
        expect(alert.getAttribute('role')).toBe('alert');
        expect(alert.textContent).toContain('the server did not answer');
        expect(alert.querySelector('button')).toBeNull();
        expect(send.textContent).toBe('Retry');

        type($('.chat__input'), 'Why did it fail again?');
        expect(send.textContent).toBe('Send');
        expect(alert.hidden).toBe(true);

        send.click();
        expect(source.sendMessage).toHaveBeenCalledTimes(2);
    });

    it('shows an error with Retry after a failed load, and loads again', async () => {
        let fail = true;
        const { $, $$ } = await openChat({
            loadMessages: vi.fn(async () => {
                if (fail) {
                    throw new Error('offline');
                }
                return { messages: [{ id: '1', role: 'user', text: 'Hello', 'created-at': TIME }], hasOlder: false };
            })
        });
        expect($('.chat__load-error').hidden).toBe(false);
        fail = false;
        $('.chat__load-error button').click();
        await settle();
        expect($('.chat__load-error').hidden).toBe(true);
        expect($$('.chat__message')).toHaveLength(1);
    });
});

describe('lifecycle', () => {
    it('removes listeners and aborts a running send on destroy', async () => {
        const { chat, $, sends, source } = await openChat();
        const input = $('.chat__input');
        type(input, 'Why?');
        press(input, 'Enter');
        expect(sends[0].signal.aborted).toBe(false);

        chat.destroy();
        expect(sends[0].signal.aborted).toBe(true);
        input.value = 'Again';
        press(input, 'Enter');
        expect(source.sendMessage).toHaveBeenCalledTimes(1);
    });

    it('fills an existing element through attachChat and replaces every visible text through labels', async () => {
        const element = document.createElement('section');
        document.body.append(element);
        const { source } = scriptedSource();
        const chat = attachChat(element, {
            source,
            labels: { title: 'Assistent', send: 'Verstuur', placeholder: 'Stel een vraag', emptyTitle: 'Nog geen berichten' }
        });
        await settle();
        expect(chat.element).toBe(element);
        expect(element.classList.contains('chat')).toBe(true);
        expect(element.querySelector('.chat__title').textContent).toBe('Assistent');
        expect(element.querySelector('.chat__send').textContent).toBe('Verstuur');
        expect(element.querySelector('.chat__input').getAttribute('placeholder')).toBe('Stel een vraag');
        expect(element.querySelector('.chat__empty').textContent).toContain('Nog geen berichten');
    });

    it('passes options.link to the Markdown renderer', async () => {
        const { $ } = await openChat({
            loadMessages: async () => ({ messages: [{ ...answerEnd, text: '[the task](T0405)' }], hasOlder: false })
        }, { link: href => `/tasks/${href}` });
        expect($('.chat__body a').getAttribute('href')).toBe('/tasks/T0405');
    });

    it('disables Send with a reason while the assistant is unavailable, and keeps the box for drafts', async () => {
        const { chat, $ } = await openChat();
        chat.setAvailable(false, 'The assistant is not running.');
        expect($('.chat__send').disabled).toBe(true);
        expect($('.chat__input').disabled).toBe(false);
        expect($('.chat__hint').textContent).toBe('The assistant is not running.');
        chat.setAvailable(true);
        type($('.chat__input'), 'x');
        expect($('.chat__send').disabled).toBe(false);
        expect($('.chat__hint').textContent).toBe('Enter sends, Shift+Enter adds a line.');
    });

    it('puts app actions in the header slot', async () => {
        const close = document.createElement('button');
        close.className = 'icon-button';
        const { $ } = await openChat({}, { actions: [close] });
        expect($('.chat__app-actions').contains(close)).toBe(true);
    });
});

describe('open questions', () => {
    it('has no question button without loadQuestions, and shows the number with it', async () => {
        const plain = await openChat();
        expect(plain.$('.chat__questions-button').hidden).toBe(true);
        plain.chat.destroy();
        document.body.innerHTML = '';

        const { $ } = await openChat({ loadQuestions: async () => questions, answerQuestion: async () => {} });
        const button = $('.chat__questions-button');
        expect(button.hidden).toBe(false);
        expect(button.getAttribute('aria-label')).toBe('2 open questions');
        expect($('.chat__questions-count').textContent).toBe('2');
        expect($('.chat__questions-count').getAttribute('aria-hidden')).toBe('true');
    });

    it('shows no number without open questions and caps it at 99+', async () => {
        const none = await openChat({ loadQuestions: async () => [], answerQuestion: async () => {} });
        expect(none.$('.chat__questions-button').getAttribute('aria-label')).toBe('Open questions');
        expect(none.$('.chat__questions-count').hidden).toBe(true);
        document.body.innerHTML = '';

        const many = Array.from({ length: 120 }, (_, index) => ({ id: `q${index}`, author: 'A', text: 'Q?', 'created-at': TIME }));
        const { $ } = await openChat({ loadQuestions: async () => many, answerQuestion: async () => {} });
        expect($('.chat__questions-count').textContent).toBe('99+');
        expect($('.chat__questions-button').getAttribute('aria-label')).toBe('120 open questions');
    });

    it('replaces the chat by the list, answers a question, and shows the answer in the chat', async () => {
        const answerQuestion = vi.fn(async (id, text) => ({
            id: '30', role: 'user', text, 'created-at': TIME, question: { author: 'AI engineer on T0405', text: 'Load 50 at a time?' }
        }));
        const { chat, $, $$ } = await openChat({ loadQuestions: async () => questions, answerQuestion });
        type($('.chat__input'), 'Half a message');
        $('.chat__questions-button').click();

        expect(chat.element.classList.contains('chat--questions')).toBe(true);
        expect($('.chat__title').textContent).toBe('Open questions');
        expect($('.chat__back').hidden).toBe(false);
        expect($('.chat__new').hidden).toBe(true);
        expect($$('.chat__question')).toHaveLength(2);
        const first = $('.chat__question');
        expect([...first.children].map(child => child.className.split(' ').pop())).toEqual(['chat__meta', 'chat__question-text', 'chat__answer-button']);
        expect(first.querySelector('.chat__meta').textContent).toContain('AI engineer on T0405');

        first.querySelector('.chat__answer-button').click();
        const box = first.querySelector('.chat__answer .chat__input');
        const buttons = [...first.querySelectorAll('.chat__answer-actions button')].map(button => button.textContent);
        expect(buttons).toEqual(['Cancel', 'Send answer']);
        type(box, 'Fifty at a time.');
        press(box, 'Enter');
        await settle();

        expect(answerQuestion).toHaveBeenCalledWith('q1', 'Fifty at a time.');
        expect($$('.chat__question')).toHaveLength(1);
        expect($('.chat__questions-count').textContent).toBe('1');
        expect($('.chat__questions-button').getAttribute('aria-label')).toBe('1 open question');

        $('.chat__back').click();
        expect(chat.element.classList.contains('chat--questions')).toBe(false);
        expect($('.chat__title').textContent).toBe('Assistant');
        expect($('.chat__input').value).toBe('Half a message');
        const answered = $('.chat__message--answer');
        expect(answered.querySelector('.chat__quote').textContent).toContain('Load 50 at a time?');
        expect(answered.querySelector('.chat__quote').textContent).toContain('AI engineer on T0405');
        expect(answered.querySelector(':scope > .chat__text').textContent).toBe('Fifty at a time.');
    });

    it('keeps the text of a failed answer, reads Retry, and keeps the question', async () => {
        const answerQuestion = vi.fn(async () => {
            throw new Error('the server did not answer');
        });
        const { $, $$ } = await openChat({ loadQuestions: async () => questions, answerQuestion });
        $('.chat__questions-button').click();
        $('.chat__answer-button').click();
        const form = $('.chat__answer');
        const box = form.querySelector('.chat__input');
        type(box, 'Fifty.');
        form.querySelector('[type="submit"]').click();
        await settle();

        expect($$('.chat__question')).toHaveLength(2);
        expect(box.value).toBe('Fifty.');
        const alert = form.querySelector('.chat__answer-error');
        expect(alert.hidden).toBe(false);
        expect(alert.querySelector('button')).toBeNull();
        expect(form.querySelector('[type="submit"]').textContent).toBe('Retry');
        type(box, 'Fifty!');
        expect(form.querySelector('[type="submit"]').textContent).toBe('Send answer');
        expect(alert.hidden).toBe(true);
    });

    it('keeps one box open at a time and an unsent draft with its question', async () => {
        const { chat, $, $$ } = await openChat({ loadQuestions: async () => questions, answerQuestion: async () => {} });
        $('.chat__questions-button').click();
        const [first, second] = $$('.chat__question');
        first.querySelector('.chat__answer-button').click();
        type(first.querySelector('.chat__answer .chat__input'), 'A draft');
        second.querySelector('.chat__answer-button').click();

        expect($$('.chat__answer')).toHaveLength(1);
        expect(first.querySelector('.chat__draft').hidden).toBe(false);
        press(second.querySelector('.chat__answer .chat__input'), 'Escape');
        expect($$('.chat__answer')).toHaveLength(0);
        expect(chat.element.classList.contains('chat--questions')).toBe(true);

        first.querySelector('.chat__answer-button').click();
        expect(first.querySelector('.chat__answer .chat__input').value).toBe('A draft');
    });

    it('adds a New question line for a question that arrives later, and drops one answered elsewhere', async () => {
        let open = [...questions];
        const { chat, $, $$ } = await openChat({ loadQuestions: async () => open, answerQuestion: async () => {} });
        expect($$('.chat__message--question')).toHaveLength(0);

        open = [...questions, { id: 'q3', author: 'AI engineer on T0415', text: 'Split the tests?', 'created-at': TIME }];
        await chat.refreshQuestions();
        const line = $('.chat__message--question');
        expect(line.querySelector('.chat__meta').textContent).toContain('AI engineer on T0415');
        expect(line.querySelector('.chat__text').textContent).toBe('New question. Show the question');
        expect($('.chat__questions-button').getAttribute('aria-label')).toBe('3 open questions');

        line.querySelector('button').click();
        expect(chat.element.classList.contains('chat--questions')).toBe(true);
        $$('.chat__question')[0].querySelector('.chat__answer-button').click();

        open = [questions[0]];
        await chat.refreshQuestions();
        expect($$('.chat__question')).toHaveLength(1);
        expect($$('.chat__answer')).toHaveLength(1);
        // The line is drawn again, so read it afresh.
        const answered = $('.chat__message--question');
        expect(answered.querySelector('button')).toBeNull();
        expect(answered.querySelector('.chat__text').textContent).toBe('New question. Answered.');
    });

    it('lets us read the list but not answer while the assistant is unavailable', async () => {
        const { chat, $ } = await openChat({ loadQuestions: async () => questions, answerQuestion: async () => {} });
        chat.setAvailable(false);
        $('.chat__questions-button').click();
        const note = $('.chat__questions-note');
        expect(note.hidden).toBe(false);
        const answer = $('.chat__answer-button');
        expect(answer.disabled).toBe(true);
        expect(answer.getAttribute('aria-describedby')).toBe(note.id);
    });

    it('shows No open questions without a button after the last answer', async () => {
        const { $ } = await openChat({ loadQuestions: async () => [questions[0]], answerQuestion: async () => {} });
        $('.chat__questions-button').click();
        $('.chat__answer-button').click();
        type($('.chat__answer .chat__input'), 'Yes.');
        $('.chat__answer [type="submit"]').click();
        await settle();
        const empty = $('.chat__questions-empty');
        expect(empty.hidden).toBe(false);
        expect(empty.textContent).toContain('No open questions');
        expect(empty.querySelector('button')).toBeNull();
        expect($('.chat__message--answer .chat__quote').textContent).toContain('Load 50 at a time?');
    });
});

// Builds a page of plain messages with rising ids.
const pageOf = (first, count) => Array.from({ length: count }, (_, index) => ({
    id: String(first + index), role: 'user', text: `Message ${first + index}`, 'created-at': TIME
}));

// Builds a promise that a test settles by hand.
function deferred() {
    let done;
    let fail;
    const promise = new Promise((resolve, reject) => {
        done = resolve;
        fail = reject;
    });
    return { promise, done, fail };
}

describe('older messages', () => {
    it('loads the page before the oldest message once at the top, prepends it, and stops at the start', async () => {
        const loadMessages = vi.fn(async ({ before }) => (before === undefined
            ? { messages: pageOf(21, 20), hasOlder: true }
            : { messages: pageOf(1, 20), hasOlder: false }));
        const { $, $$ } = await openChat({ loadMessages });
        const log = $('.chat__log');
        expect($('.chat__edge--older').hidden).toBe(true);

        log.dispatchEvent(new Event('scroll'));
        log.dispatchEvent(new Event('scroll'));
        expect($('.chat__edge--older').hidden).toBe(false);
        expect($('.chat__edge--older').textContent).toBe('Loading older messages');
        await settle();

        expect(loadMessages).toHaveBeenCalledTimes(2);
        expect(loadMessages.mock.calls[1][0]).toMatchObject({ before: '21' });
        expect($$('.chat__message').map(item => item.dataset.id)).toEqual(pageOf(1, 40).map(message => message.id));
        expect($('.chat__edge--older').textContent).toBe('Start of conversation');

        log.dispatchEvent(new Event('scroll'));
        await settle();
        expect(loadMessages).toHaveBeenCalledTimes(2);
    });

    it('shows Retry after a failed page, loads nothing by itself, and loads on Retry', async () => {
        let fails = true;
        const loadMessages = vi.fn(async ({ before }) => {
            if (before === undefined) {
                return { messages: pageOf(21, 20), hasOlder: true };
            }
            if (fails) {
                throw new Error('offline');
            }
            return { messages: pageOf(1, 20), hasOlder: false };
        });
        const { $, $$ } = await openChat({ loadMessages });
        const log = $('.chat__log');
        log.dispatchEvent(new Event('scroll'));
        await settle();
        const row = $('.chat__edge--older');
        expect(row.textContent).toContain('Older messages did not load.');
        log.dispatchEvent(new Event('scroll'));
        await settle();
        expect(loadMessages).toHaveBeenCalledTimes(2);

        fails = false;
        row.querySelector('button').click();
        await settle();
        expect($$('.chat__message')).toHaveLength(40);
    });

    it('drops an older page that answers after a reset', async () => {
        const late = deferred();
        const loadMessages = vi.fn(({ before }) => (before === undefined
            ? Promise.resolve({ messages: pageOf(21, 20), hasOlder: true })
            : late.promise));
        const { $, $$ } = await openChat({ loadMessages });
        $('.chat__log').dispatchEvent(new Event('scroll'));
        $('.chat__new').click();
        $('[data-inline-confirm-answer="yes"]').click();
        await settle();
        late.done({ messages: pageOf(1, 20), hasOlder: false });
        await settle();
        expect($$('.chat__message')).toHaveLength(0);
        expect($('.chat__empty').hidden).toBe(false);
        expect($('.chat__edge--older').hidden).toBe(true);
    });
});

describe('search', () => {
    const match = (id, text) => ({ id, role: 'assistant', author: 'AI engineer', text, 'created-at': TIME });
    const searching = overrides => ({
        searchMessages: vi.fn(async () => ({ messages: [], hasOlder: false })),
        loadAround: vi.fn(async () => ({ messages: [], hasOlder: false, hasNewer: false })),
        ...overrides
    });

    it('shows no search button without searchMessages', async () => {
        const plain = await openChat();
        expect(plain.$('.chat__search-button').hidden).toBe(true);
        document.body.innerHTML = '';
        const { $ } = await openChat(searching());
        expect($('.chat__search-button').hidden).toBe(false);
        expect($('.chat__search-button').getAttribute('aria-label')).toBe('Search messages');
    });

    it('opens the search in place of the chat, waits for 2 letters, and closes with Escape', async () => {
        const source = searching();
        const { chat, $ } = await openChat(source, { searchDelay: 0 });
        $('.chat__search-button').click();
        expect(chat.element.classList.contains('chat--search')).toBe(true);
        expect($('.chat__title').textContent).toBe('Search messages');
        expect($('.chat__back').hidden).toBe(false);
        expect($('.chat__search-status').textContent).toBe('Type at least 2 letters to search this conversation.');
        type($('.chat__search-input'), 'b');
        await settle();
        expect(source.searchMessages).not.toHaveBeenCalled();
        type($('.chat__search-input'), 'zebra');
        await settle();
        expect(source.searchMessages.mock.calls[0][0]).toMatchObject({ query: 'zebra' });
        expect($('.chat__search-status').textContent).toBe('No messages found');
        expect($('.chat__status').textContent).toBe('No messages found');

        press($('.chat__search-input'), 'Escape');
        expect(chat.element.classList.contains('chat--search')).toBe(false);
        expect($('.chat__title').textContent).toBe('Assistant');
    });

    it('never lets a late answer of an earlier search replace the results of a later one', async () => {
        const first = deferred();
        const second = deferred();
        const searchMessages = vi.fn(({ query }) => (query === 'balance' ? first.promise : second.promise));
        const { $, $$ } = await openChat(searching({ searchMessages }), { searchDelay: 0 });
        $('.chat__search-button').click();
        type($('.chat__search-input'), 'balance');
        await settle();
        type($('.chat__search-input'), 'review');
        await settle();
        second.done({ messages: [match('3', 'T0412 is waiting for review.')], hasOlder: false });
        await settle();
        first.done({ messages: [match('2', 'The balance differs.'), match('1', 'Check the balance.')], hasOlder: false });
        await settle();

        expect($$('.chat__result')).toHaveLength(1);
        expect($('.chat__result mark').textContent).toBe('review');
        expect($('.chat__search-status').textContent).toBe('1 message found');
    });

    it('lists matches with author and a marked excerpt, and announces the count', async () => {
        const searchMessages = vi.fn(async () => ({
            messages: [match('2', 'Run 42 stopped: `balance` differs by **0.02** in 3 rows.'), match('1', 'Check the Balance.')], hasOlder: true, total: 13
        }));
        const { $, $$ } = await openChat(searching({ searchMessages }), { searchDelay: 0 });
        $('.chat__search-button').click();
        type($('.chat__search-input'), 'balance');
        await settle();
        expect($('.chat__search-status').textContent).toBe('13 messages found');
        expect($('.chat__status').textContent).toBe('13 messages found');
        const rows = $$('.chat__result');
        expect(rows.map(row => row.querySelector('mark').textContent)).toEqual(['balance', 'Balance']);
        expect(rows[0].querySelector('.chat__meta').textContent).toContain('AI engineer');
        expect(rows[0].querySelector('.chat__excerpt').textContent).toBe('Run 42 stopped: balance differs by 0.02 in 3 rows.');
    });

    it('calls loadAround for a chosen result, shows its page, and marks the message', async () => {
        const loadMessages = vi.fn(async ({ before, after }) => {
            if (after !== undefined) {
                return { messages: pageOf(71, 10), hasOlder: true, hasNewer: false };
            }
            return before === undefined ? { messages: pageOf(81, 20), hasOlder: true } : { messages: [], hasOlder: false };
        });
        const loadAround = vi.fn(async () => ({ messages: pageOf(51, 20), hasOlder: true, hasNewer: true }));
        const searchMessages = vi.fn(async () => ({ messages: [{ ...pageOf(60, 1)[0] }], hasOlder: false }));
        const { chat, $, $$ } = await openChat({ loadMessages, loadAround, searchMessages }, { searchDelay: 0 });
        type($('.chat__input'), 'Half a message');
        $('.chat__search-button').click();
        type($('.chat__search-input'), 'Message 60');
        await settle();
        $('.chat__result').click();
        await settle();

        expect(loadAround).toHaveBeenCalledWith('60');
        expect(chat.element.classList.contains('chat--search')).toBe(false);
        const found = $('.chat__message--found');
        expect(found.dataset.id).toBe('60');
        expect($$('.chat__message').map(item => item.dataset.id)).toEqual(pageOf(51, 20).map(message => message.id));
        expect($('.chat__jump').hidden).toBe(false);
        expect($('.chat__input').value).toBe('Half a message');

        // Scrolling down loads the newer page; once it meets the latest messages, those follow it.
        $('.chat__log').dispatchEvent(new Event('scroll'));
        await settle();
        expect(loadMessages.mock.calls.map(call => call[0].after)).toContain('70');
        expect($$('.chat__message').map(item => item.dataset.id)).toEqual(pageOf(51, 50).map(message => message.id));
    });

    it('returns to the latest messages at once with Jump to latest', async () => {
        const loadMessages = vi.fn(async () => ({ messages: pageOf(81, 20), hasOlder: true }));
        const loadAround = vi.fn(async () => ({ messages: pageOf(1, 20), hasOlder: false, hasNewer: true }));
        const { chat, $, $$ } = await openChat({ loadMessages, loadAround, searchMessages: async () => ({ messages: [], hasOlder: false }) });
        await chat.showMessage('5');
        expect($('.chat__message--found').dataset.id).toBe('5');
        expect($('.chat__edge--older').textContent).toBe('Start of conversation');
        chat.addMessage({ id: '101', role: 'system', author: 'Work manager', text: 'A note.', 'created-at': TIME });
        expect($$('.chat__message')).toHaveLength(20);

        $('.chat__jump').click();
        expect($$('.chat__message').map(item => item.dataset.id)).toEqual([...pageOf(81, 20).map(message => message.id), '101']);
        expect($('.chat__jump').hidden).toBe(true);
    });

    it('refuses searchMessages without loadAround', () => {
        const { source } = scriptedSource({ searchMessages: async () => ({ messages: [] }) });
        expect(() => createChat(document, { source })).toThrow(TypeError);
    });
});

describe('chat stylesheet and contract', () => {
    it('lists chat in contract.json, imports chat.css, and animates without raw colors', () => {
        const contract = JSON.parse(readFileSync(resolve('src/contract.json'), 'utf8'));
        expect(contract.components).toContain('chat');
        expect(readFileSync(resolve('src/css/style.css'), 'utf8')).toContain('components/chat.css');
        const css = readFileSync(resolve('src/css/components/chat.css'), 'utf8');
        expect(css).toMatch(/\.chat__bar\b/);
        expect(css).toMatch(/prefers-reduced-motion/);
        expect(css).toMatch(/forced-colors/);
        expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(|hsl\(/i);
        expect(css).not.toMatch(/wf-chat/);
    });
});
