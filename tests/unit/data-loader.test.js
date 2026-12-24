// @vitest-environment happy-dom
// Unit tests for data-loader.js: first load, delayed status, steady refresh, unchanged skip, warnings, 401 pause, and Retry focus.
import { readFileSync } from 'node:fs';
import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { attachDataLoader, createDataLoader, loadInto } from '../../src/js/data-loader.js';
import { checkbox, h } from '../../src/js/dom-builders.js';
import { setSpriteUrl } from '../../src/js/icon.js';

const SPRITE = '/vendor/design/looks/neutral/icons.svg';

/**
 * Create a manually settled deferred promise for ordering async race tests.
 * @returns {{promise: Promise<unknown>, resolve: (value?: unknown) => void, reject: (reason?: unknown) => void}}
 *   deferred handle
 */
function deferred() {
    let resolve;
    let reject;
    const promise = new Promise((res, rej) => {
        resolve = res;
        reject = rej;
    });
    return { promise, resolve, reject };
}

/**
 * Flush several microtask turns when using fake timers.
 * @returns {Promise<void>} resolves after pending microtasks drain
 */
async function flushMicrotasks() {
    for (let i = 0; i < 6; i += 1) {
        await Promise.resolve();
    }
}

describe('data-loader', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
        setSpriteUrl(SPRITE);
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    describe('first load and delayed loading status', () => {
        it('mounts an empty polite status once, sets text after 300 ms, and clears without replacing the live region', async () => {
            vi.useFakeTimers();
            const container = document.createElement('div');
            document.body.append(container);
            const request = deferred();

            const pending = loadInto(
                container,
                { signIn: vi.fn() },
                'Server status',
                () => request.promise,
                (data) => h('p', { 'data-result': 'ok' }, `Status: ${data.state}`)
            );

            const status = container.querySelector('[data-data-loader-status]');
            expect(status).not.toBeNull();
            expect(status.className).toContain('loading__status');
            expect(status.getAttribute('role')).toBe('status');
            expect(status.getAttribute('aria-live')).toBe('polite');
            expect(status.getAttribute('aria-atomic')).toBe('true');
            expect(status.textContent).toBe('');
            expect(status.closest('[aria-busy="true"]')).toBeNull();

            vi.advanceTimersByTime(299);
            expect(status.textContent).toBe('');

            vi.advanceTimersByTime(1);
            expect(status.textContent).toBe('Loading server status…');
            expect(status.closest('[aria-busy="true"]')).toBeNull();

            request.resolve({ state: 'healthy' });
            await expect(pending).resolves.toBe(true);

            // Live region stays mounted and empty rather than being removed or replaced.
            expect(container.querySelector('[data-data-loader-status]')).toBe(status);
            expect(status.textContent).toBe('');
            expect(container.getAttribute('aria-busy')).toBeNull();
            expect(container.querySelector('[data-result="ok"]').textContent).toBe('Status: healthy');
        });

        it('never flashes loading text when first load finishes before 300 ms', async () => {
            vi.useFakeTimers();
            const container = document.createElement('div');
            document.body.append(container);
            const request = deferred();

            const pending = loadInto(container, {
                what: 'Users',
                fetcher: () => request.promise,
                render: (names) => names.map((name) => h('span', null, name))
            });

            const status = container.querySelector('[data-data-loader-status]');
            vi.advanceTimersByTime(100);
            expect(status.textContent).toBe('');

            request.resolve(['Alex', 'Samira']);
            await expect(pending).resolves.toBe(true);

            vi.advanceTimersByTime(500);
            expect(status.textContent).toBe('');
            expect([...container.querySelectorAll('span')].map((el) => el.textContent)).toEqual(['Alex', 'Samira']);
        });
    });

    describe('newest call wins and destroy cancellation', () => {
        it('drops a stale resolution, aborts its signal, and keeps the newer render', async () => {
            const container = document.createElement('div');
            const first = deferred();
            const second = deferred();
            const signals = [];
            const firstRender = vi.fn(() => h('p', null, 'stale'));
            const secondRender = vi.fn(() => h('p', null, 'fresh'));

            const run1 = loadInto(container, null, 'Logs', ({ signal }) => {
                signals.push(signal);
                return first.promise;
            }, firstRender);

            const run2 = loadInto(container, null, 'Logs', ({ signal }) => {
                signals.push(signal);
                return second.promise;
            }, secondRender);

            expect(signals[0].aborted).toBe(true);
            expect(signals[1].aborted).toBe(false);

            second.resolve('v2');
            await expect(run2).resolves.toBe(true);
            expect(container.textContent).toBe('fresh');

            first.resolve('v1');
            await expect(run1).resolves.toBe(false);
            expect(firstRender).not.toHaveBeenCalled();
            expect(container.textContent).toBe('fresh');
        });

        it('drops a stale rejection and ignores late results after destroy()', async () => {
            vi.useFakeTimers();
            const container = document.createElement('div');
            document.body.append(container);
            const pending = deferred();
            const render = vi.fn(() => h('p', null, 'late'));

            const loader = attachDataLoader(container, {
                what: 'Logs',
                fetcher: () => pending.promise,
                render
            });

            const run = loader.load();
            loader.destroy();
            vi.advanceTimersByTime(500);
            expect(container.querySelector('[data-data-loader-status]').textContent).toBe('');

            pending.resolve({ ok: true });
            await expect(run).resolves.toBe(false);
            expect(render).not.toHaveBeenCalled();
            expect(container.querySelector('p:not([data-data-loader-status])')).toBeNull();
        });
    });

    describe('steady refresh, patching, unchanged skip, and scroll follow', () => {
        it('keeps content in place during every refresh without showing loading text, and skips unchanged data', async () => {
            vi.useFakeTimers();
            const container = document.createElement('div');
            document.body.append(container);

            let currentData = { turn: 3, draftLabel: 'Note' };
            const render = vi.fn((data) => [
                h('h2', { 'data-key': 'heading', tabindex: '-1' }, `Turn ${data.turn}`),
                h('input', { type: 'text', value: 'server', 'data-key': 'draft' }),
                checkbox('Check me', { checked: false })
            ]);

            const loader = attachDataLoader(container, {
                what: 'Task',
                fetcher: () => Promise.resolve(currentData),
                render
            });

            await loader.load();
            expect(render).toHaveBeenCalledTimes(1);
            const heading = container.querySelector('h2');
            const input = container.querySelector('input[type="text"]');
            const box = container.querySelector('input[type="checkbox"]');
            input.focus();
            input.value = 'typed by user';
            box.checked = true;

            // Slow refresh with unchanged data: never shows loading text and skips render completely.
            const sameReq = deferred();
            const sameRun = loader.reload({ fetcher: () => sameReq.promise });
            expect(container.getAttribute('aria-busy')).toBe('true');
            vi.advanceTimersByTime(1000);
            expect(container.querySelector('[data-data-loader-status]').textContent).toBe('');
            expect(container.querySelector('h2')).toBe(heading);

            sameReq.resolve({ turn: 3, draftLabel: 'Note' });
            await expect(sameRun).resolves.toBe(true);
            expect(render).toHaveBeenCalledTimes(1);
            expect(container.getAttribute('aria-busy')).toBeNull();
            expect(document.activeElement).toBe(input);
            expect(input.value).toBe('typed by user');
            expect(box.checked).toBe(true);

            // Changed data patches in place: heading updates, reused nodes keep focus, draft, and check.
            currentData = { turn: 4, draftLabel: 'Note' };
            await loader.reload();
            expect(render).toHaveBeenCalledTimes(2);
            expect(container.querySelector('h2')).toBe(heading);
            expect(heading.textContent).toBe('Turn 4');
            expect(container.querySelector('input[type="text"]')).toBe(input);
            expect(document.activeElement).toBe(input);
            expect(input.value).toBe('typed by user');
            expect(box.checked).toBe(true);
        });

        it('keeps a scroll container at its end after patching new items, without jumping when scrolled up', async () => {
            const container = document.createElement('div');
            document.body.append(container);
            let rows = ['a', 'b'];
            let scrollHeight = 200;

            const loader = attachDataLoader(container, {
                what: 'Log entries',
                fetcher: async () => [...rows],
                render: (items) => {
                    scrollHeight = 140 + items.length * 40;
                    return h('ol', { 'data-key': 'list' }, items.map((item) => h('li', { 'data-key': item }, item)));
                },
                follow: (host) => host.querySelector('ol')
            });

            await loader.load();
            const list = container.querySelector('ol');
            Object.defineProperty(list, 'clientHeight', { configurable: true, get: () => 100 });
            Object.defineProperty(list, 'scrollHeight', { configurable: true, get: () => scrollHeight });

            // At bottom before patch -> stays at bottom after patch grows scrollHeight.
            list.scrollTop = 120;
            rows = ['a', 'b', 'c'];
            await loader.reload();
            expect(list.scrollTop).toBe(260);

            // Scrolled up before patch -> does not jump to bottom.
            list.scrollTop = 20;
            rows = ['a', 'b', 'c', 'd'];
            await loader.reload();
            expect(list.scrollTop).toBe(20);
        });
    });

    describe('refresh failure warning, <time> UTC tooltip, and failure episode announcements', () => {
        it('prepends a two-line warning banner with local <time> and UTC tooltip, keeps content, and announces per episode', async () => {
            vi.useFakeTimers();
            const loadedMoment = new Date(2026, 11, 23, 14, 5, 0);
            vi.setSystemTime(loadedMoment);

            const container = document.createElement('div');
            document.body.append(container);
            const liveRegion = { announce: vi.fn() };
            let mode = 'ok';
            let version = 1;

            const loader = attachDataLoader(container, {
                what: 'Log entries',
                liveRegion,
                now: () => Date.now(),
                fetcher: async () => {
                    if (mode === 'fail-a') {
                        throw new Error('Service temporarily unavailable');
                    }
                    if (mode === 'fail-b') {
                        throw new Error('Gateway timeout');
                    }
                    return { version };
                },
                render: (data) => h('p', { 'data-key': 'body' }, `Entries v${data.version}`)
            });

            await loader.load();
            const contentNode = container.querySelector('[data-key="body"]');
            expect(contentNode.textContent).toBe('Entries v1');

            // Refresh fails: content stays, two-line warning prepends, episode announced.
            mode = 'fail-a';
            await expect(loader.reload()).resolves.toBe(false);

            expect(container.querySelector('[data-key="body"]')).toBe(contentNode);
            expect(contentNode.textContent).toBe('Entries v1');

            const warning = container.querySelector('[data-data-loader-warning]');
            expect(warning).not.toBeNull();
            expect(warning.className).toContain('banner--warning');
            expect(warning.getAttribute('role')).toBeNull();
            expect(warning.querySelector('br')).not.toBeNull();
            expect(warning.querySelector('.banner__text').textContent).toContain('Log entries could not be refreshed: Service temporarily unavailable.');
            expect(warning.querySelector('.banner__text').textContent).toContain('Showing data from 14:05.');

            const timeEl = warning.querySelector('time');
            expect(timeEl).not.toBeNull();
            expect(timeEl.getAttribute('datetime')).toBe(loadedMoment.toISOString());
            expect(timeEl.getAttribute('tabindex')).toBe('0');
            expect(timeEl.textContent).toBe('14:05');
            expect(timeEl.querySelectorAll(':scope > span > span')).toHaveLength(1);

            const tipId = timeEl.getAttribute('aria-describedby');
            expect(tipId).toBeTruthy();
            const tooltip = document.getElementById(tipId);
            expect(tooltip).not.toBeNull();
            expect(tooltip.getAttribute('role')).toBe('tooltip');
            expect(tooltip.textContent).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2} UTC$/);

            expect(liveRegion.announce).toHaveBeenCalledTimes(1);
            expect(liveRegion.announce.mock.calls[0][0]).toContain('Log entries could not be refreshed: Service temporarily unavailable.');

            // Same failure repeating in the same episode updates nothing new and does not re-announce.
            await expect(loader.reload()).resolves.toBe(false);
            expect(container.querySelector('[data-data-loader-warning]')).toBe(warning);
            expect(liveRegion.announce).toHaveBeenCalledTimes(1);

            // Different failure message updates kept banner in place and announces the new text.
            mode = 'fail-b';
            await expect(loader.reload()).resolves.toBe(false);
            expect(container.querySelector('[data-data-loader-warning]')).toBe(warning);
            expect(warning.querySelector('.banner__text').textContent).toContain('Gateway timeout.');
            expect(liveRegion.announce).toHaveBeenCalledTimes(2);

            // Recovery removes the warning banner and its tooltip.
            mode = 'ok';
            version = 2;
            await expect(loader.reload()).resolves.toBe(true);
            expect(container.querySelector('[data-data-loader-warning]')).toBeNull();
            expect(document.getElementById(tipId)).toBeNull();
            expect(contentNode.textContent).toBe('Entries v2');

            // A new failure episode on an earlier day shows YYYY-MM-DD HH:mm and announces again even with the same text.
            vi.setSystemTime(new Date(2026, 11, 24, 9, 0, 0));
            mode = 'fail-b';
            await expect(loader.reload()).resolves.toBe(false);
            expect(liveRegion.announce).toHaveBeenCalledTimes(3);
            const earlierTime = container.querySelector('[data-data-loader-warning] time');
            expect(earlierTime.textContent).toBe('2026-12-23 14:05');
            expect(earlierTime.querySelectorAll(':scope > span > span')).toHaveLength(2);
        });
    });

    describe('first-load failure, Retry aria-disabled, and focus restoration', () => {
        it('keeps first-load danger banner and Retry focus across failed retries, then focuses heading on success', async () => {
            const view = document.createElement('section');
            const heading = h('h2', { tabindex: '-1' }, 'Task detail');
            const container = document.createElement('div');
            view.append(heading, container);
            document.body.append(view);

            const retry1 = deferred();
            const retry2 = deferred();
            let attempt = 0;

            const loader = attachDataLoader(container, {
                what: 'Task',
                focusTarget: () => heading,
                fetcher: () => {
                    attempt += 1;
                    if (attempt === 1) {
                        return Promise.reject(new Error('Offline'));
                    }
                    if (attempt === 2) {
                        return retry1.promise;
                    }
                    return retry2.promise;
                },
                render: (data) => h('p', null, data)
            });

            await expect(loader.load()).resolves.toBe(false);
            const banner = container.querySelector('[data-data-loader-error="failed"]');
            expect(banner.className).toContain('banner--danger');
            expect(banner.getAttribute('role')).toBe('alert');

            const retryBtn = banner.querySelector('[data-data-loader-action="retry"]');
            retryBtn.focus();
            retryBtn.click();

            // Retry stays mounted and focused with aria-disabled="true" while running.
            expect(retryBtn.getAttribute('aria-disabled')).toBe('true');
            expect(container.querySelector('[data-data-loader-error="failed"]')).toBe(banner);
            expect(document.activeElement).toBe(retryBtn);

            // Second failure keeps the exact Retry button focused and re-enables it.
            retry1.reject(new Error('Still offline'));
            await flushMicrotasks();
            expect(container.querySelector('[data-data-loader-action="retry"]')).toBe(retryBtn);
            expect(retryBtn.getAttribute('aria-disabled')).toBeNull();
            expect(document.activeElement).toBe(retryBtn);

            // Successful retry removes the banner and moves focus to the view heading.
            retryBtn.click();
            retry2.resolve('Loaded');
            await flushMicrotasks();
            expect(container.querySelector('[data-data-loader-error]')).toBeNull();
            expect(document.activeElement).toBe(heading);
        });

        it('focuses the nested panel list or card after a successful nested Retry', async () => {
            const card = document.createElement('section');
            card.tabIndex = -1;
            const container = document.createElement('div');
            card.append(container);
            document.body.append(card);

            let fail = false;
            const loader = attachDataLoader(container, {
                what: 'Log entries',
                focusTarget: (host) => host.querySelector('ol') ?? card,
                fetcher: async () => {
                    if (fail) {
                        throw new Error('Temporary outage');
                    }
                    return ['one', 'two'];
                },
                render: (items) => h('ol', { tabindex: '-1', 'data-key': 'entries' }, items.map((item) => h('li', null, item)))
            });

            await loader.load();
            fail = true;
            await loader.reload();

            const retryBtn = container.querySelector('[data-data-loader-action="retry"]');
            retryBtn.focus();
            fail = false;
            retryBtn.click();
            await flushMicrotasks();

            const list = container.querySelector('ol');
            expect(document.activeElement).toBe(list);
        });
    });

    describe('401 Unauthorized handling', () => {
        it('calls onUnauthorized, keeps shown content, removes warnings, and disables Retry on 401', async () => {
            const container = document.createElement('div');
            document.body.append(container);
            const onUnauthorized = vi.fn();
            const authError = Object.assign(new Error('Not signed in'), { status: 401 });
            let mode = 'ok';

            const loader = attachDataLoader(container, {
                what: 'Task',
                onUnauthorized,
                fetcher: async () => {
                    if (mode === 'fail') {
                        throw new Error('Temporary error');
                    }
                    if (mode === '401') {
                        throw authError;
                    }
                    return { title: 'Task T0370' };
                },
                render: (data) => h('p', { 'data-key': 'title' }, data.title)
            });

            await loader.load();
            mode = 'fail';
            await loader.reload();
            expect(container.querySelector('[data-data-loader-warning]')).not.toBeNull();

            mode = '401';
            await expect(loader.reload()).resolves.toBe(false);
            expect(onUnauthorized).toHaveBeenCalledExactlyOnceWith(authError);
            expect(container.querySelector('[data-data-loader-warning]')).toBeNull();
            expect(container.querySelector('[data-key="title"]').textContent).toBe('Task T0370');

            // On a first-load failure followed by 401, Retry is disabled and onUnauthorized runs.
            const firstContainer = document.createElement('div');
            document.body.append(firstContainer);
            const onFirstUnauth = vi.fn();
            let firstMode = 'fail';
            const firstLoader = attachDataLoader(firstContainer, {
                what: 'Task',
                onUnauthorized: onFirstUnauth,
                fetcher: async () => {
                    if (firstMode === 'fail') {
                        throw new Error('Down');
                    }
                    throw authError;
                },
                render: () => h('p', null, 'ok')
            });

            await firstLoader.load();
            const firstRetry = firstContainer.querySelector('[data-data-loader-action="retry"]');
            expect(firstRetry).not.toBeNull();
            firstMode = '401';
            firstRetry.click();
            await flushMicrotasks();
            expect(onFirstUnauth).toHaveBeenCalledExactlyOnceWith(authError);
            expect(firstRetry.getAttribute('aria-disabled')).toBe('true');
        });

        it('re-enables Retry after a successful load following a handled 401 and exposes pause/resume on createDataLoader', async () => {
            const container = document.createElement('div');
            document.body.append(container);
            const onUnauthorized = vi.fn();
            let mode = 'ok';
            let calls = 0;

            const fetcher = vi.fn(async () => {
                calls += 1;
                if (mode === '401') {
                    throw Object.assign(new Error('Not signed in'), { status: 401 });
                }
                if (mode === 'fail') {
                    throw new Error('Temporary outage');
                }
                return { calls };
            });

            // loadInto flow: OK -> 401 -> OK after sign-in -> refresh failure -> Retry must fetch again.
            await expect(loadInto(container, { what: 'Task', onUnauthorized, fetcher, render: (d) => h('p', null, `v${d.calls}`) })).resolves.toBe(true);
            mode = '401';
            await expect(loadInto(container, { what: 'Task', onUnauthorized, fetcher, render: (d) => h('p', null, `v${d.calls}`) })).resolves.toBe(false);
            expect(onUnauthorized).toHaveBeenCalledTimes(1);

            mode = 'ok';
            await expect(loadInto(container, { what: 'Task', onUnauthorized, fetcher, render: (d) => h('p', null, `v${d.calls}`) })).resolves.toBe(true);

            mode = 'fail';
            await expect(loadInto(container, { what: 'Task', onUnauthorized, fetcher, render: (d) => h('p', null, `v${d.calls}`) })).resolves.toBe(false);
            const retryBtn = container.querySelector('[data-data-loader-action="retry"]');
            expect(retryBtn).not.toBeNull();
            expect(retryBtn.getAttribute('aria-disabled')).toBeNull();

            mode = 'ok';
            const beforeClick = fetcher.mock.calls.length;
            retryBtn.click();
            await flushMicrotasks();
            expect(fetcher.mock.calls.length).toBe(beforeClick + 1);
            expect(container.querySelector('[data-data-loader-warning]')).toBeNull();

            // createDataLoader also exposes pause() and resume().
            const loader = createDataLoader({ what: 'Logs' });
            const box = document.createElement('div');
            document.body.append(box);
            let failBox = false;
            await loader.load(box, { fetcher: async () => ({ ok: 1 }), render: () => h('p', null, 'loaded') });
            failBox = true;
            await loader.load(box, {
                fetcher: async () => {
                    if (failBox) {
                        throw new Error('Down');
                    }
                    return { ok: 2 };
                },
                render: () => h('p', null, 'recovered')
            });
            expect(box.querySelector('[data-data-loader-warning]')).not.toBeNull();
            loader.pause(box);
            expect(box.querySelector('[data-data-loader-warning]')).toBeNull();
            loader.resume(box);
            loader.destroy();
        });

        it('keeps legacy Sign in banner on 401 when only onSignIn is supplied', async () => {
            const container = document.createElement('div');
            const signIn = vi.fn();
            const error = Object.assign(new Error('Session expired'), { status: 401 });

            const ok = await loadInto(
                container,
                { signIn },
                'Users',
                async () => {
                    throw error;
                },
                () => h('p', null, 'never')
            );

            expect(ok).toBe(false);
            const banner = container.querySelector('[data-data-loader-error="unauthorized"]');
            expect(banner).not.toBeNull();
            expect(banner.getAttribute('role')).toBe('alert');
            expect(banner.className).toContain('banner--danger');
            const btn = banner.querySelector('[data-data-loader-action="sign-in"]');
            expect(btn.textContent).toBe('Sign in');
            btn.click();
            expect(signIn).toHaveBeenCalledExactlyOnceWith(error);
        });
    });

    describe('createDataLoader, escaping, and contract', () => {
        it('supports injected documents, custom formatters, and HTML escaping', async () => {
            vi.useFakeTimers();
            const foreignWindow = new Window();
            const foreignDoc = foreignWindow.document;
            const container = foreignDoc.createElement('div');
            foreignDoc.body.append(container);
            const pending = deferred();

            const loader = createDataLoader({
                document: foreignDoc,
                loadingText: (what) => `Fetching ${what}…`
            });

            const run = loader.loadInto(container, '<img src=x>', () => pending.promise, () => foreignDoc.createTextNode('ok'));
            vi.advanceTimersByTime(300);
            expect(container.querySelector('[data-data-loader-status]').textContent).toBe('Fetching <img src=x>…');
            expect(container.querySelector('img')).toBeNull();

            pending.reject(new Error('<script>alert(1)</script>.'));
            await expect(run).resolves.toBe(false);
            expect(container.querySelector('script')).toBeNull();
            expect(container.querySelector('.banner__text').textContent).toBe('<img src=x> could not be loaded: <script>alert(1)</script>.');
            loader.destroy();
        });

        it('registers data-loader in src/contract.json and styles warning <time> in banner.css', () => {
            const contract = JSON.parse(readFileSync('src/contract.json', 'utf8'));
            expect(contract.components).toContain('data-loader');
            const bannerCss = readFileSync('src/css/components/banner.css', 'utf8');
            expect(bannerCss).toContain('.banner time[tabindex]');
            expect(bannerCss).toContain('underline dotted');
            expect(bannerCss).toContain('min-block-size: var(--target-min)');
        });
    });
});
