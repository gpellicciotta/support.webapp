## Walkthrough & Validation
The round 6 wireframe is verified at commit `6faa4a2`, rebased onto `main` at `843fb01`.
It answers [round 5](review-findings-wireframe-r5.md) findings V1 to V3 in screen `#wf-list-map`.
Implementation waits for approval of [review.html](review.html), entries T1 to T7.

### Red phase: main's escape probes on the rebased round 5 wireframe
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js`, before the round 6 changes.
Exit code: 1.
Only `#wf-list-map` failed: `span.list-field__text` broke mid-word, and card name `code` escaped its `th`.

```text
  16 failed
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:88:5 › wraps every screen's text only between words at 390 px with 200% text 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:88:5 › wraps every screen's text only between words at 320 px with 200% text 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:105:9 › keeps every screen's text inside its boxes at 320 px with 200% text 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:105:9 › keeps every screen's text inside its boxes at 320 px with 200% text and text spacing 
[... 12 lines omitted: the same four tests in desktop-dark, mobile-light and mobile-dark ...]
  40 passed (21.3s)
```

### Red phase: the new label test
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --project=mobile-light -g "form labels whole"`.
Exit code: 1.
`data-label-fit` was missing, labels broke mid-word, and at 200% text editors sat above their labels.

```text
[... 254 lines omitted ...]
    - Expected  - 1
    + Received  + 6
    - Array []
    + Array [
    +   "Project roots",
    +   "Embed origins",
    +   "Agent usage limits",
    +   "Agent default models",
    + ]
[... 231 lines omitted ...]
  8 failed
[... 8 lines omitted ...]
```

### Green phase: the shared page checks
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js`.
Exit code: 0.

```text
[87/88] [mobile-dark] › tests/e2e/ui-wireframes.spec.js:126:13 › keeps list and map form labels whole, beside or above their editors, at 390 px with 200% text over http
[88/88] [mobile-dark] › tests/e2e/ui-wireframes.spec.js:126:13 › keeps list and map form labels whole, beside or above their editors, at 390 px with 200% text over file
  88 passed (15.4s)
```

Command: `npx vitest run tests/unit/ui-wireframes.test.js`.
Exit code: 0.

```text
 Test Files  1 passed (1)
      Tests  14 passed (14)
```

### Wireframe check, round 6
Command, run from the task worktree: `node {{companion-dir}}/preview.cjs`.
New round 6 checks, at 390 and 320 px with 200% text, in light and dark:
- no page scroll, no editor spill, no overlapping row parts, and the table layout holds;
- every control inside the viewport, and every form label beside or above its editor;
- every form help toggle opens inside the viewport, and the Needs list opens under its input.

The 320 px input text check no longer skips label-column value inputs.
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

Screenshots: [320 light, 200% text](wireframe-filled-320-light-text200.png), [390 dark, 200% text](wireframe-filled-390-dark-text200.png), [320 light](wireframe-filled-320-light.png).

### Review page
A Playwright probe opened [review.html](review.html) over http at 1440 px; see [review-page.png](review-page.png).

```text
entries 7 errors []
.plan/tasks/T0368-add-list-and-map-editor-fields-to-the/wireframe-r5.html?theme=light&start=filled#wf-list-map 4 fields 0 stacked
.plan/work/T0368-add-list-and-map-editor-fields-to-the/docs/design/ui-wireframes.html?theme=light&start=filled#wf-list-map 4 fields 0 stacked
```

### Full check
Command: `python scripts/devops.py check`.
Exit code: 0.

```text
All 29 markdown files passed linting.
All checks passed!
============================== 68 passed in 1.26s ==============================
 Test Files  70 passed (70)
      Tests  2836 passed (2836)
[... Playwright run omitted ...]
  62 skipped
  1534 passed (6.6m)
 Test Files  3 passed (3)
      Tests  7 passed (7)
```
