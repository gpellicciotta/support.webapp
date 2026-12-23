## Walkthrough & Validation

### Summary of Changes
- Updated `docs/specs/visual-style-guide.md` under `#### Actions menu` to remove `Load more` from Actions examples and require paging controls below the list or table they page, never in the Actions menu.
- Updated `#wf-actions-menu` in `docs/design/ui-wireframes.html` to remove `Load earlier` and `Load more` from the Log page and Task log tab Actions menus, place them as end-aligned `.button` controls below each list with visible `aria-describedby` hints and `aria-disabled="true"` for disabled states, and update the screen intro.
- Added an integration test in `tests/e2e/ui-wireframes.spec.js` covering every Actions menu across places and realms, Log page paging buttons and live/last-page disabled hints, Task log tab `Load earlier`, and 320 px 200% text spacing checks.
- Recorded the entry in `CHANGELOG.md` under `## v0.7.0-pre`.

### Screenshots
- Before (Log page): [before-log-desktop.png](before-log-desktop.png)
- After (Log page): [after-log-desktop.png](after-log-desktop.png)
- Before (Task log tab): [before-task-desktop.png](before-task-desktop.png)
- After (Task log tab with menu open): [after-task-desktop.png](after-task-desktop.png)
- After (Task log tab menu closed): [after-task-closed-desktop.png](after-task-closed-desktop.png)
- After (Log page dark theme, Live on): [after-log-dark-live.png](after-log-dark-live.png)
- After (Log page 390 px mobile): [after-log-mobile.png](after-log-mobile.png)

### Red-Phase Proof (Failing Test Before Implementation)
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js -g "keeps Load earlier and Load more"` (exit code: 1)

```text
Running 4 tests using 2 workers

  1) [desktop-light] › tests/e2e/ui-wireframes.spec.js:313:1 › keeps Load earlier and Load more out of every Actions menu and below the lists they page 

    Error: operator:log: Actions

    expect(received).toEqual(expected) // deep equality

    - Expected  - 1
    + Received  + 3

    - Array []
    + Array [
    +   "Load earlier",
    + ]
[... 112 lines omitted ...]
  4 failed
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:313:1 › keeps Load earlier and Load more out of every Actions menu and below the lists they page 
    [desktop-dark] › tests/e2e/ui-wireframes.spec.js:313:1 › keeps Load earlier and Load more out of every Actions menu and below the lists they page 
    [mobile-light] › tests/e2e/ui-wireframes.spec.js:313:1 › keeps Load earlier and Load more out of every Actions menu and below the lists they page 
    [mobile-dark] › tests/e2e/ui-wireframes.spec.js:313:1 › keeps Load earlier and Load more out of every Actions menu and below the lists they page 
```

### Green-Phase Verification
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js` (exit code: 0)

```text
Running 80 tests using 2 workers
[... 72 lines omitted ...]
  ✓  74 …169:1 › switches the theme in place and keeps it in the address (273ms)     75 …ames.spec.js:185:1 › follows the system theme without a theme parameter
  ✓  75 …c.js:185:1 › follows the system theme without a theme parameter (390ms)     76 …194:1 › reloads into the chosen start state and keeps the screen anchor
  ✓  76 …reloads into the chosen start state and keeps the screen anchor (494ms)     77 …eframes.spec.js:210:1 › scopes the shared screen helpers to one section
  ✓  77 …spec.js:210:1 › scopes the shared screen helpers to one section (214ms)     78 … › draws the Actions menu more icon as vertical dots matching icon-more
  ✓  78 … the Actions menu more icon as vertical dots matching icon-more (257ms)     79 ….spec.js:276:1 › offers no Refresh item in any Actions menu on the page
  ✓  79 …s:276:1 › offers no Refresh item in any Actions menu on the page (3.1s)     80 …r and Load more out of every Actions menu and below the lists they page
  ✓  80 …oad more out of every Actions menu and below the lists they page (6.2s)
  80 passed (56.0s)
```

Command: `npm test && npx eslint . && lint-markdown check docs/specs/visual-style-guide.md` (exit code: 0)

```text
> @gpellicciotta/support.webapp@0.7.0-pre test
> vitest run


 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0396-put-load-earlier-and-load-more-below-the


 Test Files  70 passed (70)
      Tests  2896 passed (2896)
   Start at  21:43:49
   Duration  4.34s (environment 33%, tests 27%, transform 21%, import 19%, worker 1%)

    Isolate  70 workers spawned · ~286ms startup each (spawn + environment, per file)
             at least ~1.53s faster with isolate: false — reuses workers across files instead of one per file

All 1 markdown files passed linting.
```
