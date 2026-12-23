## Walkthrough & Validation

Labels in `.form--columns` now wrap only between words; a field whose word does not fit stacks its label.

### Screenshots
Gallery column form at 320 px; before shows "Proje ct", after shows "Project roots" stacked whole.

- Before, light: ![before light](before-320-light.png)
- Before, dark: ![before dark](before-320-dark.png)
- After, light: ![after light](after-320-light.png)
- After, dark: ![after dark](after-320-dark.png)

### Red: unit tests before the implementation
Command: `npx vitest run tests/unit/form.test.js` (exit 1)

```text
 RUN  v5.1.0 {{worktree}}
 ❯ tests/unit/form.test.js (20 tests | 7 failed) 437ms
   ❯ fitColumnLabels (8)
     × L1: stacks a field whose label word reaches into the padding kept for the help toggle 28ms
     × L2: skips visually hidden labels 9ms
     × L3: update measures again and returns a label to the column once its words fit 8ms
     × L4: a label text change measures again on the next frame 3ms
     × L5: a field added later is measured on the next frame 14ms
     × L6: destroy restores the column markup and stops reacting to changes 5ms
     × L7: attachForm fits the labels of a column form and its destroy stops fitting 14ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 7 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/unit/form.test.js > fitColumnLabels > L1: stacks a field whose label word reaches into the padding kept for the help toggle
TypeError: fitColumnLabels is not a function
 ❯ tests/unit/form.test.js:323:9
    321|     it('L1: stacks a field whose label word reaches into the padding k…
    322|         const { form, fields } = mountColumns();
    323|         fitColumnLabels(form);
       |         ^
    324|         expect(form.hasAttribute('data-label-fit')).toBe(true);
    325|         expect(fields[0].classList.contains('field--stacked')).toBe(fa…
[... 69 lines omitted ...]
exit 1
```

### Red: browser test before the implementation
Command: `npx playwright test tests/e2e/form.spec.js -g "wrap only between words" --project desktop-light` (exit 1)

```text
Running 1 test using 1 worker
  ✘  1 [desktop-light] › tests/e2e/form.spec.js:363:1 › column form labels wrap only between words and stack when a word does not fit, at 320 to 390 px (5.4s)
  1) [desktop-light] › tests/e2e/form.spec.js:363:1 › column form labels wrap only between words and stack when a word does not fit, at 320 to 390 px 
    Error: 320 px: no label word breaks or overflows
    320 px: no label word breaks or overflows
    expect(received).toEqual(expected) // deep equality
    - Expected  -  1
    + Received  + 18
    - Array []
    + Array [
    +   Object {
    +     "broken": Array [
    +       "Project",
    +     ],
    +     "inColumn": true,
    +     "label": "Project roots",
    +     "stacked": false,
    +   },
    +   Object {
    +     "broken": Array [
    +       "Benachrichtigungseinstellungen",
    +     ],
    +     "inColumn": true,
    +     "label": "Benachrichtigungseinstellungen",
    +     "stacked": false,
    +   },
    + ]
    Call Log:
    - Timeout 5000ms exceeded while waiting on the predicate
      376 |         await page.setViewportSize({ width, height: 900 });
      377 |         await expect.poll(async () => (await measureColumnLabels(form)).filter((row) => row.broken.length > 0),
    > 378 |             `${width} px: no label word breaks or overflows`).toEqual([]);
          |                                                               ^
      379 |         const rows = await measureColumnLabels(form);
      380 |         for (const row of rows) {
      381 |             expect(row.stacked || row.inColumn, `${width} px: ${row.label} sits in the label column or above its control`).toBe(true);
[... lines omitted ...]
  1 failed
    [desktop-light] › tests/e2e/form.spec.js:363:1 › column form labels wrap only between words and stack when a word does not fit, at 320 to 390 px 
exit 1
```

### Green: unit tests
Command: `npx vitest run tests/unit/form.test.js` (exit 0)

```text
 RUN  v5.1.0 {{worktree}}
 Test Files  1 passed (1)
      Tests  20 passed (20)
   Start at  22:48:46
   Duration  883ms (tests 49%, import 47%, transform 3%, worker 1%)
exit 0
```

### Green: browser test in all four projects
Command: `npx playwright test tests/e2e/form.spec.js -g "wrap only between words"` (exit 0)

```text
Running 4 tests using 4 workers
  ✓  1 [desktop-dark] › tests/e2e/form.spec.js:363:1 › column form labels wrap only between words and stack when a word does not fit, at 320 to 390 px (1.5s)
  ✓  2 [desktop-light] › tests/e2e/form.spec.js:363:1 › column form labels wrap only between words and stack when a word does not fit, at 320 to 390 px (1.6s)
  ✓  3 [mobile-light] › tests/e2e/form.spec.js:363:1 › column form labels wrap only between words and stack when a word does not fit, at 320 to 390 px (1.5s)
  ✓  4 [mobile-dark] › tests/e2e/form.spec.js:363:1 › column form labels wrap only between words and stack when a word does not fit, at 320 to 390 px (1.5s)
  4 passed (2.5s)
exit 0
```

### Full check
Command: `python scripts/devops.py check` (exit 0); output filtered to its commands and totals.

```text
Command: {{worktree}}/.venv/bin/lint-markdown check --offline
All 29 markdown files passed linting.
Command: {{worktree}}/.venv/bin/python -m ruff check scripts tests
All checks passed!
Command: {{worktree}}/.venv/bin/python -m ruff format --check scripts tests
Command: npm run lint
Command: {{worktree}}/.venv/bin/python -m pytest
============================== 66 passed in 0.96s ==============================
Command: npm test
 Test Files  66 passed (66)
      Tests  2771 passed (2771)
Command: npm run test:slow
  60 skipped
  1260 passed (6.0m)
Command: npm run test:integration
 Test Files  3 passed (3)
      Tests  7 passed (7)
Command: npm pack --dry-run
```
