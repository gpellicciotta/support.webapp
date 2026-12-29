// Browser tests of the chat demo: open questions, the growing message box, streaming, Jump to latest, geometry, and narrow widths.
import { expect, test } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { TEXT_200, escapingText, midWordBreaks } from './gallery-helpers.js';

// Set CHAT_PROOF to a folder to save review pictures of the demo's main states.
const proof = process.env.CHAT_PROOF;

/**
 * Open the chat demo, failing on console, page, request, and HTTP errors.
 * @param {import('@playwright/test').Page} page page to drive
 * @param {string} [query] optional query string, such as `?start=empty`
 * @returns {Promise<string[]>} live problem list
 */
async function openDemo(page, query = '') {
    const problems = [];
    page.on('console', message => message.type() === 'error' && problems.push(`console: ${message.text()}`));
    page.on('pageerror', error => problems.push(`page: ${error.message}`));
    page.on('requestfailed', request => problems.push(`failed: ${request.url()}`));
    page.on('response', response => response.status() >= 400 && problems.push(`HTTP ${response.status()}: ${response.url()}`));
    const response = await page.goto(`/demo/chat.html${query}`, { waitUntil: 'load' });
    expect(response.status()).toBe(200);
    await expect(page.locator('.chat__input')).toBeVisible();
    return problems;
}

// Distance of a scrolling box from its bottom, in px.
const fromBottom = box => box.evaluate(node => node.scrollHeight - node.scrollTop - node.clientHeight);

// Saves a review picture of the chat frame when CHAT_PROOF names a folder.
async function picture(page, testInfo, name) {
    if (!proof) {
        return;
    }
    mkdirSync(proof, { recursive: true });
    // The demo page's sticky top bar would cover part of a frame taller than the viewport.
    await page.addStyleTag({ content: '.app__top-bar { visibility: hidden; }' });
    await page.locator('#chat-demo-frame').screenshot({ path: resolve(proof, `${name}-${testInfo.project.name}.png`) });
}

test('opens the list with 20 questions, scrolls, answers one, and returns to the unchanged chat and draft', async ({ page }, testInfo) => {
    const problems = await openDemo(page, '?questions=20');
    const chat = page.locator('.chat');
    const input = chat.locator('.chat__composer .chat__input');
    const button = chat.locator('.chat__questions-button');
    await expect(button).toHaveAccessibleName('20 open questions');
    await expect(chat.locator('.chat__questions-count')).toHaveText('20');
    const messages = await chat.locator('.chat__message').count();
    await input.fill('Half a message');
    await picture(page, testInfo, 'chat-with-questions');

    await button.click();
    await expect(chat.locator('.chat__title')).toHaveText('Open questions');
    await expect(chat.locator('.chat__title')).toBeFocused();
    await expect(chat.locator('.chat__composer')).toBeHidden();
    await expect(chat.locator('.chat__log')).toBeHidden();
    await expect(chat.locator('.chat__question')).toHaveCount(20);
    const list = chat.locator('.chat__questions');
    expect(await list.evaluate(node => node.scrollHeight > node.clientHeight)).toBe(true);
    await picture(page, testInfo, 'questions-list');

    // Answer buttons sit at the end edge of their question, as buttons do everywhere.
    const first = chat.locator('.chat__question').first();
    const edges = await first.evaluate((item) => {
        const answer = item.querySelector('.chat__answer-button').getBoundingClientRect();
        return { button: answer.right, item: item.getBoundingClientRect().right };
    });
    expect(Math.abs(edges.button - edges.item)).toBeLessThanOrEqual(1);

    const last = chat.locator('.chat__question').last();
    await last.scrollIntoViewIfNeeded();
    await last.locator('.chat__answer-button').click();
    const box = last.locator('.chat__answer .chat__input');
    await expect(box).toBeFocused();
    await box.fill('Yes, split them.');
    await expect(last.locator('.chat__answer-actions button')).toHaveText(['Cancel', 'Send answer']);
    await picture(page, testInfo, 'questions-answer-box');
    await box.press('Enter');
    await expect(chat.locator('.chat__question')).toHaveCount(19);

    await chat.locator('.chat__back').click();
    await expect(chat.locator('.chat__title')).toHaveText('Assistant');
    await expect(button).toBeFocused();
    await expect(button).toHaveAccessibleName('19 open questions');
    await expect(input).toHaveValue('Half a message');
    await expect(chat.locator('.chat__message')).toHaveCount(messages + 1);
    const answered = chat.locator('.chat__message--answer').last();
    await expect(answered.locator('.chat__quote')).toContainText('Question 20');
    await expect(answered.locator(':scope > .chat__text')).toHaveText('Yes, split them.');
    await expect(answered).toBeInViewport();
    await picture(page, testInfo, 'chat-answered-question');
    expect(problems).toEqual([]);
});

