## Walkthrough & Validation
The round 7 wireframe is verified at commit `f17fa2a`, rebased onto `main` at `cde3ce8`.
It answers [round 6](review-findings-wireframe-r6-agent.md) findings X1 to X5 in screen `#wf-list-map`.
X6 still reproduces on main and is queued as T0390; X7 stays with T0384.
Implementation waits for approval of [review.html](review.html), entries Y1 to Y7.

### Red phase: the new X1 to X5 page tests
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js -g "list errors|list and map screen|help rows|server error without|anywhere inside a word" --reporter=line`, before the fixes.
Exit code: 1.

```text
  40 failed
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:155:9 › keeps list errors inside their boxes and the page at 390 px with 200% text 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:155:9 › keeps list errors inside their boxes and the page at 390 px with 200% text and text spacing 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:155:9 › keeps list errors inside their boxes and the page at 320 px with 200% text 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:155:9 › keeps list errors inside their boxes and the page at 320 px with 200% text and text spacing 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:179:9 › keeps the readonly list and map screen whole and inside its boxes at 320 px with 200% text and text spacing 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:179:9 › keeps the empty list and map screen whole and inside its boxes at 320 px with 200% text and text spacing 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:196:5 › hides table help rows until their Help button opens them at 1280 px with 200% text 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:196:5 › hides table help rows until their Help button opens them at 390 px with 200% text 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:217:1 › shows a server error without a row in the banner while another row is invalid 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:237:1 › never lets the list and map screen text break anywhere inside a word 
[... 30 lines omitted ...]
  8 passed (40.0s)
```

The X5 test failed on its banner, because `setError` returned another row's invalid input:

```text
  8) [desktop-light] › tests/e2e/ui-wireframes.spec.js:217:1 › shows a server error without a row in the banner while another row is invalid 

    Error: expect(locator).toBeVisible() failed

    Locator:  locator('#wf-list-map-form-banner')
    Expected: visible
    Received: hidden
    Timeout:  5000ms
```

The kept-error check for X5 also failed with the `row.shown` line removed, then passed with it restored:

```text
    Error: expect(locator).toHaveAttribute(expected) failed
    Expected: "true"
    Received: ""
    > 231 |     await expect(antigravity).toHaveAttribute('aria-invalid', 'true');
  1 failed
```

### Green phase: the new X1 to X5 page tests
Same command, after the fixes.
Exit code: 0.

```text
  48 passed (28.4s)
```

### Wireframe check, round 7
Command, run from the task worktree after the rebase onto `cde3ce8`: `node {{companion-dir}}/preview.cjs`.
Exit code: 0.

```text
file 390 light passed
table sweep passed
390 light 200% text passed
390 dark 200% text passed
320 light 200% text passed
320 dark 200% text passed
1280 light passed
1280 dark passed
390 light passed
390 dark passed
320 light passed
320 dark passed
```

Screenshots after the fixes: [errors at 320 px, 200% text and spacing](r7-errors-320-light-200-spacing.png), [read-only cards at 320 px dark, 200% text](r7-readonly-cards-320-dark-200.png), [cards with one help row open at 390 px](r7-cards-help-390-light-200.png).
The page scroll width stayed 320 px with both list errors shown, and the console logged no errors.
Before screenshots are in [review-wireframe-r6-agent/](review-wireframe-r6-agent/), such as [error-overflow-form-320-200.png](review-wireframe-r6-agent/error-overflow-form-320-200.png) and [cards-hidden-help-bug-390.png](review-wireframe-r6-agent/cards-hidden-help-bug-390.png).

### Review page
A Playwright probe opened [review.html](review.html) over http at 1440 px.

```text
entries 7
before list-map section 1 fit 1
after list-map section 1 fit 1
errors []
```

### Full check
Command: `plan tasks supervise T0368 -- python scripts/devops.py check`, at `f17fa2a` on `cde3ce8`.
Run `20261223T150258-3138669-5470b7`, PID 3138743, from 15:02:59 to 15:23:39 UTC.
Exit code: 0.

```text
All 29 markdown files passed linting.
All checks passed!
============================== 68 passed in 6.69s ==============================
 Test Files  70 passed (70)
      Tests  2845 passed (2845)
[... Playwright run omitted ...]
  62 skipped
  1630 passed (19.3m)
 Test Files  3 passed (3)
      Tests  7 passed (7)
gpellicciotta-support.webapp-0.7.0-pre.tgz
```

## Round 8: findings Z1 to Z6

### Red phase
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --project=desktop-light -g "opened card help|map row error words|Escape restores|error lines where|no row border" --reporter=list`, before the fix.
Exit code: 1. Output filtered to result lines.

```text
  ✘   1 [desktop-light] › tests/e2e/ui-wireframes.spec.js:309:1 › keeps a map row error and the form data in step when Escape restores a value (1.7s)
  ✘   2 [desktop-light] › tests/e2e/ui-wireframes.spec.js:258:5 › starts opened card help rows where their setting name starts at 390 px with normal text (2.8s)
  ✘   3 [desktop-light] › tests/e2e/ui-wireframes.spec.js:340:5 › starts list and map error lines where their control text starts at 1280 px with normal text (1.8s)
  ✘   4 [desktop-light] › tests/e2e/ui-wireframes.spec.js:258:5 › starts opened card help rows where their setting name starts at 600 px with normal text (2.4s)
  ✘   5 [desktop-light] › tests/e2e/ui-wireframes.spec.js:340:5 › starts list and map error lines where their control text starts at 320 px with 200% text (1.9s)
  ✘   6 [desktop-light] › tests/e2e/ui-wireframes.spec.js:258:5 › starts opened card help rows where their setting name starts at 1280 px with 200% text (2.2s)
  ✘   7 [desktop-light] › tests/e2e/ui-wireframes.spec.js:365:5 › draws no row border above the table frame's own edge with help closed at 1280 px (1.3s)
  ✘   8 [desktop-light] › tests/e2e/ui-wireframes.spec.js:365:5 › draws no row border above the table frame's own edge with help closed at 390 px (1.5s)
  ✘   9 [desktop-light] › tests/e2e/ui-wireframes.spec.js:284:5 › keeps map row error words whole in the form and the cards at 320 px with 200% text (1.8s)
  ✘  10 [desktop-light] › tests/e2e/ui-wireframes.spec.js:284:5 › keeps map row error words whole in the form and the cards at 320 px with 200% text and text spacing (1.8s)
    - Expected  - 1
    - Array []
    - Expected  - 1
    - Array []
    - Expected  - 1
    - Array []
  10 failed
```

