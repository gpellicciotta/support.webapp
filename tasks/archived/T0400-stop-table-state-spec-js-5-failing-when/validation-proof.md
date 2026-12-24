## Walkthrough & Validation

### Root cause
Each table re-render in the admin console demo inserts icons that re-request `icons.svg`.
A request probe logged one `icons.svg` request per pager or filter change before the reload.
The last click's sprite request can still be in flight when `page.reload()` commits the new document.
Chromium then aborts it with `net::ERR_ABORTED`, and the spec's `requestfailed` listener records it.

### Change
- `tests/e2e/gallery-helpers.js`: `reloadPage(page, options)` marks the page as reloading while `page.reload` runs.
  `isReloadAbort(page, request)` is true only for `net::ERR_ABORTED` failures during that window.
- Reload specs with a `requestfailed` listener now use both: `table-state`, `admin-changelog`, `admin-logs`, `admin-system-events`, `theme-switch`.
- `table.spec.js` reloads in a test without a `requestfailed` listener; `data-loader.spec.js` only calls `loader.reload()`. Both are unchanged.
- `tests/e2e/reload-aborts.spec.js` reproduces the race deterministically.
  It reroutes one sprite request to a local server that never answers, then reloads.
  It also asserts the same `net::ERR_ABORTED` outside a reload is still a problem.

### Reproducing the flake (red)
`npx playwright test tests/e2e/table-state.spec.js:5 --repeat-each 20 --reporter=line` (exit code 0) did not reproduce on an idle machine:

```text
[... 80 progress lines omitted ...]
  40 skipped
  40 passed (1.0m)
```

The deterministic regression test was authored first, with the listener still recording every failure.
It then lived at `table-state.spec.js:86`, before it moved to `reload-aborts.spec.js`.
`npx playwright test tests/e2e/table-state.spec.js:86 --project desktop-light --reporter=line` (exit code 1):

```text
Running 1 test using 1 worker
[1/1] [desktop-light] › tests/e2e/table-state.spec.js:86:1 › a reload that aborts an in-flight icon sprite request is not a problem, but a failed sprite request is
  1) [desktop-light] › tests/e2e/table-state.spec.js:86:1 › a reload that aborts an in-flight icon sprite request is not a problem, but a failed sprite request is 
    Error: expect(received).toEqual(expected) // deep equality
    - Expected  - 1
    + Received  + 3
    - Array []
    + Array [
    +   "request failed: http://127.0.0.1:41969/icons.svg net::ERR_ABORTED",
    + ]
      105 |         await new Promise(resolve => stalled.close(resolve));
      106 |     }
    > 107 |     expect(problems).toEqual([]);
          |                      ^
  1 failed
```

Mutation check on the final test: `isReloadAbort` temporarily returned `false`, then was restored.
Same command (exit code 1):

```text
Running 1 test using 1 worker
  1) [desktop-light] › tests/e2e/table-state.spec.js:86:1 › a reload that aborts an in-flight icon sprite request is not a problem, but an abort outside a reload is 
    Error: expect(received).toEqual(expected) // deep equality
    - Array []
    + Array [
    +   "request failed: http://127.0.0.1:38601/icons.svg net::ERR_ABORTED",
    + ]
      112 |     expect(failures).toEqual(['net::ERR_ABORTED']);
    > 113 |     expect(problems).toEqual([]);
  1 failed
```

### Green
`npx playwright test tests/e2e/reload-aborts.spec.js --repeat-each 10 --reporter=line` (exit code 0):

```text
Running 40 tests using 2 workers
  20 skipped
  20 passed (26.5s)
```

Completion check: `npx playwright test tests/e2e/table-state.spec.js:5 --repeat-each 50 --reporter=line` (exit code 0).
Both desktop projects pass 50 of 50; both mobile projects skip by the test's own desktop-only `test.skip`.

```text
Running 200 tests using 2 workers
[... 200 progress lines omitted ...]
  100 skipped
  100 passed (2.5m)
```

Affected specs: `npx playwright test tests/e2e/admin-changelog.spec.js tests/e2e/admin-logs.spec.js tests/e2e/admin-system-events.spec.js tests/e2e/theme-switch.spec.js tests/e2e/table-state.spec.js tests/e2e/reload-aborts.spec.js --reporter=line` (exit code 0):

```text
Running 64 tests using 2 workers
[... 64 progress lines omitted ...]
  4 skipped
  60 passed (44.9s)
```

### Full check
`plan tasks supervise T0400 --timeout 1h -- python scripts/devops.py check`, run `20261224T021654-3588712-a51bc5`, PID 3588793 (exit code 0, 21m 36s).
Excerpts from the supervisor log, with the worktree path shown as `{{project-root}}`:

```text
All 29 markdown files passed linting.
Command: {{project-root}}/.venv/bin/python -m ruff check scripts tests
All checks passed!
Command: {{project-root}}/.venv/bin/python -m ruff format --check scripts tests
10 files already formatted
[... 24 lines omitted ...]
 Test Files  71 passed (71)
      Tests  2977 passed (2977)
[... 258 lines omitted ...]
  ✓   251 [desktop-light] › tests/e2e/reload-aborts.spec.js:6:1 › a reload that aborts an in-flight icon sprite request is not a problem, but an abort outside a reload is (1.6s)
[... 558 lines omitted ...]
  ✓   749 [desktop-dark] › tests/e2e/reload-aborts.spec.js:6:1 › a reload that aborts an in-flight icon sprite request is not a problem, but an abort outside a reload is (1.5s)
[... 1403 lines omitted ...]
  146 skipped
  1846 passed (21.0m)
[... 5 lines omitted ...]
 Test Files  3 passed (3)
      Tests  7 passed (7)
```
