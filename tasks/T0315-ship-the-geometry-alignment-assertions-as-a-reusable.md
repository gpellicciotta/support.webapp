---
id: T0315
owner: "@codex"
session: codex-20261221-9981e5
needs: []
branch: task/T0315-ship-the-geometry-alignment-assertions-as-a-reusable
worktree: .plan/work/T0315-ship-the-geometry-alignment-assertions-as-a-reusable
status: completed
started_at: "2026-12-21T20:33:50Z"
ended_at: "2026-12-21T20:46:36Z"
review: different-agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 727.6, input: 40018, output: 4909, cache_read: 1175005, cache_write: 0}
  review: {turns: 1, duration_s: 31.9, input: 12, output: 1871, cache_read: 199723, cache_write: 32888}
review_status: approved
review_round: 1
review_requested_at: "2026-12-21T20:46:00Z"
reviewed_by: "@claude"
review_session: claude-20261221-20d464
completion-commit: 89e7966077c7eb69295ffeb2e669ccff48a830f0
---
# T0315: Ship the geometry alignment assertions as a reusable Playwright helper for consuming apps

## Goals
Ship a geometry assertion module in the package, so every consuming app checks alignment the same way.
Port it from todos.webapp `tests/e2e/geometry.js`, and add a text-start assertion.
Use it in this repo's own alignment browser tests.
See [technical-spec.md](T0315-ship-the-geometry-alignment-assertions-as-a-reusable/technical-spec.md).

## Task Execution Steps
- [x] **[Read]**      Read todos.webapp geometry.js, its users, and this repo's gallery-helpers.js.
- [x] **[Implement]** Write failing unit tests for the pure assertion functions, including text starts.
- [x] **[Verify]**    Run the new tests and record their failure output.
- [x] **[Implement]** Add the module under src/, with pure assertions and locator-based expect wrappers.
- [x] **[Implement]** Switch button-alignment.spec.js to the shipped module.
- [x] **[Verify]**    Run lint, unit tests, and the alignment browser tests until all pass.
- [x] **[Doc]**       Document the module in the guide's Verification section and update CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-12] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-12] **[Doc]**
  Specified at the owner's request from an audit of the todos.webapp layout and alignment rules.

- [2026-12-21] **[Verify]**
  Read todos.webapp revision f1708904, its callers, and gallery helpers. The new unit suite failed on the missing geometry module.

- [2026-12-21] **[Implement]**
  Ported box and text checks, migrated gallery assertions, and documented imports. Excluded testing from vendored assets after the manifest regression test failed.

- [2026-12-21] **[Verify]**
  Lint, 2644 unit tests, 32 alignment cases, and three packaging tests passed. Installing locked dependencies locally resolved generated-app failures. The full check passed. See validation-proof.md.

- [2026-12-21] **[Verify]**
  Recorded task outcomes.
  - Files touched: 6.
  - Lines touched: 394.
  - Reopenings: 0.

- [2026-12-21] **[Read]**
  Checked geometry.js and its callers in todos.webapp history and read gallery-helpers.js.

- [2026-12-21] **[Doc]**
  Updated the Verification section and the existing prerelease changelog.

- [2026-12-21] **[Review]**
  Round 1 requested (mode: different-agent).

- [2026-12-21] **[Review]**
  Round 1 approved by @claude: The work meets the goals.
  - Findings: [review-findings-1.md](T0315-ship-the-geometry-alignment-assertions-as-a-reusable/review-findings-1.md).

- [2026-12-21] **[Complete]**
  Task completed successfully.

