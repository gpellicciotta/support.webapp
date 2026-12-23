---
id: T0367
owner: "@claude"
session: claude-20261223-35f82c
needs: []
branch: task/T0367-add-a-sortable-and-filterable-table-to-the
worktree: .plan/work/T0367-add-a-sortable-and-filterable-table-to-the
status: completed
started_at: "2026-12-23T16:56:56Z"
ended_at: "2026-12-23T22:47:31Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 13, duration_s: 7850.9, input: 1792918, output: 571467, cache_read: 92601861, cache_write: 588938}
  review: {turns: 1, duration_s: 1743.9, input: 104, output: 28183, cache_read: 6674084, cache_write: 199779}
review_status: approved
review_round: 5
work_duration: 19226.1
contributors: "@gemini"
review_requested_at: "2026-12-23T22:18:21Z"
reviewed_by: "@claude"
review_session: claude-20261223-043fa6
completion-commit: 25d4c1afd9c2e0e026f9110d2c0d04cb90e48e39
---
# T0367: Add a sortable and filterable table to the design system, promoted from modernize.server

## Goals
Give every app one table that filters by text and sorts on each column, so plan and modernize.server stop diverging.

## Source
Created on 2026-12-22 from the human's review of the plan web UI, which should reuse the Modernize UI's recent improvements.

## Requirements
- Start from modernize.server's sortable headers (`modernize.server/src/modernize_server/webapp/dom.js`, `aria-sort`) and extend `table-state.js`, which already keeps filters and paging in the URL.
- A filter box above the table; every column header sorts ascending, descending, then default, with `aria-sort` and a keyboard path.
- Sort and filter state lives in the URL hash query like the existing paging state.
- Document it in the visual style gallery and guide; name the modernize.server source commit.
- Update the wireframe first and get it approved before changing the app.
- Compare app and wireframe side by side at 1280 and 390 px, light and dark, and open every menu, popover and tooltip.

## Verification
- Unit tests for sort order per data type, filter matching and URL state.
- A Playwright test of keyboard sorting and filtering in the gallery.

## Task Execution Steps
- [x] **[Implement]** Implement required changes for T0367.
- [x] **[Verify]**    Verify implementation with automated test suites.
- [x] **[Doc]**       Update documentation and CHANGELOG.md.
- [x] **[Implement]** Rebase on main; make T0382's wireframe and gallery escape checks pass for this task's screens.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Human Decision (2026-12-23, round 5)
Claude decided these in the user's name, under the user's delegation of final reviews.
- **[Decided]** Z4: drop Refresh from the screen's Actions menu.
  **[Why]** ADR-0003 and the Refresh pattern rule out manual refresh; auto-refresh and the error state's Retry cover it.
- **[Decided]** Y8: accept that hyphenated identifiers may wrap at a hyphen, never mid-word.
  **[Why]** It matches main's word-break rule and its midWordBreaks check.

## Human Decision (2026-12-23, round 6)
Claude decided this in the user's name, under the user's delegation of final reviews.
- **[Decided]** R6-03: keep Filter sessions and Status visible, state the reason in the screen intro, and list Clear filters in the Actions menu while a filter is active.
  **[Why]** Filters narrow the rows beside them, like sorting; the Actions menu rule allows visible controls with a stated reason.

## Human Decision (2026-12-23, round 7)
- **[Decided]** The Actions menu holds view-global actions only (support.webapp#T0395); the pager and the error state's Retry stay where they act, outside the menu.
  **[Why]** They act on the table's rows and its failed load, not on the whole screen, so R7-01 needs no menu items.

## Execution Log
- [2026-12-22] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-22] **[Verify]**
  Chromium passed sorting, filtering, reload and overflow checks at 390 and 1280 pixels in both themes. See validation-proof.md. Completion validation remains pending implementation, verification and documentation.

- [2026-12-22] **[Doc]**
  Prepared review.html comparing the gallery and wireframe at f22077b. Should we approve the three sortable data columns, filter placement and result count before implementation?.

- [2026-12-22] **[Review]**
  Round 1 rejected by @gpellicciotta: Rebuild on .toolbar, .field, .empty-state and table-state. Add a non-sortable Actions column, a mid-table numeric column, and consumer-like data. Resolve mobile cards versus scrolling first.

- [2026-12-22] **[Decide]**
  Human chose cards with a Sort by select on phones, and descending first for numeric columns.