test('grows the message box over four lines, sends, and shrinks it again', async ({ page }, testInfo) => {
    const problems = await openDemo(page);
    const chat = page.locator('.chat');
    const input = chat.locator('.chat__composer .chat__input');
    const oneLine = (await input.boundingBox()).height;
    await input.fill('First line');
    for (const line of ['Second line', 'Third line', 'Fourth line']) {
        await input.press('Shift+Enter');
        await input.pressSequentially(line);
    }
    await expect(input).toHaveValue('First line\nSecond line\nThird line\nFourth line');
    expect((await input.boundingBox()).height).toBeGreaterThan(oneLine * 2);
    await picture(page, testInfo, 'box-four-lines');
    const before = await chat.locator('.chat__message--user').count();
    await input.press('Enter');
    await expect(chat.locator('.chat__message--user')).toHaveCount(before + 1);
    await expect(input).toHaveValue('');
    await expect.poll(async () => (await input.boundingBox()).height).toBeLessThanOrEqual(oneLine + 1);

    // A box with more than its maximum of lines scrolls inside itself.
    await input.fill(Array.from({ length: 14 }, (_, index) => `Line ${index + 1}`).join('\n'));
    const size = await input.evaluate(node => ({ scroll: node.scrollHeight, client: node.clientHeight, overflow: getComputedStyle(node).overflowY }));
    expect(size.scroll).toBeGreaterThan(size.client);
    expect(size.overflow).toBe('auto');
    expect(problems).toEqual([]);
});

test('streams a scripted answer with the view following and the progress line shown', async ({ page }, testInfo) => {
    const problems = await openDemo(page);
    const chat = page.locator('.chat');
    const log = chat.locator('.chat__log');
    const send = chat.locator('.chat__send');
    await chat.locator('.chat__composer .chat__input').fill('Why did it fail?');
    await chat.locator('.chat__composer .chat__input').press('Enter');
    await expect(send).toHaveText('Stop');
    await expect(chat.locator('.chat__progress-text')).toHaveText('Thinking');
    await picture(page, testInfo, 'streaming-thinking');

    // The bar spans the whole chat panel while the answer runs.
    const bar = chat.locator('.chat__bar');
    await expect(bar).toBeVisible();
    const widths = await chat.evaluate(node => ({ bar: node.querySelector('.chat__bar').getBoundingClientRect().width, chat: node.getBoundingClientRect().width }));
    expect(Math.abs(widths.bar - widths.chat)).toBeLessThanOrEqual(1);

    await expect(chat.locator('.chat__progress-text')).toHaveText('Read the conversion report of iteration 6');
    await expect(chat.locator('.chat__message--assistant').last().locator('.chat__body strong').first()).toHaveText('PAYROLL1');
    expect(await fromBottom(log)).toBeLessThan(8);
    await picture(page, testInfo, 'streaming-answer');

    await expect(chat.locator('.chat__message--assistant').last().locator('.markdown__code')).toBeVisible({ timeout: 15000 });
    await expect(chat.locator('.chat__progress')).toHaveCount(0);
    await expect(bar).toBeHidden();
    await expect(send).toHaveText('Send');
    expect(await fromBottom(log)).toBeLessThan(8);

    // An opened steps part stays visible in full.
    const steps = chat.locator('.chat__message--assistant').last().locator('.chat__activities');
    await steps.locator('summary').click();
    await expect(steps.locator('li').last()).toBeInViewport({ ratio: 1 });
    await picture(page, testInfo, 'answer-steps-open');
    expect(problems).toEqual([]);
});

