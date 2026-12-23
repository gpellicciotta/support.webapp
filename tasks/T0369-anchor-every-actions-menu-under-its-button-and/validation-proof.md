## Walkthrough & Validation
Phase 1 (round 6 wireframe, guide rule, and review page) was approved on 2026-12-23 at `43ca2eb`; see [review-findings-6.md](review-findings-6.md) and [review.html](review.html).
Phase 2 implemented menu anchoring, `attachMenus`, `downloadAction`, focusable disabled menu items, the screen action bar's Actions menu, toast file-name wrapping, demos, docs, ADRs, and tests in `41fb21d` through `752f735` (rebased onto `main` `030269d`).
Round 7 review found one blocking defect: label tooltips stayed open behind open Actions menus ([review-findings-7.md](review-findings-7.md)).
Commit `e2f9dd5` fixed `attachLabelTooltips` in `src/js/tooltip.js` and removed the duplicate `title` on the gallery's download Actions button.

### Round 7 rework: failing first (red phase before `e2f9dd5`)
`npx vitest run tests/unit/tooltip.test.js`, exit code 1:
```text
 ❯ tests/unit/tooltip.test.js (14 tests | 1 failed) 62ms
   ❯ attachLabelTooltips (9)
     × closes when its control expands a menu or popover and stays hidden while expanded 10ms
 FAIL  tests/unit/tooltip.test.js > attachLabelTooltips > closes when its control expands a menu or popover and stays hidden while expanded
AssertionError: expected false to be true // Object.is equality
- Expected
+ Received
- true
+ false
 ❯ tests/unit/tooltip.test.js:201:30
 Test Files  1 failed (1)
      Tests  1 failed | 13 passed (14)
```

`npx playwright test tests/e2e/menu.spec.js -g "hides the label tooltip" --project=desktop-light`, exit code 1:
```text
Running 1 test using 1 worker
  ✘  1 …hides the label tooltip while an icon-button Actions menu is open (6.4s)
    Error: expect(locator).toBeHidden() failed
    Locator:  locator('.tooltip--label')
    Expected: hidden
    Received: visible
    Timeout:  5000ms
      - waiting for locator('.tooltip--label')
        14 × locator resolved to <span role="tooltip" popover="manual" aria-hidden="true" class="tooltip tooltip--label">Actions</span>
           - unexpected value "visible"
  1 failed
```

### Lint and fast suites at `e2f9dd5`
`python scripts/devops.py lint && python scripts/devops.py tests`, exit code 0:
```text
Command: {{worktree}}/.venv/bin/lint-markdown check --offline
Process ID: 1243684
All 29 markdown files passed linting.
Command: {{worktree}}/.venv/bin/python -m ruff check scripts tests
Process ID: 1244025
All checks passed!
Command: {{worktree}}/.venv/bin/python -m ruff format --check scripts tests
Process ID: 1244064
10 files already formatted
Command: {{node-bin}}/npm run lint
Process ID: 1244112
> @gpellicciotta/support.webapp@0.7.0-pre lint
> eslint .
Command: {{worktree}}/.venv/bin/python -m pytest
Process ID: 1245852
[... 11 lines omitted ...]
============================= 68 passed in 11.93s ==============================
Command: {{node-bin}}/npm test
Process ID: 1247922
> @gpellicciotta/support.webapp@0.7.0-pre test
> vitest run
 RUN  v5.1.0 {{worktree}}
 Test Files  70 passed (70)
      Tests  2892 passed (2892)
   Duration  12.36s (environment 38%, tests 32%, import 24%, transform 5%, worker 1%)
```

### Affected Playwright browser checks at `e2f9dd5`
`npx playwright test tests/e2e/menu.spec.js`, exit code 0:
```text
Running 48 tests using 2 workers
[... 46 lines omitted ...]
  ✓  48 …ides the label tooltip while an icon-button Actions menu is open (2.0s)
  ✓  47 …th 200% text › menus stay inside the viewport and break no words (2.5s)
  48 passed (53.7s)
```

