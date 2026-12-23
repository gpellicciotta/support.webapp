---
id: T0369
owner: "@gemini"
session: antigravity-20261223-09a63e
needs: []
branch: task/T0369-anchor-every-actions-menu-under-its-button-and
worktree: .plan/work/T0369-anchor-every-actions-menu-under-its-button-and
status: completed
started_at: "2026-12-23T13:45:45Z"
ended_at: "2026-12-23T16:40:04Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 20, duration_s: 15718.3, input: 261205, output: 199688, cache_read: 45313102, cache_write: 690361}
  review: {turns: 3, duration_s: 1180.0, input: 466276, output: 67182, cache_read: 7169654}
review_status: approved
review_round: 8
work_duration: 10458.8
size_status: approved
size_estimate: 21 files, 2000 lines
size_approved: 21 files, 2000 lines
size_approved_by: "@gpellicciotta"
size_approved_at: "2026-12-23T07:26:20Z"
review_requested_at: "2026-12-23T16:35:56Z"
review_session: antigravity-20261223-d852b8
contributors: "@claude"
reviewed_by: "@gemini"
completion-commit: f5465d9adeb07ff0b0850a3fe4cee8163e3cc062
---
# T0369: Anchor every Actions menu under its button and add Download actions, promoted from modernize.server

## Goals
Make the Actions menu open right under its ⋯ button in every app, with downloads as menu actions.

## Source
Created on 2026-12-22 from the human's review of the plan web UI, which should reuse the Modernize UI's recent improvements.

## Requirements
- Promote modernize.server's menu anchoring (`modernize.server/src/modernize_server/webapp/app.js`, `align: 'end'`), naming the source commit.
- The menu opens 4 px below its button, end-aligned, flips up near the bottom, and stays inside the viewport.
- Add a download action helper on `file-download.js` for actions such as Download Formatted and Download Raw.
- Update the wireframe first and get it approved before changing the app.
- Compare app and wireframe side by side at 1280 and 390 px, light and dark, and open every menu, popover and tooltip.

## Verification
- A Playwright test that measures the menu position next to its button at 1280, 390 and 320 px, top and bottom of the page.

## Task Execution Steps
- [x] **[Implement]** Implement required changes for T0369.
- [x] **[Verify]**    Verify implementation with automated test suites.
- [x] **[Doc]**       Update documentation and CHANGELOG.md.
- [x] **[Implement]** Rebase on main; make T0382's wireframe and gallery escape checks pass for this task's screens.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-22] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-22] **[Doc]**
  Added the Actions menu wireframe at eda96b3, promoted from modernize.server 4bf44532. Preview passed at 1280, 390 and 320 px in both themes; see validation-proof.md.

- [2026-12-22] **[Decide]**
  Approve review.html entries W1 to W6 before implementation: default end alignment, scrolling fallback, attachMenus, downloadAction, sentence-case labels, downloads after a separator.

- [2026-12-22] **[Verify]**
  Lint and 2757 unit tests passed. Eight pre-existing button-alignment browser failures from commit 97810f0 are tracked as T0373.

- [2026-12-22] **[Doc]**
  Expect an add/add conflict with T0367 and T0368 on docs/design/ui-wireframes.html; merge the screens into one page.

- [2026-12-22] **[Review]**
  Round 1 rejected by @gpellicciotta: Placement is right, but the wireframe omits the Actions-menu-only rule, plan's log toolbar mapping, download progress and failure states, and attachMenus would end-align text pickers.

- [2026-12-22] **[Doc]**
  Rebased on main and reworked the wireframe at 73071b5 around plan's session log, answering F1 to F8. Preview passed at 1280, 390 and 320 px in both themes.

- [2026-12-22] **[Doc]**
  Added the Actions-menu rule to the visual style guide. Its Why line is our inference and needs confirmation.

- [2026-12-22] **[Decide]**
  Approve review.html round 2 entries W1 to W10: trigger-based alignment, attachMenus skipping owned triggers, download states, runtime file names, and which log controls stay visible.

- [2026-12-22] **[Verify]**
  Lint, 66 pytest and 2745 Vitest tests passed; 1204 browser tests passed. The eight button-alignment failures predate this task and are tracked as T0373.

- [2026-12-22] **[Doc]**
  Size note: the estimate is 10 files and 480 lines, above the typical line, since download states render inside the anchored menus.

- [2026-12-22] **[Review]**
  Round 2 rejected by @gpellicciotta: Rule text contradicts visible View/Follow/pager and the library's action bar; wireframe plan's real log places; trigger rule breaks todos status menu; disabled reasons unreachable by keyboard.

- [2026-12-22] **[Decide]**
  Waits for T0376, a shared wireframe page skeleton; rebase onto it and move this task's screen into its own scoped section.

- [2026-12-22] **[Doc]**
  Rebased on the shared wireframe skeleton and rebuilt the screen at 16fef6f around plan's Sessions, log page and task log tab, per plan#T0934. Preview passed at 1280, 390 and 320 px.

