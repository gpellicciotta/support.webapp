# T0365 Validation Proof

## Test Plan
- Unit: no fake-DOM unit test applies; `gallery.test.js` fakes only the switcher DOM, and the fix is live help-toggle wiring.
- End-to-end: `tests/e2e/form.spec.js` "column form help toggle collapses on click and previews its help on hover".
  - The open help collapses on click and sets `aria-expanded=false`.
  - Hovering the collapsed toggle shows a help tooltip next to the toggle.
  - A second click reopens the help and closes the preview.
  - No console errors, page errors, or HTTP 400+ responses.

## Walkthrough & Validation

### Red phase, before the fix
Command: `npx playwright test tests/e2e/form.spec.js -g "column form help toggle collapses" --reporter=line` (exit 1)

```text

Running 4 tests using 4 workers

[1/4] [mobile-light] › tests/e2e/form.spec.js:339:1 › column form help toggle collapses on click and previews its help on hover
[2/4] [mobile-dark] › tests/e2e/form.spec.js:339:1 › column form help toggle collapses on click and previews its help on hover
[3/4] [desktop-light] › tests/e2e/form.spec.js:339:1 › column form help toggle collapses on click and previews its help on hover
[4/4] [desktop-dark] › tests/e2e/form.spec.js:339:1 › column form help toggle collapses on click and previews its help on hover
  1) [mobile-light] › tests/e2e/form.spec.js:339:1 › column form help toggle collapses on click and previews its help on hover 

    Error: expect(locator).toHaveAttribute(expected) failed

    Locator:  locator('#form .form--columns .field[data-field]').first().locator('.field__help-toggle')
    Expected: "false"
    Received: "true"
    Timeout:  5000ms

    Call log:
      - Expect "toHaveAttribute" locator('#form .form--columns .field[data-field]').first().locator('.field__help-toggle') with timeout 5000ms
      - waiting for locator('#form .form--columns .field[data-field]').first().locator('.field__help-toggle')
        14 × locator resolved to <button type="button" aria-expanded="true" class="field__help-toggle" aria-label="Help for Title" aria-controls="form-columns-title-help">…</button>
           - unexpected value "true"

[... 85 lines omitted ...]
      347 |     await expect(help).toBeVisible();
      348 |     await toggle.click();
    > 349 |     await expect(toggle).toHaveAttribute('aria-expanded', 'false');
          |                          ^
      350 |     await expect(help).toBeHidden();
      351 |     await page.mouse.move(0, 0);
      352 |     await toggle.hover();
        at /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0365-attach-the-gallery-column-form-fields-so-their/tests/e2e/form.spec.js:349:26

    Error Context: test-results/form-column-form-help-togg-928e3--previews-its-help-on-hover-mobile-dark/error-context.md


  4 failed
    [desktop-light] › tests/e2e/form.spec.js:339:1 › column form help toggle collapses on click and previews its help on hover 
    [desktop-dark] › tests/e2e/form.spec.js:339:1 › column form help toggle collapses on click and previews its help on hover 
    [mobile-light] › tests/e2e/form.spec.js:339:1 › column form help toggle collapses on click and previews its help on hover 
    [mobile-dark] › tests/e2e/form.spec.js:339:1 › column form help toggle collapses on click and previews its help on hover 
exit 1
```

### Green phase, after the fix
Command: `npx playwright test tests/e2e/form.spec.js tests/e2e/field.spec.js --reporter=line` (exit 0)

```text
[... 81 lines omitted ...]
[79/80] [mobile-dark] › tests/e2e/form.spec.js:325:1 › form help toggle sits directly after its label text and column form shows open help
[80/80] [mobile-dark] › tests/e2e/form.spec.js:339:1 › column form help toggle collapses on click and previews its help on hover
  80 passed (17.7s)
exit 0
```

### All checks
Command: `.venv/bin/python scripts/devops.py check` (exit 0)

```text
Command: /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0365-attach-the-gallery-column-form-fields-so-their/.venv/bin/lint-markdown check --offline
Process ID: 3063112
All 29 markdown files passed linting.
Command: /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0365-attach-the-gallery-column-form-fields-so-their/.venv/bin/python -m ruff check scripts tests
Process ID: 3063393
All checks passed!
Command: /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0365-attach-the-gallery-column-form-fields-so-their/.venv/bin/python -m ruff format --check scripts tests
Process ID: 3063460
9 files already formatted
Command: /home/dev/.local/state/fnm_multishells/2476971_1797974719103/bin/npm run lint
Process ID: 3063506
> @gpellicciotta/support.webapp@0.5.2-pre lint
> eslint .
Command: /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0365-attach-the-gallery-column-form-fields-so-their/.venv/bin/python -m pytest
Process ID: 3065866
[... 12 lines omitted ...]
============================== 66 passed in 0.73s ==============================
Command: /home/dev/.local/state/fnm_multishells/2476971_1797974719103/bin/npm test
Process ID: 3066840
> @gpellicciotta/support.webapp@0.5.2-pre test
> vitest run
 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0365-attach-the-gallery-column-form-fields-so-their
 Test Files  66 passed (66)
      Tests  2759 passed (2759)
   Start at  22:00:18
[... 1536 lines omitted ...]
  60 skipped
  1248 passed (4.7m)
Command: /home/dev/.local/state/fnm_multishells/2476971_1797974719103/bin/npm run test:integration
Process ID: 3178506
> @gpellicciotta/support.webapp@0.5.2-pre test:integration
> vitest run --config vitest.integration.config.js
 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0365-attach-the-gallery-column-form-fields-so-their
 Test Files  3 passed (3)
      Tests  7 passed (7)
   Start at  22:05:05
   Duration  24.61s (tests 100%)
[... 163 lines omitted ...]
gpellicciotta-support.webapp-0.5.2-pre.tgz
exit 0
```

## Visual Verification
Each capture clicks the Column form Title help toggle once, then hovers it.

| Project       | Before                                           | After                                          |
|---------------|--------------------------------------------------|------------------------------------------------|
| desktop-light | ![before](before-desktop-light.png)              | ![after](after-desktop-light.png)              |
| desktop-dark  | ![before](before-desktop-dark.png)               | ![after](after-desktop-dark.png)               |
| mobile-light  | ![before](before-mobile-light.png)               | ![after](after-mobile-light.png)               |
| mobile-dark   | ![before](before-mobile-dark.png)                | ![after](after-mobile-dark.png)                |

- Before: the click did nothing; the help text stayed open and no preview appeared.
- After: the help collapsed, and the hover preview sat directly below the toggle in all four projects.
- The test harness gate reported no console errors, page errors, or failed requests.
