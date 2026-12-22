## Walkthrough & Validation
Phase 1, round 3: the screen moved into the shared wireframe page and answers findings N1 to N14; the library is unchanged.
Review it in [review.html](review.html).
The visual style guide's Actions-menu rule now defines actions and view options and asks a reason for each visible control.

### Wireframe preview
Command: `node {{companion-dir}}/preview.cjs`, run from the task worktree.
At 1280, 390 and 320 px, light and dark, it opens every menu in every place and checks each against its button.
It checks the 4 px gap, the aligned edge, viewport clearance, and the first animation frame.
It walks disabled items by keyboard and drives fast, slow, and failed downloads, a reader realm, and a 150 px window.

```text
1280 light passed
1280 dark passed
390 light passed
390 dark passed
320 light passed
320 dark passed
1280 light switcher: button 4.9375-48.9375 x 69-141; menu 52.9375-194.9375 x 69-261; first frame 52.9375
1280 light sessions actions: button 4.9375-48.9375 x 1115-1159; menu 52.9375-219.9375 x 967-1159; first frame 52.9375
1280 light bottom row: button 676.4375-720.4375 x 1146-1190; menu 477.4375-672.4375 x 998-1190; first frame 477.4375
1280 light log actions: button 4.9375-48.9375 x 1115-1159; menu 52.9375-318.9375 x 967-1159; first frame 52.9375
1280 light task actions: button 4.9375-48.9375 x 1115-1159; menu 52.9375-297.9375 x 967-1159; first frame 52.9375
1280 dark switcher: button 4.9375-48.9375 x 69-141; menu 52.9375-194.9375 x 69-261; first frame 52.9375
1280 dark sessions actions: button 4.9375-48.9375 x 1115-1159; menu 52.9375-219.9375 x 967-1159; first frame 52.9375
1280 dark bottom row: button 676.4375-720.4375 x 1146-1190; menu 477.4375-672.4375 x 998-1190; first frame 477.4375
1280 dark log actions: button 4.9375-48.9375 x 1115-1159; menu 52.9375-318.9375 x 967-1159; first frame 52.9375
1280 dark task actions: button 4.9375-48.9375 x 1115-1159; menu 52.9375-297.9375 x 967-1159; first frame 52.9375
390 light switcher: button 4.9375-48.9375 x 29-101; menu 52.9375-194.9375 x 29-221; first frame 52.9375
390 light sessions actions: button 4.9375-48.9375 x 265-309; menu 52.9375-219.9375 x 117-309; first frame 52.9375
390 light bottom row: button 676.4375-720.4375 x 313-357; menu 477.4375-672.4375 x 169-357; first frame 477.4375
390 light log actions: button 4.9375-48.9375 x 265-309; menu 52.9375-318.9375 x 117-309; first frame 52.9375
390 light task actions: button 4.9375-48.9375 x 265-309; menu 52.9375-297.9375 x 117-309; first frame 52.9375
390 dark switcher: button 4.9375-48.9375 x 29-101; menu 52.9375-194.9375 x 29-221; first frame 52.9375
390 dark sessions actions: button 4.9375-48.9375 x 265-309; menu 52.9375-219.9375 x 117-309; first frame 52.9375
390 dark bottom row: button 676.4375-720.4375 x 313-357; menu 477.4375-672.4375 x 169-357; first frame 477.4375
390 dark log actions: button 4.9375-48.9375 x 265-309; menu 52.9375-318.9375 x 117-309; first frame 52.9375
390 dark task actions: button 4.9375-48.9375 x 265-309; menu 52.9375-297.9375 x 117-309; first frame 52.9375
320 light switcher: button 4.9375-48.9375 x 29-101; menu 52.9375-194.9375 x 29-221; first frame 52.9375
320 light sessions actions: button 4.9375-48.9375 x 195-239; menu 52.9375-219.9375 x 47-239; first frame 52.9375
320 light bottom row: button 676.4375-720.4375 x 243-287; menu 477.4375-672.4375 x 99-287; first frame 477.4375
320 light log actions: button 4.9375-48.9375 x 195-239; menu 52.9375-318.9375 x 47-239; first frame 52.9375
320 light task actions: button 4.9375-48.9375 x 195-239; menu 52.9375-297.9375 x 47-239; first frame 52.9375
320 dark switcher: button 4.9375-48.9375 x 29-101; menu 52.9375-194.9375 x 29-221; first frame 52.9375
320 dark sessions actions: button 4.9375-48.9375 x 195-239; menu 52.9375-219.9375 x 47-239; first frame 52.9375
320 dark bottom row: button 676.4375-720.4375 x 243-287; menu 477.4375-672.4375 x 99-287; first frame 477.4375
320 dark log actions: button 4.9375-48.9375 x 195-239; menu 52.9375-318.9375 x 47-239; first frame 52.9375
320 dark task actions: button 4.9375-48.9375 x 195-239; menu 52.9375-297.9375 x 47-239; first frame 52.9375
exit code: 0
```

