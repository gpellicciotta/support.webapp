## Walkthrough & Validation
Round 5 is phase 1: the wireframe, the guide rule, and the review page for design approval.
Phase 2 library changes wait for the human's approval of [review.html](review.html) entries W1 to W14.
Wireframe commits: `a25f309` and `751d4cf`.

### Large text: failing first
`node preview-large-text.cjs` on the round 4 wireframe at `55353c5`, before the rework, exit code 1.
It checks 200% text at 1280, 390 and 320 px, and WCAG text spacing at 390 and 320 px:
```text
1280 text200 portal: no such place
1280 text200 action bar: not drawn
1280 text200 tooltip follows scroll: {"before":{"tip":{"x":98,"y":423.875,"width":339,"height":76,"top":423.87
1280 text200 tooltip hoverable: Expected values to be strictly equal:
390 text200 switcher: name shown whole: {"button":68,"name":0,"nameText":60,"target":88}
390 text200 switcher menu: {"id":"wf-actions-menu-projects","menu":{"x":4,"y":100.875,"width":384,"height":282
390 text200 sessions actions: sessions 4 px inside: {"id":"wf-actions-menu-actions","menu":{"x":4,"y":100.875,
390 text200 sessions actions inside: Expected values to be strictly deep-equal:
390 text200 log breaks: Expected values to be strictly deep-equal:
390 text200 log actions: log 4 px inside: {"id":"wf-actions-menu-actions","menu":{"x":4,"y":100.875,"width":38
390 text200 log actions inside: Expected values to be strictly deep-equal:
390 text200 log actions breaks: Expected values to be strictly deep-equal:
390 text200 task breaks: Expected values to be strictly deep-equal:
390 text200 task actions: task 4 px inside: {"id":"wf-actions-menu-actions","menu":{"x":4,"y":100.875,"width":
390 text200 task actions inside: Expected values to be strictly deep-equal:
390 text200 task actions breaks: Expected values to be strictly deep-equal:
390 text200 portal: no such place
390 text200 add log overlap: Expected values to be strictly equal:
390 text200 action bar: not drawn
390 text200 tooltip follows scroll: {"before":{"tip":{"x":47,"y":420.875,"width":339,"height":76,"top":420.875
390 text200 tooltip hoverable: Expected values to be strictly equal:
390 text200 toast inside: Expected values to be strictly deep-equal:
390 text200 toast breaks: Expected values to be strictly deep-equal:
320 text200 switcher: name shown whole: {"button":32,"name":0,"nameText":60,"target":88}
320 text200 switcher menu: {"id":"wf-actions-menu-projects","menu":{"x":4,"y":100.875,"width":384,"height":282
320 text200 switcher menu breaks: Expected values to be strictly deep-equal:
320 text200 sessions breaks: Expected values to be strictly deep-equal:
320 text200 sessions page scroll: page scrolls by 17 px
320 text200 sessions actions: sessions 4 px inside: {"id":"wf-actions-menu-actions","menu":{"x":4,"y":100.875,
320 text200 sessions actions inside: Expected values to be strictly deep-equal:
[... 30 lines omitted ...]
exit 1
```

### Large text: passing
`node preview-large-text.cjs` at `751d4cf`, exit code 0; menu rows at 320 px with 200% text:
```text
1280 text200 done
390 text200 done
320 text200 done
390 spacing done
320 spacing done
320 text200 sessions actions: button x 71.0-159.0, bottom 200.9; menu x 4.0-316.0, top 204.9
320 text200 log actions: button x 71.0-159.0, bottom 200.9; menu x 4.0-316.0, top 204.9
320 text200 task actions: button x 71.0-159.0, bottom 200.9; menu x 4.0-316.0, top 204.9
320 text200 portal actions: button x 71.0-159.0, bottom 200.9; menu x 4.0-316.0, top 204.9
all large-text checks passed
exit code: 0
```

### Wireframe preview at 100% text
`node preview.cjs` at `751d4cf` opens every menu, popover and tooltip at 1280, 390 and 320 px, light and dark.
It now also asserts T0367's three-state sorting, Sessions' Refresh and Download CSV, and the Portal action bar:
```text
1280 light passed
1280 dark passed
390 light passed
390 dark passed
320 light passed
320 dark passed
390 light passed
320 light passed
390 light switcher: button 4.9375-48.9375 x 29-101; menu 52.9375-194.9375 x 29-221; first frame 52.9375
390 light sessions actions: button 4.9375-48.9375 x 265-309; menu 52.9375-159.9375 x 117-309; first frame 52.9375
390 light bottom row: button 676.4375-720.4375 x 317.3125-361.3125; menu 477.4375-672.4375 x 173.3125-361.3125; first frame 477.4375
390 light log actions: button 4.9375-48.9375 x 265-309; menu 52.9375-318.9375 x 117-309; first frame 52.9375
390 light task actions: button 4.9375-48.9375 x 265-309; menu 52.9375-297.9375 x 117-309; first frame 52.9375
320 light switcher: button 4.9375-48.9375 x 29-101; menu 52.9375-194.9375 x 29-221; first frame 52.9375
320 light sessions actions: button 4.9375-48.9375 x 195-239; menu 52.9375-159.9375 x 47-239; first frame 52.9375
320 light bottom row: button 676.4375-720.4375 x 249.40625-293.40625; menu 477.4375-672.4375 x 105.40625-293.40625; first frame 477.4375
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
  32 passed (8.2s)
```

### Project checks
`python scripts/devops.py check` at `751d4cf`:
```text
Command: /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0369-anchor-every-actions-menu-under-its-button-and/.venv/bin/lint-markdown check --offline
Process ID: 4004816
All 29 markdown files passed linting.
Command: /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0369-anchor-every-actions-menu-under-its-button-and/.venv/bin/python -m ruff check scripts tests
Process ID: 4005070
All checks passed!
Command: /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0369-anchor-every-actions-menu-under-its-button-and/.venv/bin/python -m ruff format --check scripts tests
Process ID: 4005095
Command: /home/dev/.local/state/fnm_multishells/2476971_1797974719103/bin/npm run lint
Process ID: 4005126
Command: /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0369-anchor-every-actions-menu-under-its-button-and/.venv/bin/python -m pytest
Process ID: 4007433
============================== 66 passed in 0.73s ==============================
Command: /home/dev/.local/state/fnm_multishells/2476971_1797974719103/bin/npm test
Process ID: 4008358
 Test Files  67 passed (67)
      Tests  2814 passed (2814)
Command: /home/dev/.local/state/fnm_multishells/2476971_1797974719103/bin/npm run test:slow
Process ID: 4010723
  1342 passed (5.6m)
Command: /home/dev/.local/state/fnm_multishells/2476971_1797974719103/bin/npm run test:integration
Process ID: 4186554
 Test Files  3 passed (3)
      Tests  7 passed (7)
Command: /home/dev/.local/state/fnm_multishells/2476971_1797974719103/bin/npm pack --dry-run
Process ID: 4219
npm notice filename: gpellicciotta-support.webapp-0.5.2-pre.tgz
gpellicciotta-support.webapp-0.5.2-pre.tgz
exit code: 0
```

### Screenshots
- `wireframe-{place}-{width}-{theme}.png`: 90 files from `preview.cjs`, now with portal, portal-actions and portal-notes.
- `wireframe-{mode}-{place}-{width}.png`: 65 files from `preview-large-text.cjs`, with 200% text or text spacing.
- The review page shows them all, beside the round 4 and round 5 wireframes live.
