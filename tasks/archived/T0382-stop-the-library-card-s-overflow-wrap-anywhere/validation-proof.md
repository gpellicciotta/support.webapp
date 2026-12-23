# T0382 Validation Proof

## Walkthrough & Validation

Red-phase runs used `/tmp/t0382` logs captured during the task; 200% text is `html { font-size: 200% !important; }`.

### Red: gallery probe and card buttons on `main` CSS (mobile-light)
The probe at this point used its first, stricter allowance; the final probe is described in technical-spec.md.

Command: `npx playwright test tests/e2e/word-wrap.spec.js --project=mobile-light --reporter=line` (exit 1)

```text
  1) [mobile-light] › tests/e2e/word-wrap.spec.js:15:1 › a card keeps its button labels whole and stacks the buttons when they do not fit 

    Error: expect(received).toEqual(expected) // deep equality

    - Expected  -  1
    + Received  + 12

    - Array []
    + Array [
    +   Object {
    +     "element": "button.button.button--secondary",
    +     "text": "Dismiss",
    +     "word": "Dismiss",
    +   },
    +   Object {
    +     "element": "button.button.button--secondary",
    +     "text": "Notifications",
    +     "word": "Notifications",
    +   },
    + ]

[... 278 lines omitted ...]

  3 failed
    [mobile-light] › tests/e2e/word-wrap.spec.js:6:5 › gallery text wraps only between words at 390 px with 200% text 
    [mobile-light] › tests/e2e/word-wrap.spec.js:6:5 › gallery text wraps only between words at 320 px with 200% text 
    [mobile-light] › tests/e2e/word-wrap.spec.js:15:1 › a card keeps its button labels whole and stacks the buttons when they do not fit 
```

### Red: wireframe screens on `main` CSS

Command: `npx playwright test tests/e2e/ui-wireframes.spec.js -g "200% text" --project=mobile-light --reporter=line` (exit 1)

```text
[1/2] [mobile-light] › tests/e2e/ui-wireframes.spec.js:83:5 › wraps every screen's text only between words at 390 px with 200% text
[2/2] [mobile-light] › tests/e2e/ui-wireframes.spec.js:83:5 › wraps every screen's text only between words at 320 px with 200% text
  1) [mobile-light] › tests/e2e/ui-wireframes.spec.js:83:5 › wraps every screen's text only between words at 390 px with 200% text 
    +     "element": "span.chip-combo__chip-label",
    +     "screen": "wf-chip-combo",
    +     "word": "claude",
    +     "element": "span.chip-combo__chip-label",
    +     "screen": "wf-chip-combo",
    +     "word": "codex",
    +     "element": "span.chip-combo__chip-label",
    +     "screen": "wf-chip-combo",
    +     "word": "gemini",
[... remaining lines omitted ...]

  2 failed
    [mobile-light] › tests/e2e/ui-wireframes.spec.js:83:5 › wraps every screen's text only between words at 390 px with 200% text 
    [mobile-light] › tests/e2e/ui-wireframes.spec.js:83:5 › wraps every screen's text only between words at 320 px with 200% text 
```

### Red: Retry button inside an `anywhere` container, before the `.button` fix

Command: `npx playwright test tests/e2e/word-wrap.spec.js -g "breaks anywhere" --project=mobile-light --reporter=line` (exit 1)

```text
Running 1 test using 1 worker
[1/1] [mobile-light] › tests/e2e/word-wrap.spec.js:43:1 › a button keeps its label whole inside a container that breaks anywhere
  1) [mobile-light] › tests/e2e/word-wrap.spec.js:43:1 › a button keeps its label whole inside a container that breaks anywhere 
    Error: expect(received).toEqual(expected) // deep equality
    - Expected  - 1
    + Received  + 8
    - Array []
    + Array [
    +   Object {
    +     "element": "button.button.button--secondary",
    +     "size": "76 px word on a 22 px line",
    +     "text": "Retry",
    +     "word": "Retry",
    +   },
    + ]
      59 |         section.prepend(banner);
      60 |     });
    > 61 |     expect(await midWordBreaks(page.locator('#anywhere-banner .button'))).toEqual([]);
         |                                                                           ^
      62 |     expect(problems).toEqual([]);
      63 | });
      64 |
        at /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0382-stop-the-library-card-s-overflow-wrap-anywhere/tests/e2e/word-wrap.spec.js:61:75
    Error Context: test-results/word-wrap-a-button-keeps-i-8738d-tainer-that-breaks-anywhere-mobile-light/error-context.md
  1 failed
    [mobile-light] › tests/e2e/word-wrap.spec.js:43:1 › a button keeps its label whole inside a container that breaks anywhere 
```