- [2026-12-22] **[Doc]**
  Rewrote the style guide rule: actions and view options go in the Actions menu; each visible control states its reason. The Why line still needs confirmation.

- [2026-12-22] **[Decide]**
  Approve round 3 entries W1 to W12, choose download label casing (W11), and decide whether the screen action bar change becomes a follow-up task (W3).

- [2026-12-22] **[Verify]**
  Lint, 66 pytest and 2759 Vitest tests passed; 1235 browser tests passed. Eight T0373 failures predate this task; one admin-changelog failure passed on three reruns.

- [2026-12-22] **[Review]**
  Round 3 rejected by @gpellicciotta: Keep phones' Sort by select and sortable headers, per the human rule and T0367. Fix Try again overflow. Show local times with UTC tooltips. Do the action bar here.

- [2026-12-23] **[Doc]**
  Round 4 wireframe keeps T0367 sorting, shows local times with UTC tooltips, fits toasts, and applies the reader realm.

- [2026-12-23] **[Decide]**
  Screen actions go in the top bar Actions menu; only visible actions with a visible-reason render as bar buttons.

- [2026-12-23] **[Verify]**
  Preview passed at 1280, 390 and 320 px in both themes; devops check exited 0 with 1342 browser tests passed.

- [2026-12-23] **[Size]**
  Size note: 21 counted files and an estimated 2000 lines exceed the large line, so we request size approval.

- [2026-12-23] **[Size]**
  Size approval requested for 21 files, 2000 lines.

- [2026-12-23] **[Review]**
  Suspended for human review of round 4 entries W1 to W12, the Why line, the action bar design, and size.

- [2026-12-23] **[Size]**
  Size approved by @gpellicciotta for 21 files, 2000 lines.

- [2026-12-23] **[Review]**
  Round 4 rejected by @gpellicciotta: At 320 px with 200% text, keep menus and toasts inside the viewport, and stop mid-word breaks. Draw the action bar, and drop the fallback that shows every action.

- [2026-12-23] **[Decide]**
  Human Q6: each time is one tab stop. Use one shared pattern across T0367, T0369 and T0370: time element with datetime plus the library tooltip, one open at a time, wrapping, 44 px tap area on phones.

- [2026-12-23] **[Doc]**
  Round 5 wireframe at 751d4cf fits menus and toasts at 200% text, stops mid-word breaks, draws the reasoned action bar, and drops the fallback.

- [2026-12-23] **[Verify]**
  Both previews passed at 1280, 390 and 320 px, including 200% text and text spacing; devops check exited 0 with 1342 browser tests passed.

- [2026-12-23] **[Review]**
  Suspended for human review of round 5 entries W1 to W14 in review.html.
  - W10: hide or keep an empty Actions menu?.
  - W12: confirm or replace the Why line.
  - W13: T0367's Sort by select clips at 320 px, 200% text.

- [2026-12-23] **[Review]**
  Round 5 rejected by @gpellicciotta: Keep Publish in the Actions menu too, per the human rule. Put Delete task last, right-align bar buttons on phones, and fix dates and Sort by at 320 px.

- [2026-12-23] **[Decide]**
  Main gained T0382's escape probes; this branch's screens must pass them after rebase, not be skipped, before review.

- [2026-12-23] **[Doc]**
  Round 6 wireframe at cabb626 keeps every action in the Actions menu, puts Delete task last, end-aligns bar buttons, and keeps dates and Sort by whole at 320 px.

- [2026-12-23] **[Implement]**
  Rebased on main 6f3b062 with T0382 escape probes and T0386 menu fixes; main's wireframe probes pass for this screen, and the companion preview runs them in every place and menu.

- [2026-12-23] **[Verify]**
  devops check exited 0 at cabb626: 2837 Vitest, 1534 Playwright, 68 pytest. Both previews passed; one wireframe test timed out under load 45 and passed alone.

- [2026-12-23] **[Review]**
  Round 6 asks the human about review.html entries W5, W6, W9, W10 and W11.
  - W5: base-select Sort by, or a Sort menu button?.
  - W6: keep the Live menu twin; add Mode twins?.
  - W9, W10, W11: toast position, empty menu, Why line.

- [2026-12-23] **[Review]**
  Round 6 requested (mode: agent).

