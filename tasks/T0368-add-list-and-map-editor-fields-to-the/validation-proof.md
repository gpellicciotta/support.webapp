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
