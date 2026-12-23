---
id: T0365
owner: "@claude"
session: claude-20261222-3a58b1
needs: []
branch: task/T0365-attach-the-gallery-column-form-fields-so-their
worktree: .plan/work/T0365-attach-the-gallery-column-form-fields-so-their
status: completed
started_at: "2026-12-22T21:58:08Z"
ended_at: "2026-12-22T22:09:27Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 502.2, input: 86, output: 14206, cache_read: 2620710, cache_write: 71660}
  review: {turns: 1, duration_s: 165.8, input: 22, output: 4032, cache_read: 424981, cache_write: 36640}
review_status: approved
review_round: 1
review_requested_at: "2026-12-22T22:06:37Z"
reviewed_by: "@claude"
review_session: claude-20261222-fe8811
completion-commit: f4d09ff27ea1d038740933041f4e9f5f3d56ac98
---
# T0365: Attach the gallery Column form fields so their help hover preview and click toggle work

## Goals
Attach the gallery Column form fields so their help hover preview and click toggle work.

## Task Execution Steps
- [x] **[Implement]** Implement required changes for T0365.
- [x] **[Verify]**    Verify implementation with automated test suites.
- [x] **[Doc]**       Update documentation and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-22] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-22] **[Implement]**
  Attached the Column form [data-field] fields in initSpecimens with attachField, so the Title help toggle collapses on click and previews on hover.

- [2026-12-22] **[Verify]**
  Added a failing Playwright test, saw it fail in all four projects, then pass after the fix; devops.py check passed. Evidence and before/after screenshots are in validation-proof.md.

- [2026-12-22] **[Doc]**
  Added a Gallery bullet under v0.5.2-pre in CHANGELOG.md; no other documentation describes gallery specimen wiring.

- [2026-12-22] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-22] **[Review]**
  Round 1 approved by @claude: Approved.
  - Findings: [review-findings-1.md](T0365-attach-the-gallery-column-form-fields-so-their/review-findings-1.md).

- [2026-12-22] **[Complete]**
  Task completed successfully.

## Source
- Post-merge review of T0364 on 2026-12-22: `.plan/tasks/T0364-show-a-field-s-help-text-as-a/review-findings-post-merge.md`.
- Finding PM1: `initSpecimens` wires only `#field` and `#form form[data-form]`, so the T0316 Column form help button does nothing.