test('stays in place when we scroll up during a stream, and returns with Jump to latest', async ({ page }, testInfo) => {
    const problems = await openDemo(page);
    const chat = page.locator('.chat');
    const log = chat.locator('.chat__log');
    const jump = chat.locator('.chat__jump');
    await chat.locator('.chat__composer .chat__input').fill('Why did it fail?');
    await chat.locator('.chat__composer .chat__input').press('Enter');
    await expect(chat.locator('.chat__progress-text')).toHaveText('Read the conversion report of iteration 6');
    // Stay clear of the very top, which loads an older page.
    await log.evaluate((node) => {
        node.scrollTop = node.scrollHeight - node.clientHeight - 400;
    });
    const left = await log.evaluate(node => node.scrollTop);
    await expect(jump).toBeVisible();
    await expect(chat.locator('.chat__message--assistant').last().locator('.chat__body li').first()).toBeAttached({ timeout: 15000 });
    expect(await log.evaluate(node => node.scrollTop)).toBe(left);
    await picture(page, testInfo, 'jump-to-latest');
    await jump.click();
    await expect(jump).toBeHidden();
    expect(await fromBottom(log)).toBeLessThan(8);
    await expect(chat.locator('.chat__progress')).toHaveCount(0, { timeout: 15000 });
    expect(await fromBottom(log)).toBeLessThan(8);
    expect(problems).toEqual([]);
});

test('keeps a failed send in the box with Retry, and the alert in view', async ({ page }, testInfo) => {
    const problems = await openDemo(page);
    const chat = page.locator('.chat');
    const input = chat.locator('.chat__composer .chat__input');
    const send = chat.locator('.chat__send');
    await page.locator('#chat-demo-fail').check();
    await input.fill('Rerun the failed checks.');
    await input.press('Enter');
    const alert = chat.locator('.chat__error');
    await expect(alert).toBeVisible();
    await expect(alert.locator('button')).toHaveCount(0);
    await expect(send).toHaveText('Retry');
    await expect(input).toHaveValue('Rerun the failed checks.');
    await expect(alert).toBeInViewport({ ratio: 1 });
    expect(await fromBottom(chat.locator('.chat__log'))).toBeLessThan(8);
    await picture(page, testInfo, 'failed-send');
    await input.pressSequentially(' Now.');
    await expect(send).toHaveText('Send');
    await expect(alert).toBeHidden();
    expect(problems).toEqual([]);
});

test('asks once before New conversation, then shows the empty chat', async ({ page }, testInfo) => {
    const problems = await openDemo(page);
    const chat = page.locator('.chat');
    await chat.locator('.chat__new').click();
    const confirm = chat.locator('.chat__confirm');
    await expect(confirm).toBeVisible();
    await expect(confirm).toContainText('Start a new conversation? This clears the current messages.');
    // Cancel comes first, both buttons sit at the end edge, and each sentence starts on its own line.
    const asked = await confirm.evaluate((box) => {
        const lines = [...box.querySelectorAll('.chat__confirm-line')].map(line => line.getBoundingClientRect());
        const buttons = [...box.querySelectorAll('button')];
        const style = getComputedStyle(box);
        const inner = box.getBoundingClientRect().right - parseFloat(style.paddingRight) - parseFloat(style.borderRightWidth);
        return {
            names: buttons.map(button => button.textContent),
            lines: lines.length,
            below: lines[1].top - lines[0].bottom,
            starts: Math.abs(lines[1].left - lines[0].left),
            end: Math.abs(inner - buttons.at(-1).getBoundingClientRect().right),
            row: Math.abs(buttons[0].getBoundingClientRect().top - buttons[1].getBoundingClientRect().top)
        };
    });
    expect(asked.names).toEqual(['Cancel', 'New conversation']);
    expect(asked.lines).toBe(2);
    expect(asked.below).toBeGreaterThanOrEqual(-1);
    expect(asked.starts).toBeLessThanOrEqual(1);
    expect(asked.end).toBeLessThanOrEqual(1);
    expect(asked.row).toBeLessThanOrEqual(1);
    await picture(page, testInfo, 'new-conversation-question');
    await confirm.getByRole('button', { name: 'Cancel' }).click();
    await expect(chat.locator('.chat__message').first()).toBeVisible();
    await chat.locator('.chat__new').click();
    await confirm.getByRole('button', { name: 'New conversation' }).click();
    await expect(chat.locator('.chat__message')).toHaveCount(0);
    await expect(chat.locator('.chat__empty')).toBeVisible();
    await expect(chat.locator('.chat__composer .chat__input')).toBeFocused();
    await picture(page, testInfo, 'empty-chat');
    expect(problems).toEqual([]);
});

