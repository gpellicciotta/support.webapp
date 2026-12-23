---
task: T0394
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-23T20:20:29Z
reviewed_commit: "155a4318"
base_commit: "9097fab"
branch: task/T0394-remove-refresh-from-the-actions-menu-wireframe-s
---
# Review Findings: Task T0394 (Round 1)

## Summary
Approved: the Sessions Actions menu now offers only Download CSV, with no stray leading separator.
This matches ADR-0003's Refresh rule: screens have no manual Refresh button.

- `screenItems()` in `docs/design/ui-wireframes.html` drops the `Refresh` item and its separator, and fixes the stale comment.
- No other `Refresh` remains in the wireframe's menus; `Reloaded the sessions` appears nowhere in `docs`, `src`, or `tests`.
- The new test opens every visible Actions menu in each place: Sessions, Log page, Task log tab, and Portal (Sample and Notes).
  It asserts each menu has items, none matches `refresh`, and none starts or ends with a separator.
- A capture run against `main` still lists `Refresh, Download CSV` at every state.
  That confirms the test's red phase independently of `validation-proof.md`.
- `CHANGELOG.md` has a fitting `Docs:` entry under `v0.7.0-pre`.

Reviewer reruns in the worktree:

- `npx playwright test tests/e2e/ui-wireframes.spec.js`: 76 passed across all 4 projects.
- `npx vitest run`: 70 files, 2895 tests passed.
- `npx eslint .`: clean.
- `lint-markdown check --offline`: all 29 files passed.
- `plan tasks validate T0394 --completion`: passed.

### Visual evidence
The reviewer captured `#wf-actions-menu` with the Sessions Actions menu open, from `main` (left) and this branch (right).
Each capture ran at 1440, 1280, 390, and 320 px, in light and dark.
Those widths come from the Playwright projects and the wireframe spec's 1280/390/320 checks.
All 16 page loads logged no console errors, and no page scrolled horizontally.
On the branch, the menu still sits 4 px under its ⋯ button, end edges aligned, at every width.

![Wireframe before/after: sessions actions 1440 light](round-1-sessions-actions-1440-light.png)

![Wireframe before/after: sessions actions 1440 dark](round-1-sessions-actions-1440-dark.png)

![Wireframe before/after: sessions actions 1280 light](round-1-sessions-actions-1280-light.png)

![Wireframe before/after: sessions actions 1280 dark](round-1-sessions-actions-1280-dark.png)

![Wireframe before/after: sessions actions 390 light](round-1-sessions-actions-390-light.png)

![Wireframe before/after: sessions actions 390 dark](round-1-sessions-actions-390-dark.png)

![Wireframe before/after: sessions actions 320 light](round-1-sessions-actions-320-light.png)

![Wireframe before/after: sessions actions 320 dark](round-1-sessions-actions-320-dark.png)

### Wireframe-to-app pairs: not capturable
No running app exists in this screen's state, so the pairs above show before and after instead of wireframe and app.

- The screen depicts "Plan's web UI after plan#T0934", and plan#T0934 is still open in plan's `PLAN.md`.
- The current `plan/src/plan/web/static/views/sessions.js` has no screen Actions menu, only a per-row View button.
- support.webapp has no app or demo page with this Sessions Actions menu; `admin-sessions.js` has no Actions menu.

The task is a wireframe-only correction, so app capture cannot be part of its deliverable.
The check moves to plan#T0934's review, when that app exists.

## Defects
None.

## Process Gaps
- **[Feedback Needed]** A human must confirm that wireframe-only tasks for unbuilt app screens may pass without app pairs.
  If not, the decision is to defer this review until plan#T0934 ships (non-blocking here).
- The implementor's before and after captures cover one state only (about 1200 px, light).
  The wireframe runs at 1440 and 390 px in light and dark; this round's captures fill that gap (non-blocking).
- The test's separator assertion has no failure message, unlike its other assertions.
  A failure there would not name the place or menu (non-blocking).
- `checkMenus` rescans every visible Actions menu on the whole page for each place.
  That rechecks the Sessions row menus redundantly, but it stays correct and fast (2.9 s) (non-blocking).

## Required Rework
None.
