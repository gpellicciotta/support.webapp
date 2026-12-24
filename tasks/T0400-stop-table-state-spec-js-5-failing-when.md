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
  worker: {turns: 1, duration_s: 1800.2, input: 2, output: 3}
work_duration: 1800.2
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
- [ ] **[Doc]**       Update documentation and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-24] **[Doc]**
  Companion task file scaffolded at task creation.
