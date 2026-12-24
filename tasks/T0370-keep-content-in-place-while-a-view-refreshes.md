---
id: T0370
owner: "@gemini"
session: antigravity-20261223-d06eee
needs: []
branch: task/T0370-keep-content-in-place-while-a-view-refreshes
worktree: .plan/work/T0370-keep-content-in-place-while-a-view-refreshes
status: completed
started_at: "2026-12-23T14:55:03Z"
ended_at: "2026-12-24T01:04:24Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 29, duration_s: 12328.4, input: 1725760, output: 633171, cache_read: 93759172, cache_write: 801958}
  review: {turns: 2, duration_s: 940.0, input: 142, output: 30385, cache_read: 5711847, cache_write: 191029}
review_status: approved
review_round: 5
work_duration: 39536.1
size_status: approved
size_estimate: 13 files, 1700 lines
size_approved: 13 files, 1700 lines
size_approved_by: "@gpellicciotta"
size_approved_at: "2026-12-23T14:55:01Z"
contributors: "@claude"
review_requested_at: "2026-12-24T00:57:41Z"
review_session: claude-20261224-061ae8
reviewed_by: "@claude"
completion-commit: f94ce9dc06e6c2e29e13dd4bc5a1f779d0acd0a3
---
# T0370: Keep content in place while a view refreshes, replacing it only after the refresh succeeds

## Goals
Stop components from flickering between their content and a loading state on every refresh.

## Source
Created on 2026-12-22 from the human's review of the plan web UI, which should reuse the Modernize UI's recent improvements.

## Requirements
- Change `data-loader.js` and `auto-refresh.js` so a refresh keeps the current content until new data arrives.
- Show the loading state only for the first load; show a refresh error inline, without removing the content.
- Never re-render unchanged data, so focus, scroll and selection survive a refresh.
- Update the wireframe first and get it approved before changing the app.
- Compare app and wireframe side by side at 1280 and 390 px, light and dark, and open every menu, popover and tooltip.

## Verification
- Unit tests for first load, refresh success, refresh failure and unchanged data.
- A Playwright test that samples a refreshing view every 100 ms and never sees the loading state after the first load.

## Task Execution Steps
- [x] **[Decide]**    Obtain human approval of the round 9 wireframe review entries before changing the library.
- [x] **[Implement]** Author unit and browser tests for the approved entries and prove they fail.
- [x] **[Implement]** Implement required changes for T0370.
- [x] **[Verify]**    Verify implementation with automated test suites.
- [x] **[Doc]**       Update documentation and CHANGELOG.md.
- [x] **[Implement]** Rebase on main; make T0382's wireframe and gallery escape checks pass for this task's screens.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Human Decision (2026-12-23, round 5)
Claude decided this in the user's name, under the user's delegation of final reviews.
- **[Decided]** R5-03: keep Add log and Sign in disabled until their field has text, but with `aria-disabled` and a stated reason.
  **[Why]** The user's UI guidelines disable a submit until required fields are filled; `aria-disabled` keeps it focusable and explained.

## Human Decision (2026-12-23, round 8)
- **[Decided]** The sample task detail is given content copied from plan's web UI; its Actions menu and label issues (R8-01, R8-03) move to plan#T0981.
  **[Why]** This task changes how a view refreshes; the sample screen only demonstrates that behavior.
- **[Decided]** Reviews of this task cover the refresh behavior and the library code it changes, not the sample screen's own design.
  **[Why]** Rounds 5 to 8 drifted into reviewing plan's screen; the refresh behavior has passed since round 5.

## Execution Log
- [2026-12-22] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-22] **[Doc]**
  Added the refreshing-view wireframe at 6076ff7, following modernize.server b680f4f2. Preview passed at 1280 and 390 px in both themes; see validation-proof.md and technical-spec.md.

- [2026-12-22] **[Decide]**
  Approve review.html entries W1 to W6 before implementation: content kept on reload, inline warning on refresh failure, unchanged data skipped, non-overlapping polls, disabled Retry, danger first-load banner.

- [2026-12-22] **[Doc]**
  Expect an add/add conflict with T0367, T0368 and T0369 on docs/design/ui-wireframes.html; merge the screens into one page.

- [2026-12-22] **[Review]**
  Round 1 rejected by @gpellicciotta: Rejected: changed data still re-renders everything, losing focus and checks; 401 keeps polling; no plan adoption path for sign-in and Execution Log flicker; show plan-shaped screens.

- [2026-12-22] **[Doc]**
  Reworked the wireframe at 224af22 for round 1 findings F1 to F9: a plan task detail patches changed data in place, nested log loader, sign-in pause. Preview passed at 1280, 390 and 320 px.

- [2026-12-22] **[Decide]**
  Approve review.html round 2 entries W1 to W9 before implementation. W5 also queues a plan Backlog task; approving it authorizes creating that task in plan.