### Red: unit guard against `main` CSS

Command: `npx vitest run tests/unit/word-wrap.test.js` with `src/` checked out from `HEAD` (exit 1)

```text
 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0382-stop-the-library-card-s-overflow-wrap-anywhere
 ❯ tests/unit/word-wrap.test.js (2 tests | 2 failed) 13ms
   × never lets library or gallery text break anywhere inside a word 11ms
   × keeps button labels whole inside a container that breaks anywhere 1ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/unit/word-wrap.test.js > never lets library or gallery text break anywhere inside a word
AssertionError: expected [ …(16) ] to deeply equal []
- Expected
+ Received
- []
+ [
+   "css/components/account-menu.css",
+   "css/components/badge.css",
+   "css/components/card.css",
+   "css/components/chip-combo.css",
+   "css/components/empty-state.css",
+   "css/components/entry-list.css",
+   "css/components/help-page.css",
+   "css/components/inbox.css",
+   "css/components/list.css",
+   "css/components/release-notes.css",
+   "css/components/row.css",
+   "css/components/selection.css",
+   "css/components/tabs.css",
+   "css/components/tooltip.css",
+   "css/components/view-header.css",
+   "demo/gallery.css",
+ ]
 ❯ tests/unit/word-wrap.test.js:20:62
     18|     const offenders = stylesheets(root).filter((path) => /overflow-wra…
[... 40 lines omitted ...]
 Test Files  1 failed (1)
      Tests  2 failed (2)
   Start at  07:39:03
   Duration  169ms (transform 51%, tests 23%, import 20%, worker 6%)
```

### Green: focused browser specs on all four projects

Command: `npx playwright test tests/e2e/word-wrap.spec.js tests/e2e/ui-wireframes.spec.js tests/e2e/entry-list.spec.js tests/e2e/list.spec.js tests/e2e/chip-combo.spec.js tests/e2e/card.spec.js --reporter=line` (exit 0)

```text
[... 190 lines omitted ...]
[188/188] [mobile-dark] › tests/e2e/word-wrap.spec.js:43:1 › a button keeps its label whole inside a container that breaks anywhere
  2 skipped
  186 passed (46.5s)
```

Command: `npx vitest run tests/unit/word-wrap.test.js` (exit 0)

```text
 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0382-stop-the-library-card-s-overflow-wrap-anywhere
 Test Files  1 passed (1)
      Tests  2 passed (2)
   Start at  08:03:50
   Duration  151ms (import 39%, tests 34%, worker 14%, transform 12%)
```

### Full check

Command: `python scripts/devops.py check` (exit 1, 9 Playwright failures under load)

```text
All 29 markdown files passed linting.
All checks passed!
============================== 66 passed in 0.71s ==============================
 Test Files  68 passed (68)
      Tests  2816 passed (2816)
    Error: expect(locator).toBeVisible() failed
  9 failed
  62 skipped
  1357 passed (6.7m)
**[ERROR]** Finished devops check in 413.6s with status: failed
```

The 9 failures were timeouts, `net::ERR_NETWORK_CHANGED`, and a failed `icons.svg` request:

