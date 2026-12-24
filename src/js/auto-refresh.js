/**
 * Auto-refresh timing for the Refresh pattern of ADR-0003: screens have no manual Refresh button.
 *
 * - Polls while the tab is visible, timing each next poll from when the previous `onPoll` promise settles
 *   so slow requests never overlap; a hidden tab never polls.
 * - Supports `pause()` and `resume()` so callers can stop polling after a 401 until the user signs in again.
 * - When the tab becomes visible again (and is not paused), `onReturn({ away, long })` runs with the hidden time
 *   in milliseconds, and `long` once that time reaches `longAbsence`, so the app may also reload the current screen.
 * What to refresh, change detection, and which screens opt in stay with the app:
 * a refresh never reloads a screen with a form, and updates the UI only when the data changed.
 */

/**
 * Start non-overlapping polling while the tab is visible, and report returns to the tab.
 * @param {object} [options] timing options
 * @param {Document} [options.document] document whose visibility counts, the global one by default
 * @param {() => (void|Promise<unknown>)} [options.onPoll] runs after each `interval` once the prior poll settles
 * @param {(visit: {away: number, long: boolean}) => void} [options.onReturn] runs when the tab becomes visible again
 * @param {number} [options.interval] milliseconds between polls, 60000 by default
 * @param {number} [options.longAbsence] hidden milliseconds from which a return is long, 60000 by default
 * @param {() => number} [options.now] clock in milliseconds, `Date.now` by default, for tests
 * @returns {{pause: () => void, resume: () => void, isPaused: () => boolean, destroy: () => void}} the controller
 */
export function attachAutoRefresh({
    document: doc = globalThis.document,
    onPoll,
    onReturn,
    interval = 60_000,
    longAbsence = 60_000,
    now = Date.now
} = {}) {
    let hiddenSince = doc.visibilityState === 'hidden' ? now() : null;
    let timer = null;
    let paused = false;
    let destroyed = false;
    let polling = false;

    /** Cancel any pending poll timeout. */
    function clearTimer() {
        if (timer !== null) {
            clearTimeout(timer);
            timer = null;
        }
    }

    /** Schedule the next poll when active, unpaused, idle, and visible. */
    function schedule() {
        clearTimer();
        if (destroyed || paused || polling || doc.visibilityState === 'hidden') {
            return;
        }
        timer = setTimeout(runPoll, interval);
    }

    /** Mark the current poll settled and schedule the next one. */
    function finishPoll() {
        polling = false;
        schedule();
    }

    /** Execute one poll and wait for any returned promise to settle before scheduling again. */
    function runPoll() {
        timer = null;
        if (destroyed || paused || doc.visibilityState === 'hidden') {
            return;
        }
        polling = true;
        let result;
        try {
            result = onPoll?.();
        }
        catch (error) {
            finishPoll();
            throw error;
        }
        if (result && typeof result.then === 'function') {
            Promise.resolve(result).then(finishPoll, finishPoll);
        }
        else {
            finishPoll();
        }
    }

    /** Note when the tab hides, and report the absence when it shows again. */
    function onVisibilityChange() {
        if (destroyed) {
            return;
        }
        if (doc.visibilityState === 'hidden') {
            hiddenSince ??= now();
            clearTimer();
            return;
        }
        const away = hiddenSince === null ? 0 : now() - hiddenSince;
        hiddenSince = null;
        if (!paused) {
            onReturn?.({ away, long: away >= longAbsence });
            schedule();
        }
    }

    /** Pause polling and visibility return notifications until `resume()` is called. */
    function pause() {
        if (destroyed || paused) {
            return;
        }
        paused = true;
        clearTimer();
    }

    /** Resume polling and visibility return notifications after a pause. */
    function resume() {
        if (destroyed || !paused) {
            return;
        }
        paused = false;
        hiddenSince = doc.visibilityState === 'hidden' ? now() : null;
        schedule();
    }

    /** Stop all timers and remove visibility listeners permanently. */
    function destroy() {
        if (destroyed) {
            return;
        }
        destroyed = true;
        clearTimer();
        doc.removeEventListener('visibilitychange', onVisibilityChange);
    }

    doc.addEventListener('visibilitychange', onVisibilityChange);
    schedule();

    return {
        pause,
        resume,
        isPaused: () => paused,
        destroy
    };
}