test('names each header icon button in a tooltip next to it', { tag: '@any-theme' }, async ({ page }) => {
    test.skip(test.info().project.name.startsWith('mobile'), 'Label tooltips show on mouse hover.');
    const problems = await openDemo(page);
    const chat = page.locator('.chat');
    for (const selector of ['.chat__questions-button', '.chat__new']) {
        const control = chat.locator(selector);
        await control.hover();
        const tooltip = page.locator('.tooltip--label:popover-open');
        await expect(tooltip).toHaveText(await control.getAttribute('aria-label'));
        const boxes = { control: await control.boundingBox(), tooltip: await tooltip.boundingBox() };
        expect(boxes.tooltip.y - (boxes.control.y + boxes.control.height)).toBeLessThanOrEqual(12);
        expect(Math.abs((boxes.tooltip.x + boxes.tooltip.width / 2) - (boxes.control.x + boxes.control.width / 2))).toBeLessThanOrEqual(boxes.tooltip.width / 2);
        await page.mouse.move(0, 0);
    }
    expect(problems).toEqual([]);
});

for (const zoom of [false, true]) {
    test(`starts the hint under the typed text and shares one baseline with Send${zoom ? ' at 200% text' : ''}`, async ({ page }, testInfo) => {
        const problems = await openDemo(page);
        if (zoom) {
            await page.addStyleTag({ content: TEXT_200 });
        }
        const chat = page.locator('.chat');
        await chat.locator('.chat__composer .chat__input').fill('Why');
        const edges = await chat.evaluate((root) => {
            // A text range gives the start and the baseline of the text itself, not of its element box.
            const textBox = (node) => {
                const range = document.createRange();
                range.selectNodeContents(node);
                return range.getBoundingClientRect();
            };
            const input = root.querySelector('.chat__composer .chat__input');
            const style = getComputedStyle(input);
            const mirror = document.createElement('span');
            mirror.textContent = input.value;
            Object.assign(mirror.style, { position: 'fixed', font: style.font, lineHeight: style.lineHeight, letterSpacing: style.letterSpacing, whiteSpace: 'pre' });
            const at = input.getBoundingClientRect();
            mirror.style.left = `${at.left + parseFloat(style.paddingLeft) + parseFloat(style.borderLeftWidth)}px`;
            mirror.style.top = `${at.top + parseFloat(style.paddingTop) + parseFloat(style.borderTopWidth)}px`;
            document.body.append(mirror);
            const typed = textBox(mirror);
            mirror.remove();
            const hint = textBox(root.querySelector('.chat__hint'));
            const label = textBox(root.querySelector('.chat__send'));
            return { typedLeft: typed.left, hintLeft: hint.left, typedBottom: typed.bottom, labelBottom: label.bottom };
        });
        expect(Math.abs(edges.typedLeft - edges.hintLeft)).toBeLessThanOrEqual(1);
        expect(Math.abs(edges.typedBottom - edges.labelBottom)).toBeLessThanOrEqual(1);
        await picture(page, testInfo, `box-typed-text${zoom ? '-200pct' : ''}`);
        expect(problems).toEqual([]);
    });
}

