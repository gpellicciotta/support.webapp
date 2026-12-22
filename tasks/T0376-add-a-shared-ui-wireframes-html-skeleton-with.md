---
id: T0376
owner: "@claude"
session: claude-20261222-a7deec
needs: []
branch: task/T0376-add-a-shared-ui-wireframes-html-skeleton-with
worktree: .plan/work/T0376-add-a-shared-ui-wireframes-html-skeleton-with
status: completed
started_at: "2026-12-22T19:31:48Z"
ended_at: "2026-12-22T19:54:04Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 1216.5, input: 98, output: 37274, cache_read: 4189505, cache_write: 114659}
  review: {turns: 1, duration_s: 107.2, input: 34, output: 7956, cache_read: 779105, cache_write: 55559}
review_status: approved
review_round: 1
review_requested_at: "2026-12-22T19:52:13Z"
reviewed_by: "@claude"
review_session: claude-20261222-cb9606
completion-commit: 2b80327fc53149fdd832a4dc7279894151042fb5
---
# T0376: Add a shared ui-wireframes.html skeleton with scoped screen scripts and one theme control, so T0367 to T0370 merge cleanly

## Goals
Give `docs/design/ui-wireframes.html` one shared page that T0367, T0368, T0369 and T0370 each add a screen section to, without merge or run-time clashes.

## Source
Wireframe review of T0368 round 3, T0369 and T0370 round 2 (2026-12-22): all four branches add the file as new (add/add conflicts in every pair). Their scripts also declare the same top-level `const theme`, `params` and `body`, which throws a SyntaxError once merged. They reuse `id="wireframe-theme"`, `#wf-log`, `.wf-bar` and `.wf-log`.

## Requirements
- Create `docs/design/ui-wireframes.html` on `main` with: a header, one shared theme (light/dark) and start-state control, a screen index, and an empty section per screen (`#wf-table`, `#wf-list-map`, `#wf-actions-menu`, `#wf-steady-refresh`).
- Shared helpers live once; each screen's script runs inside its own scope (an IIFE or a module) and only touches its own section.
- Prefix each screen's ids and classes with its section name; document the convention at the top of the file.
- Link it from `docs/index.md` and add one CHANGELOG line, so the four tasks only edit their own section.
- Keep it a static file that works from `file://` and over http.

## Verification
- Opening the page shows every section, in both themes, with no console errors.
- A unit or browser test asserts each section exists and that no two scripts declare the same top-level name.

## Task Execution Steps
- [x] **[Implement]** Implement required changes for T0376.
- [x] **[Verify]**    Verify implementation with automated test suites.
- [x] **[Doc]**       Update documentation and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-22] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-22] **[Implement]**
  Added the shared ui-wireframes.html skeleton: one theme and start control, a screen index, four scoped screen sections, and window.wireframe helpers.

- [2026-12-22] **[Verify]**
  Unit and browser tests failed first, then passed in all four projects over file and http; screenshots in the companion directory.
  - Full check fails only on T0373's button-alignment tests.
  - Four-branch merge simulation produced no conflicts.

- [2026-12-22] **[Doc]**
  Linked the page from docs/index.md and added one CHANGELOG Docs line; the file's top comment documents the screen convention.

- [2026-12-22] **[Verify]**
  Recorded task outcomes.
  - Files touched: 1.
  - Lines touched: 1.
  - Reopenings: 0.

- [2026-12-22] **[Visual]**
  Checked the page in both themes at 390 and 1440 px; see the screenshots.
  - [Desktop light](T0376-add-a-shared-ui-wireframes-html-skeleton-with/after-desktop-light-http.png).
  - [Phone dark](T0376-add-a-shared-ui-wireframes-html-skeleton-with/after-mobile-dark-http.png).

- [2026-12-22] **[Visual]**
  Before, the base commit had no page: opening its path failed with ERR_FILE_NOT_FOUND and showed a blank tab.
  - [Before, blank](T0376-add-a-shared-ui-wireframes-html-skeleton-with/before-desktop-light-file.png).
  - [After, phone light from a file](T0376-add-a-shared-ui-wireframes-html-skeleton-with/after-mobile-light-file.png).

- [2026-12-22] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-22] **[Review]**
  Round 1 approved by @claude: Approved: the skeleton meets every requirement and verification item, and all relevant checks pass.
  - Findings: [review-findings-1.md](T0376-add-a-shared-ui-wireframes-html-skeleton-with/review-findings-1.md).

- [2026-12-22] **[Complete]**
  Task completed successfully.