```text
  9 failed
    [desktop-light] › tests/e2e/verify-ui.spec.js:390:9 › shell-admin-console passes every verifier check in the warm look 
    [desktop-light] › tests/e2e/verify-ui.spec.js:390:9 › shell-admin-console passes every verifier check in the bright look yellow 
    [desktop-light] › tests/e2e/view-header.spec.js:37:5 › warm view header renders title, muted summary, and zero-height empty summary 
    [desktop-dark] › tests/e2e/table-state.spec.js:5:1 › admin console demo persists filters and page in the hash without history entries and survives reload 
    [desktop-dark] › tests/e2e/verify-ui.spec.js:390:9 › shell-admin-console passes every verifier check in the bright look blue 
    [mobile-light] › tests/e2e/admin-sessions.spec.js:117:5 › warm admin sessions screen renders table and bulk bar without overflow or small targets 
    [mobile-light] › tests/e2e/admin-users.spec.js:124:5 › neutral admin users screen renders table and detail panel without overflow or small targets 
    [mobile-light] › tests/e2e/progress.spec.js:4:1 › native progress exposes labeled values and static indeterminate feedback 
    [mobile-light] › tests/e2e/shell.spec.js:463:1 › admin-console opens its navigation as a drawer under the bar below 64rem 
  62 skipped
  1357 passed (6.7m)
```

A first full check found a real regression: the entry-list grid track grew to a long log URL and widened mobile gallery pages.
The `minmax(0, 1fr)` track fixed it. A full Playwright run after that failed 7 other tests by timeout; all passed on rerun below.

Command: `npx playwright test tests/e2e/verify-ui.spec.js -g "shell-admin-console" --reporter=line` (exit 0)

```text

  10 skipped
  10 passed (9.0s)
```

Command: `npx playwright test tests/e2e/view-header.spec.js:37 tests/e2e/table-state.spec.js:5 tests/e2e/admin-sessions.spec.js:117 tests/e2e/admin-users.spec.js:124 tests/e2e/progress.spec.js:4 tests/e2e/shell.spec.js:463 --reporter=line` (exit 0)

```text
[48/48] [mobile-dark] › tests/e2e/view-header.spec.js:37:5 › bright view header renders title, muted summary, and zero-height empty summary
  4 skipped
  44 passed (16.2s)
```

Command: `npx playwright test tests/e2e/account-menu.spec.js:7 tests/e2e/admin-changelog.spec.js:156 tests/e2e/admin-console.spec.js tests/e2e/theme-switch.spec.js:4 tests/e2e/tooltip.spec.js:39 --reporter=line` (exit 0)

```text
[48/48] [mobile-dark] › tests/e2e/tooltip.spec.js:39:1 › description updates, reduced motion, and forced colors
  48 passed (18.6s)
```

### Screenshots at 320 px with 200% text

| Section    | Before                                                        | After                                                       |
| :--------- | :------------------------------------------------------------ | :---------------------------------------------------------- |
| card       | [before-card-320-200pct-light.png](before-card-320-200pct-light.png) | [after-card-320-200pct-light.png](after-card-320-200pct-light.png) |
| list       | [before-list-320-200pct-light.png](before-list-320-200pct-light.png) | [after-list-320-200pct-light.png](after-list-320-200pct-light.png) |
| chip-combo | [before-chip-combo-320-200pct-light.png](before-chip-combo-320-200pct-light.png) | [after-chip-combo-320-200pct-light.png](after-chip-combo-320-200pct-light.png) |
| view-header | [before-view-header-320-200pct-light.png](before-view-header-320-200pct-light.png) | [after-view-header-320-200pct-light.png](after-view-header-320-200pct-light.png) |
| help-page  | [before-help-page-320-200pct-light.png](before-help-page-320-200pct-light.png) | [after-help-page-320-200pct-light.png](after-help-page-320-200pct-light.png) |
| chip dark  | [before-chip-combo-320-200pct-dark.png](before-chip-combo-320-200pct-dark.png) | [after-chip-combo-320-200pct-dark.png](after-chip-combo-320-200pct-dark.png) |

- Facts lists now stack each term above its value; "Status" and "Running" stay whole.
- Chip move and remove buttons wrap below the label instead of squeezing it to 20 px.
- Card padding drops from 48 px to 24 px at 320 px with 200% text; the default look is unchanged.

## Round 2

Red phase, before the selection and entry-list fixes, on the mobile-light project:

```text
$ npx playwright test tests/e2e/word-wrap.spec.js --project mobile-light -g "selection rows|escaping text probe"
exit 1
  1) [mobile-light] › tests/e2e/word-wrap.spec.js:98:9 › selection rows, chips, and entry-list chips keep their text inside at 390 px with 200% text 
  2) [mobile-light] › tests/e2e/word-wrap.spec.js:98:9 › selection rows, chips, and entry-list chips keep their text inside at 320 px with 200% text 
  3) [mobile-light] › tests/e2e/word-wrap.spec.js:98:9 › selection rows, chips, and entry-list chips keep their text inside at 390 px with 200% text and text spacing 
  4) [mobile-light] › tests/e2e/word-wrap.spec.js:98:9 › selection rows, chips, and entry-list chips keep their text inside at 320 px with 200% text and text spacing 
  4 failed
  1 passed (4.5s)
```

Green phase, word-wrap and wireframe specs on all four projects:

```text
$ npx playwright test tests/e2e/word-wrap.spec.js tests/e2e/ui-wireframes.spec.js
exit 0
108 passed (34.7s)
```

Full check after the last code change:

```text
$ python scripts/devops.py check
exit 0
All 29 markdown files passed linting.
Tests  2828 passed (2828)
1418 passed (7.5m)
```

Screenshots at 320 px with 200% text and text spacing, before (main) and after:

- Selection: [before](round2-before-selection-320-200sp-light.png), [after](round2-after-selection-320-200sp-light.png); dark: [before](round2-before-selection-320-200sp-dark.png), [after](round2-after-selection-320-200sp-dark.png).
- Entry list: [before](round2-before-entry-list-320-200sp-light.png), [after](round2-after-entry-list-320-200sp-light.png); dark: [before](round2-before-entry-list-320-200sp-dark.png), [after](round2-after-entry-list-320-200sp-dark.png).
- Chip: [before](round2-before-chip-320-200sp-light.png), [after](round2-after-chip-320-200sp-light.png); dark: [before](round2-before-chip-320-200sp-dark.png), [after](round2-after-chip-320-200sp-dark.png).

## Round 3

Red phase for the round 2 agent findings, on the mobile-light project:

```text
$ npx playwright test tests/e2e/word-wrap.spec.js --project mobile-light -g "help page|beside a wrapped|hidden entry-list"
exit 1
1) [mobile-light] › tests/e2e/word-wrap.spec.js:130:9 › the help page keeps its text inside its boxes and its words whole at 390 px with 200% text and text spacing 
2) [mobile-light] › tests/e2e/word-wrap.spec.js:130:9 › the help page keeps its text inside its boxes and its words whole at 320 px with 200% text 
3) [mobile-light] › tests/e2e/word-wrap.spec.js:130:9 › the help page keeps its text inside its boxes and its words whole at 320 px with 200% text and text spacing 
4) [mobile-light] › tests/e2e/word-wrap.spec.js:147:5 › chip-combo chips keep their buttons beside a wrapped label at 390 px with 100% text 
5) [mobile-light] › tests/e2e/word-wrap.spec.js:147:5 › chip-combo chips keep their buttons beside a wrapped label at 1280 px with 100% text 
6) [mobile-light] › tests/e2e/word-wrap.spec.js:165:1 › a hidden entry-list chip stays hidden ────
Received: "grid"
6 failed
1 passed (4.1s)
```

Green phase, related specs on all four projects:

```text
$ npx playwright test tests/e2e/word-wrap.spec.js tests/e2e/ui-wireframes.spec.js tests/e2e/chip-combo.spec.js tests/e2e/entry-list.spec.js tests/e2e/help-page.spec.js tests/e2e/selection.spec.js
exit 0
250 passed (56.4s)
```

First full check: 9 browser tests failed amid 61 net::ERR_NETWORK_CHANGED errors on the test host.
A rerun of those four specs passed:

```text
$ npx playwright test tests/e2e/segmented.spec.js tests/e2e/shell.spec.js tests/e2e/table.spec.js tests/e2e/verify-ui.spec.js
exit 0
342 passed (2.0m)
```

Second full check after the last code change, with no network errors:

```text
$ python scripts/devops.py check
exit 0
All 29 markdown files passed linting.
Tests  2828 passed (2828)
1446 passed (6.1m)
```
