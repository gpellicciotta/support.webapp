---
id: T0374
owner: "@claude"
session: claude-20261222-4b1795
needs: []
branch: task/T0374-stop-form-labels-breaking-mid-word-at-320
worktree: .plan/work/T0374-stop-form-labels-breaking-mid-word-at-320
status: completed
started_at: "2026-12-22T22:28:17Z"
ended_at: "2026-12-22T22:57:41Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 1272.8, input: 124, output: 39992, cache_read: 5518479, cache_write: 111774}
  review: {turns: 1, duration_s: 480.7, input: 20, output: 6298, cache_read: 442113, cache_write: 47558}
review_status: approved
review_round: 1
review_requested_at: "2026-12-22T22:49:35Z"
reviewed_by: "@claude"
review_session: claude-20261222-bb3ae7
completion-commit: 1e5f51d780f818e857c41a36f0053222e58cb457
---
# T0374: Stop form labels breaking mid-word at 320 px in the label-column layout

## Goals
Keep form labels readable on narrow phones: a label in the label-column layout never breaks inside a word.

## Source
support.webapp#T0368 wireframe review round 2 (2026-12-22) saw "Proje ct" at 320 px. Its W13 deferred the fix to a separate task, which did not exist.

## Requirements
- At 320 px and up, labels in `form--columns` wrap only between words.
- When a single word does not fit, the label stacks above its control instead of breaking.
- Applies to every field type, including the list and map editors of support.webapp#T0368.

## Verification
- Browser test at 320, 360 and 390 px measuring that no label line ends inside a word.
- Visual style gallery captures in light and dark.

## Task Execution Steps
- [x] **[Implement]** Implement required changes for T0374.
- [x] **[Verify]**    Verify implementation with automated test suites.
- [x] **[Doc]**       Update documentation and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-22] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-22] **[Implement]**
  Added fitColumnLabels, which stacks a column form field when a label word does not fit; attachForm and the gallery call it.
  - Column rules skip .field--stacked fields.
  - Gallery gained a Project roots field with a help toggle.

- [2026-12-22] **[Verify]**
  Unit and browser tests failed first, then passed; python scripts/devops.py check exited 0.
  - Proof and 320 px light and dark captures in validation-proof.md.

- [2026-12-22] **[Doc]**
  Updated components.md, visual-style-guide.md, and CHANGELOG.md; T0368's wireframe must call fitColumnLabels on its column form.

- [2026-12-22] **[Verify]**
  Recorded task outcomes.
  - Files touched: 8.
  - Lines touched: 390.
  - Reopenings: 0.

- [2026-12-22] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-22] **[Review]**
  Round 1 approved by @claude: Approved.
  - Findings: [review-findings-1.md](T0374-stop-form-labels-breaking-mid-word-at-320/review-findings-1.md).

- [2026-12-22] **[Complete]**
  Task completed successfully.