### Project checks
Command: `.venv/bin/python scripts/devops.py check`
Exit code: 1, from the browser suite only.

```text
All 29 markdown files passed linting.
All checks passed!
9 files already formatted
============================== 66 passed in 0.66s ==============================
 Test Files  66 passed (66)
      Tests  2759 passed (2759)
  1235 passed (5.4m)
**[ERROR]** Finished devops check in 334.1s with status: failed
```

The 8 `button-alignment.spec.js` failures predate this task; backlog task T0373 tracks them.
The `admin-changelog.spec.js` failure on mobile-dark was one failed `icons.svg` request on the test server.

```text
  9 failed
    [desktop-light] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [desktop-light] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
    [desktop-dark] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [desktop-dark] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
    [mobile-light] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [mobile-light] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
    [mobile-dark] › tests/e2e/admin-changelog.spec.js:97:1 › admin changelog filters by version and text, persists across reload and back, and clears via keyboard 
    [mobile-dark] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [mobile-dark] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
[... failure details omitted ...]
  7) [mobile-dark] › tests/e2e/admin-changelog.spec.js:97:1 › admin changelog filters by version and text, persists across reload and back, and clears via keyboard 
    Error: expect(received).toEqual(expected) // deep equality
    - Expected  - 1
    + Received  + 3
    - Array []
    + Array [
    +   "request failed: http://127.0.0.1:45767/looks/neutral/icons.svg",
    + ]
```

Command: `npx playwright test tests/e2e/admin-changelog.spec.js --repeat-each 3`

```text
  ✓  60 [mobile-dark] › tests/e2e/admin-changelog.spec.js:156:5 › bright admin changelog screen renders without overflow or small targets (1.1s)

  60 passed (23.9s)
exit code: 0
```

### Screenshots
- Switcher: [1280 light](wireframe-switcher-1280-light.png), [320 dark](wireframe-switcher-320-dark.png).
- Sessions menu: [1280 dark](wireframe-sessions-1280-dark.png), [390 light](wireframe-sessions-390-light.png).
- Bottom row menu: [1280 light](wireframe-bottom-1280-light.png), [320 dark](wireframe-bottom-320-dark.png).
- Reader, disabled item focused: [1280 dark](wireframe-reader-1280-dark.png), [390 light](wireframe-reader-390-light.png).
- Log page menu: [390 light](wireframe-log-390-light.png), [1280 dark](wireframe-log-1280-dark.png).
- Pending downloads: [320 light](wireframe-pending-320-light.png), [1280 light](wireframe-pending-1280-light.png).
- Failed download: [1280 light](wireframe-failed-1280-light.png), [390 dark](wireframe-failed-390-dark.png).
- Task tab menu: [1280 light](wireframe-task-1280-light.png), [320 dark](wireframe-task-320-dark.png).