- [2026-12-22] **[Decide]**
  Waits for T0376, a shared wireframe page skeleton; rebase onto it and move this task's screen into its own scoped section.

- [2026-12-22] **[Implement]**
  Rebased onto T0376 and rebuilt the #wf-table screen for findings WF-01 to WF-14, at commit 0d45b94.
  - Cards with one Sort by select below 40rem.
  - Actions column, mid-table Log size, missing values last.

- [2026-12-22] **[Verify]**
  New wireframe spec failed 13 checks first, then passed with the shared wireframe checks. Full check failed only on T0373's button-alignment tests.

- [2026-12-22] **[Implement]**
  Size note: the wireframe screen adds about 490 counted lines; splitting it would leave the approval screen incomplete.

- [2026-12-22] **[Review]**
  Wireframe round 2 awaits approval in review.html, with five questions: single sort select, 40rem cards, bounded sticky header, default-column toggle, ascending dates.

- [2026-12-22] **[Review]**
  Round 2 rejected by @gpellicciotta: Fix mid-word breaks between 640 and 760 px, show CSV and row actions in Actions menus, announce sorts, hide idle Clear filter, and make review decisions persist. Keep Q1–Q5 open for the human.

- [2026-12-22] **[Decide]**
  Human answered Q1 to Q5: one Sort by select, cards below 48rem, page-sticky header, two-state default column, dates newest first.

- [2026-12-22] **[Implement]**
  Applied Q1 to Q5 and findings N-01 to N-15 to the #wf-table screen at commit 6919268.
  - Screen and row Actions menus, CSV in the screen menu.
  - Sort announcements, loading, error and read-only states.
  - Total row, header help and Load more moved to T0379.

- [2026-12-22] **[Verify]**
  Reworked spec failed 20 checks first, then 82 wireframe checks passed. Full check failed only on T0373's button-alignment tests.

- [2026-12-22] **[Review]**
  Wireframe round 3 awaits human approval in review.html: 20 rows with persisted decisions and keyboard shortcuts.

- [2026-12-22] **[Review]**
  Round 3 rejected by @gpellicciotta: Show Started as local time with a UTC tooltip. Keep row and screen menus inside the viewport and anchored on scroll. Fix "Sessi/ons" at 200% text. Open log goes in the row menu.

- [2026-12-23] **[Implement]**
  Rebased onto eeb3137 and answered round 3 findings X1 to X9 at commit a7003b6.
  - Local Started times with UTC tooltips.
  - Menus flip above, clamp, and follow scroll.
  - Read-only rows keep the menu with Open log.

- [2026-12-23] **[Decide]**
  Added T0369 to needs: its anchored menu replaces the wireframe menu sketch in the app phase.

- [2026-12-23] **[Verify]**
  New X1 to X9 checks failed 11 times first; then 98 wireframe checks passed and the full check passed.

- [2026-12-23] **[Review]**
  Wireframe round 4 awaits approval in review.html, with new question Q6: keep one tab stop per Started time for its UTC tooltip?.

- [2026-12-23] **[Review]**
  Round 4 rejected by @gpellicciotta: Keep menus and tooltips inside the viewport at 320 px with 200% text; stop card links overlapping ⋯. Reuse T0369's menu behavior exactly, and put screen actions where T0369 says.

- [2026-12-23] **[Decide]**
  Human Q6: each time is one tab stop. Use one shared pattern across T0367, T0369 and T0370: time element with datetime plus the library tooltip, one open at a time, wrapping, 44 px tap area on phones.

- [2026-12-23] **[Decide]**
  Main gained T0382's escape probes; this branch's screens must pass them after rebase, not be skipped, before review.

- [2026-12-23] **[Doc]**
  From T0369 R5-05: the phone Sort by select clips its option at 320 px with 200% text. T0369's wireframe proposes appearance: base-select so the chosen option wraps; other browsers still clip.

- [2026-12-23] **[Implement]**
  Rebased onto aca9e92 and resolved round 4 findings Y1–Y10, Human Q6, T0369 R5-05, and T0382 at commit 7283c7c.
  - Top-bar Actions menu before account menu with verbatim T0369 place/attach behavior.
  - Shared Q6 time tooltip, wrapping base-select controls, and non-overlapping cards at 320 px.
  - Size note: review rework pushed ui-wireframes.html to 1,092 changed lines.