test('fits 320 px with 200% text without sideways scrolling, and names every control', async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 320, height: 900 });
    const problems = await openDemo(page, '?start=readonly');
    await page.addStyleTag({ content: TEXT_200 });
    const frame = page.locator('#chat-demo-frame');
    const chat = page.locator('.chat');
    const checkLayout = async (label) => {
        expect(await page.evaluate(() => document.documentElement.scrollWidth), label).toBeLessThanOrEqual(320);
        expect(await frame.evaluate(node => node.scrollWidth - node.clientWidth), label).toBeLessThanOrEqual(0);
        expect(await midWordBreaks(chat), label).toEqual([]);
        expect(await escapingText(chat), label).toEqual([]);
    };
    // Accessibility check: every visible control has a name, every region a label, and ids are unique.
    const checkNames = async (label) => {
        const unnamed = await chat.evaluate((root) => {
            const visible = node => node.getClientRects().length > 0;
            const name = node => (node.getAttribute('aria-label') ?? node.textContent ?? '').trim()
                || [...(node.labels ?? [])].map(item => item.textContent.trim()).join(' ');
            const controls = [...root.querySelectorAll('button, textarea, a[href], summary, [role="region"], [role="group"]')];
            const ids = [...root.querySelectorAll('[id]')].map(node => node.id);
            return [
                ...controls.filter(node => visible(node) && !name(node)).map(node => node.outerHTML.slice(0, 80)),
                ...ids.filter((id, index) => ids.indexOf(id) !== index).map(id => `duplicate id ${id}`)
            ];
        });
        expect(unnamed, label).toEqual([]);
    };
    await expect(chat.locator('.chat__hint')).toHaveText('The assistant is not running. You can still write a draft.');
    await expect(chat.locator('.chat__send')).toBeDisabled();
    await checkLayout('chat');
    await checkNames('chat');
    await picture(page, testInfo, 'chat-320-200pct-readonly');

    await chat.locator('.chat__questions-button').click();
    await expect(chat.locator('.chat__answer-button').first()).toBeDisabled();
    await expect(chat.locator('.chat__questions-note')).toBeVisible();
    await checkLayout('questions');
    await checkNames('questions');
    await picture(page, testInfo, 'questions-320-200pct-readonly');
    await page.keyboard.press('Escape');
    await expect(chat.locator('.chat__title')).toHaveText('Assistant');
    expect(problems).toEqual([]);
});

test('shows loading, a failed load with Retry, and the chat on the whole screen', async ({ page }, testInfo) => {
    let problems = await openDemo(page, '?start=loading');
    const chat = page.locator('.chat');
    await expect(chat.locator('.chat__loading')).toBeVisible();
    await picture(page, testInfo, 'loading');
    expect(problems).toEqual([]);

    problems = await openDemo(page, '?start=error');
    await expect(chat.locator('.chat__load-error')).toBeVisible();
    await picture(page, testInfo, 'load-error');
    await chat.locator('.chat__load-error').getByRole('button', { name: 'Retry' }).click();
    await expect(chat.locator('.chat__message').first()).toBeVisible();

    await page.locator('#chat-demo-width').selectOption('max');
    await picture(page, testInfo, 'widest-panel');
    await page.locator('#chat-demo-width').selectOption('screen');
    const size = await page.locator('#chat-demo-frame').boundingBox();
    const view = page.viewportSize();
    expect(Math.round(size.width)).toBe(view.width);
    expect(Math.round(size.height)).toBe(view.height);
    await picture(page, testInfo, 'whole-screen');
    await chat.getByRole('button', { name: 'Close panel' }).click();
    expect((await page.locator('#chat-demo-frame').boundingBox()).width).toBeLessThanOrEqual(640);
    expect(problems).toEqual([]);
});

// Top of one message relative to the scrolling messages area, in px.
const placeOf = (log, id) => log.evaluate((node, messageId) => {
    const item = node.querySelector(`.chat__message[data-id="${messageId}"]`);
    return item.getBoundingClientRect().top - node.getBoundingClientRect().top;
}, id);

test('scrolls up through 300 scripted messages while the message in view never jumps', async ({ page }, testInfo) => {
    test.setTimeout(90000);
    const problems = await openDemo(page);
    const chat = page.locator('.chat');
    const log = chat.locator('.chat__log');
    const row = chat.locator('.chat__edge--older');
    const messages = chat.locator('.chat__message');
    await expect(messages).toHaveCount(50);
    await expect(row).toBeHidden();
    let count = 50;
    let pictured = false;
    while (count < 305) {
        await log.evaluate((node) => {
            node.scrollTop = 40;
        });
        await expect(row).toHaveText('Loading older messages');
        // The oldest message on show is in view at the top; it must stay where it is when the page lands above it.
        const oldest = await messages.first().getAttribute('data-id');
        const before = await placeOf(log, oldest);
        if (!pictured) {
            await picture(page, testInfo, 'older-loading');
            pictured = true;
        }
        await expect.poll(() => messages.count()).toBeGreaterThan(count);
        expect(Math.abs(await placeOf(log, oldest) - before), `page above ${oldest}`).toBeLessThanOrEqual(1);
        count = await messages.count();
    }
    expect(count).toBe(305);
    await expect(row).toHaveText('Start of conversation');
    await log.evaluate((node) => {
        node.scrollTop = 0;
    });
    await expect(messages.first()).toHaveAttribute('data-id', 'h1');
    await picture(page, testInfo, 'start-of-conversation');
    await page.waitForTimeout(800);
    await expect(messages).toHaveCount(305);
    expect(problems).toEqual([]);
});