### Green phase
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line`, at `1ae7b5e`, all four projects.
Exit code: 0.

```text
[... 175 progress lines omitted ...]
  176 passed (2.1m)
```

Command: `node {{companion-dir}}/preview.cjs`, at `1ae7b5e`.
Exit code: 0.

```text
file 390 light passed
table sweep passed
390 light 200% text passed
390 dark 200% text passed
320 light 200% text passed
320 dark 200% text passed
1280 light passed
1280 dark passed
390 light passed
390 dark passed
320 light passed
320 dark passed
```

### Screenshots
After: [help open at 390 px](r8-table-help-open-390-light-100.png), [help open at 1280 px dark, 200% text](r8-table-help-open-1280-dark-200.png), [card map error at 320 px, 200% text and spacing](r8-card-map-error-320-dark-200-spacing.png), [form map error at 320 px, 200% text](r8-form-map-error-320-light-200.png), [list error at 1280 px](r8-list-error-align-1280-light.png), [table at 1280 px](r8-table-1280-light.png).
Before: [review-wireframe-r7-agent/](review-wireframe-r7-agent/), such as [table-help-open-390-100.png](review-wireframe-r7-agent/table-help-open-390-100.png) and [card-map-error-320-200+spacing.png](review-wireframe-r7-agent/card-map-error-320-200+spacing.png).
The capture script logged no console errors, page errors, or HTTP responses of 400 or more.
A probe measured 197 px of error text width in a 320 px card with 200% text; review.html showed 6 entries without errors.

## Round 9: findings AB1 to AB3

### Red phase
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --project desktop-light -g "Escape restores the invalid text|hidden list and map part|ends map row notes" --reporter=line`, before the fix.
Exit code: 1. Output filtered to expectation and result lines.

```text
  1) [desktop-light] › tests/e2e/ui-wireframes.spec.js:381:5 › keeps every hidden list and map part out of the layout at 390 px with 200% text
    + Received  + 20
  2) [desktop-light] › tests/e2e/ui-wireframes.spec.js:381:5 › keeps every hidden list and map part out of the layout at 320 px with 200% text
    + Received  + 20
  3) [desktop-light] › tests/e2e/ui-wireframes.spec.js:397:1 › ends map row notes where their row ends, as errors do, below 16rem at 320 px with 200% text and text spacing
    Expected: <= 1
    Received:    25
  4) [desktop-light] › tests/e2e/ui-wireframes.spec.js:339:1 › keeps a list add error shown when Escape restores the invalid text it had on focus
    Error: expect(locator).toHaveAttribute(expected) failed
    Expected: "true"
    Received: ""
  5) [desktop-light] › tests/e2e/ui-wireframes.spec.js:381:5 › keeps every hidden list and map part out of the layout at 390 px with normal text
    + Received  + 10
  6) [desktop-light] › tests/e2e/ui-wireframes.spec.js:381:5 › keeps every hidden list and map part out of the layout at 320 px with normal text
    + Received  + 13
  6 failed
```

### Green phase
Command: the same, after the fix. Exit code: 0.

```text

[1/6] [desktop-light] › tests/e2e/ui-wireframes.spec.js:381:5 › keeps every hidden list and map part out of the layout at 390 px with 200% text
[2/6] [desktop-light] › tests/e2e/ui-wireframes.spec.js:339:1 › keeps a list add error shown when Escape restores the invalid text it had on focus
[3/6] [desktop-light] › tests/e2e/ui-wireframes.spec.js:381:5 › keeps every hidden list and map part out of the layout at 320 px with 200% text
[4/6] [desktop-light] › tests/e2e/ui-wireframes.spec.js:381:5 › keeps every hidden list and map part out of the layout at 390 px with normal text
[5/6] [desktop-light] › tests/e2e/ui-wireframes.spec.js:397:1 › ends map row notes where their row ends, as errors do, below 16rem at 320 px with 200% text and text spacing
[6/6] [desktop-light] › tests/e2e/ui-wireframes.spec.js:381:5 › keeps every hidden list and map part out of the layout at 320 px with normal text
  6 passed (4.8s)
```

Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line`, all four projects.
Exit code: 0.

```text
[... 199 progress lines omitted ...]
  200 passed (2.0m)
