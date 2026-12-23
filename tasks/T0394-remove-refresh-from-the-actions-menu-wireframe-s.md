---
id: T0394
owner: "@gemini"
session: antigravity-20261223-b84110
needs: []
branch: task/T0394-remove-refresh-from-the-actions-menu-wireframe-s
worktree: .plan/work/T0394-remove-refresh-from-the-actions-menu-wireframe-s
status: completed
started_at: "2026-12-23T20:15:41Z"
ended_at: "2026-12-23T20:27:24Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 282.2, input: 139263, output: 24046, cache_read: 2199418}
  review: {turns: 2, duration_s: 404.6, input: 110, output: 26195, cache_read: 2496496, cache_write: 119232}
review_status: approved
review_round: 1
review_requested_at: "2026-12-23T20:20:28Z"
work_duration: 702.6
reviewed_by: "@claude"
review_session: claude-20261223-db8e63
completion-commit: 7b84626e4e546ab50cffd978cb79b7e8df6b0cd3
---
# T0394: Remove Refresh from the Actions menu wireframe's Sessions place, as ADR-0003 rules out manual refresh

## Goals
Remove the Refresh item from the `#wf-actions-menu` wireframe's Sessions place in `docs/design/ui-wireframes.html`.
ADR-0003 and the style guide's Refresh pattern say screens have no manual Refresh; auto-refresh and Retry cover it.
T0369 copied the item from T0367's unapproved table wireframe; T0367's round 5 review found it as Z4.
Add a wireframe test asserting no Actions menu on the page offers a Refresh item.
Completion check: `npx playwright test tests/e2e/ui-wireframes.spec.js`.

### Declared Files
- docs/design/ui-wireframes.html
- tests/e2e/ui-wireframes.spec.js

Size estimate: 2 files, 30 lines

## Task Execution Steps
- [x] **[Implement]** Implement required changes for T0394.
- [x] **[Verify]**    Verify implementation with automated test suites.
- [x] **[Doc]**       Update documentation and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-23] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-23] **[Implement]**
  Removed the Refresh item and leading separator from the Sessions Actions menu, and added a wireframe regression test.

- [2026-12-23] **[Verify]**
  Verified failing-first test, all 76 wireframe browser tests, 2895 unit tests, ESLint, Markdown lint, and visual screenshots.
  - Before: [before-sessions-actions-menu.png](T0394-remove-refresh-from-the-actions-menu-wireframe-s/before-sessions-actions-menu.png).
  - After: [after-sessions-actions-menu.png](T0394-remove-refresh-from-the-actions-menu-wireframe-s/after-sessions-actions-menu.png).

- [2026-12-23] **[Doc]**
  Updated CHANGELOG.md under v0.7.0-pre and recorded verification output in validation-proof.md.

- [2026-12-23] **[Verify]**
  Recorded task outcomes.
  - Files touched: 2.
  - Lines touched: 41.
  - Reopenings: 0.

- [2026-12-23] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-23] **[Review]**
  Round 1 approved by @claude: Approved: the Sessions place's Actions menu now offers only Download CSV, and a regression test guards every Actions menu.
  - Findings: [review-findings-1.md](T0394-remove-refresh-from-the-actions-menu-wireframe-s/review-findings-1.md).

- [2026-12-23] **[Complete]**
  Task completed successfully.

