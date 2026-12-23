## Walkthrough & Validation
Phase 1 (round 6 wireframe, guide rule, and review page) was approved on 2026-12-23 at `43ca2eb`; see [review-findings-6.md](review-findings-6.md) and [review.html](review.html).
Phase 2 implemented menu anchoring, `attachMenus`, `downloadAction`, focusable disabled menu items, the screen action bar's Actions menu, toast file-name wrapping, demos, docs, ADRs, and tests in commits `c61e046` through `cc2c536`.

### Phase 2 lint and fast suites at `cc2c536`
`python scripts/devops.py lint && python scripts/devops.py tests`, exit code 0:
```text
Command: {{worktree}}/.venv/bin/lint-markdown check --offline
Process ID: 572149
All 29 markdown files passed linting.
Command: {{worktree}}/.venv/bin/python -m ruff check scripts tests
Process ID: 572917
All checks passed!
Command: {{worktree}}/.venv/bin/python -m ruff format --check scripts tests
Process ID: 572981
10 files already formatted
Command: {{node-bin}}/npm run lint
Process ID: 573028
> @gpellicciotta/support.webapp@0.7.0-pre lint
> eslint .
Command: {{worktree}}/.venv/bin/python -m pytest
Process ID: 576492
[... 11 lines omitted ...]
============================== 68 passed in 1.82s ==============================
Command: {{node-bin}}/npm test
Process ID: 577841
> @gpellicciotta/support.webapp@0.7.0-pre test
> vitest run
 RUN  v5.1.0 {{worktree}}
 Test Files  70 passed (70)
      Tests  2872 passed (2872)
   Start at  15:58:54
   Duration  15.97s (environment 41%, import 27%, tests 27%, transform 3%, worker 1%)
```

### Phase 2 affected Playwright browser checks at `cc2c536`
`npx playwright test tests/e2e/menu.spec.js tests/e2e/screen-action-bar.spec.js tests/e2e/action-registry.spec.js tests/e2e/view-router.spec.js tests/e2e/file-download.spec.js tests/e2e/popover.spec.js tests/e2e/toast.spec.js tests/e2e/account-menu.spec.js tests/e2e/button-alignment.spec.js tests/e2e/shell.spec.js tests/e2e/shell-additions.spec.js tests/e2e/ui-wireframes.spec.js tests/e2e/word-wrap.spec.js tests/e2e/verify-ui.spec.js tests/e2e/smoke.spec.js`, exit code 0:
```text
Running 696 tests using 2 workers
[... 694 lines omitted ...]
  ✓  695 …eeps its text inside at 320 px with 200% text and text spacing (910ms)
  ✓  696 …ec.js:357:1 › hidden inbox and release-notes chips stay hidden (942ms)
  34 skipped
  662 passed (12.6m)
```

### Phase 2 integration tests and package dry run at `cc2c536`
`npm run test:integration`, exit code 0:
```text
> @gpellicciotta/support.webapp@0.7.0-pre test:integration
> vitest run --config vitest.integration.config.js

 RUN  v5.1.0 {{worktree}}

 Test Files  3 passed (3)
      Tests  7 passed (7)
   Start at  15:59:29
   Duration  63.47s (tests 100%)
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
npm notice shasum: 9e4085be9e08e878f7ba8d3bf8a63fc1acbe15c8
npm notice total files: 146
gpellicciotta-support.webapp-0.7.0-pre.tgz
```

### Phase 2 side-by-side wireframe vs. portal check at `cc2c536`
`node {{companion-dir}}/side-by-side.cjs`, exit code 0:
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
- Phase 2 side-by-side wireframe vs. running `shell-portal.html` captures at `cc2c536`:
  - [phase-2-portal-1280-light.png](phase-2-portal-1280-light.png), [phase-2-portal-1280-dark.png](phase-2-portal-1280-dark.png)
  - [phase-2-portal-390-light.png](phase-2-portal-390-light.png), [phase-2-portal-390-dark.png](phase-2-portal-390-dark.png)
  - [phase-2-portal-320-light.png](phase-2-portal-320-light.png), [phase-2-portal-320-dark.png](phase-2-portal-320-dark.png)
- Wireframe captures: `wireframe-{place}-{width}-{theme}.png` and `wireframe-{mode}-{place}-{width}.png`, linked from [review.html](review.html).
