---
task: T0370
round: 4
verdict: rejected
blocking: 3
reviewer: "@claude"
reviewed_at: 2026-12-24T00:30:09Z
reviewed_commit: "0aa42e32"
base_commit: "1da3ec4"
branch: task/T0370-keep-content-in-place-while-a-view-refreshes
session: claude-20261224-67c734
session_agent: claude-code
session_created_at: 2026-12-24T00:20:52Z
---
# Review Findings: Task T0370 (Round 4)

## Summary
Rejected for three blocking defects: two behavior bugs and one wireframe deviation.
This is the first review of the Phase 2 library change; rounds 1 to 3 reviewed the wireframe.

The core design works:
- Refreshes patch content in place.
- Unchanged data is skipped.
- The loading line shows only on first load.
- Refresh failures warn inline.
- `auto-refresh.js` polls never overlap, and `pause()` and `resume()` work.

Checks I re-ran at `0aa42e32` all passed:
- `python scripts/devops.py lint`
- `npx vitest run`: 71 files, 2905 tests.
- `npx playwright test tests/e2e/data-loader.spec.js tests/e2e/shell.spec.js`: 182 passed, 26 skipped.

The 100 ms sampling test exists and passes, and so do the unit tests for first load, refresh success, refresh failure and unchanged data.

UI pairs below show the wireframe `#wf-steady-refresh` on the left and the admin console Overview on the right.
They cover the loaded and refresh-failed states at 1280 and 390 px, light and dark, with the warning's UTC tooltip open.
The structure matches: a two-line warning above the kept content, a Retry button, and a UTC tooltip.
The `<time>` styling does not match (D3).

![UI pair: loaded 1280 light](review-r4-loaded-1280-light.png)

![UI pair: loaded 1280 dark](review-r4-loaded-1280-dark.png)

![UI pair: loaded 390 light](review-r4-loaded-390-light.png)

![UI pair: loaded 390 dark](review-r4-loaded-390-dark.png)

![UI pair: refresh failed 1280 light](review-r4-refresh-failed-1280-light.png)

![UI pair: refresh failed 1280 dark](review-r4-refresh-failed-1280-dark.png)

![UI pair: refresh failed 390 light](review-r4-refresh-failed-390-light.png)

![UI pair: refresh failed 390 dark](review-r4-refresh-failed-390-dark.png)

Capture notes:
- The wireframe was driven with its own `data-wf-steady-refresh-next="failed"` and Refresh controls.
- The app was driven with the Overview's "Fail fetch once" button on `node scripts/serve.mjs --port 4199`.
- Both used the `America/New_York` time zone, and the app logged 0 console errors.
- The first-load, 401 and menu states have no app counterpart in this repository.
  The admin demo passes `onSignIn`, not `onUnauthorized`, and has no task-detail menus.

## Defects
1. **D1 (blocking): after one handled 401, Retry stays dead for good with `loadInto` and `createDataLoader`.**
   - `executeLoad` sets `state.paused = true` on a 401 when `onUnauthorized` is given (`src/js/data-loader.js:576`).
   - Only `attachDataLoader().resume()` clears it (`src/js/data-loader.js:852`).
   - A successful load never clears it, and `createDataLoader` returns no `resume`.
   - Every later refresh warning therefore renders Retry with `aria-disabled="true"`, and its click handler returns early.
   - The upgrade notes in `docs/specs/components.md` tell Auth and ToDo to use positional `loadInto` with `onUnauthorized`, so they would hit this bug.
   - Reproduced in happy-dom with `loadInto(c, { onUnauthorized, ... })`: load OK, then 401, then load OK after sign-in, then a refresh failure.
     ```text
     retry aria-disabled before click: true
     fetch calls after Retry click: 0; warning still shown: true
     createDataLoader API: load,loadInto,clearWarning,cancel,destroy
     ```
2. **D2 (blocking): the admin Overview's "Updated" clock freezes whenever the status data is unchanged.**
   - `attachAdminOverview` builds its `Updated HH:MM:SS` line inside `render` (`src/js/admin-overview.js:392`).
   - The new default unchanged-data check (`defaultKeyOf`) now skips `render` when the JSON is the same.
   - So a working 30 s poll keeps showing the first fetch time, which reads as stalled updates.
   - On `main`, every quiet refresh re-rendered and moved the clock.
   - Reproduced with fake timers, the same status payload, and two fetches:
     ```text
     calls=2
     first=Updated 10:00:00. Refreshes every 30 seconds while the tab is visible.
     after30s=Updated 10:00:00. Refreshes every 30 seconds while the tab is visible.
     ```
   - The existing unit tests miss this because every poll returns changed data (`logged-in-sessions` grows).
3. **D3 (blocking): the warning's `<time>` drops the approved time pattern: dotted underline and 44 px phone target.**
   - In the wireframe, `#wf-steady-refresh time[tabindex]` has a dotted underline and a focus glow, plus a 44 px tap area on phones.
   - The round 3 Human Decision (Q6) also requires this shared pattern.
   - The library's warning `<time>` gets no styling, so nothing shows that it has a tooltip, and the phone target is too small.
   - Computed in the capture runs:
     ```text
     wireframe 1280: underline dotted, 40x20    app 1280: none, 40x20
     wireframe 390:  underline dotted, 44x44    app 390:  none, 40x20
     ```
   - The requirement says to compare app and wireframe side by side at 1280 and 390 px, light and dark.
     The Phase 2 evidence in `validation-proof.md` has app-only captures, not side-by-side pairs, so it missed this.

## Process Gaps
- The branch is 3 commits behind `main` (`fe9bd9f6`, `25d4c1af`, `054978e8`); rebase before the next round.
- The Execution Log still records completion validation errors TF017 and TF018 as pending a fix turn.
- `attachAdminOverview`'s `onPoll` does not return the `refresh()` promise.
  So the Overview does not get the new non-overlapping poll timing; the loader's abort covers it today.
- `dom-patch.js` reuses nodes but leaves listeners attached by controllers through raw `addEventListener` on the old node.
  `components.md` documents this.
  Inline confirms avoid it with a unique `data-key` per build, so they are always replaced, never patched.
  Other controller-wired builders may need the same guard when apps adopt patching.
- Task size: the recount of 17 files and 3477 lines is about twice the approved 13 files and 1700 lines.
  The Execution Log records the recount, but no new size approval.

## Required Rework
1. D1: clear `state.paused` on a successful load (or on any non-401 outcome after a resume).
   Or give `createDataLoader` per-container `pause` and `resume`.
   Add a unit test: 401 with `onUnauthorized`, a successful load, then a refresh failure whose Retry fetches again.
2. D2: keep the Overview's "Updated" time current on unchanged polls.
   For example, update the status line outside `render` after each successful load, or pass a `key` that includes the fetch time.
   Add a unit test with an unchanged payload across two polls.
3. D3: give the data-loader warning's `<time>` the approved pattern in the library CSS.
   That means a dotted underline, a focus glow, and a 44 px tap area on phones.
   Then add wireframe-left, app-right pairs at 1280 and 390 px, light and dark, with the tooltip open, to `validation-proof.md`.
4. Rebase on `main` and re-run `python scripts/devops.py check`.
