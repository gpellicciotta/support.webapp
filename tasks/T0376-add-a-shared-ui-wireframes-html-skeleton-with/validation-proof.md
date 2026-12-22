## Walkthrough & Validation

### Key Changes
- `docs/design/ui-wireframes.html`: header, one theme and start-state control, screen index, and four empty screen sections.
- Each screen owns one head `<style data-screen>` block and one scoped script in its section, so edits never touch.
- The file's top comment documents the id and class prefix convention and the shared `window.wireframe` helpers.
- `docs/index.md` links the page; `CHANGELOG.md` has one Docs line.

### Red Phase: Unit Tests Before the Page
Command: `npx vitest run tests/unit/ui-wireframes.test.js` (exit code 1)

```text
 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0376-add-a-shared-ui-wireframes-html-skeleton-with
 ❯ tests/unit/ui-wireframes.test.js (14 tests | 9 failed) 52ms
   ❯ ui-wireframes.html (14)
     × exists as a static page under docs/design 7ms
     × documents the screen convention at the top of the file 1ms
     × links the real stylesheet by relative path and loads no external resources 3ms
     × has a header and one theme and one start-state control 2ms
     × lists every screen in the index and gives each a titled section 2ms
     × prefixes every id and wf- class inside a screen with its section name 1ms
     × gives each screen one style block, whose selectors stay within the screen 1ms
     × gives each screen one script, which declares no top-level name and queries only its section 0ms
     × is linked from the documentation index 5ms
[... detailed failure output omitted ...]
 Test Files  1 failed (1)
      Tests  9 failed | 5 passed (14)
```

### Red Phase: Browser Tests Before the Page
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --project=desktop-light --reporter=line` (exit code 1)

```text
    Error: page.goto: net::ERR_FILE_NOT_FOUND at file:///mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0376-add-a-shared-ui-wireframes-html-skeleton-with/docs/design/ui-wireframes.html?theme=light
[... detailed failure output omitted ...]
  8 failed
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:59:9 › shows every screen in the light theme over file 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:59:9 › shows every screen in the dark theme over file 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:59:9 › shows every screen in the light theme over http 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:59:9 › shows every screen in the dark theme over http 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:81:1 › switches the theme in place and keeps it in the address 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:93:1 › follows the system theme without a theme parameter 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:102:1 › reloads into the chosen start state and keeps the screen anchor 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:118:1 › scopes the shared screen helpers to one section 
```

### Green Phase: Unit Tests
Command: `npx vitest run tests/unit/ui-wireframes.test.js` (exit code 0)

```text
 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0376-add-a-shared-ui-wireframes-html-skeleton-with
 Test Files  1 passed (1)
      Tests  14 passed (14)
   Start at  19:50:52
   Duration  566ms (import 76%, tests 20%, transform 3%, worker 1%)
```

### Green Phase: Browser Tests, All Four Projects
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line` (exit code 0)

```text
[... 29 progress lines omitted ...]
[30/32] [mobile-dark] › tests/e2e/ui-wireframes.spec.js:106:1 › reloads into the chosen start state and keeps the screen anchor
[31/32] [mobile-dark] › tests/e2e/ui-wireframes.spec.js:97:1 › follows the system theme without a theme parameter
[32/32] [mobile-dark] › tests/e2e/ui-wireframes.spec.js:122:1 › scopes the shared screen helpers to one section
  32 passed (6.1s)
```

### Full Check
Command: `python scripts/devops.py check` (exit code 1)

The eight failures are the pre-existing `button-alignment.spec.js` failures tracked by T0373.
Commit `97810f0` on `main` added a second `.form` to the gallery `#form` section, so the strict locator `#form .form` matches two forms.
This task changes no file under `src/` and not that spec.

```text
All 29 markdown files passed linting.
All checks passed!
9 files already formatted
> eslint .
============================== 66 passed in 0.65s ==============================
 Test Files  66 passed (66)
      Tests  2759 passed (2759)
    Error: locator.boundingBox: Error: strict mode violation: locator('#form .form') resolved to 2 elements:
        1) <form class="form" data-form="" novalidate="" aria-labelledby="form-title">…</form> aka getByRole('form', { name: 'Form', exact: true })
        2) <form class="form form--columns" aria-labelledby="form-columns-title">…</form> aka getByRole('form', { name: 'Column form' })
[... remaining failure details omitted ...]
  8 failed
    [desktop-light] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [desktop-light] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
    [desktop-dark] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [desktop-dark] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
    [mobile-light] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [mobile-light] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
    [mobile-dark] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [mobile-dark] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
  60 skipped
  1236 passed (4.8m)
**[ERROR]** Finished devops check in 296.3s with status: failed
```

### Merge Simulation of the Four Screen Tasks
A scratch script, kept outside the repository, committed the skeleton to a temporary Git repository.
It then made four branches, each adding styles, markup, and a script with `const theme` to one screen only, and merged all four.

Command: `python -I /tmp/t0376-scripts/merge-sim.py docs/design/ui-wireframes.html /tmp/t0376-merged.html` (exit code 0)

```text
wf-table merged
wf-list-map merged
wf-actions-menu merged
wf-steady-refresh merged
conflict markers: 0 | screens filled: 4 | placeholders left: 0
```

### Screenshots
Before: opening the page path in an export of the base commit failed with `net::ERR_FILE_NOT_FOUND`, leaving a blank tab.

- [Before, desktop, from a file](before-desktop-light-file.png)

- [Desktop, light theme, over http](after-desktop-light-http.png)
- [Phone, dark theme, over http](after-mobile-dark-http.png)
- [Desktop, dark theme, from a file](after-desktop-dark-file.png)
- [Phone, light theme, from a file](after-mobile-light-file.png)