- [2026-12-22] **[Doc]**
  Size note: the estimate rose to 10 files and 520 lines, above the typical line; splitting would ship a loader that loses focus or keeps polling after a 401.

- [2026-12-22] **[Review]**
  Round 2 rejected by @gpellicciotta: Plan adds listeners by hand, so W2 leaves stale handlers; specify plan's openStream pause and one-time log viewer mount; stop Retry and writes while paused.

- [2026-12-22] **[Decide]**
  Waits for T0376, a shared wireframe page skeleton; rebase onto it and move this task's screen into its own scoped section.

- [2026-12-23] **[Doc]**
  Rebased on main and redrew the screen as #wf-steady-refresh in the shared page at 15c5a56, answering round 2 findings N1 to N13. Preview passed at 1280, 390 and 320 px.

- [2026-12-23] **[Decide]**
  Approve review.html round 3 entries W1 to W12 before implementation. W5 specifies the plan adoption task; approving it authorizes queuing that task in plan's Backlog.

- [2026-12-23] **[Doc]**
  Queued T0381 in Backlog for N12, the banner icon centered across multi-line text. Size estimate rose to 10 files and 560 lines; see the size note in technical-spec.md.

- [2026-12-23] **[Doc]**
  Size note: the screen adds about 900 lines to docs/design/ui-wireframes.html, which main now tracks, so it counts. That is wireframe-only drawing code; the library estimate stays 10 files and 560 lines.

- [2026-12-23] **[Review]**
  Round 3 rejected by @gpellicciotta: Show local times in time elements with UTC tooltips. At 390 and 320 px with 200% text, stop mid-word breaks, and keep the View actions menu inside the viewport.

- [2026-12-23] **[Decide]**
  Human Q6: each time is one tab stop. Use one shared pattern across T0367, T0369 and T0370: time element with datetime plus the library tooltip, one open at a time, wrapping, 44 px tap area on phones.

- [2026-12-23] **[Decide]**
  Main gained T0382's escape probes; this branch's screens must pass them after rebase, not be skipped, before review.

- [2026-12-23] **[Doc]**
  Rebased on main at cde3ce8 and reworked the screen at cdb90a4 for round 3 findings S1 to S10. T0382's wireframe and gallery probes pass; see validation-proof.md and review.html round 4.

- [2026-12-23] **[Decide]**
  Approve review.html round 4 entries W1 to W17 before implementation. W13 adopts the shared time pattern; W5 approval authorizes queuing plan's adoption task.

- [2026-12-23] **[Doc]**
  Size note: the wireframe counts as about 1130 changed lines, so the estimate is 13 files and 1700 lines, above the large line.

- [2026-12-23] **[Size]**
  Size approval requested for 13 files, 1700 lines.

- [2026-12-23] **[Size]**
  Size approved by @gpellicciotta for 13 files, 1700 lines.

- [2026-12-23] **[Decide]**
  Size approval arrived, but review.html round 4 entries W1 to W17 have no human verdict yet. Suspended until approved; the library stays unchanged.

- [2026-12-23] **[Review]**
  Round 4 rejected by @gpellicciotta after Antigravity's review: fix R4-01 to R4-12 in review-findings-wireframe-r4-agent.md; check R4-05 against the gallery's icon-more first.

- [2026-12-23] **[Suspended]**
  Continuation checkpoint suspended the task: needs human action: A human approves review.html round 5 entries after the remaining docs updates. Next action: A human approves review.html round 5 entries after the remaining docs updates.

- [2026-12-23] **[Decide]**
  Resumed: finish the turn's own Still-to-do list first (wireframe spec, ESLint, R4-12 renumbering, round 5 review page, evidence); then request approval.
  - The error banners' unavailable must also break only between words.

- [2026-12-23] **[Decided]**
  Work loop handed the task from @claude, removed from the loop agents, to @gemini in a new session.

- [2026-12-23] **[Doc]**
  Finished round 5 at e6b2b07: kept error banners' unavailable whole at 320 px with 200% text and spacing, aligned W1-W20, updated review.html with 176 screenshots, and passed lint, wireframe tests, and 105 strict probe runs.

- [2026-12-23] **[Decide]**
  Approve review.html round 5 entries W1 to W20 before changing the library. W5 approval authorizes queuing plan's adoption task.

- [2026-12-23] **[Review]**
  Round 5 wireframe rejected by @gpellicciotta after a Claude Code review: rebase on main, fix R5-01, R5-02, R5-04 to R5-09; R5-03 decided under Human Decision.

- [2026-12-23] **[Doc]**
  Rebased on main (aca9e92) and finished round 6 at f16e4d4, fixing R5-01 to R5-09 (R5-03 per Human Decision). Updated review.html with 206 screenshots; lint, 2960 fast tests, 72 wireframe tests, and 126 strict probes passed.

