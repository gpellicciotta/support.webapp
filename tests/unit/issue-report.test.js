// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest';
import { createIssueReport } from '../../src/js/issue-report.js';

let report;
const context = { screen: 'Help', version: '1', lastError: 'Timeout', extra: { Project: 'Portal' } };

function open(onSubmit = vi.fn(), address) {
    report = createIssueReport(document, { context: { ...context, address }, onSubmit });
    document.body.append(report.element);
    report.open();
    return report.element.querySelector('form');
}

afterEach(() => {
    report.destroy();
    document.body.replaceChildren();
    history.replaceState(null, '', '/');
});

function type(form, value) {
    const text = form.querySelector('textarea');
    text.value = value;
    text.dispatchEvent(new Event('input', { bubbles: true }));
}

it('requires nonblank text and snapshots the displayed context on open', async () => {
    history.replaceState(null, '', '/help?token=private#secret');
    const submit = vi.fn().mockResolvedValue({ id: '<a>42</a>' });
    const form = open(submit);
    const send = form.querySelector('[type=submit]');
    type(form, '  \n');
    expect(send.disabled).toBe(true);
    history.replaceState(null, '', '/different');
    form.querySelector('input').value = ' Title ';
    type(form, ' a\nb ');
    send.click();
    const payload = submit.mock.calls[0][0];
    expect(payload).toMatchObject({ title: 'Title', text: ' a\nb ' });
    expect(payload.context.map(item => item.value)).toEqual([
        'Help', '/help', '1', expect.any(String), expect.stringContaining('×'), expect.any(String),
        expect.stringMatching(/^\d{4}-\d\d-\d\d \d\d:\d\d$/), 'Timeout', 'Portal'
    ]);
    await vi.waitFor(() => expect(document.querySelector('.toast')?.textContent)
        .toContain('The issue (with ID #<a>42</a>) has been reported.'));
    expect(document.querySelector('.toast a')).toBeNull();
});

it.each([
    ['/tasks/T0123?token=x#y', '/tasks/T0123'],
    ['https://user:private@example.org/sessions#details', '/sessions']
])('uses only the app-approved path from %s in preview and submission', (address, path) => {
    history.replaceState(null, '', '/help');
    const submit = vi.fn().mockResolvedValue({ id: '42' });
    const form = open(submit, address);
    const addressTerm = [...form.querySelectorAll('dt')].find(term => term.textContent === 'Address');
    expect(addressTerm.nextElementSibling.textContent).toBe(path);
    type(form, 'Draft');
    form.querySelector('[type=submit]').click();
    expect(submit.mock.calls[0][0].context.filter(item => item.label === 'Address'))
        .toEqual([{ label: 'Address', value: path }]);
});

it('omits sensitive paths before preview and retains the draft and opt-out on rejection', async () => {
    history.replaceState(null, '', '/reset/access_token/private');
    const submit = vi.fn().mockRejectedValue(new Error('Offline. Try again.'));
    const form = open(submit);
    expect(form.textContent).not.toContain('private');
    form.querySelector('[role=switch]').click();
    type(form, 'Draft');
    form.querySelector('[type=submit]').click();
    await vi.waitFor(() => expect(form.querySelector('[role=alert]').textContent).toBe('Offline.\nTry again.'));
    expect(submit).toHaveBeenCalledWith({ title: '', text: 'Draft', context: [] });
    expect(form.querySelector('textarea').value).toBe('Draft');
    expect(form.querySelector('[role=switch]').checked).toBe(false);
    expect(form.querySelector('[type=submit]').textContent).toBe('Retry');
});
