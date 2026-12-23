## Walkthrough & Validation
Round 6 is still phase 1: the wireframe, the guide rule, and the review page for design approval.
Phase 2 library changes wait for the human's approval of [review.html](review.html) entries W1 to W12.
Round 6 commits were verified at `cabb626`; the work loop then rebased them onto `main` at `cde3ce8`, ending at `43ca2eb`.
The round 6 agent review reran lint, unit, pytest and wireframe browser checks at `43ca2eb`, all passing; see [review-findings-6.md](review-findings-6.md).

### Round 6 checks: failing first
The updated `preview-large-text.cjs` on the round 5 wireframe (`541b83d`), exit code 1.
It ran from a scratch tree whose `docs/design/ui-wireframes.html` held the round 5 file:
```text
1280 text200 portal menu: Expected values to be strictly deep-equal:
390 text200 portal menu: Expected values to be strictly deep-equal:
390 text200 sort select fits: {"need":408,"room":203,"lines":1,"wrapped":false}
320 text200 portal menu: Expected values to be strictly deep-equal:
320 text200 dates whole: Expected values to be strictly deep-equal:
320 text200 sort select fits: {"need":408,"room":137,"lines":1,"wrapped":false}
390 spacing portal menu: Expected values to be strictly deep-equal:
390 spacing sort select fits: {"need":278.203125,"room":270,"lines":1,"wrapped":false}
320 spacing portal menu: Expected values to be strictly deep-equal:
320 spacing sort select fits: {"need":278.203125,"room":217,"lines":1,"wrapped":false}
exit code: 1
```

The updated `preview.cjs` on the same round 5 wireframe, exit code 1, at its first hard assertion:
```text
locator.getAttribute: Timeout 30000ms exceeded.
  - waiting for locator('#wf-actions-menu').getByRole('menuitemcheckbox', { name: 'Live' })
exit code: 1
```

Main's wireframe escape probes, before the round 6 fixes, failed at 320 px with 200% text and text spacing:
```text
  4 failed
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:100:9 › keeps every screen's text inside its boxes at 320 px with 200% text and text spacing
    [desktop-dark] › tests/e2e/ui-wireframes.spec.js:100:9 › keeps every screen's text inside its boxes at 320 px with 200% text and text spacing
    [mobile-light] › tests/e2e/ui-wireframes.spec.js:100:9 › keeps every screen's text inside its boxes at 320 px with 200% text and text spacing
    [mobile-dark] › tests/e2e/ui-wireframes.spec.js:100:9 › keeps every screen's text inside its boxes at 320 px with 200% text and text spacing
  52 passed (18.7s)
```
The escapes were the intro paragraph's `modernize.server`, and the Realm option "Reader, read-only".

### Large text: passing
`node preview-large-text.cjs` at `cabb626`, exit code 0.
It now also runs T0382's `escapingText` in every place and open menu, checks card dates and the Sort by select, and expects Publish in the menu:
```text
1280 text200 done
390 text200 done
320 text200 done
390 spacing done
320 spacing done
320 text200 sessions actions: button x 71.0-159.0, bottom 200.9; menu x 4.0-292.0, top 204.9
320 text200 log actions: button x 71.0-159.0, bottom 200.9; menu x 4.0-292.0, top 204.9
320 text200 task actions: button x 71.0-159.0, bottom 200.9; menu x 4.0-292.0, top 204.9
320 text200 portal actions: button x 71.0-159.0, bottom 200.9; menu x 4.0-292.0, top 204.9
all large-text checks passed
exit code: 0
```

### Wireframe preview at 100% text
`node preview.cjs` at `cabb626`, exit code 0, at 1280, 390 and 320 px, light and dark.
It now asserts the Live twin, Delete task last after a separator, Publish in the menu, and Publish at the bar's end edge:
```text
1280 light passed
1280 dark passed
390 light passed
390 dark passed
320 light passed
320 dark passed
320 light sessions actions: button 4.9375-48.9375 x 195-239; menu 52.9375-159.9375 x 47-239; first frame 52.9375
320 light log actions: button 4.9375-48.9375 x 195-239; menu 52.9375-362.9375 x 23-239; first frame 52.9375
320 light task actions: button 4.9375-48.9375 x 195-239; menu 52.9375-331.9375 x 47-239; first frame 52.9375
exit code: 0
```

### Wireframe tests
`npx playwright test tests/e2e/ui-wireframes.spec.js` at `cabb626` failed one test twice under a load average of 45:
```text
    Error: page.waitForLoadState: Test timeout of 120000ms exceeded.
    Error Context: test-results/ui-wireframes-shows-every-screen-in-the-dark-theme-over-file-mobile-dark/error-context.md
  1 failed
  55 passed (2.5m)
```
Run alone, the same test passed every time, and it passed inside the project check below:
```text
$ npx playwright test tests/e2e/ui-wireframes.spec.js -g "dark theme over file" --repeat-each 3
  12 passed (9.1s)
```

### Project checks
`python scripts/devops.py check` at `cabb626`, exit code 0:
```text
Command: {{worktree}}/.venv/bin/lint-markdown check --offline
Process ID: 1838958
All 29 markdown files passed linting.
Command: {{worktree}}/.venv/bin/python -m ruff check scripts tests
Process ID: 1839139
All checks passed!
Command: {{worktree}}/.venv/bin/python -m ruff format --check scripts tests
Process ID: 1839168
Command: {{node-bin}}/npm run lint
Process ID: 1839202
Command: {{worktree}}/.venv/bin/python -m pytest
Process ID: 1840560
============================== 68 passed in 0.93s ==============================
Command: {{node-bin}}/npm test
Process ID: 1841002
 Test Files  70 passed (70)
      Tests  2837 passed (2837)
Command: {{node-bin}}/npm run test:slow
Process ID: 1843841
  1534 passed (7.8m)
Command: {{node-bin}}/npm run test:integration
Process ID: 2005219
 Test Files  3 passed (3)
      Tests  7 passed (7)
Command: {{node-bin}}/npm pack --dry-run
Process ID: 2022179
npm notice filename: gpellicciotta-support.webapp-0.5.2-pre.tgz
exit code: 0
```

### Screenshots
- `wireframe-{place}-{width}-{theme}.png`: 90 files from `preview.cjs`, retaken at `cabb626`.
- `wireframe-{mode}-{place}-{width}.png`: 65 files from `preview-large-text.cjs`, retaken at `cabb626`.
- `wireframe-r6-cards-320.png`, `wireframe-r6-cards-390.png`: phone cards and the Sort by select.
- `wireframe-r6-bar-320.png`, `wireframe-r6-bar-390.png`: the action bar with Publish at its end edge.
- The review page shows them all, beside the round 5 wireframe, [wireframe-r5.html](wireframe-r5.html), live.
