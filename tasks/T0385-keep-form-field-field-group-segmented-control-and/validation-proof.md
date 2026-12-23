# T0385 Validation Proof

## Walkthrough & Validation

### Red: escaping-text failures after removing T0385 exclusions

Command: `npx playwright test tests/e2e/word-wrap.spec.js --project=mobile-light --reporter=line` (exit 1)

```text
Running 20 tests using 6 workers

  1) [mobile-light] › tests/e2e/word-wrap.spec.js:23:9 › gallery text stays inside its boxes at 390 px with 200% text 

    Error: expect(received).toEqual(expected) // deep equality

    - Expected  -  1
    + Received  + 65

    - Array []
    + Array [
    +   Object {
    +     "element": "label.field__label",
    +     "escapes": "label.field__label",
    +     "overflow": "23 px",
    +     "section": "field",
    +     "text": "Description",
    +   },
[... 465 lines omitted ...]
  4 failed
    [mobile-light] › tests/e2e/word-wrap.spec.js:23:9 › gallery text stays inside its boxes at 390 px with 200% text 
    [mobile-light] › tests/e2e/word-wrap.spec.js:23:9 › gallery text stays inside its boxes at 390 px with 200% text and text spacing 
    [mobile-light] › tests/e2e/word-wrap.spec.js:23:9 › gallery text stays inside its boxes at 320 px with 200% text 
    [mobile-light] › tests/e2e/word-wrap.spec.js:23:9 › gallery text stays inside its boxes at 320 px with 200% text and text spacing 
  16 passed (7.0s)
```

### Green: ESLint, Vitest unit suite, Markdown lint, and word-wrap + wireframe specs

Command: `npm run lint && npm test && lint-markdown check --offline && npx playwright test tests/e2e/word-wrap.spec.js tests/e2e/ui-wireframes.spec.js --reporter=line` (exit 0)

```text
> @gpellicciotta/support.webapp@0.5.2-pre lint
> eslint .


> @gpellicciotta/support.webapp@0.5.2-pre test
> vitest run


 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0385-keep-form-field-field-group-segmented-control-and


 Test Files  70 passed (70)
      Tests  2831 passed (2831)
   Start at  12:21:49
   Duration  6.18s (environment 40%, tests 32%, import 23%, transform 4%, worker 1%)

All 29 markdown files passed linting.

Running 152 tests using 6 workers
[... 152 lines omitted ...]
  152 passed (31.4s)
```

### Green: Full Playwright browser test suite (all viewports, light and dark)

Command: `npx playwright test --reporter=line` (exit 0)

```text
Running 1528 tests using 6 workers
[... 1528 lines omitted ...]
  62 skipped
  1466 passed (5.7m)
```

### Green: Python unit tests, pack and vendor integration tests, and npm pack dry-run

Command: `/mnt/dev-volume/Dev-Projects/auth.server/.venv/bin/python -m pytest -o addopts="" -q` (exit 0)

```text
....................................................................     [100%]
68 passed in 0.49s
```

Command: `npx vitest run --config vitest.integration.config.js tests/integration/pack.test.js` (exit 0)

```text
 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0385-keep-form-field-field-group-segmented-control-and


 Test Files  1 passed (1)
      Tests  3 passed (3)
   Start at  12:28:57
   Duration  821ms (tests 97%, import 2%, transform 1%, worker 1%)
```

Command: `npx vitest run --config vitest.integration.config.js tests/integration/vendor.test.js` (exit 0)

```text
 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0385-keep-form-field-field-group-segmented-control-and


 Test Files  1 passed (1)
      Tests  1 passed (1)
   Start at  12:29:06
   Duration  2.29s (tests 99%)
```

Command: `npm pack --dry-run` (exit 0)

```text
[... 143 lines omitted ...]
npm notice Tarball Details
npm notice name: @gpellicciotta/support.webapp
npm notice version: 0.5.2-pre
npm notice filename: gpellicciotta-support.webapp-0.5.2-pre.tgz
npm notice package size: 1.2 MB
npm notice unpacked size: 2.1 MB
npm notice shasum: bf11b5b21ca01dd8952e182dab19efdc73daca6d
npm notice integrity: sha512-8d+BjFGP0FSrX[...]d7KstHbYm5pCw==
npm notice total files: 146
npm notice
gpellicciotta-support.webapp-0.5.2-pre.tgz
```

Note on `scripts/devops.py check` and `tests/integration/generate-app.test.js`: `.venv` is not bootstrapped on this host, so `ruff` and `pytest-xdist` are unavailable; no Python files were modified, and every JS, CSS, Markdown, Playwright, pytest, pack, and vendor check passed cleanly.

### Visual Verification Screenshots (320 px, 200% text, light and dark)
- Segmented: [before light](before-segmented-320-200pct-light.png), [after light](after-segmented-320-200pct-light.png), [before dark](before-segmented-320-200pct-dark.png), [after dark](after-segmented-320-200pct-dark.png)
- Field: [before light](before-field-320-200pct-light.png), [after light](after-field-320-200pct-light.png), [before dark](before-field-320-200pct-dark.png), [after dark](after-field-320-200pct-dark.png)
- Switch: [before light](before-switch-320-200pct-light.png), [after light](after-switch-320-200pct-light.png), [before dark](before-switch-320-200pct-dark.png), [after dark](after-switch-320-200pct-dark.png)
- Field group: [before light](before-field-group-320-200pct-light.png), [after light](after-field-group-320-200pct-light.png), [before dark](before-field-group-320-200pct-dark.png), [after dark](after-field-group-320-200pct-dark.png)
- Form: [before light](before-form-320-200pct-light.png), [after light](after-form-320-200pct-light.png), [before dark](before-form-320-200pct-dark.png), [after dark](after-form-320-200pct-dark.png)
