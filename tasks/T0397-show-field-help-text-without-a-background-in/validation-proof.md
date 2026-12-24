## Walkthrough & Validation

### Key Changes
- Added required look token `--color-text-help` to `src/contract.json` (`Text` category) and mapped it to `var(--color-text-muted)` in `neutral`, `warm`, `bright`, and `_template` looks.
- Removed background, border radius, and block padding from `.field__help` in `src/css/components/field.css`, styled it with `color: var(--color-text-help)`, and aligned it via `padding-inline: var(--_field-text-inset)`.
- Placed `.field__help-toggle` directly beside `.field__label` inside the label column in `src/css/components/form.css` (never in a separate column) while keeping every control aligned in one column.
- Removed `showOnFocus: false` in `src/js/field.js` so hovering or focusing the help button shows the tooltip preview first, and clicking toggles inline help.
- Updated `src/demo/visual-style-gallery.html`, `src/demo/gallery.css`, `docs/specs/visual-style-guide.md`, `docs/specs/components.md`, `CHANGELOG.md`, and unit/Playwright tests.

### Visual Verification Screenshots
- Before (desktop light): [before-field-desktop-light.png](before-field-desktop-light.png), [before-form-desktop-light.png](before-form-desktop-light.png)
- Before (desktop dark): [before-field-desktop-dark.png](before-field-desktop-dark.png), [before-form-desktop-dark.png](before-form-desktop-dark.png)
- Before (mobile light): [before-field-mobile-light.png](before-field-mobile-light.png), [before-form-mobile-light.png](before-form-mobile-light.png)
- After (desktop light): [after-field-desktop-light.png](after-field-desktop-light.png), [after-form-desktop-light.png](after-form-desktop-light.png)
- After (desktop dark): [after-field-desktop-dark.png](after-field-desktop-dark.png), [after-form-desktop-dark.png](after-form-desktop-dark.png)
- After (mobile light): [after-field-mobile-light.png](after-field-mobile-light.png), [after-form-mobile-light.png](after-form-mobile-light.png)

### Red-Phase Proof
Command: `../../../node_modules/.bin/vitest run tests/unit/field.test.js tests/unit/tokens.test.js`
Exit code: `1`
```text
 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0397-show-field-help-text-without-a-background-in

 ❯ tests/unit/tokens.test.js (2035 tests | 46 failed) 323ms
 ❯ tests/unit/field.test.js (27 tests | 3 failed) 231ms
   ❯ attachField (13)
     × previews current collapsed help on mouse hover and keyboard focus, and removes the preview on destroy 17ms
   ❯ the field help text token and styling (2)
     × declares --color-help-text as a required look token mapped to the hint color in every look 10ms
     × styles .field__help without a background or box padding, using --color-help-text 6ms
[... 152 lines omitted ...]
Error: undefined token --color-help-text
 Test Files  2 failed (2)
      Tests  49 failed | 2013 passed (2062)
```

Command: `../../../node_modules/.bin/playwright test tests/e2e/form.spec.js --project=desktop-light -g "form help toggle sits directly after its label text"`
Exit code: `1`
```text
Running 1 test using 1 worker

  ✘  1 …le sits directly after its label text in stacked and column forms (1.1s)

  1) [desktop-light] › tests/e2e/form.spec.js:390:1 › form help toggle sits directly after its label text in stacked and column forms

    Error: Title toggle never sits in a column of its own

    expect(received).toBeLessThanOrEqual(expected)

    Expected: <= 24
    Received:    82

  1 failed
    [desktop-light] › tests/e2e/form.spec.js:390:1 › form help toggle sits directly after its label text in stacked and column forms
```

### Green-Phase Verification
Command: `../../../node_modules/.bin/vitest run && ../../../node_modules/.bin/eslint . && /mnt/dev-volume/Dev-Projects/auth.server/.venv/bin/lint-markdown check --offline && /mnt/dev-volume/Dev-Projects/auth.server/.venv/bin/pytest -o addopts="" -q`
Exit code: `0`
```text
 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0397-show-field-help-text-without-a-background-in

 Test Files  70 passed (70)
      Tests  2946 passed (2946)
   Start at  22:15:13
   Duration  4.29s (environment 41%, tests 31%, import 22%, transform 5%, worker 1%)

All 29 markdown files passed linting.
....................................................................     [100%]
68 passed in 0.32s
```