```

Command: `node {{companion-dir}}/preview.cjs`. Exit code: 0.

```text
file 390 light passed
table sweep passed
390 light 200% text passed
390 dark 200% text passed
320 light 200% text passed
320 dark 200% text passed
1280 light passed
1280 dark passed
390 light passed
390 dark passed
320 light passed
320 dark passed
```

Command: a capture script in a temporary directory, run from the worktree. Exit code: 0.

```text
390 px 100: {"http":200,"shownHidden":0,"formHeight":2259,"cardsHeight":1777,"codexValueToRemove":8,"noteEndInset":13}
320 px 100: {"http":200,"shownHidden":0,"formHeight":1934,"cardsHeight":2341,"codexValueToRemove":8,"noteEndInset":0}
320 px 200: {"http":200,"shownHidden":0,"formHeight":5596,"cardsHeight":6219,"codexValueToRemove":16,"noteEndInset":0}
320 px 200-spacing: {"http":200,"shownHidden":0,"formHeight":6726,"cardsHeight":6879,"codexValueToRemove":16,"noteEndInset":0}
list Escape after Save: {"value":"https://new.example.com","invalid":"true","error":"Add or clear the new origin.","hidden":false}
errors: []
```

### Screenshots
After: [form at 320 px, 200% text and spacing](r9-hidden-errors-form-320-light-200-spacing.png), [cards at 320 px, 200% text and spacing](r9-hidden-errors-cards-320-light-200-spacing.png), [list Escape after Save](r9-list-escape-error-1280-light.png), [review page](r9-review-page.png).
Before: [hidden-error-gap-form-320-light-200-spacing.png](review-wireframe-r8-agent/hidden-error-gap-form-320-light-200-spacing.png) and [hidden-error-gap-cards-320-light-200-spacing.png](review-wireframe-r8-agent/hidden-error-gap-cards-320-light-200-spacing.png).
Hidden errors shown: 0 at every probed size, down from 8 to 18. The codex value sits 8 px above remove at normal text and 16 px at 200%, as before round 8.
review.html loaded entries AC1 to AC4 and both panes with no console errors or HTTP errors.

## Round 9: scoped CSS selector fix

### Red phase
Command: `python scripts/devops.py check` (supervised run `20261223T161415-975767-6d80f9` at `4c543c1`).
Exit code: 1. Output filtered to failure details.

```text
 ❯ tests/unit/ui-wireframes.test.js (14 tests | 1 failed) 710ms
   ❯ ui-wireframes.html (14)
     × gives each screen one style block, whose selectors stay within the screen 13ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/unit/ui-wireframes.test.js > ui-wireframes.html > gives each screen one style block, whose selectors stay within the screen
AssertionError: td): expected false to be true // Object.is equality
- Expected
+ Received
- true
+ false
 ❯ tests/unit/ui-wireframes.test.js:128:61
 Test Files  1 failed | 69 passed (70)
      Tests  1 failed | 2844 passed (2845)
**[ERROR]** Finished devops check in 15.2s with status: failed
```

### Green phase
Command: `npx vitest run tests/unit/ui-wireframes.test.js`. Exit code: 0.

```text
 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0368-add-list-and-map-editor-fields-to-the

 Test Files  1 passed (1)
      Tests  14 passed (14)
   Start at  16:16:21
   Duration  1.12s (import 51%, tests 47%, transform 2%)
```

Command: `python scripts/devops.py tests`. Exit code: 0.

```text
============================== 68 passed in 0.81s ==============================
 Test Files  70 passed (70)
      Tests  2845 passed (2845)
```


## Round 10: rebase onto main (AD1) and fixes for AD2 to AD4

### Red phase
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --project=desktop-light -g "wraps every read-only map value|opens label-column form help|clears a list duplicate error|keeps the (readonly|empty) list and map screen" --reporter=line` (at rebased `abb7e9a` before edits).
Exit code: 1.

```text
Running 13 tests using 2 workers
[... 140 lines omitted ...]
  1) [desktop-light] › tests/e2e/ui-wireframes.spec.js:228:9 › wraps every read-only map value without clipping at 320 px with 200% text and text spacing
    - Array []
    + Array [
    +   "input#wf-list-map-form:claude-sonnet-4-5 (335/206)",
    +   "input#wf-list-map-table-body:week=80% (188/172)",
    +   "input#wf-list-map-table-body:claude-sonnet-4-5 (335/172)",
    +   "input#wf-list-map-table-body:gemini-2.5-pro (261/172)",
    + ]
  2) [desktop-light] › tests/e2e/ui-wireframes.spec.js:255:5 › opens label-column form help beside its toggle and above its editor at 1280 px with normal text
    Error: field 0: help below editor
    Expected: <= 602
    Received:    790.5
  8) [desktop-light] › tests/e2e/ui-wireframes.spec.js:470:1 › clears a list duplicate error once the matching item is removed, and keeps Escape from restoring it
    Locator:  locator('#wf-list-map-form-server-embed-origins-add-error')
    Expected: hidden
    Received: visible
  8 failed
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:228:9 › wraps every read-only map value without clipping at 390 px with 200% text
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:228:9 › wraps every read-only map value without clipping at 390 px with 200% text and text spacing
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:228:9 › wraps every read-only map value without clipping at 320 px with 200% text
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:228:9 › wraps every read-only map value without clipping at 320 px with 200% text and text spacing
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:255:5 › opens label-column form help beside its toggle and above its editor at 1280 px with normal text
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:255:5 › opens label-column form help beside its toggle and above its editor at 1280 px with 200% text
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:255:5 › opens label-column form help beside its toggle and above its editor at 390 px with normal text
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:470:1 › clears a list duplicate error once the matching item is removed, and keeps Escape from restoring it
  5 passed (22.1s)
```

### Green phase
Command: `python scripts/devops.py lint && python scripts/devops.py tests && npx playwright test tests/e2e/ui-wireframes.spec.js --project=desktop-light -g "wraps every read-only map value|opens label-column form help|clears a list duplicate error|keeps the (readonly|empty) list and map screen" --reporter=line` (at `139012d`).
Exit code: 0.

```text
All 29 markdown files passed linting.
All checks passed!
10 files already formatted
> @gpellicciotta/support.webapp@0.7.0-pre lint
> eslint .
============================== 68 passed in 3.40s ==============================
 Test Files  70 passed (70)
      Tests  2892 passed (2892)
Running 13 tests using 2 workers
[... 13 progress lines omitted ...]
  13 passed (8.9s)
```

Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line` (all four projects).
Exit code: 0.

```text
[... 252 progress lines omitted ...]
  252 passed (2.1m)