- [2026-12-23] **[Verify]**
  Red-phase probes failed 3 escape and 5 table checks; after rework, 144 wireframe checks, lint, and 2,960 fast tests passed.
  - 27 screenshots captured with zero overflow or errors in review-wireframe-r5/.
  - Updated review.html with live round 4 beside live round 5.

- [2026-12-23] **[Review]**
  Wireframe round 5 awaits approval in review.html before app implementation.

- [2026-12-23] **[Review]**
  Claude Code round 5 review (review-T0367-wf5) stopped on its five-hour limit before writing findings; rerun it after the limit resets.

- [2026-12-23] **[Review]**
  Round 5 wireframe rejected by @gpellicciotta after a Claude Code review: fix Z1 to Z6 and the Lows in review-findings-wireframe-r5-agent.md; Z4 and Y8 decided above; rebase on main.

- [2026-12-23] **[Implement]**
  Rebased onto main (9097fab) and resolved round 5 findings Z1–Z15 plus decisions Z4 and Y8 at commit a4a16196.
  - Wrapping pager pairs, overflow-triggered cards, and bounded scaffolding controls and logs.
  - Top-bar Download CSV with T0369 toasts, label tooltips, and no manual Refresh.
  - Size note: review rework pushed ui-wireframes.html to 1,323 changed lines.

- [2026-12-23] **[Verify]**
  Red-phase checks failed 8 Z1–Z15 tests; after rework, 152 wireframe checks, lint, 2,963 fast tests, and 180 sweep renders passed.
  - 26 wireframe views and 8 fresh gallery captures in review-wireframe-r6/.
  - Updated review.html with live round 5 beside live round 6.

- [2026-12-23] **[Review]**
  Wireframe round 6 awaits approval in review.html before app implementation.

- [2026-12-23] **[Suspended]**
  Continuation checkpoint suspended the task: needs human action: Approve wireframe round 6 at commit a4a16196 (review.html) or return rework findings. Next action: Approve wireframe round 6 at commit a4a16196 (review.html) or return rewor...

- [2026-12-23] **[Review]**
  Round 6 wireframe rejected by @gpellicciotta after a Claude Code review: fix R6-01, R6-02 and Z5, apply the R6-03 decision, and fix the Lows.

- [2026-12-23] **[Implement]**
  Rebased onto main (22462ddd) and resolved round 6 findings R6-01–R6-11 and Z5 plus decision R6-03 at commit ec1bdaea.
  - Retry loading state and focus, Clear filters in Actions menu, filter help toggle.
  - Shortened Cards below options, centered label tooltips, aligned times, unbroken pager ranges.
  - Size note: review rework pushed ui-wireframes.html to 1,457 changed lines.

- [2026-12-23] **[Verify]**
  Red-phase checks failed 7 R6 tests; after rework, 158 wireframe checks, lint, 2,964 fast tests (2,896 Vitest + 68 pytest), and 170 sweep renders passed.
  - 27 wireframe views and 8 fresh gallery captures in review-wireframe-r7/.
  - Updated review.html with live round 6 (88486a6) beside live round 7 (ec1bdaea).

- [2026-12-23] **[Review]**
  Wireframe round 7 at commit ec1bdaea awaits approval in review.html before app implementation.

- [2026-12-23] **[Review]**
  Round 7 wireframe rejected by @gpellicciotta: fix R7-02 and the Lows; R7-01 is settled by the round 7 Human Decision, so add no pager or Retry menu items.

- [2026-12-23] **[Implement]**
  Rebased onto main (1da3ec4e) and resolved round 7 findings R7-02–R7-05, R7-01 decision, and T0395 read-only row buttons at commit e5b2bb14.
  - Live Retry loading status populates while visible and clears on completion.
  - Compact 4-column variant proves 40rem vs 48rem switching and aligned Started.
  - Account button keeps title stepped aside by tooltips; read-only rows show Open log.
  - Size note: review rework pushed ui-wireframes.html to 1,549 changed lines.

- [2026-12-23] **[Verify]**
  Red-phase checks failed 3 R7 tests plus 1 read-only test; after rework, 158 wireframe checks, lint, 2,964 fast tests, and 190 sweep renders passed.
  - 29 wireframe views and 8 fresh gallery captures in review-wireframe-r8/.
  - Updated review.html with live round 7 (ec1bdaea) beside live round 8 (e5b2bb14).

