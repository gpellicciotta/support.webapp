---
id: T0320
owner: "@gemini"
session: antigravity-20261221-24ed95
needs: []
branch: task/T0320-add-a-version-filter-and-text-search-to
worktree: .plan/work/T0320-add-a-version-filter-and-text-search-to
status: active
started_at: "2026-12-21T21:14:03Z"
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0320: Add a version filter and text search to the admin Changelog screen

## Goals
Let administrators pick one version and search for text in the shared admin Changelog screen.
Both filters work together, and the address keeps them, as in the Logs screen.
See the technical spec for the details and tests.

## Task Execution Steps
- [ ] **[Read]**      Read the technical spec, `admin-changelog.js`, `admin-logs.js`, `table-state.js`, and `release-notes.js`.
- [ ] **[Implement]** Add the failing unit and e2e tests of the technical spec.
- [ ] **[Verify]**    Run the new tests and confirm they fail.
- [ ] **[Implement]** Add the toolbar, the filtering, and the address state.
- [ ] **[Verify]**    Run all checks and tests.
- [ ] **[Visual]**    Compare before and after screenshots of the demo, light and dark.
- [ ] **[Doc]**       Update `components.md` and `CHANGELOG.md`.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-13] **[Doc]**
  Companion task file scaffolded at task creation.
