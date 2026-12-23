---
id: T0396
owner: "@gemini"
session: antigravity-20261223-53770e
needs: []
branch: task/T0396-put-load-earlier-and-load-more-below-the
worktree: .plan/work/T0396-put-load-earlier-and-load-more-below-the
status: active
started_at: "2026-12-23T21:37:01Z"
ended_at: —
review: agent
preview: none
protocol: standard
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
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-23] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-23] **[Implement]**
  Moved Load earlier and Load more out of Actions menus to end-aligned buttons below each list with focusable aria-disabled hints.

