## Walkthrough & Validation
Phase 1 adds the refreshing-view wireframe for design approval; the library is unchanged.
Rounds 1 to 4 were rejected; round 5 updates `#wf-steady-refresh` for round 4 findings R4-01 to R4-12 and strict banner word wrapping.
Review it in [review.html](review.html), which shows the round 4 and round 5 screens side by side, both live.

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

Screenshots: `round-3/{first-load-slow,log-patched,actions-menu-open,agent-logs,overview,refresh-failed,signed-out,sign-in-invalid}-{1280,390,320}-{light,dark}.png`.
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