```

Command: `node {{companion-dir}}/preview.cjs`.
Exit code: 0.

```text
file 390 light passed
table sweep passed
390 light 200% text passed
390 dark 200% text passed
320 light 200% text passed
320 dark 200% text passed
1280 light passed
1280 dark passed
390 light passed
390 dark passed
320 light passed
320 dark passed
```

Command: round 10 capture script (`capture-r10.cjs`).
Exit code: 0.

```text
AE1 models 390: {"http":200,"above":false,"gap":-164,"inViewport":true}
AE1 needs 320 200+spacing: {"inViewport":true,"bottom":632}
AE2 r10-readonly-card-320-dark-200-spacing.png: {"count":13,"clipped":0}
AE2 r10-readonly-card-390-dark-200.png: {"count":13,"clipped":0}
AE3 r10-form-help-open-1280-light.png: {"topDiff":0,"helpToEditorGap":11,"inViewport":true}
AE3 r10-form-help-open-390-light.png: {"topDiff":0,"helpToEditorGap":4,"inViewport":true}
AE4 duplicate cleared: {"value":"https://intranet.example.com:8443","invalid":null,"errorHidden":true}
review.html: {"http":200,"entries":5}
errors: []
```

### Screenshots
After: [Agent models picker at 390 px](r10-pickers-models-390-light.png), [Needs picker at 320 px, 200% text and spacing](r10-pickers-needs-320-light-200-spacing.png), [read-only dark card at 320 px, 200% text and spacing](r10-readonly-card-320-dark-200-spacing.png), [read-only dark card at 390 px, 200% text](r10-readonly-card-390-dark-200.png), [column form help open at 1280 px](r10-form-help-open-1280-light.png), [column form help open at 390 px](r10-form-help-open-390-light.png), [list duplicate error cleared on remove and Escape](r10-list-duplicate-cleared-1280-light.png), [round 10 review page](r10-review-page.png).
Before: [readonly-card-value-clipped-320-dark-200-spacing.png](review-wireframe-r9-agent/readonly-card-value-clipped-320-dark-200-spacing.png), [readonly-card-value-clipped-390-dark-200.png](review-wireframe-r9-agent/readonly-card-value-clipped-390-dark-200.png), [help-far-from-toggle-1280-light.png](review-wireframe-r9-agent/help-far-from-toggle-1280-light.png), [help-far-from-toggle-390-light.png](review-wireframe-r9-agent/help-far-from-toggle-390-light.png), [stale-duplicate-error-1280-light.png](review-wireframe-r9-agent/stale-duplicate-error-1280-light.png).
review.html loaded entries AE1 to AE5 and both panes (round 9 vs round 10) with HTTP 200 and zero console, page, or network errors.


## Round 11: fixes for AF1 to AF4 and metadata sync (AF5, AF6)
Verified at commit `9e7bb6b`, based on `main` at `e50b2f2` (round 10 was `f73a3f7`).
Queued `T0393` in Backlog for adding `role="list"` to `src/js/chip-combo.js`.

### Red phase
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --project=desktop-light -g "markerless list|read-only map value its label|version numbers and decimals|opens table and card help" --reporter=line` (at `f73a3f7` before edits).
Exit code: 1.

```text
Running 9 tests using 2 workers
[... 540 lines omitted ...]
    Error: filled missing role="list"
    +   "ul.list-field__items (Project roots)",
    +   "ul.map-field__rows (Agent usage limits)",
    +   "ul.chip-combo__chips (Needs chosen)",
    Error: setting 0: help below viewport
    Expected: <= 900.5
    Received:    1128
    Error: setting 0: card help far from toggle
    Expected: <= 40
    Received:    538
    Error: setting 3: help below viewport
    Expected: <= 640.5
    Received:    2882
    Error: readonly split tokens
    +     "lines": 2,
    +     "size": "55 px on 172 px",
    +     "text": "gemini-2.5-pro",
    +     "token": "2.5",
  9 failed
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:270:5 › gives every markerless list on the list and map screen role="list" over file 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:270:5 › gives every markerless list on the list and map screen role="list" over http 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:294:1 › gives every read-only map value its label in the accessibility tree 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:320:1 › keeps version numbers and decimals whole across break chances at 320 px with 200% text and text spacing 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:388:5 › opens table and card help inside the viewport, and right under the name line in cards, at 1280 px with normal text 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:388:5 › opens table and card help inside the viewport, and right under the name line in cards, at 1280 px with 200% text 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:388:5 › opens table and card help inside the viewport, and right under the name line in cards, at 390 px with normal text 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:388:5 › opens table and card help inside the viewport, and right under the name line in cards, at 390 px with 200% text 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:388:5 › opens table and card help inside the viewport, and right under the name line in cards, at 320 px with 200% text and text spacing 
```

### Green phase
Command: `python scripts/devops.py lint && python scripts/devops.py tests && npx playwright test tests/e2e/ui-wireframes.spec.js --project=desktop-light -g "markerless list|read-only map value its label|version numbers and decimals|opens table and card help" --reporter=line` (at `9e7bb6b`).
Exit code: 0.

```text
All 29 markdown files passed linting.
All checks passed!
10 files already formatted
> @gpellicciotta/support.webapp@0.7.0-pre lint
> eslint .
============================== 68 passed in 0.68s ==============================
 Test Files  70 passed (70)
      Tests  2892 passed (2892)
Running 9 tests using 2 workers
[... 9 progress lines omitted ...]
  9 passed (8.5s)
```

Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line` (at `9e7bb6b`, all four projects).
Exit code: 0.

```text
Running 288 tests using 2 workers
[... 288 progress lines omitted ...]
  288 passed (3.1m)