- [2026-12-23] **[Review]**
  Wireframe round 8 at commit e5b2bb14 awaits approval in review.html before app implementation.

- [2026-12-23] **[Suspended]**
  Continuation checkpoint suspended the task: needs human action: Approve wireframe round 8 at commit e5b2bb14 in review.html or return rework findings. Next action: Approve wireframe round 8 at commit e5b2bb14 in review.html or return rew...

- [2026-12-23] **[Review]**
  Wireframe round 8 at e5b2bb1 approved by @gpellicciotta in the session: sorting, filtering, phone cards, paging and error handling checked; start building the table component.

- [2026-12-23] **[Implement]**
  Rebased onto main (fe9bd9f6) and implemented sortable, filterable data tables at 720a972c from modernize.server e1f28122.
  - Extended table-state.js with typed sorting, filtering, and hash sort state.
  - Added table.js, card layout CSS, shell sticky headers, and single-open tooltips.
  - Size note: wireframe plus full component pushed diff to 15 files, 3396 lines.

- [2026-12-23] **[Verify]**
  Verified red-first TDD, fast suites, integration, escape probes, and gallery visual comparison across themes.
  - 2910 Vitest, 68 pytest, 7 integration, 620 Playwright checks passed.
  - Screenshots compared in app-proof/ beside review-wireframe-r8/ at 1280 and 390 px.
  - Files touched: 15.
  - Lines touched: 3396.
  - Reopenings: 0.

- [2026-12-23] **[Doc]**
  Updated visual style gallery, visual-style-guide.md, components.md, and CHANGELOG.md citing modernize.server e1f28122.

- [2026-12-23] **[Verify]**
  Completion validation found 1 errors; pending fix turn 1 of 2.
  - TF017.

- [2026-12-23] **[Verify]**
  Linked gallery #table baseline screenshots from main, captured at round 8 before src changes, beside the app captures.
  - Before: [before 1280 light](T0367-add-a-sortable-and-filterable-table-to-the/review-wireframe-r8/gallery-table-1280-light.png), [before 1280 dark](T0367-add-a-sortable-and-filterable-table-to-the/review-wireframe-r8/gallery-table-1280-dark.png).
  - Before: [before 390 light](T0367-add-a-sortable-and-filterable-table-to-the/review-wireframe-r8/gallery-table-390-light.png), [before 390 dark](T0367-add-a-sortable-and-filterable-table-to-the/review-wireframe-r8/gallery-table-390-dark.png).
  - After: [after 1280 light](T0367-add-a-sortable-and-filterable-table-to-the/app-proof/gallery-table-after-desktop-light.png), [after 1280 dark](T0367-add-a-sortable-and-filterable-table-to-the/app-proof/gallery-table-after-desktop-dark.png).
  - After: [after 390 light](T0367-add-a-sortable-and-filterable-table-to-the/app-proof/gallery-table-after-mobile-light.png), [after 390 dark](T0367-add-a-sortable-and-filterable-table-to-the/app-proof/gallery-table-after-mobile-dark.png).

- [2026-12-23] **[Review]**
  Round 5 requested (mode: agent).

- [2026-12-23] **[Review]**
  Round 5 approved by @claude: Approved.
  - Findings: [review-findings-5.md](T0367-add-a-sortable-and-filterable-table-to-the/review-findings-5.md).

- [2026-12-23] **[Complete]**
  Task completed successfully.

- [2026-12-23] **[Review]**
  Final check by @gpellicciotta on main: 2910 unit and 356 related browser tests pass; the gallery table matches the approved wireframe at 1280 and 390 px, with no console errors.

## Human Decisions (2026-12-22)
- On phones the table becomes cards, with a "Sort by" select replacing the hidden header buttons.
- Numeric columns sort descending on the first click, as in modernize.server; other columns start ascending.

## Human Decisions on the Round 2 Questions (2026-12-22)
- Q1: on phones, one "Sort by" select whose options state column and direction in words; above six sortable columns, group options per column.
- Q2: tables switch to cards below 48rem (768 px) by default, overridable per table.
- Q3: keep the header sticky to the page; drop the 32rem scroll frame.
- Q4: the default sort column toggles between two states only, with no unsorted third state.
- Q5: date columns sort descending (newest first) on the first click, like numbers.
