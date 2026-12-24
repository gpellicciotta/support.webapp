---
id: T0400
owner: "@claude"
session: claude-20261224-55e10e
needs: []
branch: task/T0400-stop-table-state-spec-js-5-failing-when
worktree: .plan/work/T0400-stop-table-state-spec-js-5-failing-when
status: completed
started_at: "2026-12-24T01:42:55Z"
ended_at: "2026-12-24T02:45:09Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 4, duration_s: 2072.5, input: 46, output: 7811, cache_read: 2760168, cache_write: 28439}
  review: {turns: 1, duration_s: 279.4, input: 91959, output: 10839, cache_read: 778708}
work_duration: 3733.6
review_status: approved
review_round: 1
review_requested_at: "2026-12-24T02:40:24Z"
reviewed_by: "@gemini"
review_session: antigravity-20261224-a8cc22
completion-commit: a505c8acb8ea4c57ef2735191f8af5df9bec5cdb
---
# T0400: Stop table-state.spec.js:5 failing when a reload aborts an in-flight icons.svg request

## Goals
`table-state.spec.js:5` fails about once in 20 runs: `page.reload()` aborts an in-flight `icons.svg` request, and the test's `requestfailed` listener records it as a problem.
Make the test ignore only requests that its own navigation aborts, while still failing on real request failures.
Split out of T0379's round 2 verification, which never touches this test.
Completion check: `npx playwright test tests/e2e/table-state.spec.js:5 --repeat-each 50` passes in every project.

## Task Execution Steps
- [x] **[Implement]** Implement required changes for T0400.
- [x] **[Verify]**    Verify implementation with automated test suites.
- [x] **[Doc]**       Update documentation and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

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

- [2026-12-24] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-24] **[Review]**
  Round 1 approved by @gemini: Approved.
  - Findings: [review-findings-1.md](T0400-stop-table-state-spec-js-5-failing-when/review-findings-1.md).

- [2026-12-24] **[Complete]**
  Task completed successfully.

- [2026-12-24] **[Review]**
  Final check by @gpellicciotta on main: table-state.spec.js:5 passed 50 desktop repeats; isReloadAbort excuses only net::ERR_ABORTED during the test's own reload, and reload-aborts.spec.js guards that.