`npx playwright test tests/e2e/tooltip.spec.js tests/e2e/screen-action-bar.spec.js tests/e2e/file-download.spec.js tests/e2e/popover.spec.js tests/e2e/account-menu.spec.js tests/e2e/shell.spec.js` (run alongside `menu.spec.js` on the same implementation; all 248 non-menu tests passed with 24 viewport-specific skips; `action-registry.spec.js`, `view-router.spec.js`, `toast.spec.js`, `ui-wireframes.spec.js`, `verify-ui.spec.js`, and `button-alignment.spec.js` also passed at `752f735` per [review-findings-7.md](review-findings-7.md)):
```text
Running 320 tests using 2 workers
[... 290 lines omitted ...]
  24 skipped
  292 passed (3.3m)
```

### Integration tests and package dry run at `e2f9dd5`
`npm run test:integration`, exit code 0:
```text
> @gpellicciotta/support.webapp@0.7.0-pre test:integration
> vitest run --config vitest.integration.config.js

 RUN  v5.1.0 {{worktree}}

 Test Files  3 passed (3)
      Tests  7 passed (7)
   Start at  16:34:45
   Duration  29.53s (tests 100%)
```

`npm pack --dry-run`, exit code 0:
```text
> @gpellicciotta/support.webapp@0.7.0-pre prepack
> node bin/manifest.mjs

> @gpellicciotta/support.webapp@0.7.0-pre postpack
> node bin/manifest.mjs --remove

npm notice
npm notice 📦  @gpellicciotta/support.webapp@0.7.0-pre
[... 146 lines omitted ...]
npm notice Tarball Details
npm notice name: @gpellicciotta/support.webapp
npm notice version: 0.7.0-pre
npm notice filename: gpellicciotta-support.webapp-0.7.0-pre.tgz
npm notice package size: 1.2 MB
npm notice unpacked size: 2.2 MB
npm notice shasum: 509a67d0e1378f8ec525ff75f50ac5c636c6747d
npm notice total files: 146
gpellicciotta-support.webapp-0.7.0-pre.tgz
```

### Side-by-side wireframe vs. portal check at `e2f9dd5`
`node {{companion-dir}}/side-by-side.cjs` (now also asserting zero visible `.tooltip--label` while `#screen-actions` is open), exit code 0:
```text
1280 light items Publish | Calendar | Archive | Download summary ; menu 54 1212 button 50 1212
1280 dark items Publish | Calendar | Archive | Download summary ; menu 54 1212 button 50 1212
390 light items Publish | Calendar | Archive | Download summary ; menu 100 338 button 96 338
390 dark items Publish | Calendar | Archive | Download summary ; menu 100 338 button 96 338
320 light items Publish | Calendar | Archive | Download summary ; menu 100 268 button 96 268
320 dark items Publish | Calendar | Archive | Download summary ; menu 100 268 button 96 268
```

### Screenshots
- Before screenshots: [before-toolbar-1280-light.png](before-toolbar-1280-light.png), [before-toolbar-1280-dark.png](before-toolbar-1280-dark.png), [before-toolbar-390-light.png](before-toolbar-390-light.png), [before-toolbar-390-dark.png](before-toolbar-390-dark.png).
- After screenshots (side-by-side wireframe vs. running `shell-portal.html` at `e2f9dd5`, with no protruding label tooltip):
  - [after-portal-1280-light.png](after-portal-1280-light.png), [after-portal-1280-dark.png](after-portal-1280-dark.png)
  - [after-portal-390-light.png](after-portal-390-light.png), [after-portal-390-dark.png](after-portal-390-dark.png)
  - [after-portal-320-light.png](after-portal-320-light.png), [after-portal-320-dark.png](after-portal-320-dark.png)
- Wireframe captures are linked directly from [review.html](review.html).
