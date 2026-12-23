## Walkthrough & Validation

### Key Changes
- Added required look token `--color-help-text` to `src/contract.json` (`Text` category) and mapped it to `var(--color-text-muted)` in `neutral`, `warm`, `bright`, and `_template` looks.
- Removed background, border radius, and block padding from `.field__help` in `src/css/components/field.css`, styled it with `color: var(--color-help-text)`, and aligned it via `padding-inline: var(--_field-text-inset)`.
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
