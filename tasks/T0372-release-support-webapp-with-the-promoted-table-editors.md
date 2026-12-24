---
id: T0372
owner: "@claude"
needs: []
branch: —
worktree: —
status: completed
started_at: "2026-12-24T15:13:16Z"
ended_at: "2026-12-24T15:14:48Z"
review: agent
preview: none
protocol: standard
review_status: approved
review_round: 1
review_requested_at: "2026-12-24T15:14:41Z"
reviewed_by: "@gpellicciotta"
completion-commit: e3280c0e7a55f898ee17883eca1ae971fc8e7ad8
---
# T0372: Release support.webapp with the promoted table, editors, anchored menus, steady refresh and resizable panels

## Goals
Publish a release that plan and modernize.server can vendor.

## Source
Created on 2026-12-22 from the human's review of the plan web UI, which should reuse the Modernize UI's recent improvements.

## Requirements
- Start after T0367, T0368, T0369, T0370 and T0371 are complete.
- Choose the version by semantic versioning and update CHANGELOG.md.
- Ask the human before pushing or tagging; the release is not pre-approved.

## Verification
- The release checks pass and the gallery shows every new component.

## Task Execution Steps
- [x] **[Implement]** Implement required changes for T0372.
- [x] **[Verify]**    Verify implementation with automated test suites.
- [x] **[Doc]**       Update documentation and CHANGELOG.md.
- [x] **[Verify]**    Fetch origin and confirm main contains origin/main before releasing version 0.7.0.
- [x] **[Doc]**       Condense the v0.7.0 changelog; merge the 200% text and text spacing fixes into one or two bullets.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-22] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-23] **[Decide]**
  Merged origin's v0.6.0 and v0.6.1 releases into main at cde3ce8; this release is version 0.7.0, per the user.

- [2026-12-23] **[Decide]**
  The human asked to tidy the v0.7.0 changelog before release: group the many 200% text and layout fixes into one or two readable bullets.

- [2026-12-24] **[Doc]**
  Condensed the v0.7.0-pre changelog from 94 to 33 entries on main; the 200% text and text-spacing fixes are now two bullets.

- [2026-12-24] **[Verify]**
  Prepared the release on main 9b5558fd: full check passed (3051 unit, 2352 browser, 7 integration, lint, pack) and the release dry run planned v0.7.0 then v0.7.1-pre.

- [2026-12-24] **[Implement]**
  Renamed the version to 1.0.0-pre at the human's request and released v1.0.0; main and tag v1.0.0 pushed, GitHub release created, v1.0.1-pre started.
  - Release: https://github.com/gpellicciotta/support.webapp/releases/tag/v1.0.0.

- [2026-12-24] **[Verify]**
  Recorded task outcomes.
  - Files touched: 3.
  - Lines touched: 132.
  - Reopenings: 0.

- [2026-12-24] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-24] **[Review]**
  Round 1 approved by @gpellicciotta.

- [2026-12-24] **[Complete]**
  Task completed successfully.

