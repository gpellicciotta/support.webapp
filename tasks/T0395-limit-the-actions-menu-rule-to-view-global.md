---
id: T0395
owner: "@gemini"
session: antigravity-20261223-965e9a
needs: []
branch: task/T0395-limit-the-actions-menu-rule-to-view-global
worktree: .plan/work/T0395-limit-the-actions-menu-rule-to-view-global
status: completed
started_at: "2026-12-23T21:30:55Z"
ended_at: "2026-12-23T21:34:39Z"
review: none
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 217.3, input: 125210, output: 12700, cache_read: 1882217}
completion-commit: 1da3ec4ec7f50ce943fb8158384d33e188ea545e
---
# T0395: Limit the Actions menu rule to view-global actions, and show a row's single action as a button

## Goals
Limit the visual style guide's Actions menu rule to view-global actions, as the human clarified on 2026-12-23.
Controls that act on part of a view, such as a step, a form or a row, stay where they act.
A row with one action shows one button; a row with two or more gets its own ⋯ menu.
Investigation of the wireframes follows in the tasks that draw them; this task changes the guide only.
Completion check: `python scripts/devops.py tests` and `lint-markdown`.

### Declared Files
- docs/specs/visual-style-guide.md

Size estimate: 1 file, 20 lines

## Task Execution Steps
- [x] **[Doc]**       Rewrite the Actions menu rule for view-global actions and single row actions.
- [x] **[Verify]**    Run the fast tests and the Markdown linter.

## Execution Log
- [2026-12-23] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-23] **[Review]**
  Review lowered from agent to none by @gpellicciotta: The human dictated this rule in the session.

- [2026-12-23] **[Doc]**
  Updated the Actions menu rule in the visual style guide for view-global actions and single row buttons, and updated CHANGELOG.md.

- [2026-12-23] **[Verify]**
  Verified fast tests (68 pytest, 2896 Vitest) and all linters (lint-markdown, ruff, eslint) pass.
  - Files touched: 1.
  - Lines touched: 14.
  - Reopenings: 0.

- [2026-12-23] **[Complete]**
  Task completed successfully.

