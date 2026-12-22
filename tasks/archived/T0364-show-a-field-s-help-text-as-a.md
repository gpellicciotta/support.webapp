---
id: T0364
owner: "@codex"
session: codex-20261222-a4979c
needs: []
branch: task/T0364-show-a-field-s-help-text-as-a
worktree: .plan/work/T0364-show-a-field-s-help-text-as-a
status: completed
started_at: "2026-12-22T07:24:57Z"
ended_at: "2026-12-22T07:35:01Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 558.0, input: 38545, output: 5736, cache_read: 1397706, cache_write: 0}
  review: {turns: 1, duration_s: 37.5, input: 10, output: 1532, cache_read: 150910, cache_write: 29231}
review_status: approved
review_round: 1
review_requested_at: "2026-12-22T07:34:20Z"
reviewed_by: "@claude"
review_session: claude-20261222-0d4433
completion-commit: b532389517f33e1dfb1877c5cb9d8d65f49a6cdd
---
# T0364: Show a field's help text as a tooltip when hovering its help button on desktop, keeping the click toggle

## Goals
Show a field's help text as a tooltip when hovering its help button on desktop, keeping the click toggle.

## Task Execution Steps
- [x] **[Implement]** Implement required changes for T0364.
- [x] **[Verify]**    Verify implementation with automated test suites.
- [x] **[Doc]**       Update documentation and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-22] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-22] **[Verify]**
  Unit tests will check collapsed help, expanded help, and teardown. Browser tests will hover, leave, and click twice while checking visibility and accessible state.

- [2026-12-22] **[Implement]**
  Reused the shared tooltip with mouse-only activation and current help text. Clicking closes the preview before toggling inline help. The new unit and browser tests failed before implementation and passed afterward.

- [2026-12-22] **[Doc]**
  Updated the field and tooltip specifications, gallery, style guide, and existing prerelease changelog.

- [2026-12-22] **[Verify]**
  Inspected [after and before screenshots](T0364-show-a-field-s-help-text-as-a/comparison.png) across light and dark themes at 390 and 1440 pixels. The preview overlays the control without shifting it. Full verification ran with python scripts/devops.py check in session 3689.

- [2026-12-22] **[Verify]**
  Passed 2691 JavaScript units, 66 Python tests, 116 targeted browser tests (session 80180), and seven integration tests. Full checks had eight alignment failures reproduced on unchanged 97810f0 and one admin timeout that passed on rerun.

- [2026-12-22] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-22] **[Review]**
  Round 1 approved by @claude: The change meets the goal.
  - Findings: [review-findings-1.md](T0364-show-a-field-s-help-text-as-a/review-findings-1.md).

- [2026-12-22] **[Complete]**
  Task completed successfully.

