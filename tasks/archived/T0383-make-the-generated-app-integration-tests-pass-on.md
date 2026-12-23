---
id: T0383
owner: "@claude"
session: claude-20261223-af29d1
needs: []
branch: task/T0383-make-the-generated-app-integration-tests-pass-on
worktree: .plan/work/T0383-make-the-generated-app-integration-tests-pass-on
status: completed
started_at: "2026-12-23T08:47:56Z"
ended_at: "2026-12-23T09:08:34Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 778.4, input: 96, output: 23915, cache_read: 2737188, cache_write: 63767}
  review: {turns: 1, duration_s: 440.0, input: 12, output: 2025, cache_read: 251491, cache_write: 4160}
review_status: approved
review_round: 1
review_requested_at: "2026-12-23T09:01:09Z"
reviewed_by: "@claude"
review_session: claude-20261223-4cbf7e
completion-commit: 5e714e8afe645b7e5beb5801508f8d54918e40b9
---
# T0383: Make the generated-app integration tests pass on main and in task worktrees

## Goals
Keep `devops.py check` green so workers can finish their proof runs.

## Source
Agent review of support.webapp#T0382 (2026-12-23): `tests/integration/generate-app.test.js` failed 3 of 3 on main with `ModuleNotFoundError: support_python`, and in the T0382 worktree because the generated app could not find `@stylistic/eslint-plugin` (the worktree `node_modules` held only caches).

## Requirements
- Find why the generated app's Python step cannot import support_python on main, and fix the setup the test uses.
- Make the generated app resolve its ESLint plugins in a fresh worktree, by installing them or sharing the main checkout's packages explicitly.
- Keep the tests hermetic: no reliance on globally installed packages.

## Verification
- `python scripts/devops.py check` passes on main and in a fresh worktree.

## Task Execution Steps
- [x] **[Implement]** Implement required changes for T0383.
- [x] **[Verify]**    Verify implementation with automated test suites.
- [x] **[Doc]**       Update documentation and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-23] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-23] **[Decide]**
  Root causes: the test spawned PATH python3, which lacks support_python, and symlinked the worktree's cache-only node_modules instead of the main checkout's.

- [2026-12-23] **[Decide]**
  [Decided] Resolve Python from SUPPORT_WEBAPP_PYTHON, then this checkout's .venv, then the main checkout's .venv, and fail with setup guidance otherwise. [Why] Global interpreters lack support.python and break hermeticity.

- [2026-12-23] **[Decide]**
  [Decided] Borrow the first node_modules, this checkout then the main checkout, holding every generated-app devDependency. [Why] Worktrees resolve tools through the parent main checkout, but the generated app lives in tmp.

- [2026-12-23] **[Implement]**
  Added tests/integration/shared-tools.js, export_python in scripts/devops.py, and their unit tests; generate-app.test.js now borrows Python and node_modules explicitly.

- [2026-12-23] **[Verify]**
  devops check exited 0 in the worktree; generate-app passed 3 of 3 without worktree node_modules and without any .venv. See validation-proof.md.

- [2026-12-23] **[Doc]**
  Updated docs/devops.md App Generator notes and added a DevEx CHANGELOG bullet under v0.5.2-pre.

- [2026-12-23] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-23] **[Review]**
  Round 1 approved by @claude: Approved: the change meets all three requirements, and the full check passes in the worktree.
  - Findings: [review-findings-1.md](T0383-make-the-generated-app-integration-tests-pass-on/review-findings-1.md).

- [2026-12-23] **[Complete]**
  Task completed successfully.