- [2026-12-23] **[Review]**
  Round 6 rejected by @gemini: Rejected as finished task work (3 blocking defects).** The branch at `43ca2eb` contains only Phase 1 (the `#wf-actions-menu` wireframe, visual.
  - Findings: [review-findings-6.md](T0369-anchor-every-actions-menu-under-its-button-and/review-findings-6.md).

- [2026-12-23] **[Review]**
  Round 6 rejected by @gemini: the round 6 wireframe passes, but Phase 2 is missing and waits for human wireframe approval. Unchecked steps 1 to 3, which covered only Phase 1.

- [2026-12-23] **[Review]**
  Suspended for human approval of the round 6 wireframe in review.html before Phase 2.
  - W5: base-select Sort by, or a Sort menu button?.
  - W6: keep the Live menu twin; add Mode twins?.
  - W9, W10, W11: toast position, empty menu, Why line.

- [2026-12-23] **[Review]**
  Round 6 wireframe approved by @gpellicciotta after Antigravity's review passed it and Claude's own screenshot check; W5, W6, W9 to W11 decided under Human Decision; start Phase 2.

- [2026-12-23] **[Decided]**
  Work loop handed the task from @claude, removed from the loop agents, to @gemini in a new session.

- [2026-12-23] **[Implement]**
  Implemented Phase 2 in commits c61e046 to cc2c536: menu anchoring, downloadAction, Actions menu action bar, docs, demos, and tests.

- [2026-12-23] **[Size]**
  Size note: 29 counted files and 2740 lines exceed the 21-file, 2000-line estimate after adding 8 undeclared toast, popover, shell, gallery, and router test files.

- [2026-12-23] **[Verify]**
  Verified cc2c536: lint, 68 pytest, 2872 Vitest, 662 affected Playwright, 7 integration, pack dry-run, and side-by-side portal pairs passed.
  - After captures linked in validation-proof.md at 1280, 390, and 320 px.
  - Files touched: 29.
  - Lines touched: 2740.
  - Reopenings: 0.

- [2026-12-23] **[Verify]**
  Completion validation found 3 errors; pending fix turn 1 of 2.
  - TF017.

- [2026-12-23] **[Review]**
  Round 7 requested (mode: agent).

- [2026-12-23] **[Review]**
  Round 7 rejected by @gemini: Rejected (1 blocking defect).** Phase 2 cleanly delivers menu anchoring (`anchor.js`, `menu.js`, `attachMenus`, `data-menu-align`), `downloadAction` (`file-download.js`, `toast.js`), the Actions-menu `screen-action-bar.js`,.
  - Findings: [review-findings-7.md](T0369-anchor-every-actions-menu-under-its-button-and/review-findings-7.md).

- [2026-12-23] **[Implement]**
  Fixed Round 7 defect in e2f9dd5: hid label tooltips while a trigger's menu or popover is open, removed duplicate gallery title, and added TDD tests.

- [2026-12-23] **[Size]**
  Size note: Round 7 rework adds src/js/tooltip.js and tests/unit/tooltip.test.js, bringing totals to 31 counted files and 2823 lines.

- [2026-12-23] **[Verify]**
  Verified e2f9dd5: lint, 68 pytest, 2892 Vitest, 48 menu.spec.js plus 248 affected Playwright tests, 7 integration, pack dry-run, and side-by-side pairs passed.
  - Side-by-side after captures confirm zero protruding tooltip at 1280, 390, and 320 px.
  - Files touched: 31.
  - Lines touched: 2823.
  - Reopenings: 0.

- [2026-12-23] **[Review]**
  Round 8 requested (mode: agent).

- [2026-12-23] **[Review]**
  Round 8 approved by @gemini: Approved (0 blocking defects).** Commit `af0f8cf` resolves every item from Round 7's Required Rework cleanly with no regressions:.
  - Findings: [review-findings-8.md](T0369-anchor-every-actions-menu-under-its-button-and/review-findings-8.md).

- [2026-12-23] **[Complete]**
  Task completed successfully.

- [2026-12-23] **[Review]**
  Final check by @gpellicciotta: 2892 unit and 520 related browser tests pass on main; the menu opens 4 px under its button, end-aligned, inside the viewport; the wireframe's horizontal-dot icon moves to T0391.

## Human Decision (2026-12-23)
Claude decided these in the user's name, under the user's delegation of final reviews.
- **[Decided]** W5: accept `appearance: base-select`, so Sort by stays a native select that wraps its option.
  **[Why]** One native control beats a new menu button; only browsers without base-select clip, at 320 px with 200% text.
- **[Decided]** W6: keep the Live checkbox twin, and add Mode as three radio items in the Actions menu.
  **[Why]** The Actions-menu rule keeps every visible action in the menu too.
- **[Decided]** W9: keep the shell's single toast region, as ADR-0004 places it.
  **[Why]** No recorded rule moves toasts next to their control, and one region stays predictable.
- **[Decided]** W10: hide the ⋯ while a route registers no actions, moving focus to `#main` if it had focus.
  **[Why]** A menu with only a disabled item is a dead end.
- **[Decided]** W11: confirm the Why line, since modernize.server#T0089 states that goal.
  **[Why]** The approved task names predictable action placement as its aim.

## Human Decision (2026-12-22)
- Every action of a screen goes in its Actions menu; a visible button only where it adds a lot of value, never by default.
- The action stays in the menu too, as recorded in full in modernize.server#T0093 on 2026-12-22.
- Document this rule in the visual style guide with the menu component.

## Note (2026-12-22)
- The human already approved, for plan's logs: one mode switch plus a visible Live toggle in the main view (plan#T0934).
- Those two count as high-value visible controls; everything else (downloads, load more, view options) belongs in the Actions menu.
- Reconcile `screen-action-bar.js` (ADR-0004) with the Actions-menu-only rule: registered actions go to the menu by default, visible only when marked high-value with a reason.