Command: `../../../node_modules/.bin/playwright test tests/e2e/form.spec.js tests/e2e/ui-wireframes.spec.js tests/e2e/field.spec.js tests/e2e/field-polish.spec.js`
Exit code: `0`
```text
Running 208 tests using 2 workers
[... 206 lines omitted ...]
  ✓  206 …ad more out of every Actions menu and below the lists they page (6.1s)
  208 passed (2.0m)
```

Command: `../../../node_modules/.bin/playwright test tests/e2e/word-wrap.spec.js tests/e2e/verify-ui.spec.js --grep "word|gallery"`
Exit code: `0`
```text
Running 180 tests using 2 workers
[... 178 lines omitted ...]
  ✓  180 …ec.js:393:1 › hidden inbox and release-notes chips stay hidden (887ms)
  180 passed (3.0m)
```

### Round 2 Rework
- `src/css/components/form.css` gives a column-form field with a help toggle and a counter a fourth `max-content` track for the counter.
- Track 3 is `0fr`, and a zero-height `::after` spans tracks 3 and 4 at the control column width.
  Track 3 grows only to fit that span, so the control keeps the shared start column.
- The fixed `6ch` hint reservation is gone, and the header comment no longer says help toggles share column 1.
- The token is now `--color-text-help`, matching `--color-text` and `--color-text-muted`, as decided before review.
  Round 1 outputs below keep the old name verbatim.
- `tests/e2e/form.spec.js` adds a regression test at 390, 800, and 1440 px with a long hint and a `1200 / 5000` counter.
  It asserts the hint text box ends before the counter text box, and the control keeps the shared start column.

Screenshots of the gallery's column-form Title field with that long hint and counter:
- Before: [mobile light](before-counter-mobile-light.png), [desktop light](before-counter-desktop-light.png), [desktop dark](before-counter-desktop-dark.png).
- After: [mobile light](after-counter-mobile-light.png), [desktop light](after-counter-desktop-light.png), [desktop dark](after-counter-desktop-dark.png).
- The capture script reported no console, page, or HTTP problems in either run.

Red phase, before the CSS change:

Command: `npx playwright test tests/e2e/form.spec.js -g "long hint clear" --project=desktop-light`
Exit code: `1`
```text
Running 1 test using 1 worker

  ✘  1 [desktop-light] › tests/e2e/form.spec.js:410:1 › column form help field keeps a long hint clear of a wide counter (1.3s)


  1) [desktop-light] › tests/e2e/form.spec.js:410:1 › column form help field keeps a long hint clear of a wide counter 

    Error: 390px hint ends before the counter starts

    expect(received).toBeLessThan(expected)

    Expected: < 275
    Received:   293
[... 12 lines omitted ...]
  1 failed
    [desktop-light] › tests/e2e/form.spec.js:410:1 › column form help field keeps a long hint clear of a wide counter
```

Green phase:

Command: `npx playwright test tests/e2e/form.spec.js -g "long hint clear"`
Exit code: `0`
```text
Running 4 tests using 2 workers

  ✓  1 [desktop-light] › tests/e2e/form.spec.js:410:1 › column form help field keeps a long hint clear of a wide counter (1.4s)
  ✓  2 [desktop-dark] › tests/e2e/form.spec.js:410:1 › column form help field keeps a long hint clear of a wide counter (1.4s)
  ✓  3 [mobile-light] › tests/e2e/form.spec.js:410:1 › column form help field keeps a long hint clear of a wide counter (1.3s)
  ✓  4 [mobile-dark] › tests/e2e/form.spec.js:410:1 › column form help field keeps a long hint clear of a wide counter (1.3s)

  4 passed (3.9s)
```

Full project check, run after the CSS and test changes:

Command: `.venv/bin/python scripts/devops.py check > /tmp/t0397-check.log 2>&1; echo exit=$?`
Exit code: `0`
```text
[... 2 lines omitted ...]
All 29 markdown files passed linting.
[... 2 lines omitted ...]
All checks passed!
[... 2 lines omitted ...]
10 files already formatted
[... 18 lines omitted ...]
============================== 68 passed in 0.78s ==============================
[... 5 lines omitted ...]
 Test Files  70 passed (70)
      Tests  2946 passed (2946)
[... 2013 lines omitted ...]
  62 skipped
  1722 passed (19.0m)
[... 5 lines omitted ...]
 Test Files  3 passed (3)
      Tests  7 passed (7)
[... 167 lines omitted ...]
gpellicciotta-support.webapp-0.7.0-pre.tgz
exit=0
```