- [2026-12-23] **[Decide]**
  Approve review.html round 6 entries W1 to W20 before changing the library. W5 approval authorizes queuing plan's adoption task.

- [2026-12-23] **[Review]**
  Round 6 wireframe rejected by @gpellicciotta after a Claude Code review: fix R6-01 and R6-02, then R6-03 to R6-08, in review-findings-wireframe-r6-agent.md.

- [2026-12-23] **[Doc]**
  Rebased on main (9097fab) and finished round 7 at c18c11e, fixing R6-01 to R6-09. Updated review.html with 204 screenshots; lint, 2963 fast tests, 72 wireframe tests, and 126 strict probes passed.

- [2026-12-23] **[Decide]**
  Approve review.html round 7 entries W1 to W20 before changing the library. W5 approval authorizes queuing plan's adoption task.

- [2026-12-23] **[Review]**
  Round 7 wireframe rejected by @gpellicciotta after a Claude Code review: put Add log and Sign in on the end edge as R7-01 proposes, and fix R7-02.

- [2026-12-23] **[Doc]**
  Rebased on main (22462dd) and finished round 8 at f855f27, fixing R7-01 and R7-02. Updated review.html with 204 screenshots; lint, 2964 fast tests, 76 wireframe tests, and 126 strict probes passed.

- [2026-12-23] **[Decide]**
  Approve review.html round 8 entries W1 to W20 before changing the library. W5 approval authorizes queuing plan's adoption task.

- [2026-12-23] **[Review]**
  Round 8 wireframe rejected by @gpellicciotta only for R8-02, the turn badge maximum; R8-01 and R8-03 moved to plan#T0981 by the round 8 Human Decision.

- [2026-12-23] **[Doc]**
  Finished round 9 at d60b079 on main (22462dd), fixing R8-02 by drawing the turn badge without a maximum. Updated review.html with 205 screenshots; lint, 2964 fast tests, 76 wireframe tests, and 126 strict probes passed.

- [2026-12-23] **[Decide]**
  Approve review.html round 9 entries W1 to W20 before changing the library. W5 approval authorizes queuing plan's adoption task.

- [2026-12-23] **[Review]**
  Wireframe round 9 approved by @gpellicciotta in the session after looking through it; start Phase 2: change data-loader.js and auto-refresh.js to match it.

- [2026-12-23] **[Implement]**
  Implemented Phase 2 at c6c7506b: dom-patch.js, steady refreshes and inline warnings in data-loader.js, pausable non-overlapping polls in auto-refresh.js, docs, and CHANGELOG.md.
  - Undeclared tests updated for 300 ms delay and warning banners: 6 admin test files.
  - Size recount: 17 modified files, 3481 lines (1645 wireframe plus 1836 Phase 2).

- [2026-12-24] **[Verify]**
  Verified 0aa42e32 with full devops check: lint, 68 pytest, 2905 vitest, 1714 Playwright, 7 integration, and npm pack passed.
  - Files touched: 17.
  - Lines touched: 3477.
  - Reopenings: 0.

- [2026-12-24] **[Verify]**
  Completion validation found 2 errors; pending fix turn 1 of 2.
  - TF017.
  - TF018.

- [2026-12-24] **[Review]**
  Round 4 requested (mode: agent).

- [2026-12-24] **[Review]**
  Round 4 rejected by @claude: Rejected for three blocking defects: two behavior bugs and one wireframe deviation.
  - Findings: [review-findings-4.md](T0370-keep-content-in-place-while-a-view-refreshes/review-findings-4.md).

- [2026-12-24] **[Implement]**
  Rebased on main cf08728d and fixed round 4 defects D1, D2, D3 plus Overview onPoll promise return.
  - Added banner.css time rules, admin-overview.js clock update, createDataLoader pause/resume.
  - Updated 3 extra files (banner.css, admin-overview.js, admin-overview.test.js); 20 modified files.

- [2026-12-24] **[Verify]**
  Verified 64f749a1 on main cf08728d with full devops check: lint, 68 pytest, 2977 vitest, 1832 Playwright, 7 integration, and npm pack passed.
  - Files touched: 20.
  - Lines touched: 3671.
  - Reopenings: 0.

- [2026-12-24] **[Review]**
  Round 5 requested (mode: agent).

- [2026-12-24] **[Review]**
  Round 5 approved by @claude: Approved: round 4 Required Rework items 1 to 4 are done, and the rework adds no defects.
  - Findings: [review-findings-5.md](T0370-keep-content-in-place-while-a-view-refreshes/review-findings-5.md).

- [2026-12-24] **[Complete]**
  Task completed successfully.

- [2026-12-24] **[Review]**
  Final check by @gpellicciotta on main: 2977 unit and 158 admin and data-loader browser tests pass; the admin demo's failed-refresh banner matches the approved wireframe: kept content, dotted time, Retry.