```

Command: `node {{companion-dir}}/preview.cjs` (at `9e7bb6b`).
Exit code: 0.

```text
file 390 light passed
table sweep passed
390 light 200% text passed
390 dark 200% text passed
320 light 200% text passed
320 dark 200% text passed
1280 light passed
1280 dark passed
390 light passed
390 dark passed
320 light passed
320 dark passed
```

Command: round 11 capture and `review.html` verification script (at `9e7bb6b`).
Exit code: 0.

```text
AF2 card 390: {"http":200,"toggleBottom":444,"helpTop":452,"helpBottom":524,"valueTop":532,"inViewport":true}
AF2 table 1280: {"http":200,"helpTop":681,"helpBottom":730,"inViewport":true}
AF4 card 320 dark: {"http":200}
review.html: {"http":200,"entries":5,"beforeLoaded":true,"afterLoaded":true}
errors: []
```

### Screenshots
After: [card help open at 390 px](r11-card-help-open-390-light.png), [table help open at 1280 px](r11-table-help-open-1280-light.png), [read-only dark card at 320 px, 200% text and spacing](r11-readonly-card-320-dark-200-spacing.png), [round 11 review page](r11-review-page.png).
Before: [card help off-screen at 390 px](review-wireframe-r10-agent/card-help-off-screen-390-light-100.png), [read-only dark card at 320 px, 200% text and spacing](review-wireframe-r10-agent/ae2-readonly-card-models-320-dark-200-spacing.png).
review.html loaded entries AG1 to AG5 and both panes (round 10 `wireframe-r10.html` vs round 11 `9e7bb6b`) with HTTP 200 and zero console, page, or network errors.


## Round 12: fixes for AH1 to AH5 (rebased onto main `22462dd`)
Verified at commit `605f169`, based on `main` at `22462dd` (which includes `9097fab` click-to-open and `22462dd` T0393 `role="list"` in `src/js/chip-combo.js`; round 11 was `1d64038`, saved as `wireframe-r11.html`).

### Red phase
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --project=desktop-light -g "drawn picker chips|hint and help tokens|scrolls opened form help" --reporter=line` (at rebased `a8e26a7` before edits).
Exit code: 1.

```text
Running 10 tests using 2 workers
[... 415 lines omitted ...]
  1) [desktop-light] › tests/e2e/ui-wireframes.spec.js:506:9 › keeps file:// drawn picker chips whole with grouped buttons at 320 px with normal text
    +   "support.webapp#T0367 Add a sortable and filterable table: buttons 9 px off the first text line",
  2) [desktop-light] › tests/e2e/ui-wireframes.spec.js:474:5 › scrolls opened form help into view from the bottom edge at 1280 px with 200% text
    Error: form help 4: below viewport
    Expected: <= 900.5
    Received:    982
  9) [desktop-light] › tests/e2e/ui-wireframes.spec.js:525:5 › keeps hint and help tokens whole without mid-word breaks at 320 px with 200% text and text spacing
    +   "week in \"A percent, windows such as 5h=90%,week=80%, or both.\"",
    +   "Txxxx in \"Tasks that must finish first; other projects’ tasks read project#Txxxx.\"",
    +   "week in \"Quota usage limits per agent that override work-max-usage. A percent, windows such as 5h=90%,week=80%, or both.\"",
  10) [desktop-light] › tests/e2e/ui-wireframes.spec.js:506:9 › keeps file:// drawn picker chips whole with grouped buttons at 390 px with 200% text and text spacing
    +   "claude-code: buttons split between beside and below the label",
    +   "T0367 in \"support.webapp#T0367 Add a sortable and filterable table\"",
  10 failed
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:474:5 › scrolls opened form help into view from the bottom edge at 1280 px with 200% text
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:474:5 › scrolls opened form help into view from the bottom edge at 320 px with 200% text and text spacing
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:506:9 › keeps file:// drawn picker chips whole with grouped buttons at 390 px with normal text
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:506:9 › keeps file:// drawn picker chips whole with grouped buttons at 390 px with 200% text
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:506:9 › keeps file:// drawn picker chips whole with grouped buttons at 390 px with 200% text and text spacing
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:506:9 › keeps file:// drawn picker chips whole with grouped buttons at 320 px with normal text
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:506:9 › keeps file:// drawn picker chips whole with grouped buttons at 320 px with 200% text
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:506:9 › keeps file:// drawn picker chips whole with grouped buttons at 320 px with 200% text and text spacing
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:525:5 › keeps hint and help tokens whole without mid-word breaks at 390 px with 200% text and text spacing
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:525:5 › keeps hint and help tokens whole without mid-word breaks at 320 px with 200% text and text spacing
```

### Green phase
Command: `python scripts/devops.py lint && python scripts/devops.py tests && npx playwright test tests/e2e/ui-wireframes.spec.js --project=desktop-light -g "markerless list|drawn picker chips|hint and help tokens|scrolls opened form help" --reporter=line` (at `605f169`).
Exit code: 0.

```text
All 29 markdown files passed linting.
All checks passed!
10 files already formatted
> @gpellicciotta/support.webapp@0.7.0-pre lint
> eslint .
============================== 68 passed in 0.61s ==============================
 Test Files  70 passed (70)
      Tests  2896 passed (2896)
Running 12 tests using 2 workers
[... 12 progress lines omitted ...]
  12 passed (8.3s)
```

Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line && node {{companion-dir}}/preview.cjs` (all four Playwright projects plus all 12 preview runs, before amending the T0393 test exemption at `7e78c74`, and targeted markerless-list re-verified at `605f169`).
Exit code: 0.

```text
Running 332 tests using 2 workers
[... 332 progress lines omitted ...]
  332 passed (2.9m)
