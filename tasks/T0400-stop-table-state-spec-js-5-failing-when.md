---
id: T0400
owner: "@claude"
session: claude-20261224-55e10e
needs: []
branch: task/T0400-stop-table-state-spec-js-5-failing-when
worktree: .plan/work/T0400-stop-table-state-spec-js-5-failing-when
status: active
started_at: "2026-12-24T01:42:55Z"
ended_at: —
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 3, duration_s: 2030.3, input: 28, output: 4306, cache_read: 1564540, cache_write: 18103}
work_duration: 2052.3
---
# T0400: Stop table-state.spec.js:5 failing when a reload aborts an in-flight icons.svg request

## Goals
`table-state.spec.js:5` fails about once in 20 runs: `page.reload()` aborts an in-flight `icons.svg` request, and the test's `requestfailed` listener records it as a problem.
Make the test ignore only requests that its own navigation aborts, while still failing on real request failures.
Split out of T0379's round 2 verification, which never touches this test.
Completion check: `npx playwright test tests/e2e/table-state.spec.js:5 --repeat-each 50` passes in every project.

## Task Execution Steps
- [x] **[Implement]** Implement required changes for T0400.
- [ ] **[Verify]**    Verify implementation with automated test suites.
- [x] **[Doc]**       Update documentation and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-24] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-24] **[Verify]**
  Started the full devops check under plan tasks supervise; targeted runs already pass.
  - Command: python scripts/devops.py check.
  - Completion check: 100 passed, 100 mobile skipped by design.

- [2026-12-24] **[Verify]**
  Launched supervised check verify-20261224T021654-3588712-a51bc5 as PID 3588793; the work loop consumes its result.

- [2026-12-24] **[Verify]**
  Supervised devops check passed with exit 0; proof updated in validation-proof.md.
  - Vitest: 2977 passed; integration: 7 passed.
  - Playwright: 1846 passed, 146 skipped.

- [2026-12-24] **[Implement]**
  Applied the reload fix beyond the declared file, as the spec asked for repeating patterns.
  - Changed: gallery-helpers, admin-changelog, admin-logs, admin-system-events, theme-switch specs.
  - Added: tests/e2e/reload-aborts.spec.js.

- [2026-12-24] **[Verify]**
  Recorded task outcomes.
  - Files touched: 6.
  - Lines touched: 63.
  - Reopenings: 0.

