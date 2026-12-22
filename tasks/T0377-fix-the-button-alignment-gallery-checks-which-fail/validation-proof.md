## Walkthrough & Validation
Paths below replace the worktree prefix with `{{worktree}}`.
No UI changes: the task edits one browser spec, so no screenshots apply.

### Red phase: the spec on the unchanged branch
`npx playwright test tests/e2e/button-alignment.spec.js --reporter=line` exited 1.

```text
  7) [mobile-dark] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 

    Error: locator.boundingBox: Error: strict mode violation: locator('#form .form') resolved to 2 elements:
        1) <form class="form" data-form="" novalidate="" aria-labelledby="form-title">…</form> aka getByRole('form', { name: 'Form', exact: true })
        2) <form class="form form--columns" aria-labelledby="form-columns-title">…</form> aka getByRole('form', { name: 'Column form' })
[... 18 lines omitted ...]
  8) [mobile-dark] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: 6
    Received: 7

      243 |
      244 |     const actionContainers = page.locator('#dialog .toast-demo-actions, #file-download .toast-demo-actions, #accents [data-accent] .toast-demo-actions, #form .form__actions');
    > 245 |     expect(await actionContainers.count()).toBe(6);
          |                                            ^
[... 4 lines omitted ...]
  8 failed
    [desktop-light] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [desktop-light] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
    [desktop-dark] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [desktop-dark] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
    [mobile-light] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [mobile-light] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
    [mobile-dark] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [mobile-dark] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
  24 passed (10.8s)
```

### Green phase: the fixed spec
`npx playwright test tests/e2e/button-alignment.spec.js --reporter=line` exited 0.

```text
[29/32] [mobile-dark] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge
[30/32] [mobile-dark] › tests/e2e/button-alignment.spec.js:164:1 › message text aligns with the control content inside its border and padding
[31/32] [mobile-dark] › tests/e2e/button-alignment.spec.js:173:1 › the error summary title takes the danger color and its links the text color
[32/32] [mobile-dark] › tests/e2e/button-alignment.spec.js:183:1 › separate bordered controls and containers in the gallery never touch borders
  32 passed (11.4s)
```

### Full check
`python scripts/devops.py check` exited 0.

```text
Command: {{worktree}}/.venv/bin/lint-markdown check --offline
Process ID: 2829394
All 29 markdown files passed linting.
Command: {{worktree}}/.venv/bin/python -m ruff check scripts tests
Process ID: 2829462
All checks passed!
Command: {{worktree}}/.venv/bin/python -m ruff format --check scripts tests
Process ID: 2829506
9 files already formatted
[... 4 lines omitted ...]
============================== 66 passed in 1.51s ==============================
[... 6 lines omitted ...]
 Test Files  66 passed (66)
      Tests  2759 passed (2759)
[... 1530 lines omitted ...]
  ✓  1304 [mobile-dark] › tests/e2e/warm.spec.js:4:1 › warm seasons preserve source accents on roots and specimen wrappers (2.7s)
  60 skipped
  1244 passed (5.3m)
Command: {{npm}} run test:integration
Process ID: 2896863
> @gpellicciotta/support.webapp@0.5.2-pre test:integration
> vitest run --config vitest.integration.config.js
 RUN  v5.1.0 {{worktree}}
 Test Files  3 passed (3)
      Tests  7 passed (7)
   Start at  21:55:50
   Duration  27.58s (tests 100%)
```