file 390 light passed
table sweep passed
390 light 200% text passed
390 dark 200% text passed
320 light 200% text passed
320 dark 200% text passed
1280 light passed
1280 dark passed
390 light passed
390 dark passed
320 light passed
320 dark passed
```

Command: round 12 capture and `review.html` verification script (`capture-r12.cjs`, at `605f169`).
Exit code: 0.

```text
AH1 file 320 200: {"actionGroups":4,"dupOptionValues":0}
AH3 usage 320 200s: {"http":200,"hint":"A percent, windows such as 5h=90%, week=80%, or both."}
AH5 form help 1280 200: {"http":200,"helpTop":826,"helpBottom":900,"inViewport":true}
review.html: {"http":200,"entries":5,"beforeLoaded":true,"afterLoaded":true}
errors: []
```

### Screenshots
After: [file:// drawn pickers at 320 px, 200% text](r12-pickers-file-320-light-200.png), [Agent usage limits hint at 320 px, 200% text and spacing](r12-form-usage-320-light-200s.png), [Program names form help opened from bottom edge at 1280 px, 200% text](r12-form-help-bottom-1280-light-200.png), [round 12 review page](r12-review-page.png).
Before: [file:// drawn pickers at 320 px, 200% text](review-wireframe-r11-agent/pickers-file-320-light-200.png), [Agent usage limits hint at 320 px, 200% text and spacing](review-wireframe-r11-agent/form-usage-320-light-200s.png).
review.html loaded entries AI1 to AI5 and both panes (round 11 `wireframe-r11.html` vs round 12 `605f169`) with HTTP 200 and zero console, page, or network errors.

## Round 13 (Round 12 Decisions)

Command: `npx playwright test tests/e2e/ui-wireframes.spec.js -g "{{round 12 test names}}" --reporter=line --workers=6`, before the wireframe change.
Exit code: 1 (red phase).

```text
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:852:9 › puts every list field's add row above its items at 1280 px over file 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:852:9 › puts every list field's add row above its items at 390 px over file 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:852:9 › puts every list field's add row above its items at 1280 px over http 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:852:9 › puts every list field's add row above its items at 390 px over http 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:867:1 › keeps each list add input on its label line in the label-column form at 1280 px 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:904:1 › draws the file:// Needs picker open with every option and no typed text 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:915:5 › shows opened list and map help without a background, in the hint color, over file 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:915:5 › shows opened list and map help without a background, in the hint color, over http 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:934:5 › shows label-column form labels as headings above their editors at 390 px 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:934:5 › shows label-column form labels as headings above their editors at 320 px 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:957:5 › stacks Agents chips one per row with Move up and Move down buttons over file 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:957:5 › stacks Agents chips one per row with Move up and Move down buttons over http 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:984:5 › puts each settings table help button right after its setting name, with no Help column, at 1280 px 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:984:5 › puts each settings table help button right after its setting name, with no Help column, at 390 px 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:1005:5 › previews help in a tooltip on hover and focus before opening it inline over file 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:1005:5 › previews help in a tooltip on hover and focus before opening it inline over http 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:1034:5 › moves Project roots items up and down, and keeps other lists unordered, over file 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:1034:5 › moves Project roots items up and down, and keeps other lists unordered, over http 
[... 54 lines omitted: the same 18 tests in desktop-dark, mobile-light, mobile-dark ...]
  72 failed
  44 passed (3.4m)
```

Command: `npx playwright test tests/e2e/ui-wireframes.spec.js -g "inline right under the setting name" --project=desktop-light`, before moving table help into the name cell.
Exit code: 1 (red phase).

```text
      2     Error: setting 0: help far below the name line
      3     Error: setting 0: help outside the name cell
      2     Error: setting 1: help far below the name line
      3     Error: setting 1: help outside the name cell
      2     Error: setting 2: help far below the name line
      3     Error: setting 2: help outside the name cell
      2     Error: setting 3: help far below the name line
      3     Error: setting 3: help outside the name cell
  3 failed
```

Command: `npx playwright test tests/e2e/ui-wireframes.spec.js -g "tooltip on hover" --project=desktop-light`, before unwrapping tooltips in nowrap cells.
Exit code: 1 (red phase).

```text
      2     Error: toggle 4: tooltip clips its text
      2     Error: toggle 5: tooltip clips its text
      2     Error: toggle 6: tooltip clips its text
      2     Error: toggle 7: tooltip clips its text
  2 failed
```

Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line --workers=6`, at `11bc3f0`.
Exit code: 0.

```text
  440 passed (1.8m)
```

Command: `python scripts/devops.py lint` and `python scripts/devops.py tests`.
Exit code: 0 and 0.

```text
10 files already formatted
lint-exit=0
 Test Files  70 passed (70)
      Tests  2896 passed (2896)
fast-exit=0
```

Command: `node {{companion-dir}}/preview.cjs`, updated for up and down moves, in-cell help, and the add row first.
Exit code: 0.

```text
file 390 light passed
table sweep passed
390 light 200% text passed
390 dark 200% text passed
320 light 200% text passed
320 dark 200% text passed
1280 light passed
1280 dark passed
390 light passed
390 dark passed
320 light passed
320 dark passed
```

Command: round 13 capture script over http, then `review.html` opened as a file.
Exit code: 0.

```text
no console errors, HTTP 200
review.html: 7 entries, errors []
```