test('shows Retry for a failed older page and loads nothing further by itself', async ({ page }, testInfo) => {
    const problems = await openDemo(page);
    const chat = page.locator('.chat');
    const log = chat.locator('.chat__log');
    const row = chat.locator('.chat__edge--older');
    await page.locator('#chat-demo-page-fail').check();
    await log.evaluate((node) => {
        node.scrollTop = 40;
    });
    await expect(row).toContainText('Older messages did not load.');
    await log.evaluate((node) => {
        node.scrollTop = 0;
    });
    await picture(page, testInfo, 'older-failed');
    await page.waitForTimeout(800);
    await expect(chat.locator('.chat__message')).toHaveCount(50);
    await row.getByRole('button', { name: 'Retry' }).click();
    await expect(chat.locator('.chat__message')).toHaveCount(100);
    expect(problems).toEqual([]);
});

test('searches a word, opens a result far back, loads newer messages, and returns with Jump to latest', async ({ page }, testInfo) => {
    const problems = await openDemo(page);
    const chat = page.locator('.chat');
    const log = chat.locator('.chat__log');
    const input = chat.locator('.chat__search-input');
    const status = chat.locator('.chat__search-status');
    await chat.locator('.chat__composer .chat__input').fill('Half a message');
    await chat.locator('.chat__search-button').click();
    await expect(chat.locator('.chat__title')).toHaveText('Search messages');
    await expect(input).toBeFocused();
    await expect(log).toBeHidden();
    await expect(chat.locator('.chat__composer')).toBeHidden();
    await expect(status).toHaveText('Type at least 2 letters to search this conversation.');
    await picture(page, testInfo, 'search-empty');
    // The status starts where the text typed in the field starts.
    const starts = await chat.evaluate((root) => {
        const field = root.querySelector('.chat__search-input');
        const style = getComputedStyle(field);
        const range = document.createRange();
        range.selectNodeContents(root.querySelector('.chat__search-status'));
        return {
            field: field.getBoundingClientRect().left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft),
            status: [...range.getClientRects()].filter(rect => rect.width > 0)[0].left
        };
    });
    expect(Math.abs(starts.status - starts.field)).toBeLessThanOrEqual(1);

    await input.fill('currency');
    await input.fill('balance');
    await expect(status).toHaveText('61 messages found');
    await expect(page.locator('.chat__status')).toHaveText('61 messages found');
    const rows = chat.locator('.chat__result');
    await expect(rows).toHaveCount(20);
    expect(await rows.evaluateAll(nodes => nodes.every(node => /balance/i.test(node.querySelector('mark').textContent)))).toBe(true);
    await picture(page, testInfo, 'search-results');
    await chat.locator('.chat__results-box').evaluate((node) => {
        node.scrollTop = node.scrollHeight;
    });
    await expect(rows).toHaveCount(40);

    await input.fill('run 6 d');
    await expect(status).toHaveText('1 message found');
    await rows.first().click();
    await expect(chat.locator('.chat__title')).toHaveText('Assistant');
    const found = chat.locator('.chat__message--found');
    await expect(found).toHaveText(/Why did the .+ check of run 6 differ\?/);
    await expect(found).toBeInViewport({ ratio: 1 });
    await expect(found).toBeFocused();
    await expect(chat.locator('.chat__jump')).toBeVisible();
    await expect(chat.locator('.chat__message[data-id="5"]')).toHaveCount(0);
    await expect(chat.locator('.chat__composer .chat__input')).toHaveValue('Half a message');
    await picture(page, testInfo, 'found-message');
    await expect(found).toHaveCount(0, { timeout: 5000 });

    const shown = await chat.locator('.chat__message').count();
    await log.evaluate((node) => {
        node.scrollTop = node.scrollHeight;
    });
    await expect(chat.locator('.chat__edge--end')).toHaveText('Loading newer messages');
    await expect.poll(() => chat.locator('.chat__message').count()).toBeGreaterThan(shown);
    await chat.locator('.chat__jump').click();
    await expect(chat.locator('.chat__jump')).toBeHidden();
    await expect(chat.locator('.chat__message').last()).toHaveAttribute('data-id', '5');
    await expect(chat.locator('.chat__message')).toHaveCount(50);
    expect(await fromBottom(log)).toBeLessThan(8);
    expect(problems).toEqual([]);
});

