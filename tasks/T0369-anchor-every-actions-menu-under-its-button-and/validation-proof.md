## Walkthrough & Validation
Phase 1, round 2: the wireframe answers review findings F1 to F8; the library is unchanged.
Review it in [review.html](review.html).
The visual style guide gains the Actions-menu rule from the Human Decision of 2026-12-22.

### Wireframe preview
Command: `node {{companion-dir}}/preview.cjs`, run from the task worktree.
It opens the Actions menu, the project switcher, and the bottom row menu at 1280, 390 and 320 px, light and dark.
It asserts the 4 px gap, the aligned edge, viewport clearance, and the first animation frame.
It also drives fast, slow, failed, and reader-realm downloads, and a 150 px tall window.

```text
1280 light passed
1280 dark passed
390 light passed
390 dark passed
320 light passed
320 dark passed
1280 light actions, top: button top 8 bottom 52 left 1180 right 1224; menu top 56 bottom 251 left 1032 right 1224; first frame top 56
1280 light switcher, top: button top 14 bottom 46 left 16 right 184; menu top 50 bottom 192 left 16 right 210; first frame top 50
1280 light row, bottom: button top 650.9375 bottom 694.9375 left 1060 right 1104; menu top 486.9375 bottom 646.9375 left 884 right 1104; first frame top 486.9375
1280 dark actions, top: button top 8 bottom 52 left 1180 right 1224; menu top 56 bottom 251 left 1032 right 1224; first frame top 56
1280 dark switcher, top: button top 14 bottom 46 left 16 right 184; menu top 50 bottom 192 left 16 right 210; first frame top 50
1280 dark row, bottom: button top 650.9375 bottom 694.9375 left 1060 right 1104; menu top 486.9375 bottom 646.9375 left 884 right 1104; first frame top 486.9375
390 light actions, top: button top 8 bottom 52 left 290 right 334; menu top 56 bottom 251 left 142 right 334; first frame top 56
390 light switcher, top: button top 14 bottom 46 left 16 right 184; menu top 50 bottom 192 left 16 right 210; first frame top 50
390 light row, bottom: button top 650.9375 bottom 694.9375 left 330 right 374; menu top 486.9375 bottom 646.9375 left 154 right 374; first frame top 486.9375
390 dark actions, top: button top 8 bottom 52 left 290 right 334; menu top 56 bottom 251 left 142 right 334; first frame top 56
390 dark switcher, top: button top 14 bottom 46 left 16 right 184; menu top 50 bottom 192 left 16 right 210; first frame top 50
390 dark row, bottom: button top 650.9375 bottom 694.9375 left 330 right 374; menu top 486.9375 bottom 646.9375 left 154 right 374; first frame top 486.9375
320 light actions, top: button top 8 bottom 52 left 220 right 264; menu top 56 bottom 251 left 72 right 264; first frame top 56
320 light switcher, top: button top 14 bottom 46 left 16 right 184; menu top 50 bottom 192 left 16 right 210; first frame top 50
320 light row, bottom: button top 650.9375 bottom 694.9375 left 260 right 304; menu top 486.9375 bottom 646.9375 left 84 right 304; first frame top 486.9375
320 dark actions, top: button top 8 bottom 52 left 220 right 264; menu top 56 bottom 251 left 72 right 264; first frame top 56
320 dark switcher, top: button top 14 bottom 46 left 16 right 184; menu top 50 bottom 192 left 16 right 210; first frame top 50
320 dark row, bottom: button top 650.9375 bottom 694.9375 left 260 right 304; menu top 486.9375 bottom 646.9375 left 84 right 304; first frame top 486.9375
exit code: 0
```

### Markdown lint
Command: `.venv/bin/lint-markdown check --offline`

```text
All 29 markdown files passed linting.
exit code: 0
```

### Project checks
Command: `.venv/bin/python scripts/devops.py check`
Exit code: 1, from the browser suite only.

```text
All 29 markdown files passed linting.
All checks passed!
9 files already formatted
============================== 66 passed in 0.63s ==============================
 Test Files  65 passed (65)
      Tests  2745 passed (2745)
  1204 passed (4.3m)
**[ERROR]** Finished devops check in 266.5s with status: failed
```

The 8 browser failures predate this task.
Commit `97810f0` added a second `.form--columns` form to the gallery's `#form` section.
Backlog task T0373 tracks the fix.

```text
  8 failed
    [desktop-light] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [desktop-light] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
    [desktop-dark] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [desktop-dark] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
    [mobile-light] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [mobile-light] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
    [mobile-dark] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [mobile-dark] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
```

### Screenshots
- Before: [1280 light](before-toolbar-1280-light.png), [390 dark](before-toolbar-390-dark.png).
- Actions menu: [1280 light](wireframe-top-1280-light.png), [390 dark](wireframe-top-390-dark.png), [320 light](wireframe-top-320-light.png).
- Project switcher: [1280 dark](wireframe-switcher-1280-dark.png), [320 dark](wireframe-switcher-320-dark.png).
- Pending download: [390 dark](wireframe-pending-390-dark.png), [1280 light](wireframe-pending-1280-light.png).
- Failed download: [1280 light](wireframe-failed-1280-light.png), [390 light](wireframe-failed-390-light.png).
- Reader realm: [320 light](wireframe-reader-320-light.png), [1280 dark](wireframe-reader-1280-dark.png).
- Bottom row menu: [1280 light](wireframe-bottom-1280-light.png), [320 dark](wireframe-bottom-320-dark.png).