### Token Rename to `--color-text-help`
- The full check above ran before the rename, on commit `26719b08` plus the CHANGELOG line.
- After the rename, `npx vitest run` passed 70 files and 2946 tests, and `npx eslint .` passed.
- An unsupervised rerun of the full check was cut off when the session ended, at 2055 log lines with no failures.
- The post-rename full check runs on commit `7404e380` through `plan tasks supervise`, and the work loop consumes its result.

### Round 13 Rework: Help Under Its Label
Red phase, before the CSS change: open help sat in the control column.

Command: `npx playwright test tests/e2e/form.spec.js --project=desktop-light -g "help right under its label"`
Exit code: `1`
```text
Running 1 test using 1 worker
  ✘  1 [desktop-light] › tests/e2e/form.spec.js:321:1 › column form opens help right under its label, wrapping inside the label column (1.3s)
  1) [desktop-light] › tests/e2e/form.spec.js:321:1 › column form opens help right under its label, wrapping inside the label column 
    Error: 390 px, title: help text starts with the label text
    expect(received).toBeLessThanOrEqual(expected)
    Expected: <= 1
    Received:    179
      390 |             expect(metrics.help.top - metrics.headBottom, `${where}: help sits right under the label row`).toBeLessThanOrEqual(step + 0.5);
      391 |             if (!metrics.stacked) {
    > 392 |                 expect(Math.abs(metrics.helpText.left - metrics.labelLeft), `${where}: help text starts with the label text`).toBeLessThanOrEqual(1);
          |                                                                                                                               ^
      393 |                 expect(metrics.help.right, `${where}: help wraps inside the label column`).toBeLessThanOrEqual(metrics.control.left + 0.5);
      394 |                 expect(metrics.helpText.right, `${where}: help text ends before the control`).toBeLessThan(metrics.control.left);
      395 |                 expect(Math.abs(metrics.control.left - metrics.otherLeft), `${where}: control keeps the shared start column`).toBeLessThanOrEqual(1);
        at /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0397-show-field-help-text-without-a-background-in/tests/e2e/form.spec.js:392:127
    Error Context: test-results/form-column-form-opens-hel-1066f-ing-inside-the-label-column-desktop-light/error-context.md
  1 failed
    [desktop-light] › tests/e2e/form.spec.js:321:1 › column form opens help right under its label, wrapping inside the label column 
```

Green phase, the completion check plus the field specs, after the CSS change:

Command: `npx playwright test tests/e2e/form.spec.js tests/e2e/ui-wireframes.spec.js tests/e2e/field.spec.js tests/e2e/field-polish.spec.js`
Exit code: `0`
```text
[... 216 test lines omitted ...]
  216 passed (1.9m)
```

Command: `npx vitest run`
Exit code: `0`
```text
 Test Files  70 passed (70)
      Tests  2946 passed (2946)
```

Command: `npx eslint .`
Exit code: `0`
```text
```

Screenshots, column form with Title and Project roots help open:
- Before: [desktop light](before-help-under-label-desktop-light.png), [desktop dark](before-help-under-label-desktop-dark.png), [mobile light](before-help-under-label-mobile-light.png).
- After: [desktop light](after-help-under-label-desktop-light.png), [desktop dark](after-help-under-label-desktop-dark.png), [mobile light](after-help-under-label-mobile-light.png).
- Each capture returned HTTP 200 with no console errors, page errors, or failed requests.


Full project check on commit `91721d3e`, run under `plan tasks supervise` (run `20261224T000009-2535701-55ed8b`):

Command: `.venv/bin/python scripts/devops.py check`
Exit code: `0`
```text
All 29 markdown files passed linting.
[... 2 lines omitted ...]
All checks passed!
[... 19 lines omitted ...]
============================== 68 passed in 0.69s ==============================
[... 5 lines omitted ...]
 Test Files  70 passed (70)
      Tests  2946 passed (2946)
[... 2018 lines omitted ...]
  62 skipped
  1726 passed (18.7m)
[... 5 lines omitted ...]
 Test Files  3 passed (3)
      Tests  7 passed (7)
[... 167 lines omitted ...]
gpellicciotta-support.webapp-0.7.0-pre.tgz
```
