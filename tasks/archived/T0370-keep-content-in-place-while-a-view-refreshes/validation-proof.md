## Walkthrough & Validation
Phase 1 adds the refreshing-view wireframe for design approval; the library is unchanged.
Rounds 1 to 8 were rejected; round 9 stays on `main` (`22462dd`), commits at `d60b079`, and fixes round 8 finding R8-02 (R8-01 and R8-03 moved to `plan#T0981` by the round 8 Human Decision).
Review it in [review.html](review.html), which shows the round 8 and round 9 screens side by side, both live.

### Round 9 screen checks
Round 9 stayed on `main` (`22462dd`) and updated `#wf-steady-refresh` at `d60b079`:
- R8-02: drew the turn badge as `Turn ${task.turn}` without a maximum across all turns (`Turn 3` through `Turn 12`), matching plan's unlimited loop format with 0 duplicate ids and 0 duplicate keys.

Command: `npx vitest run tests/unit/ui-wireframes.test.js` (exit code: 0)

```text
 Test Files  1 passed (1)
      Tests  14 passed (14)
   Start at  21:30:11
   Duration  757ms (tests 51%, import 46%, transform 3%)
```

Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line` (exit code: 0)

```text
Running 76 tests using 2 workers
[... 76 lines omitted ...]
  76 passed (38.5s)
