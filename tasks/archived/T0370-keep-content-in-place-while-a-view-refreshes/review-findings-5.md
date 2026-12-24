---
task: T0370
round: 5
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-24T01:04:22Z
reviewed_commit: "64f749a1"
base_commit: "cf08728"
branch: task/T0370-keep-content-in-place-while-a-view-refreshes
session: claude-20261224-061ae8
session_agent: claude-code
session_created_at: 2026-12-24T00:57:42Z
---
# Review Findings: Task T0370 (Round 5)

## Summary
Approved: round 4 Required Rework items 1 to 4 are done, and the rework adds no defects.

What I verified at `64f749a1`:
- D1 fixed: `executeLoad` now clears `state.paused` on every successful load (`src/js/data-loader.js:560`).
  `createDataLoader` now returns per-container `pause` and `resume`.
  A new unit test covers the `loadInto` flow: OK, then a handled 401, then OK, then a failure whose Retry fetches again.
- D2 fixed: `attachAdminOverview` now updates the "Updated" status line after each successful load, even when `render` is skipped.
  A new unit test covers two polls with an unchanged payload.
  `onPoll` now returns the `refresh()` promise, so the round 4 process gap on non-overlapping polls is closed too.
- D3 fixed: `banner.css` gives `.banner time[tabindex]` a dotted underline and a focus glow, plus a 44 px target below 48rem.
  A wrapper `<span>` keeps the date and time parts wrapping inside the phone's `inline-flex` box.
  `validation-proof.md` now has wireframe-left, app-right pairs.
- Rebase: the merge base equals the tip of `main`, `cf08728d`.

Checks I re-ran, all passing:
- `python scripts/devops.py lint`: Markdown, Ruff and ESLint passed.
- `npx vitest run`: 71 files, 2977 tests passed.
- `npx playwright test tests/e2e/data-loader.spec.js tests/e2e/shell.spec.js`: 186 passed, 26 skipped.
- `plan tasks validate T0370 --completion`: passed.

UI pairs show the wireframe `#wf-steady-refresh` on the left and the admin console Overview on the right.
They cover the loaded and refresh-failed states at 1280 and 390 px, light and dark, with the warning's UTC tooltip open.
Computed `<time>` styles now match in both:

```text
1280 light/dark: wireframe underline dotted 43x20   app underline dotted 43x20
 390 light/dark: wireframe underline dotted 44x44   app underline dotted 44x44
```

The structure and styling match: a two-line warning above the kept content, a Retry button, and a dotted local time with a UTC tooltip next to it.

![UI pair: loaded 1280 light](review-r5-loaded-1280-light.png)

![UI pair: loaded 1280 dark](review-r5-loaded-1280-dark.png)

![UI pair: loaded 390 light](review-r5-loaded-390-light.png)

![UI pair: loaded 390 dark](review-r5-loaded-390-dark.png)

![UI pair: refresh failed 1280 light](review-r5-refresh-failed-1280-light.png)

![UI pair: refresh failed 1280 dark](review-r5-refresh-failed-1280-dark.png)

![UI pair: refresh failed 390 light](review-r5-refresh-failed-390-light.png)

![UI pair: refresh failed 390 dark](review-r5-refresh-failed-390-dark.png)

Capture notes:
- I drove the wireframe with its own `data-wf-steady-refresh-next="failed"` and Refresh controls.
- I drove the app with the Overview's "Fail fetch once" button on `node scripts/serve.mjs --port 4199`.
  The server returned HTTP 200, and I stopped it with `processes kill` afterwards.
- Both used the `America/New_York` time zone, and the app logged 0 console or page errors.
- The first-load, 401 and menu states have no app counterpart in this repository, as in round 4.
  The round 8 Human Decision limits reviews to the refresh behavior and the library code.

## Defects
None.

## Process Gaps
- Task size: the latest recount is 20 files and 3671 lines, about twice the approved 13 files and 1700 lines.
  The Execution Log records the recounts, but no new size approval.
- `dom-patch.js` still keeps listeners that controllers add with raw `addEventListener` on reused nodes.
  `components.md` documents this; apps adopting patching need unique `data-key`s for controller-wired builders.
- The Execution Log still has the "Completion validation found 2 errors" entry (TF017, TF018) with no matching resolution entry.
  `plan tasks validate --completion` passes now.
- An older `node` process (PID 1969577, started 2026-12-23 14:22) still runs in this worktree.
  It is not from this review, so I left it running.

## Required Rework
None.
