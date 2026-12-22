## Walkthrough & Validation
Phase 1 adds the Actions menu wireframe for design approval; the library is unchanged.
Review it in [review.html](review.html).

### Wireframe preview
Command: `node {{companion-dir}}/preview.cjs`, run from the task worktree.
It opens every menu at 1280, 390 and 320 px in light and dark, top and bottom of the page.
It also checks both downloads and a 150 px tall window.

```text
1280 light passed
1280 dark passed
390 light passed
390 dark passed
320 light passed
320 dark passed
1280 light top: button bottom 52 top 8 right 1224; menu top 56 bottom 251 left 1032 right 1224
1280 light bottom: button bottom 695.4375 top 651.4375 right 1104; menu top 496.4375 bottom 647.4375 left 912 right 1104
1280 dark top: button bottom 52 top 8 right 1224; menu top 56 bottom 251 left 1032 right 1224
1280 dark bottom: button bottom 695.4375 top 651.4375 right 1104; menu top 496.4375 bottom 647.4375 left 912 right 1104
390 light top: button bottom 52 top 8 right 334; menu top 56 bottom 251 left 142 right 334
390 light bottom: button bottom 695.4375 top 651.4375 right 374; menu top 496.4375 bottom 647.4375 left 182 right 374
390 dark top: button bottom 52 top 8 right 334; menu top 56 bottom 251 left 142 right 334
390 dark bottom: button bottom 695.4375 top 651.4375 right 374; menu top 496.4375 bottom 647.4375 left 182 right 374
320 light top: button bottom 52 top 8 right 264; menu top 56 bottom 251 left 72 right 264
320 light bottom: button bottom 695.4375 top 651.4375 right 304; menu top 496.4375 bottom 647.4375 left 112 right 304
320 dark top: button bottom 52 top 8 right 264; menu top 56 bottom 251 left 72 right 264
320 dark bottom: button bottom 695.4375 top 651.4375 right 304; menu top 496.4375 bottom 647.4375 left 112 right 304
exit code: 0
```

### Project checks
Command: `python scripts/bootstrap-dev-environment.py`, which ends with `python scripts/devops.py check`.
Exit code: 1, from the browser suite only.

```text
All 29 markdown files passed linting.
All checks passed!
9 files already formatted
============================== 66 passed in 0.63s ==============================
 Test Files  64 passed (64)
      Tests  2691 passed (2691)
```

The 8 browser failures predate this task.
Commit `97810f0` added a second `.form--columns` form to the gallery's `#form` section.
Backlog task T0373 tracks the fix.

```text
  1) [desktop-light] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    Error: locator.boundingBox: Error: strict mode violation: locator('#form .form') resolved to 2 elements:
        1) <form class="form" data-form="" novalidate="" aria-labelledby="form-title">…</form> aka getByRole('form', { name: 'Form', exact: true })
        2) <form class="form form--columns" aria-labelledby="form-columns-title">…</form> aka getByRole('form', { name: 'Column form' })
[... failure details omitted ...]
  8 failed
    [desktop-light] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [desktop-light] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
    [desktop-dark] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [desktop-dark] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
    [mobile-light] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [mobile-light] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
    [mobile-dark] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [mobile-dark] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
  50 skipped
  1194 passed (4.2m)
**[ERROR]** Finished devops check in 259.7s with status: failed
Bootstrap failed: Command ['/mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0369-anchor-every-actions-menu-under-its-button-and/.venv/bin/python', '/mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0369-anchor-every-actions-menu-under-its-button-and/scripts/devops.py', 'check'] returned non-zero exit status 1.
```

### Screenshots
- Before: [1280 light](before-toolbar-1280-light.png), [390 dark](before-toolbar-390-dark.png).
- Wireframe, top: [1280 light](wireframe-top-1280-light.png), [390 dark](wireframe-top-390-dark.png), [320 light](wireframe-top-320-light.png).
- Wireframe, bottom: [1280 light](wireframe-bottom-1280-light.png), [390 dark](wireframe-bottom-390-dark.png), [320 dark](wireframe-bottom-320-dark.png).
