/* Chat demo: a scripted source that answers, streams, stops, and fails on demand, with invented data only. */

import { initGallery } from './gallery.js';
import { createChat } from '../js/chat.js';
import { createIcon } from '../js/icon.js';

const ANSWER = [
    'The conversion of **PAYROLL1** failed twice, both times in the **Verify** step.',
    '',
    'Run 42 stopped on these checks:',
    '',
    '- `balance` differs by 0.02 in 3 rows.',
    '- `hire-date` is empty in 1 row.',
    '',
    'To rerun only the failed checks:',
    '',
    '```sh',
    'plan work T0412 --only-failed',
    '```'
].join('\n');
const ACTIVITIES = ['Read the conversion report of iteration 6', 'Compared the checks of runs 41 and 42'];
// Thinking stays long enough to see its light pass; the other delays pace the scripted answer.
const THINKING_MS = 2000;
const ACTIVITY_MS = 1200;
const DELTA_MS = 90;
const PLAIN_ANSWER_MS = 2500;
const SERVER_MS = 400;

/**
 * Build a timestamp of today at a time of day, so the demo's messages read as recent.
 * @param {number} hours hour of the day
 * @param {number} minutes minute of the hour
 * @returns {string} ISO 8601 timestamp
 */
function today(hours, minutes) {
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date.toISOString();
}

const LONG_QUESTION = 'The conversion of PAYROLL1 failed twice in the Verify step, both times on the balance check, which differs by two cents in three rows. '
    + 'The difference comes from rounding: the old system rounds each line, and the new one rounds the total.\n'
    + 'Should we change the new system to round each line as the old one does, accept the difference and record it in the conversion report, '
    + 'or stop the conversion until finance decides? A rerun takes about forty minutes, and two other tasks wait for it.';

/**
 * Build the demo's open questions: five examples, or a numbered series for a long list.
 * @param {number|null} total number of numbered questions, or `null` for the five examples
 * @returns {object[]} open questions, oldest first
 */
function exampleQuestions(total) {
    if (total !== null) {
        return Array.from({ length: total }, (_, index) => ({
            id: `q${index + 1}`,
            author: `AI engineer on T${String(405 + index).padStart(4, '0')}`,
            text: `Question ${index + 1}: split the tests of step ${index + 1} into a unit file and a browser file?`,
            'created-at': today(9, index)
        }));
    }
    return [
        { id: 'q1', author: 'AI engineer on T0405', text: 'Load older messages 50 at a time, or all of them at once?', 'created-at': today(9, 12) },
        { id: 'q2', author: 'AI engineer on T0407', text: 'Keep the PAYROLL1 test data after the conversion, or delete it?', 'created-at': today(9, 30) },
        { id: 'q3', author: 'Work manager', text: LONG_QUESTION, 'created-at': today(9, 41) },
        { id: 'q4', author: 'AI engineer on T0412', text: 'Should a human reviewer or the review agent take T0412?', 'created-at': today(10, 5) },
        { id: 'q5', author: 'AI engineer on T0414', text: 'Rename the hire-date check to start-date?', 'created-at': today(10, 20) }
    ];
}

/**
 * Start the demo on a page that holds the frame and the simulation controls.
 * @param {Document} doc demo document
 * @param {Window} view demo window
 */
