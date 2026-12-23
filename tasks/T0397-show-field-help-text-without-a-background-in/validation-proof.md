## Walkthrough & Validation

### Key Changes
- Added required look token `--color-text-help` to `src/contract.json` (`Text` category) and mapped it to `var(--color-text-muted)` in `neutral`, `warm`, `bright`, and `_template` looks.
- Removed background, border radius, and block padding from `.field__help` in `src/css/components/field.css`, styled it with `color: var(--color-text-help)`, and aligned it via `padding-inline: var(--_field-text-inset)`.
- Added `--color-text-help` specimen to `src/demo/visual-style-gallery.html` and `src/demo/gallery.css`, updated `docs/specs/visual-style-guide.md`, `docs/specs/components.md`, and `CHANGELOG.md`, and added unit, contrast, and browser checks.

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

 ❯ tests/unit/tokens.test.js (2027 tests | 46 failed) 325ms
 ❯ tests/unit/field.test.js (27 tests | 2 failed) 208ms
   ❯ the field help text token and styling (2)
     × declares --color-text-help as a required look token mapped to the hint color in every look 13ms
     × styles .field__help without a background or box padding, using --color-text-help 3ms
[... 152 lines omitted ...]
Error: undefined token --color-text-help
 Test Files  2 failed (2)
      Tests  48 failed | 2006 passed (2054)
```

Command: `../../../node_modules/.bin/playwright test tests/e2e/field.spec.js --project=desktop-light -g "field help text renders without a background"`
Exit code: `1`
```text
Running 1 test using 1 worker

  ✘  1 … without a background in the hint color through --color-text-help (1.1s)

  1) [desktop-light] › tests/e2e/field.spec.js:264:1 › field help text renders without a background in the hint color through --color-text-help

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: "rgb(71, 85, 105)"
    Received: "rgb(2, 6, 23)"

  1 failed
    [desktop-light] › tests/e2e/field.spec.js:264:1 › field help text renders without a background in the hint color through --color-text-help
```

### Green-Phase Verification
Command: `../../../node_modules/.bin/vitest run`
Exit code: `0`
```text
 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0397-show-field-help-text-without-a-background-in

 Test Files  70 passed (70)
      Tests  2946 passed (2946)
   Start at  22:06:07
   Duration  5.05s (environment 32%, tests 29%, transform 19%, import 19%, worker 1%)
```

Command: `../../../node_modules/.bin/eslint . && /mnt/dev-volume/Dev-Projects/auth.server/.venv/bin/lint-markdown check --offline && /mnt/dev-volume/Dev-Projects/auth.server/.venv/bin/pytest -o addopts="" -q`
Exit code: `0`
```text
All 29 markdown files passed linting.
....................................................................     [100%]
68 passed in 0.34s
```

Command: `PATH="$PWD/../../../node_modules/.bin:$PATH" npm run test:integration -- tests/integration/pack.test.js`
Exit code: `0`
```text
> @gpellicciotta/support.webapp@0.7.0-pre test:integration
> vitest run --config vitest.integration.config.js tests/integration/pack.test.js

 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0397-show-field-help-text-without-a-background-in

 Test Files  1 passed (1)
      Tests  3 passed (3)
   Start at  22:07:25
   Duration  814ms (tests 97%, import 1%, transform 1%)
```

Command: `../../../node_modules/.bin/playwright test tests/e2e/field.spec.js tests/e2e/field-polish.spec.js tests/e2e/form.spec.js tests/e2e/word-wrap.spec.js`
Exit code: `0`
```text
Running 288 tests using 2 workers
[... 286 lines omitted ...]
  ✓  288 …ec.js:393:1 › hidden inbox and release-notes chips stay hidden (826ms)
  288 passed (2.6m)
```

Command: `../../../node_modules/.bin/playwright test tests/e2e/verify-ui.spec.js --grep "gallery"`
Exit code: `0`
```text
Running 20 tests using 2 workers
[... 48 lines omitted ...]
  ✓  20 …0:9 › gallery passes every verifier check in the bright look red (6.4s)
  20 passed (1.5m)
```