### Screenshots
After: [form at 1280 px](r13-form-1280-light.png), [form tooltip](r13-form-tooltip-1280-light.png), [form help open](r13-form-help-open-1280-light.png), [table tooltip](r13-table-tooltip-1280-light.png), [table help open](r13-table-help-open-1280-light.png), [phone headings, dark](r13-form-390-dark.png), [phone at 320 px, 200% text](r13-form-320-light-200.png), [pickers](r13-pickers-390-light.png), [file:// pickers](r13-pickers-file-390-light.png), [cards help open, dark](r13-cards-help-open-390-dark.png), [review page](r13-review-page.png).
Before: the round 12 wireframe, [wireframe-r12.html](wireframe-r12.html), and [round 12 file:// pickers](r12-pickers-file-320-light-200.png).

Command: `git rebase main` onto `25d4c1a` (T0367), then `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line --workers=6`, `python scripts/devops.py tests`, and `node {{companion-dir}}/preview.cjs`.
Exit code: 0, 0, 0, 0.

```text
Successfully rebased and updated refs/heads/task/T0368-add-list-and-map-editor-fields-to-the.
  440 passed (2.0m)
 Test Files  70 passed (70)
      Tests  2910 passed (2910)
320 dark passed
```

## Round 14 (Round 13 Decisions on AJ6)

### Red phase
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js -g "opens form help right under|keeps a side label column|puts each settings table help button|opens settings table help inline" --reporter=line`, before the CSS change.
Exit code: 1.

```text
    Error: setting 0: help off the Name column end edge
    Received:    35
    Error: help buttons on one edge
    Received:    35
    Error: field 0: help above the label line
    Received:    428
    Error: field 0: help past the label column
    Received:    1224
    Error: field 0: editor moved
    Received:    48
    Error: field 4: help start
    Received:    13
  24 failed
  20 passed (47.6s)
```

### Green phase
Command: the same four tests on `desktop-light` after the CSS change, then the whole spec, `preview.cjs`, the fast suite, and `python scripts/devops.py lint`.
Exit code: 0, 0, 0, 0, 0.

```text
  11 passed (10.5s)
  448 passed (5.3m)
320 dark passed
 Test Files  70 passed (70)
      Tests  2910 passed (2910)
All checks passed!
10 files already formatted
```

Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line` after the screen copy update at `5331f01`.
Exit code: 0.

```text
  448 passed (5.6m)
```

### Screenshots
After: [table help closed](r14-table-help-closed-1280-light.png), [table help open](r14-table-help-open-1280-light.png), [table help open, dark](r14-table-help-open-1280-dark.png), [form help open](r14-form-help-open-1280-light.png), [form help open, dark](r14-form-help-open-1280-dark.png), [form help at 200% text](r14-form-help-open-1280-light-200.png), [phone headings help open](r14-form-help-open-390-light.png), [cards help open](r14-cards-help-open-390-light.png), [review page](r14-review-page.png).
Before: the round 13 wireframe, [wireframe-r13.html](wireframe-r13.html), with [table help open](r13-table-help-open-1280-light.png) and [form help open](r13-form-help-open-1280-light.png).

## Phase 2: List and Map Field Components
Commits `ccded39` and `182b2eb`, on `main` at `cf08728`.

### Red phase
Command: `npx vitest run tests/unit/list-field.test.js tests/unit/map-field.test.js`, before the modules existed.
Exit code: 1.

```text
 FAIL  tests/unit/list-field.test.js [ tests/unit/list-field.test.js ]
Error: Failed to resolve import "../../src/js/list-field.js" from "tests/unit/list-field.test.js". Does the file exist?
[... 18 lines omitted ...]
Error: Failed to resolve import "../../src/js/map-field.js" from "tests/unit/map-field.test.js". Does the file exist?
[... 19 lines omitted ...]
 Test Files  2 failed (2)
      Tests  no tests
```

### Green phase
Command: `npx vitest run tests/unit/list-field.test.js tests/unit/map-field.test.js`.
Exit code: 0.

```text
 Test Files  2 passed (2)
      Tests  45 passed (45)
```

Command: `npx vitest run`, the full fast suite.
Exit code: 0.

```text
 Test Files  72 passed (72)
      Tests  3017 passed (3017)
```

Command: `npx playwright test tests/e2e/list-field.spec.js --project=desktop-light --reporter=line`.
Exit code: 0.

```text
Running 28 tests using 2 workers

  1 skipped
  27 passed (23.6s)
```

The skipped test is the 200% text check at 1280 px, which runs only at phone widths.

Command: `PW_WORKERS=6 npx playwright test tests/e2e/list-field.spec.js tests/e2e/field.spec.js tests/e2e/form.spec.js tests/e2e/field-polish.spec.js tests/e2e/chip-combo.spec.js tests/e2e/tooltip.spec.js --reporter=line`, all four projects, before the phone-heading change.
Exit code: 0.

```text
Running 464 tests using 6 workers

  6 skipped
  458 passed (2.4m)
```

Command: `PW_WORKERS=6 npx playwright test tests/e2e/verify-ui.spec.js tests/e2e/word-wrap.spec.js tests/e2e/small-controls.spec.js tests/e2e/button-alignment.spec.js tests/e2e/bright.spec.js tests/e2e/warm.spec.js tests/e2e/page.spec.js --reporter=line`.
Exit code: 0.

```text
  14 skipped
  362 passed (2.7m)
```

Command: `python scripts/devops.py lint`.
Exit code: 0.

```text
All 29 markdown files passed linting.
All checks passed!
10 files already formatted
```

### Screenshots
App gallery, after: [list 1280 light](app-list-field-1280-light.png), [list 1280 dark](app-list-field-1280-dark.png), [list 390 light](app-list-field-390-light.png), [list 390 dark](app-list-field-390-dark.png), [list 320 light](app-list-field-320-light.png), [list 320 at 200%](app-list-field-320-light-text200.png), [map 1280 light](app-map-field-1280-light.png), [map 1280 dark](app-map-field-1280-dark.png), [map 390 light](app-map-field-390-light.png), [map 390 dark](app-map-field-390-dark.png), [map 320 at 200%](app-map-field-320-light-text200.png).
Overlays and states: [help tooltip 1280](app-list-field-tooltip-1280-light.png), [help tooltip 390](app-list-field-tooltip-390-light.png), [help open 1280](app-list-field-help-open-1280-light.png), [help open 390](app-list-field-help-open-390-light.png), [map errors 1280](app-map-field-errors-1280-light.png), [map errors 390](app-map-field-errors-390-light.png).
Before: the gallery had no list or map sections; the approved wireframe is the reference, [filled 1280 light](wireframe-filled-1280-light.png) and [filled 390 dark](wireframe-filled-390-dark.png).
Side by side, the app matches the wireframe: add rows first, sunken item rows, map key, value, and remove columns, and phone headings below 40rem.
Known difference: the gallery's settings table scrolls inside its frame at phone widths; the wireframe's card table belongs to plan's consumer screen.

## Phase 2 Full Check and Wireframe Alignment
### Supervised full check at `182b2eb`
Command: `python scripts/devops.py check`, under `plan tasks supervise`, run `20261224T005802-3085990-d83826`.
Exit code: 1.

```text
  8 failed
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:446:5 › opens form help right under its label, inside a side label column, at 1280 px with normal text
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:1003:5 › stacks Agents chips one per row with Move up and Move down buttons over http
    [... 6 lines omitted: the same two tests in desktop-dark, mobile-light, mobile-dark ...]
  148 skipped
  2292 passed (30.8m)
**[ERROR]** Finished devops check in 1857.0s with status: failed
```

Cause: main's T0397 `form.css` now places open help itself, and T0398's chip combo names its move buttons `up` and `down`.
The wireframe kept older copies of both, so the screen drops its help rules and draws chips as the component does.

### Red phase
Command: the two updated tests on desktop-light, against the wireframe before the fix.
Exit code: 1.

```text
  1) [desktop-light] › tests/e2e/ui-wireframes.spec.js:446:5 › opens form help right under its label, inside a side label column, at 1280 px with normal text
  2) [desktop-light] › tests/e2e/ui-wireframes.spec.js:1003:5 › stacks Agents chips one per row with Move up and Move down buttons over file
    Error: field 1: hint moved
    Error: field 2: editor moved
    Error: field 2: hint moved
    Error: locator.evaluate: Test timeout of 120000ms exceeded.
  2 failed
  4 passed (2.0m)
```

### Green phase
Command: `PW_WORKERS=6 npx playwright test tests/e2e/ui-wireframes.spec.js tests/e2e/list-field.spec.js tests/e2e/chip-combo.spec.js --reporter=line`, all four projects.
Exit code: 0.

```text
  6 skipped
  750 passed (3.7m)
```

Command: `python scripts/devops.py lint`.
Exit code: 0.

### Supervised full check at `e2e9194`
Command: `python scripts/devops.py check`, under `plan tasks supervise`, run `20261224T013616-3313343-5d0ddb`, PID 3313402.
Exit code: 0, not timed out.

```text
All 29 markdown files passed linting.
All checks passed!
============================== 68 passed in 0.62s ==============================
 Test Files  72 passed (72)
      Tests  3017 passed (3017)
[... 2678 lines omitted: Playwright progress ...]
  148 skipped
  2300 passed (26.6m)
 Test Files  3 passed (3)
      Tests  7 passed (7)
npm notice total files: 152
gpellicciotta-support.webapp-0.7.0-pre.tgz
```

## Review Round 6 Rework
Commit `f954f4a`, fixing defects 1 to 3 of [review-findings-6.md](review-findings-6.md).

### Red phase
Command: `npx playwright test tests/e2e/list-field.spec.js tests/e2e/ui-wireframes.spec.js --project=desktop-light -g "choices list adds back|help toggle previews help|bottom edge scrolls|Copybook libraries items|opens form help right under its label" --reporter=line --workers=4`, before the fixes.
Exit code: 1.

```text
  1) [desktop-light] › tests/e2e/list-field.spec.js:166:9 › at 1280 px › a choices list adds back a removed stored item, and an origins list refuses a case variant
    Error: expect(locator).toBeDisabled() failed
    Error: element(s) not found
  3) [desktop-light] › tests/e2e/list-field.spec.js:297:9 › at 1280 px › a help toggle at the bottom edge scrolls its opened help into view
    Expected: true
    Received: false
  6) [desktop-light] › tests/e2e/ui-wireframes.spec.js:446:5 › opens form help right under its label, inside a side label column, at 390 px with normal text
    Error: field 0: help start
    Expected: <= 1
    Received:    13
  11) [desktop-light] › tests/e2e/ui-wireframes.spec.js:1132:5 › moves Project roots and Copybook libraries items up and down, and keeps Embed origins unordered, over file
[... 8 more failures of the same four tests at other widths and origins omitted ...]
  12 failed
  3 passed (4.3m)
```

The three passing tests are the gallery's help alignment checks: the app already followed T0397's stacked inset.

### Green phase
Command: the same selection, after the fixes.
Exit code: 0.

```text
  15 passed (7.2s)
```

Command: `PW_WORKERS=6 npx playwright test tests/e2e/list-field.spec.js tests/e2e/ui-wireframes.spec.js tests/e2e/field.spec.js tests/e2e/form.spec.js tests/e2e/field-polish.spec.js tests/e2e/chip-combo.spec.js tests/e2e/tooltip.spec.js tests/e2e/word-wrap.spec.js tests/e2e/small-controls.spec.js tests/e2e/verify-ui.spec.js --reporter=line`, all four projects.
Exit code: 0.

```text
  20 skipped
  1212 passed (5.5m)
```

Command: `npx vitest run`, the full fast suite, with the new `createMapField` destroy test.
Exit code: 0.

```text
 Test Files  72 passed (72)
      Tests  3018 passed (3018)
```

Command: `python scripts/devops.py lint`.
Exit code: 0.

```text
All 29 markdown files passed linting.
All checks passed!
10 files already formatted
```

### Screenshots
Wireframe and app side by side, after:
- Copybook libraries: [wireframe 1280 light](rev6-wireframe-copybook-1280-light.png), [app 1280 light](rev6-app-copybook-1280-light.png), [wireframe 390 light](rev6-wireframe-copybook-390-light.png), [app 390 light](rev6-app-copybook-390-light.png), [wireframe 390 dark](rev6-wireframe-copybook-390-dark.png), [app 390 dark](rev6-app-copybook-390-dark.png).
- Help open: [wireframe 1280 light](rev6-wireframe-help-open-1280-light.png), [app 1280 light](rev6-app-help-open-1280-light.png), [wireframe 390 light](rev6-wireframe-help-open-390-light.png), [app 390 light](rev6-app-help-open-390-light.png), [wireframe 390 dark](rev6-wireframe-help-open-390-dark.png), [app 390 dark](rev6-app-help-open-390-dark.png).

Both now show Move up and Move down on Copybook libraries, and stacked help starting with the hint text.
Before: [round 6 Copybook pair](round-6-copybook-1280-light.png) and [round 6 help pair at 390](round-6-help-open-390-light.png).
Not done: the non-blocking duplicate `#wf-list-map .list-field*` rules stay; removing them is a wider wireframe refactor.

### Supervised full check at `f954f4a`
Command: `python scripts/devops.py check`, under `plan tasks supervise`, run `20261224T023918-3702158-43a89c`, PID 3702202.
Exit code: 0, not timed out.

```text
      Tests  3018 passed (3018)
[... Playwright progress omitted ...]
  148 skipped
  2312 passed (27.0m)
      Tests  7 passed (7)
```
