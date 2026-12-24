// @vitest-environment happy-dom
// Unit tests for dom-patch.js: patchChildren, patchNode, and listen.
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { checkbox, h, select } from '../../src/js/dom-builders.js';
import { listen, patchChildren, patchNode } from '../../src/js/dom-patch.js';

describe('dom-patch', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
    });

    it('reuses keyed and positional nodes and updates attributes and text in place', () => {
        const host = document.createElement('div');
        document.body.append(host);

        const rowA = h('li', { 'data-key': 'a', class: 'row' }, 'Alpha');
        const rowB = h('li', { 'data-key': 'b', class: 'row' }, 'Beta');
        const list = h('ul', null, rowA, rowB);
        const note = h('p', { 'data-state': 'idle' }, 'First');
        host.append(list, note);

        const nextList = h('ul', null,
            h('li', { 'data-key': 'b', class: 'row row--active' }, 'Beta updated'),
            h('li', { 'data-key': 'c', class: 'row' }, 'Gamma'),
            h('li', { 'data-key': 'a', class: 'row' }, 'Alpha updated')
        );
        const nextNote = h('p', { 'data-state': 'done', 'aria-live': 'polite' }, 'Second');

        patchChildren(host, [nextList, nextNote]);

        expect(host.children[0]).toBe(list);
        expect(host.children[1]).toBe(note);
        expect(note.getAttribute('data-state')).toBe('done');
        expect(note.getAttribute('aria-live')).toBe('polite');
        expect(note.textContent).toBe('Second');

        const items = [...list.querySelectorAll('li')];
        expect(items).toHaveLength(3);
        expect(items[0]).toBe(rowB);
        expect(items[0].className).toBe('row row--active');
        expect(items[0].textContent).toBe('Beta updated');
        expect(items[1].getAttribute('data-key')).toBe('c');
        expect(items[2]).toBe(rowA);
        expect(items[2].textContent).toBe('Alpha updated');
    });

    it('keeps focus, user drafts, checks, selections, and scroll position on reused controls', () => {
        const host = document.createElement('div');
        document.body.append(host);

        const input = h('input', { type: 'text', value: 'initial', 'data-key': 'name' });
        const checkWrap = checkbox('Step 1', { checked: false });
        checkWrap.setAttribute('data-key', 'step-1');
        const check = checkWrap.querySelector('input');
        const picker = select([['low', 'Low'], ['high', 'High']], 'low', { 'data-key': 'prio' });
        const area = h('textarea', { 'data-key': 'notes', value: 'server note' });
        const scroller = h('div', { 'data-key': 'scroll' }, h('p', null, 'Line 1'));
        host.append(input, checkWrap, picker, area, scroller);

        // Simulate user edits, focus, and scroll position.
        input.focus();
        input.value = 'user draft';
        check.checked = true;
        picker.value = 'high';
        area.value = 'user textarea draft';
        scroller.scrollTop = 120;

        const nextCheck = checkbox('Step 1 updated', { checked: false });
        nextCheck.setAttribute('data-key', 'step-1');
        patchChildren(host, [
            h('input', { type: 'text', value: 'server v2', 'data-key': 'name' }),
            nextCheck,
            select([['low', 'Low'], ['high', 'High']], 'low', { 'data-key': 'prio' }),
            h('textarea', { 'data-key': 'notes', value: 'server note v2' }),
            h('div', { 'data-key': 'scroll' }, h('p', null, 'Line 1'), h('p', null, 'Line 2'))
        ]);

        expect(document.activeElement).toBe(input);
        expect(input.value).toBe('user draft');
        expect(check.checked).toBe(true);
        expect(checkWrap.querySelector('.checkbox__label').textContent).toBe('Step 1 updated');
        expect(picker.value).toBe('high');
        expect(area.value).toBe('user textarea draft');
        expect(scroller.scrollTop).toBe(120);
        expect(scroller.querySelectorAll('p')).toHaveLength(2);
    });

    it('updates untouched controls to follow new value, checked, and selected attributes', () => {
        const host = document.createElement('div');
        document.body.append(host);

        const input = h('input', { type: 'text', value: 'v1', 'data-key': 'field' });
        const checkWrap = checkbox('Task', { checked: false });
        checkWrap.setAttribute('data-key', 'check');
        const check = checkWrap.querySelector('input');
        const picker = select([['a', 'Alpha'], ['b', 'Beta']], 'a', { 'data-key': 'sel' });
        const area = h('textarea', { 'data-key': 'area', value: 'one' });
        host.append(input, checkWrap, picker, area);

        expect(input.value).toBe('v1');
        expect(check.checked).toBe(false);
        expect(picker.value).toBe('a');
        expect(area.value).toBe('one');

        const nextCheck = checkbox('Task', { checked: true });
        nextCheck.setAttribute('data-key', 'check');
        patchChildren(host, [
            h('input', { type: 'text', value: 'v2', 'data-key': 'field' }),
            nextCheck,
            select([['a', 'Alpha'], ['b', 'Beta']], 'b', { 'data-key': 'sel' }),
            h('textarea', { 'data-key': 'area', value: 'two' })
        ]);

        expect(host.querySelector('[data-key="field"]')).toBe(input);
        expect(input.value).toBe('v2');
        expect(check.checked).toBe(true);
        expect(picker.value).toBe('b');
        expect(area.value).toBe('two');
    });

    it('moves listen() and h() event handlers onto reused nodes while leaving raw addEventListener alone', () => {
        const host = document.createElement('div');
        document.body.append(host);

        const firstListen = vi.fn();
        const secondListen = vi.fn();
        const firstH = vi.fn();
        const secondH = vi.fn();
        const rawFirst = vi.fn();
        const rawSecond = vi.fn();

        const btnListen = listen(document.createElement('button'), 'click', firstListen);
        btnListen.setAttribute('data-key', 'listen-btn');
        const btnH = h('button', { 'data-key': 'h-btn', onclick: firstH }, 'First');
        const btnRaw = document.createElement('button');
        btnRaw.setAttribute('data-key', 'raw-btn');
        btnRaw.addEventListener('click', rawFirst);
        host.append(btnListen, btnH, btnRaw);

        const nextListen = listen(document.createElement('button'), 'click', secondListen);
        nextListen.setAttribute('data-key', 'listen-btn');
        const nextH = h('button', { 'data-key': 'h-btn', onclick: secondH }, 'Second');
        const nextRaw = document.createElement('button');
        nextRaw.setAttribute('data-key', 'raw-btn');
        nextRaw.addEventListener('click', rawSecond);

        patchChildren(host, [nextListen, nextH, nextRaw]);

        btnListen.click();
        expect(firstListen).not.toHaveBeenCalled();
        expect(secondListen).toHaveBeenCalledTimes(1);

        btnH.click();
        expect(firstH).not.toHaveBeenCalled();
        expect(secondH).toHaveBeenCalledTimes(1);

        btnRaw.click();
        expect(rawFirst).toHaveBeenCalledTimes(1);
        expect(rawSecond).not.toHaveBeenCalled();
    });

    it('leaves [data-patch-keep] subtrees untouched during patching', () => {
        const host = document.createElement('div');
        const nested = h('div', { 'data-key': 'panel', 'data-patch-keep': '' },
            h('p', { 'data-inner': 'kept' }, 'Nested loader content'));
        host.append(nested);

        patchChildren(host, [
            h('div', { 'data-key': 'panel', 'data-patch-keep': '', 'data-extra': 'ignored' },
                h('p', null, 'Replaced content'))
        ]);

        expect(host.firstChild).toBe(nested);
        expect(nested.hasAttribute('data-extra')).toBe(false);
        expect(nested.querySelector('[data-inner="kept"]').textContent).toBe('Nested loader content');
    });

    it('patches a single node in place with patchNode and handles text nodes and flattened arrays', () => {
        const banner = h('div', { class: 'banner banner--warning' }, h('p', null, 'Old failure'));
        const fresh = h('div', { class: 'banner banner--warning', 'data-updated': 'true' }, h('p', null, 'New failure'));
        patchNode(banner, fresh);
        expect(banner.getAttribute('data-updated')).toBe('true');
        expect(banner.textContent).toBe('New failure');

        const host = document.createElement('div');
        patchChildren(host, [null, false, ['Hello', [' ', 42]], undefined]);
        expect(host.textContent).toBe('Hello 42');
    });

    it('registers dom-patch in contract.json and the utility module table', () => {
        const contract = JSON.parse(readFileSync('src/contract.json', 'utf8'));
        expect(contract.components).toContain('dom-patch');
        const utilities = readFileSync('docs/specs/naming.md', 'utf8').split('## Utility Modules')[1]?.split('##')[0] ?? '';
        expect(utilities).toMatch(/\|\s*`dom-patch\.js`\s*\|\s*`patchChildren`, `patchNode`, `listen`/);
    });
});