function startDemo(doc, view) {
    const params = new URLSearchParams(view.location.search);
    const start = params.get('start');
    const asked = Number.parseInt(params.get('questions') ?? '', 10);
    const control = id => doc.getElementById(`chat-demo-${id}`);
    const frame = control('frame');
    const width = control('width');
    let nextId = 10;
    let nextQuestion = 100;
    let loadFails = start === 'error';
    let messages = start === 'empty' ? [] : [
        { id: '1', role: 'user', text: 'Why did the PAYROLL1 conversion fail?\nIt ran overnight.', 'created-at': today(10, 2) },
        { id: '2', role: 'assistant', author: 'AI engineer', text: ANSWER.split('\n').slice(0, 6).join('\n'), 'created-at': today(10, 4), state: 'done', activities: ACTIVITIES },
        { id: '3', role: 'system', author: 'Work manager', text: 'T0412 is waiting for review.', 'created-at': today(10, 5) },
        { id: '4', role: 'user', text: 'Rerun the failed checks.', 'created-at': today(10, 7) },
        { id: '5', role: 'assistant', author: 'AI engineer', text: 'Starting the rerun of the **Verify** step for', 'created-at': today(10, 7), state: 'stopped' }
    ];
    let questions = start === 'empty' ? [] : exampleQuestions(Number.isFinite(asked) ? asked : null);
    const now = () => new Date().toISOString();
    // Fails once when Next send fails is checked, as a server that does not answer.
    const failsNow = () => {
        const fail = control('fail');
        const fails = fail.checked;
        fail.checked = false;
        return fails;
    };

    const source = {
        loadMessages: () => new Promise((resolve, reject) => {
            if (start === 'loading') {
                return;
            }
            if (loadFails) {
                loadFails = false;
                reject(new Error('The server did not answer.'));
                return;
            }
            resolve({ messages, hasOlder: false });
        }),
        // Plays the four events: message-start, activity, text-delta, and message-end, or start and end only.
        sendMessage: (text, { onEvent, signal }) => new Promise((resolve, reject) => {
            const timers = [];
            const later = (delay, step) => timers.push(view.setTimeout(step, delay));
            signal.addEventListener('abort', () => {
                timers.forEach(timer => view.clearTimeout(timer));
                reject(new DOMException('The send was aborted.', 'AbortError'));
            });
            if (failsNow()) {
                later(SERVER_MS, () => reject(new Error('the server did not answer')));
                return;
            }
            messages.push({ id: String(nextId++), role: 'user', text, 'created-at': now() });
            const message = { id: String(nextId++), role: 'assistant', author: 'AI engineer', text: '', 'created-at': now(), state: 'running', activities: [] };
            const finish = () => {
                const done = { ...message, text: ANSWER, state: 'done', activities: ACTIVITIES };
                messages.push(done);
                onEvent({ type: 'message-end', message: done });
                resolve(done);
            };
            onEvent({ type: 'message-start', message });
            if (!control('stream').checked) {
                later(PLAIN_ANSWER_MS, finish);
                return;
            }
            let at = THINKING_MS;
            for (const line of ACTIVITIES) {
                later(at, () => onEvent({ type: 'activity', text: line }));
                at += ACTIVITY_MS;
            }
            for (const word of ANSWER.match(/\S+\s*/g)) {
                later(at, () => onEvent({ type: 'text-delta', text: word }));
                at += DELTA_MS;
            }
            later(at + SERVER_MS, finish);
        }),
        stopMessage: async () => {},
        reset: async () => {
            messages = [];
        },
        loadQuestions: async () => questions,
        answerQuestion: (id, text) => new Promise((resolve, reject) => {
            if (failsNow()) {
                view.setTimeout(() => reject(new Error('the server did not answer')), SERVER_MS);
                return;
            }
            view.setTimeout(() => {
                const question = questions.find(other => other.id === id);
                questions = questions.filter(other => other.id !== id);
                const message = { id: String(nextId++), role: 'user', text, 'created-at': now(), question: { author: question.author, text: question.text } };
                messages.push(message);
                resolve(message);
            }, SERVER_MS);
        })
    };
    const stopMessage = source.stopMessage;
    control('can-stop').addEventListener('change', (event) => {
        if (event.target.checked) {
            source.stopMessage = stopMessage;
        }
        else {
            delete source.stopMessage;
        }
    });

    // The app's own action in the header slot: Close leaves the whole-screen layout.
    const close = doc.createElement('button');
    close.className = 'icon-button';
    close.type = 'button';
    close.setAttribute('aria-label', 'Close panel');
    close.title = 'Close panel';
    close.append(createIcon(doc, 'close'));

    const chat = createChat(doc, {
        source,
        actions: [close],
        labels: {
            emptyText: 'Ask about this project\'s tasks, runs, and reviews.',
            questionsNote: 'The assistant is not running, so answers cannot be sent.'
        },
        available: start !== 'readonly',
        unavailableReason: 'The assistant is not running. You can still write a draft.'
    });
    frame.append(chat.element);

    // Panel width sets the side panel; Whole screen covers the page as the chat opens on a phone, until Close.
    let panelWidth = width.value;
    width.addEventListener('change', () => {
        const whole = width.value === 'screen';
        frame.classList.toggle('is-whole-screen', whole);
        if (whole) {
            chat.focus();
        }
        else {
            panelWidth = width.value;
            frame.dataset.width = panelWidth;
        }
    });
    close.addEventListener('click', () => {
        if (frame.classList.contains('is-whole-screen')) {
            frame.classList.remove('is-whole-screen');
            width.value = panelWidth;
            width.focus();
        }
    });
    control('note').addEventListener('click', () => {
        const note = { id: String(nextId++), role: 'system', author: 'Work manager', text: 'T0405 moved to review.', 'created-at': now() };
        messages.push(note);
        chat.addMessage(note);
    });
    // The server adds a question: the number rises, the list gains it, and one chat line links to it.
    control('ask').addEventListener('click', () => {
        questions = [...questions, { id: `q${nextQuestion++}`, author: 'AI engineer on T0415', text: 'Split the chat tests into a unit file and a browser file?', 'created-at': now() }];
        chat.refreshQuestions();
    });
    // A question answered elsewhere leaves the list and shows with its answer in the chat.
    control('elsewhere').addEventListener('click', () => {
        const question = questions.at(-1);
        if (!question) {
            return;
        }
        questions = questions.slice(0, -1);
        const message = { id: String(nextId++), role: 'user', text: 'Yes, go ahead.', 'created-at': now(), question: { author: question.author, text: question.text } };
        messages.push(message);
        chat.addMessage(message);
        chat.refreshQuestions();
    });
}

if (typeof document !== 'undefined') {
    initGallery(document, window);
    startDemo(document, window);
}
