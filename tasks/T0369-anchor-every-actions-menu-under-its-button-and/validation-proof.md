## Walkthrough & Validation
Round 4 is phase 1: the wireframe, the guide rule, and the review page for design approval.
Phase 2 library changes wait for the human's approval of [review.html](review.html) entries W1 to W12.
Wireframe commit: `8c26533`.

### Wireframe preview
`node preview.cjs` opens every menu, popover and tooltip at 1280, 390 and 320 px, light and dark, in Europe/Brussels time.
It asserts end or start alignment 4 px under each button, the flip above for the bottom row, and the first frame.
It also asserts sorting, UTC tooltips, one tooltip at a time, toast fit, reader states, and the Raw description.
Excerpt, light theme rows at 390 and 320 px; all 30 placement rows are in the companion run log:
```text
1280 light passed
1280 dark passed
390 light passed
390 dark passed
320 light passed
320 dark passed
390 light switcher: button 4.9375-48.9375 x 29-101; menu 52.9375-194.9375 x 29-221; first frame 52.9375
390 light sessions actions: button 4.9375-48.9375 x 265-309; menu 52.9375-115.9375 x 109-309; first frame 52.9375
390 light bottom row: button 676.4375-720.4375 x 313-357; menu 477.4375-672.4375 x 169-357; first frame 477.4375
390 light log actions: button 4.9375-48.9375 x 265-309; menu 52.9375-318.9375 x 117-309; first frame 52.9375
390 light task actions: button 4.9375-48.9375 x 265-309; menu 52.9375-297.9375 x 117-309; first frame 52.9375
320 light switcher: button 4.9375-48.9375 x 29-101; menu 52.9375-194.9375 x 29-221; first frame 52.9375
320 light sessions actions: button 4.9375-48.9375 x 195-239; menu 52.9375-115.9375 x 39-239; first frame 52.9375
320 light bottom row: button 676.4375-720.4375 x 243-287; menu 477.4375-672.4375 x 99-287; first frame 477.4375
320 light log actions: button 4.9375-48.9375 x 195-239; menu 52.9375-318.9375 x 47-239; first frame 52.9375
320 light task actions: button 4.9375-48.9375 x 195-239; menu 52.9375-297.9375 x 47-239; first frame 52.9375
exit code: 0
```

### Wireframe tests
`npx vitest run tests/unit/ui-wireframes.test.js`:
```text
Test Files  1 passed (1)
     Tests  14 passed (14)
```

`npx playwright test tests/e2e/ui-wireframes.spec.js`:
```text
  32 passed (5.2s)
```

### Hint contrast
Measured on the open task menu for readers, `.menu__hint` on the menu surface:
```text
light: hint "Read-only access" rgb(71, 85, 105) on rgb(255, 255, 255): 7.58:1
dark: hint "Read-only access" rgb(148, 163, 184) on rgb(15, 23, 42): 6.96:1
```

### Project checks
`python scripts/devops.py check`, exit code 0:
```text
Command: /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0369-anchor-every-actions-menu-under-its-button-and/.venv/bin/lint-markdown check --offline
Process ID: 2398219
All 29 markdown files passed linting.
Command: /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0369-anchor-every-actions-menu-under-its-button-and/.venv/bin/python -m ruff check scripts tests
Process ID: 2398226
All checks passed!
Command: /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0369-anchor-every-actions-menu-under-its-button-and/.venv/bin/python -m ruff format --check scripts tests
Process ID: 2398261
..................................................................       [100%]
============================== 66 passed in 0.84s ==============================
 Test Files  67 passed (67)
      Tests  2814 passed (2814)
  62 skipped
  1342 passed (5.4m)
      Tests  7 passed (7)
gpellicciotta-support.webapp-0.5.2-pre.tgz
exit code: 0
```

### Screenshots
`wireframe-{place}-{width}-{theme}.png` in this directory, 72 files.
Places: switcher, sessions, sorted, bottom, reader, raw-reader, tooltip, log, pending, failed, task, task-reader.
The review page shows them all, beside the round 3 and round 4 wireframes live.
