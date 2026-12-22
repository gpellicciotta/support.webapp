---
task: T0374
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-22T22:57:39Z
reviewed_commit: "5383e85"
base_commit: "36bcb56"
branch: task/T0374-stop-form-labels-breaking-mid-word-at-320
session: claude-20261222-bb3ae7
session_agent: claude-code
session_created_at: 2026-12-22T22:49:36Z
---
# Review Findings: Task T0374 (Round 1)

## Summary
Approved. The work meets every goal and requirement.
- `fitColumnLabels` lays labels out with `overflow-wrap: normal` and stacks a field when a label word leaves the content box.
- Every `.form--columns` rule skips `.field--stacked`, so a stacked field keeps the plain layout for every field type.
- `attachForm` calls it for column forms, and the gallery calls it for its column specimen.
- The browser test checks 320, 360, 390, then 320 px again, including a long word added after load. It passes in all four projects.
- Captures at 320 px in light and dark show "Project roots" stacked whole, where it used to break as "Proje ct".
- I reran `python scripts/devops.py check`, and it exited 0:
  - 2771 unit tests passed.
  - 1260 browser tests passed and 60 were skipped.
  - 7 integration tests passed.
  - Lint and markdown lint passed.
- `plan tasks validate T0374 --completion` passes.

## Defects
None.

## Process Gaps
- The list and map editors of T0368 are not merged yet, so this task cannot fully verify them.
  The spec covers them generically and says T0368's wireframe must call `fitColumnLabels`.
  We should carry that requirement into T0368's task file so nobody misses it.
- `labelFits` allows breaks at hyphens, since `overflow-wrap: normal` still wraps after `-`.
  The browser test would flag a hyphenated label split across lines, but no gallery label has a hyphen.
- The MutationObserver does not watch class changes, so toggling `field__label--hidden` later triggers no new measure.
  The next resize measures again, so the impact is small.

## Required Rework
None.