```

Command: `STRICT=1 node round-9/probe.mjs {{worktree}}` (exit code: 0)

```text
[]
{
 "R8-02": {
  "runCount": 12,
  "badges": [
   "Turn 3",
   "Turn 4",
   "Turn 5",
   "Turn 6",
   "Turn 7",
   "Turn 8",
   "Turn 9",
   "Turn 10",
   "Turn 11",
   "Turn 12"
  ],
  "matchesPlanUnlimited": true,
  "dupIds": [],
  "dupKeys": []
 },
[... 235 lines omitted ...]
126 runs, 0 with problems
```

Command: `node round-9/probe.mjs {{worktree}} --shots` (exit code: 0)

```text
[... 1 line of menu/time geometry JSON omitted ...]
180 runs, 0 with problems
```

Command: `.venv/bin/python scripts/devops.py lint && .venv/bin/python scripts/devops.py tests` (exit code: 0)

```text
All 29 markdown files passed linting.
All checks passed!
10 files already formatted
> @gpellicciotta/support.webapp@0.7.0-pre lint
> eslint .
[... 9 lines omitted ...]
============================== 68 passed in 0.64s ==============================
[... 5 lines omitted ...]
 Test Files  70 passed (70)
      Tests  2896 passed (2896)
   Start at  21:31:14
   Duration  3.28s (environment 40%, tests 34%, import 21%, transform 3%, worker 1%)
```

`review.html` check in Playwright (exit code: 0): `{"errors":[],"entries":20,"imgs":205,"broken":[],"frames":[{"id":"before"},{"id":"after"}]}`.
Screenshots are in [round-9/](round-9/) (205 captures), including:
- [Turn badge reading Turn 3 without a maximum, 1280 px light](round-9/log-1280-100-light.png)
- [Turn badge reading Turn 12 after nine Turn advances on Agent Logs, 1280 px light](round-9/special-turn-badge-after-9-1280.png)
- [Add log button on the end edge with .field__hint inside .field, 1280 px light](round-9/special-add-log-end-edge-1280.png)
- [Sign in button in .form__actions on the end edge with .field__hint inside token .field, 1280 px light](round-9/special-sign-in-end-edge-1280.png)

### Round 8 screen checks
Round 8 rebased on `main` (`22462dd`) and updated `#wf-steady-refresh` at `f855f27`:
- R7-01: restored Add log to T0369's row layout (`flex: 1 1 12rem` field, `flex: none` button on the end edge with `justify-content: flex-end; align-items: start`), moved Sign in into `.form__actions` on the end edge, and moved both `aria-disabled` submit reasons into their `.field` as `.field__hint` lines aligned with input text (`hintDelta: 0`, `endGap: 0` at 1280, 390, 320, and 320 px 200% text).
- R7-02: kept the turn badge's fixed `/8` maximum through turn 8 (`Turn 3/8` .. `Turn 8/8`) and dropped `/max` after turn 8 (`Turn 9` .. `Turn 12`) with 0 duplicate ids and 0 duplicate keys.

Command: `npx vitest run tests/unit/ui-wireframes.test.js` (exit code: 0)

```text
 Test Files  1 passed (1)
      Tests  14 passed (14)
   Start at  20:46:31
   Duration  834ms (import 49%, tests 49%, transform 1%, worker 1%)
```

Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line` (exit code: 0)

```text
Running 76 tests using 2 workers
[... 76 lines omitted ...]
  76 passed (34.9s)
```

Command: `STRICT=1 node round-8/probe.mjs {{worktree}}` (exit code: 0)

```text
[]
{
 "R7-01": {
  "addLog-1280": {
   "inputTextLeft": 106,
   "hintStart": 106,
   "hintDelta": 0,
   "hintInField": true,
   "buttonDescribedBy": "wf-steady-refresh-note-submit-hint",
   "buttonDisabled": "true",
   "endGap": 0,
   "besideInput": true,
   "topDelta": 0,
   "inFormActions": false
  },
  "signIn-1280": {
   "inputTextLeft": 237,
   "hintStart": 237,
   "hintDelta": 0,
   "hintInField": true,
   "buttonDescribedBy": "wf-steady-refresh-token-submit-hint",
   "buttonDisabled": "true",
   "endGap": 0,
   "besideInput": false,
   "topDelta": 111,
   "inFormActions": true
  },
[... 152 lines omitted ...]
 "R7-02": {
  "runCount": 12,
  "badges": [
   "Turn 3/8", "Turn 4/8", "Turn 5/8", "Turn 6/8", "Turn 7/8",
   "Turn 8/8", "Turn 9", "Turn 10", "Turn 11", "Turn 12"
  ],
  "dupIds": [],
  "dupKeys": []
 },
[... 94 lines omitted ...]
126 runs, 0 with problems
```

Command: `node round-8/probe.mjs {{worktree}} --shots` (exit code: 0)

```text
[... 1 line of menu/time geometry JSON omitted ...]
180 runs, 0 with problems
```

Command: `.venv/bin/python scripts/devops.py lint && .venv/bin/python scripts/devops.py tests` (exit code: 0)

```text
All 29 markdown files passed linting.
All checks passed!
10 files already formatted
> @gpellicciotta/support.webapp@0.7.0-pre lint
> eslint .
[... 9 lines omitted ...]
============================== 68 passed in 0.59s ==============================
[... 5 lines omitted ...]
 Test Files  70 passed (70)
      Tests  2896 passed (2896)
   Start at  20:46:07
   Duration  4.62s (environment 40%, tests 31%, import 23%, transform 5%, worker 1%)
```

`review.html` check in Playwright (exit code: 0): `{"errors":[],"entries":20,"imgs":204,"broken":[]}`.
Screenshots are in [round-8/](round-8/) (204 captures), including:
- [Add log button on the end edge with .field__hint inside .field, 1280 px light](round-8/special-add-log-end-edge-1280.png)
- [Sign in button in .form__actions on the end edge with .field__hint inside token .field, 1280 px light](round-8/special-sign-in-end-edge-1280.png)
- [Add log 401 error keeping button top-aligned on the end edge, 1280 px light](round-8/add-log-401-error-1280-100-light.png)
- [Add log wrapped to the end edge at 320 px 200% dark](round-8/log-320-200-dark.png)
- [Sign in at 320 px 200% dark](round-8/sign-in-320-200-dark.png)

### Round 7 screen checks
Round 7 rebased on `main` (`9097fab`) and updated `#wf-steady-refresh` at `c18c11e`:
- R6-01: announced Add log 401, Overview step 401, and Sign in Invalid token errors through the shared polite live region (`.wf-steady-refresh-live`), removing late `role="alert"`.
- R6-02: rendered Add log and Sign in submit reasons as `.field__hint` right after each button and step errors as `.field__error` right after their checkbox (`delta: 0` px at 1280 and 320 px).
- R6-03: read focus inside `actionsButton`/`actionsMenu` before clearing actions on reopen so focus moves to `view` immediately and then to `h3#wf-steady-refresh-task`.
- R6-04: added `destroy()` on loaders and task mounts to cancel in-flight loads and ignore late results when a view is replaced.
- R6-05: kept growing turn numbers and unique run ids (`run-${item.id}`) so Agent Logs keys and UTC tooltip ids never duplicate.
- R6-06: updated the first-load 401 empty state text to "Sign in from the account menu to resume updates." so it stays accurate after Dismiss.
- R6-07: gave nested loaders panel-scoped `focusTarget` so Execution Log Retry focuses `.wf-steady-refresh-entries` and Agent Logs Retry focuses its card, while outer Retry still focuses `h3#wf-steady-refresh-task`.
- R6-08: added `aria-atomic="true"` to all four `.loading__status` lines.
- R6-09: recorded post-rebase `main` (`9097fab`) and round 7 commit (`c18c11e`) hashes across all task docs.

Command: `npx vitest run tests/unit/ui-wireframes.test.js` (exit code: 0)

```text
 Test Files  1 passed (1)
      Tests  14 passed (14)
   Start at  19:43:40
   Duration  783ms (tests 49%, import 49%, transform 2%)
```

Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line` (exit code: 0)

```text
Running 72 tests using 2 workers
[... 72 lines omitted ...]
  72 passed (31.8s)
```

Command: `STRICT=1 node round-7/probe.mjs {{worktree}}` (exit code: 0)

```text
[]
{
 "R6-01": {
  "addLog": {
   "liveAnnouncements": [
    "Not saved: you are not signed in. Sign in, then add the entry again."
   ],
   "errorRole": null
  },
  "stepError": {
   "liveAnnouncements": [
    "Step 3 not saved: you are not signed in."
   ],
   "errorRole": null
  },
  "signIn": {
   "roleBefore": null,
   "roleAfter": null,
   "focusId": "wf-steady-refresh-token"
  }
 },
[... 106 lines omitted ...]
 "R6-07": {
  "logRetryFocus": "OL.wf-steady-refresh-entries",
  "agentRetryFocus": "SECTION.card[Agent Logs]",
  "outerRetryFocus": "H3#wf-steady-refresh-task"
 },
 "R6-08": {
  "taskStatuses": [
   { "role": "status", "live": "polite", "atomic": "true" },
   { "role": "status", "live": "polite", "atomic": "true" }
  ],
  "signInStatuses": [
   { "role": "status", "live": "polite", "atomic": "true" }
  ]
 }
}
126 runs, 0 with problems
```

Command: `node round-7/probe.mjs {{worktree}} --shots` (exit code: 0)

```text
[... 1 line of menu/time geometry JSON omitted ...]
180 runs, 0 with problems
```

Command: `.venv/bin/python scripts/devops.py lint && .venv/bin/python scripts/devops.py tests` (exit code: 0)

```text
All 29 markdown files passed linting.
All checks passed!
10 files already formatted
> @gpellicciotta/support.webapp@0.7.0-pre lint
> eslint .
[... 9 lines omitted ...]
============================== 68 passed in 0.62s ==============================
[... 5 lines omitted ...]
 Test Files  70 passed (70)
      Tests  2895 passed (2895)
   Start at  19:44:06
   Duration  3.99s (environment 40%, tests 32%, import 21%, transform 6%, worker 1%)
```

`review.html` check in Playwright (exit code: 0): `{"errors":[],"entries":20,"imgs":204,"broken":[]}`.
Screenshots are in [round-7/](round-7/) (204 captures), including:
- [Add log .field__hint reason aligned with button text, 1280 px light](round-7/special-add-log-aligned-1280.png)
- [Sign in .field__hint reason aligned with button text, 1280 px light](round-7/special-sign-in-aligned-1280.png)
- [Overview step save 401 .field__error under its own checkbox, 1280 px light](round-7/special-step-401-aligned-1280.png)
- [First-load 401 empty state after Dismiss, 1280 px light](round-7/special-first-load-401-dismissed.png)
- [Overview step save 401, 320 px 200% dark](round-7/step-401-error-320-200-dark.png)

### Round 6 screen checks
Round 6 rebased on `main` (`aca9e92`) and updated `#wf-steady-refresh` at `f16e4d4`:
- R5-01: hid empty Actions, moved focus to the view when Actions hid while focused, separated `Download formatted`, and used `.menu__label` + `.menu__hint` with `aria-labelledby`/`aria-describedby`.
- R5-02: kept focus on Retry (`aria-disabled="true"`) and kept the first-load danger banner in place across failing retries; focused the view then task heading after keyboard sign-in.
- R5-03 (Human Decision): kept `Add log` and `Sign in` focusable with `aria-disabled="true"` and visible stated reasons linked via `aria-describedby` until non-whitespace text is entered.
- R5-04: mounted empty polite `.loading__status` elements before requests and updated text in place without replacing the live region.
- R5-05: kept native `title` on `Actions`, `Account`, and `Dismiss`, temporarily removing it while `.tooltip--label` shows.
- R5-06: switched to per-time UTC tooltips with permanent unique `aria-describedby`, matching `#wf-actions-menu` (T0369).
- R5-07: marked failed Overview step checkboxes with `aria-invalid="true"` and `aria-describedby`.
- R5-08: corrected W14 to note that 288 px (`9em`) keeps labels whole beside checkboxes at 320 px with 200% text and spacing.
- R5-09: placed the first-load 401 empty state in the panel area under the tabs with non-repetitive wording, and noted T0369 owns download toasts.

Command: `npx vitest run tests/unit/ui-wireframes.test.js` (exit code: 0)

```text
 Test Files  1 passed (1)
      Tests  14 passed (14)
   Start at  17:21:31
   Duration  812ms (tests 54%, import 43%, transform 2%)
```

Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line` (exit code: 0)

```text
Running 72 tests using 2 workers
[... 72 lines omitted ...]
  72 passed (30.1s)
```

Command: `STRICT=1 node round-6/probe.mjs {{worktree}}` (exit code: 0)

```text
[]
{
 "R5-01": {
  "error": {
   "hidden": true,
   "disabled": false
  },
  "loading": {
   "hidden": true,
   "disabled": false
  },
[... 214 lines omitted ...]
 "R5-08": {
  "listWidth": 288,
  "breaks": 0,
  "escapes": 0
 },
 "R5-09": {
  "emptyUnderTabs": true,
  "title": "Sign in to view this task",
  "text": "Use Sign in above or in the account menu to resume updates.",
  "notice": "Not signed in.Updates are paused until you sign in.",
  "downloadLog": "Refresh 0 · requests 2 · Download formatted: download progress and completion toasts are owned by #wf-actions-menu (T0369)."
 },
 "glyphs": {
  "alert": true,
  "refresh": true,
  "close": true,
  "more": true,
  "chevron-down": true,
  "user": true,
  "check": true,
  "note": true
 }
}
126 runs, 0 with problems
```

Command: `node round-6/probe.mjs {{worktree}} --shots` (exit code: 0)

```text
[... 1 line of menu/time geometry JSON omitted ...]
180 runs, 0 with problems
```

Command: `.venv/bin/python scripts/devops.py lint && .venv/bin/python scripts/devops.py tests` (exit code: 0)

```text
[... 2 lines omitted ...]
All 29 markdown files passed linting.
[... 2 lines omitted ...]
All checks passed!
[... 2 lines omitted ...]
10 files already formatted
[... 2 lines omitted ...]
> @gpellicciotta/support.webapp@0.7.0-pre lint
> eslint .
[... 14 lines omitted ...]
============================== 68 passed in 0.66s ==============================
[... 5 lines omitted ...]
 Test Files  70 passed (70)
      Tests  2892 passed (2892)
   Start at  17:28:24
   Duration  4.83s (environment 39%, tests 31%, import 21%, transform 9%, worker 1%)
```

`review.html` check in Playwright (exit code: 0): `{"errors":[],"entries":20,"imgs":206,"broken":[]}`.
Screenshots are in [round-6/](round-6/) (206 captures), including:
- [Actions read-only menu with hint and Download separator, 1280 px light](round-6/special-actions-readonly-r6.png)
- [First-load 401 empty state under tabs, 1280 px light](round-6/special-first-load-401.png)
- [Overview step save 401 with aria-invalid checkbox, 1280 px light](round-6/special-step-401-error.png)
- [Sign-in aria-disabled submit with reason, 320 px 200% + spacing](round-6/special-sign-in-empty-320-200-spacing.png)
- [Refresh failed, 320 px 200% dark](round-6/refresh-failed-320-200-dark.png)

### Round 5 screen checks
Round 5 checked R4-05 against `src/looks/neutral/icons.svg` and `src/demo/visual-style-gallery.html` (`icon-more` uses vertical dots).
It also tightened `#wf-steady-refresh` phone inline insets from `3.75vw` to `2.5vw` so error banners keep `unavailable.` whole at 320 px with 200% text and WCAG text spacing.
`technical-spec.md` and [review.html](review.html) now align on W1 to W20 (R4-12).

Command: `npx vitest run tests/unit/ui-wireframes.test.js` (exit code: 0)

```text
 Test Files  1 passed (1)
      Tests  14 passed (14)
   Start at  16:03:44
   Duration  3.53s (import 77%, tests 20%, transform 3%)
```

Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line` (exit code: 0)

```text
Running 56 tests using 2 workers
[... 56 lines omitted ...]
  56 passed (39.2s)
```

Command: `STRICT=1 node round-5/probe.mjs {{worktree}}` (exit code: 0)

```text
[]
{
 "R4-01": {
  "submitDisabled": true,
  "pageScroll": 0,
  "afterInvalidPageScroll": 0,
  "card": [
   8,
   312
  ],
  "breaks": 0,
  "errors": []
 },
[... 152 lines omitted ...]
  "focus": "H3#wf-steady-refresh-task",
  "notice": 0,
  "errors": []
 },
 "R4-11": {
  "empty": {
   "tag": "DIV",
   "title": "No log entries yet",
   "text": "Entries appear here as the agent records them.",
   "icon": true
  },
  "primaryClasses": 0
 }
}
105 runs, 0 with problems
```

Command: `node round-5/probe.mjs {{worktree}} --shots` (exit code: 0)

```text
[... 1 line of menu/time geometry JSON omitted ...]
150 runs, 0 with problems
```

Command: `.venv/bin/python scripts/devops.py lint` (exit code: 0)

```text
All 29 markdown files passed linting.
All checks passed!
10 files already formatted
> @gpellicciotta/support.webapp@0.7.0-pre lint
> eslint .
```

`review.html` check in Playwright (exit code: 0): `{"errors":[],"entries":20,"imgs":176,"broken":[]}`.
Screenshots are in [round-5/](round-5/) (176 captures), including:
- [Refresh failed, 320 px 200% light](round-5/refresh-failed-320-200-light.png)
- [Overview read-only, 320 px 200% with text spacing](round-5/special-overview-320-200-spacing.png)
- [Account menu signed in, 1280 px light](round-5/special-account-signed-in.png)
- [Add log 401 field error, 1280 px light](round-5/special-add-log-401-error.png)

### Round 4 screen checks
Round 4 rebased on `main` at `cde3ce8` and reworked the screen at the branch tip for round 3 findings S1 to S10.
Before the rework, T0382's wireframe probes failed 5 tests on this screen at `815e009`.

Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line`

```text
  56 passed (47.0s)
exit code: 0
```

Command: `npx vitest run tests/unit/ui-wireframes.test.js`

```text
      Tests  14 passed (14)
exit code: 0
```

Command: `npx playwright test tests/e2e/word-wrap.spec.js --reporter=line`

```text
  156 passed (3.3m)
exit code: 0
```

Command: `node round-4/probe.mjs {{worktree}}` checks 9 states and 3 open menus at 390 and 320 px.
It runs with 200% text, and with 200% text plus WCAG text spacing.
It applies T0382's `midWordBreaks` and `escapingText`, page scroll, and menu boxes inside 4 px of the viewport.

```text
[]
36 runs, 0 with problems
exit code: 0
```

Command: `node round-4/probe.mjs {{worktree}} --shots` took the 100 screenshots in [round-4/](round-4/).
Measured menus and tooltip, light theme, `America/New_York`:

```text
1280 100 projects 69-261 (button 69-201)  actions 965-1159 (button 1115-1159)  tip "2026-12-23 13:37 UTC" inside
390 200  projects 15-373  actions 17-375  account 4-362  time 88x88 px, tip inside, Escape closes
320 200  projects 12-300  actions 4-292   account 4-292  time 88x88 px, tip inside, Escape closes
90 runs, 0 with problems
exit code: 0
```

The full `python scripts/devops.py check` ran out of the 590 s foreground limit at 1511 of 1580 browser tests.
Markdown lint, Ruff, ESLint, pytest (68) and Vitest (2837) passed in it.
One browser test failed there under load, and passed 48 of 48 alone:

```text
  ✘   810 [mobile-light] › tests/e2e/admin-logs.spec.js:24:1 › admin console demo filters log entry cards by level, survives reload, pages cards, and handles empty and failure states (3.1s)
npx playwright test tests/e2e/admin-logs.spec.js --repeat-each=3
  48 passed (54.2s)
```

### Round 3 screen preview
Command: `node {{companion-dir}}/preview.cjs`, run from the task worktree.
At 1280, 390 and 320 px in light and dark, it samples the screen every 100 ms through each outcome.
It asserts these points, by finding:
- F9: a fast first load shows no loading line; a slow one shows it only after 300 ms.
- F1, N9: a new entry keeps these, and a list scrolled to its end follows the new entry:
  - the header, list and input nodes;
  - the draft, its focus and its selection.
- N6: the project, View actions and Account menus open 4 px from their buttons, inside the viewport.
  View actions stays open through a changed refresh, keeping its focused item, whose text updates.
- N7, N8: tabs wrap inside the app and switch at once.
- N1: a new Agent Logs row at the top leaves every View log button bound to its own turn.
- F1: a step checked before its save stays checked and focused through a changed refresh.
- N1, N4, N5 probe of `patchChildren` on isolated nodes:
  - A `listen()` handler follows the reused node; a hand-added one stays, as W2 documents.
  - A dirty draft stays; a clean input follows the server; an unreverted scripted check stays.
- F6, F7, F8: a failed refresh warns above the header on two lines with the age, and is announced.
  A repeated failure keeps the node.
- F5: a successful Retry focuses the task heading.
- F4, N3: after a failure, a 401 removes the warning and Retry and shows the notice.
  For 6 s of polling, the notice node stays and the request count does not grow.
- N3: Add log while paused keeps the draft and says "Not saved: you are not signed in."
- N7: the sign-in page sends no request while polling.
  The token `wrong` shows Invalid token without the shell notice; a valid token resumes the view.
- At 1280 px light, a dismissed notice stays hidden through 4.5 s of paused polling.
- Every run has no console errors, failed requests or horizontal page scrolling.

```text
1280 light passed
1280 dark passed
390 light passed
390 dark passed
320 light passed
320 dark passed
probe {"reusedRowCalls":"row B","handAdded":"hand old","sameNode":true,"dirty":"user draft","clean":"server B","unrevertedCheck":false}
exit code: 0
```

Screenshots live in `round-3/` across 1280, 390, and 320 px in light and dark themes.
Examples:
- [Refresh failed, 1280 light](round-3/refresh-failed-1280-light.png)
- [Menu open, 320 dark](round-3/actions-menu-open-320-dark.png)
- [Signed out, 390 light](round-3/signed-out-390-light.png)

### Lint
Command: `.venv/bin/python scripts/devops.py lint`

```text
All 29 markdown files passed linting.
All checks passed!
9 files already formatted
> @gpellicciotta/support.webapp@0.5.2-pre lint
> eslint .
exit code: 0
```

### Fast tests
Command: `.venv/bin/python scripts/devops.py tests`
The first run failed on the shared page's rule of two `select` controls; the screen's Server select became a checkbox.

```text
============================== 66 passed in 0.68s ==============================
 Test Files  67 passed (67)
      Tests  2814 passed (2814)
exit code: 0
```

### Before
Command: `node {{companion-dir}}/before.cjs` captured the admin console demo at 1280 px in round 1.

```text
1280 light samples after a failing reload: error banner, content gone
1280 dark samples after a failing reload: error banner, content gone
exit code: 0
```


### Phase 2 TDD Red phase
Command: `npx vitest run tests/unit/dom-patch.test.js tests/unit/auto-refresh.test.js tests/unit/data-loader.test.js` (exit code: 1)

```text
 ❯ tests/unit/auto-refresh.test.js (11 tests | 2 failed) 22ms
 ❯ tests/unit/dom-patch.test.js (0 test)
 ❯ tests/unit/data-loader.test.js (13 tests | 9 failed) 66ms
 FAIL  tests/unit/dom-patch.test.js
Error: Failed to resolve import "../../src/js/dom-patch.js"
[... 102 lines omitted ...]
 Test Files  3 failed (3)
      Tests  11 failed | 13 passed (24)
```

Command: `npx playwright test tests/e2e/data-loader.spec.js --reporter=line` (exit code: 1)

```text
Running 8 tests using 2 workers
[... 54 lines omitted ...]
  6 failed
    [desktop-light] › tests/e2e/data-loader.spec.js:5:1
    [desktop-light] › tests/e2e/data-loader.spec.js:71:1
    [desktop-dark] › tests/e2e/data-loader.spec.js:5:1
    [desktop-dark] › tests/e2e/data-loader.spec.js:71:1
    [mobile-light] › tests/e2e/data-loader.spec.js:71:1
    [mobile-dark] › tests/e2e/data-loader.spec.js:71:1
  2 skipped
```

### Phase 2 Green phase (commit `c6c7506b`)
Command: `python scripts/devops.py lint` (exit code: 0)

```text
All 29 markdown files passed linting.
All checks passed!
10 files already formatted
> @gpellicciotta/support.webapp@0.7.0-pre lint
> eslint .
```

Command: `npx vitest run` (exit code: 0)

```text
 RUN  v5.1.0 {{worktree}}

 Test Files  71 passed (71)
      Tests  2905 passed (2905)
   Start at  21:58:54
   Duration  3.33s
```

Command: `npx playwright test tests/e2e/data-loader.spec.js tests/e2e/admin-overview.spec.js tests/e2e/admin-logs.spec.js tests/e2e/admin-changelog.spec.js tests/e2e/admin-system-events.spec.js tests/e2e/admin-users.spec.js tests/e2e/admin-sessions.spec.js tests/e2e/admin-broadcasts.spec.js --project=desktop-light --reporter=line` (exit code: 0)

```text
Running 31 tests using 2 workers
[... 29 lines omitted ...]
  31 passed (21.7s)
```

Command: `npx playwright test tests/e2e/data-loader.spec.js --reporter=line` (exit code: 0)

```text
Running 8 tests using 2 workers
  2 skipped
  6 passed (12.0s)
```

### Phase 2 Visual comparison (1280 and 390 px, light and dark)
Captured the running admin console Overview screen before and after refresh failure with the `<time>` UTC tooltip and account menu opened at 1280 px and 390 px in light and dark themes (0 console errors, 0 failed requests, 0 overflow, all overlays inside viewport):
- Before refresh failure: [before-refresh-failed-1280-light.png](before-refresh-failed-1280-light.png), [before-refresh-failed-1280-dark.png](before-refresh-failed-1280-dark.png)
- After loaded: [after-loaded-1280-light.png](after-loaded-1280-light.png), [after-loaded-1280-dark.png](after-loaded-1280-dark.png), [after-loaded-390-light.png](after-loaded-390-light.png), [after-loaded-390-dark.png](after-loaded-390-dark.png)
- After refresh failure (content kept + inline warning + UTC tooltip): [after-refresh-failed-1280-light.png](after-refresh-failed-1280-light.png), [after-refresh-failed-1280-dark.png](after-refresh-failed-1280-dark.png), [after-refresh-failed-390-light.png](after-refresh-failed-390-light.png), [after-refresh-failed-390-dark.png](after-refresh-failed-390-dark.png)


### Shell scroll fix and integration checks
Command: `npx playwright test tests/e2e/shell.spec.js tests/e2e/data-loader.spec.js --project=desktop-light --project=desktop-dark --reporter=line` (exit code: 0)

```text
Running 104 tests using 2 workers
[... 102 lines omitted ...]
  4 skipped
  100 passed (44.6s)
```

Command: `npm run test:integration` (exit code: 0)

```text
> @gpellicciotta/support.webapp@0.7.0-pre test:integration
> vitest run --config vitest.integration.config.js

 Test Files  3 passed (3)
      Tests  7 passed (7)
   Duration  27.09s (tests 100%)
```


### Final full verification (commit `0aa42e32`)
Command: `python scripts/devops.py check` (exit code: 0, supervised verification `20261223T234811-2429701-ced9dd`)

```text
All 29 markdown files passed linting.
All checks passed!
10 files already formatted
> @gpellicciotta/support.webapp@0.7.0-pre lint
> eslint .
============================== 68 passed in 0.64s ==============================
 Test Files  71 passed (71)
      Tests  2905 passed (2905)
[... 2003 lines omitted ...]
  62 skipped
  1714 passed (18.4m)
 Test Files  3 passed (3)
      Tests  7 passed (7)
npm notice Tarball Details
npm notice name: @gpellicciotta/support.webapp
npm notice version: 0.7.0-pre
npm notice package size: 1.2 MB
npm notice unpacked size: 2.2 MB
npm notice total files: 147
gpellicciotta-support.webapp-0.7.0-pre.tgz
```


### Round 4 rework (D1, D2, D3, and rebase on `main` `cf08728d`)
Red phase before fixes:
Command: `npx vitest run tests/unit/data-loader.test.js tests/unit/admin-overview.test.js` (exit code: 1)

```text
 ❯ tests/unit/data-loader.test.js (14 tests | 3 failed) 76ms
 ❯ tests/unit/admin-overview.test.js (16 tests | 1 failed) 502ms
 Test Files  2 failed (2)
      Tests  4 failed | 26 passed (30)
```

Green phase after fixes:
Command: `python scripts/devops.py lint && npx vitest run` (exit code: 0)

```text
All 29 markdown files passed linting.
All checks passed!
10 files already formatted
> @gpellicciotta/support.webapp@0.7.0-pre lint
> eslint .

 Test Files  71 passed (71)
      Tests  2977 passed (2977)
   Duration  5.01s
```

Command: `npx playwright test tests/e2e/data-loader.spec.js tests/e2e/admin-overview.spec.js --reporter=line` (exit code: 0)

```text
Running 28 tests using 2 workers
[... 26 lines omitted ...]
  2 skipped
  26 passed (23.3s)
```

Side-by-side wireframe-left, app-right pairs (`America/New_York`, 0 console/page errors; `<time>` matches `underline dotted` at `41x20` on 1280 px and `44x44` on 390 px in both wireframe and app):
- ![Pair: loaded 1280 light](pair-loaded-1280-light.png)
- ![Pair: loaded 1280 dark](pair-loaded-1280-dark.png)
- ![Pair: loaded 390 light](pair-loaded-390-light.png)
- ![Pair: loaded 390 dark](pair-loaded-390-dark.png)
- ![Pair: refresh failed 1280 light](pair-refresh-failed-1280-light.png)
- ![Pair: refresh failed 1280 dark](pair-refresh-failed-1280-dark.png)
- ![Pair: refresh failed 390 light](pair-refresh-failed-390-light.png)
- ![Pair: refresh failed 390 dark](pair-refresh-failed-390-dark.png)


### Round 4 final full verification (commit `64f749a1` on `main` `cf08728d`)
Command: `python scripts/devops.py check` (exit code: 0, supervised verification `20261224T003444-2857299-3955ba`)

```text
All 29 markdown files passed linting.
All checks passed!
10 files already formatted
> @gpellicciotta/support.webapp@0.7.0-pre lint
> eslint .
============================== 68 passed in 0.65s ==============================
 Test Files  71 passed (71)
      Tests  2977 passed (2977)
[... 2201 lines omitted ...]
  144 skipped
  1832 passed (21.1m)
 Test Files  3 passed (3)
      Tests  7 passed (7)
npm notice filename: gpellicciotta-support.webapp-0.7.0-pre.tgz
npm notice total files: 148
gpellicciotta-support.webapp-0.7.0-pre.tgz
```
