---
id: T0396
owner: "@gemini"
session: antigravity-20261223-53770e
needs: []
branch: task/T0396-put-load-earlier-and-load-more-below-the
worktree: .plan/work/T0396-put-load-earlier-and-load-more-below-the
status: completed
started_at: "2026-12-23T21:37:01Z"
ended_at: "2026-12-23T21:49:11Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 531.4, input: 237592, output: 39118, cache_read: 6727703}
  review: {turns: 1, duration_s: 187.2, input: 42, output: 9963, cache_read: 1040358, cache_write: 56393}
review_status: approved
review_round: 1
review_requested_at: "2026-12-23T21:45:58Z"
reviewed_by: "@claude"
review_session: claude-20261223-92d26d
completion-commit: fe9bd9f605f5c866ee0fd63428dee3e9d6488c8b
---
# T0396: Put Load earlier and Load more below the list they page, out of the Actions menu, in the guide and wireframe

## Goals
Put paging controls below the list or table they page, never in the Actions menu, as the human decided on 2026-12-23.
Update the style guide's Actions menu rule and T0369's `#wf-actions-menu` Log page and Task log tab places.
Follow the exact change in technical-spec.md.
Completion check: `npx playwright test tests/e2e/ui-wireframes.spec.js`.

## Task Execution Steps
- [x] **[Implement]** Implement required changes for T0396.
- [x] **[Verify]**    Verify implementation with automated test suites.
- [x] **[Doc]**       Update documentation and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-23] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-23] **[Implement]**
  Moved Load earlier and Load more out of Actions menus to end-aligned buttons below each list with focusable aria-disabled hints.

- [2026-12-23] **[Verify]**
  Verified Playwright wireframe suite, Vitest suite, ESLint, markdown lint, and before/after UI screenshots.
  - Playwright ui-wireframes.spec.js: 80 passed; Vitest: 2896 passed.
  - Before: [before-log-desktop.png](T0396-put-load-earlier-and-load-more-below-the/before-log-desktop.png) and [before-task-desktop.png](T0396-put-load-earlier-and-load-more-below-the/before-task-desktop.png).
  - After: [after-log-desktop.png](T0396-put-load-earlier-and-load-more-below-the/after-log-desktop.png) and [after-task-closed-desktop.png](T0396-put-load-earlier-and-load-more-below-the/after-task-closed-desktop.png).

- [2026-12-23] **[Doc]**
  Updated visual-style-guide.md, ui-wireframes.html, and CHANGELOG.md, and recorded task outcomes.
  - Files touched: 3.
  - Lines touched: 210.
  - Reopenings: 0.

- [2026-12-23] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-23] **[Review]**
  Round 1 approved by @claude: Approved: the change follows technical-spec.md's exact change, and all checks pass.
  - Findings: [review-findings-1.md](T0396-put-load-earlier-and-load-more-below-the/review-findings-1.md).

- [2026-12-23] **[Complete]**
  Task completed successfully.