test('uses search by keyboard only, with No messages found, a failed search, and Escape', async ({ page }, testInfo) => {
    const problems = await openDemo(page);
    const chat = page.locator('.chat');
    const button = chat.locator('.chat__search-button');
    const input = chat.locator('.chat__search-input');
    const status = chat.locator('.chat__search-status');
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(input).toBeFocused();
    await page.keyboard.type('zebra');
    await expect(status).toHaveText('No messages found');
    await expect(chat.locator('.chat__result')).toHaveCount(0);
    await picture(page, testInfo, 'search-no-messages');
    await page.locator('#chat-demo-page-fail').check();
    await input.focus();
    await page.keyboard.press('ControlOrMeta+A');
    await page.keyboard.type('waiting for review');
    const edge = chat.locator('.chat__results-box > .chat__edge');
    await expect(edge).toContainText('The search failed');
    await picture(page, testInfo, 'search-failed');
    await page.keyboard.press('Tab');
    await expect(edge.getByRole('button', { name: 'Retry' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(status).toHaveText('1 message found');
    await page.keyboard.press('ArrowDown');
    await expect(chat.locator('.chat__result').first()).toBeFocused();
    await picture(page, testInfo, 'search-result-focused');
    await page.keyboard.press('ArrowUp');
    await expect(input).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    const found = chat.locator('.chat__message--found');
    await expect(found).toContainText('T0412 is waiting for review.');
    await expect(found).toBeFocused();
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(input).toHaveValue('waiting for review');
    await page.keyboard.press('Escape');
    await expect(chat.locator('.chat__title')).toHaveText('Assistant');
    await expect(button).toBeFocused();
    await expect(chat.locator('.chat__log')).toBeVisible();
    expect(problems).toEqual([]);
});

test('keeps the search and the older messages row inside 320 px with 200% text', async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 320, height: 900 });
    const problems = await openDemo(page);
    await page.addStyleTag({ content: TEXT_200 });
    const frame = page.locator('#chat-demo-frame');
    const chat = page.locator('.chat');
    await page.locator('#chat-demo-page-fail').check();
    await chat.locator('.chat__log').evaluate((node) => {
        node.scrollTop = 40;
    });
    await expect(chat.locator('.chat__edge--older')).toContainText('Older messages did not load.');
    for (const step of ['older', 'search']) {
        if (step === 'search') {
            await chat.locator('.chat__search-button').click();
            await chat.locator('.chat__search-input').fill('balance');
            await expect(chat.locator('.chat__result').first()).toBeVisible();
            await picture(page, testInfo, 'search-results-320-200pct');
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth), step).toBeLessThanOrEqual(320);
        expect(await frame.evaluate(node => node.scrollWidth - node.clientWidth), step).toBeLessThanOrEqual(0);
        expect(await midWordBreaks(chat), step).toEqual([]);
        expect(await escapingText(chat), step).toEqual([]);
    }
    expect(problems).toEqual([]);
});

test('gives the steps summary and the Show the question link a 44 px target, with the link on a one-line text row', { tag: '@any-theme' }, async ({ page }) => {
    await page.goto('/demo/visual-style-gallery.html', { waitUntil: 'load' });
    const chat = page.locator('.chat', { has: page.locator('.chat__link') }).first();
    const sizes = await chat.evaluate((node) => {
        const link = node.querySelector('.chat__link');
        const row = link.closest('p');
        return {
            summary: node.querySelector('.chat__activities > summary').getBoundingClientRect().height,
            link: link.getBoundingClientRect().height,
            row: row.getBoundingClientRect().height,
            line: parseFloat(getComputedStyle(row).lineHeight)
        };
    });
    expect(sizes.summary).toBeGreaterThanOrEqual(43.5);
    expect(sizes.link).toBeGreaterThanOrEqual(43.5);
    // The link overhangs its row, so the row stays one text line high.
    expect(Math.abs(sizes.row - sizes.line)).toBeLessThanOrEqual(1);
});
