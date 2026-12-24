---
id: T0379
owner: "@claude"
session: claude-20261224-ca45f8
needs: []
branch: task/T0379-add-a-sticky-total-row-header-help-or
worktree: .plan/work/T0379-add-a-sticky-total-row-header-help-or
status: completed
started_at: "2026-12-23T22:53:46Z"
ended_at: "2026-12-24T12:37:53Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 23, duration_s: 4921.5, input: 782, output: 198228, cache_read: 43707737, cache_write: 876613}
work_duration: 49445.6
review_status: approved
review_round: 7
review_requested_at: "2026-12-24T12:01:15Z"
reviewed_by: "@gpellicciotta"
completion-commit: 1dff7359ddbc55c708562904fd03f17ee07994b5
---
# T0379: Add a sticky total row, header help or link beside sort buttons, and Load more paging to the sortable table

## Goals
Add a sticky total row, header help or link beside sort buttons, and Load more paging to the sortable table.

## Task Execution Steps
- [x] **[Implement]** Implement required changes for T0379.
- [x] **[Verify]**    Verify implementation with automated test suites.
- [x] **[Doc]**       Update documentation and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Human Decision on Review Round 1 (2026-12-23)
Recorded by Claude as @gpellicciotta under delegation; findings in review-findings-1-agent.md.
- **[Decided]** Fix R1-01 and R1-03 to R1-09 as proposed.
  **[Why]** They break the human help rule, WCAG target size, focus visibility, or the spec.
- **[Decided]** R1-02 changes: a header's help button sits at the header cell's end edge, as in T0368's settings table, and always follows the label or sort button in DOM and Tab order.
  **[Why]** The human ruled that in tables, help buttons align to the column edge; the column name must still be read before its help.
- **[Decided]** A clicked header help opens inline under the header label, and the sticky header and total row follow its new height.
  **[Why]** The human rule is tooltip first, then inline help under the label, everywhere.

## Execution Log
- [2026-12-22] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-23] **[Review]**
  Review raised from agent to human.

- [2026-12-23] **[Implement]**
  Added the total row, header help or label links, Load more paging, and urlState false to table.js at c4d8a0c7.
  - Gallery Example work logs table shows all three features.
  - Size note: 9 files, 961 lines; one component and one specimen.

- [2026-12-23] **[Verify]**
  Unit tests failed 6 times first, then 2917 fast tests and the new gallery browser test passed in four projects.

- [2026-12-23] **[Visual]**
  Captured the gallery table before and after at 1440 and 390 px, light and dark, plus 320 px with 200% text.
  - Before: [1440 light](T0379-add-a-sticky-total-row-header-help-or/before/gallery-table-desktop-light.png), [390 dark](T0379-add-a-sticky-total-row-header-help-or/before/gallery-table-mobile-dark.png).
  - After: [1440 light](T0379-add-a-sticky-total-row-header-help-or/after/gallery-table-desktop-light.png), [390 dark](T0379-add-a-sticky-total-row-header-help-or/after/gallery-table-mobile-dark.png).
  - After: [sticky scrolled](T0379-add-a-sticky-total-row-header-help-or/after/totals-sticky-scrolled-desktop-light.png), [help open](T0379-add-a-sticky-total-row-header-help-or/after/totals-help-open-desktop-light.png).
  - After: [last page](T0379-add-a-sticky-total-row-header-help-or/after/totals-last-page-mobile-light.png), [320 px 200%](T0379-add-a-sticky-total-row-header-help-or/after/totals-320-text200-mobile-light.png).

- [2026-12-23] **[Doc]**
  Documented the options in components.md and visual-style-guide.md with decisions, and added a CHANGELOG entry. The #wf-table wireframe stays unchanged pending reviewer feedback.

- [2026-12-23] **[Verify]**
  Started supervised full check: plan tasks supervise T0379 -- python scripts/devops.py check, PID 2103913, run 20261223T232442-2103829-2f915f.

- [2026-12-23] **[Verify]**
  Supervised full check exited 0: lint, 2917 Vitest, 1804 Playwright with 144 skipped, 7 integration tests, and package dry run passed.
  - Evidence in validation-proof.md.
  - Files touched: 9.
  - Lines touched: 961.
  - Reopenings: 0.

- [2026-12-23] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-24] **[Review]**
  Round 1 rejected by @gpellicciotta: Round 1 rejected: fix R1-01 to R1-09 per review-findings-1-agent.md, with R1-02 changed by the Human Decision (help at the header cell's end edge, after the label in Tab order).
  - Findings: [review-findings-1.md](T0379-add-a-sticky-total-row-header-help-or/review-findings-1.md).

- [2026-12-24] **[Implement]**
  Fixed R1-01 to R1-09 at b13bbf0e: end-edge header help opening inline under the label, label link targets and focus, label tooltips, loading announcement, gallery list, and sticky dividers.
  - Size note: rework brings the task to 9 files, 1276 lines.
  - Splitting now would separate fixes from the features they repair.

- [2026-12-24] **[Decide]**
  Decided that a numeric column with help ends its label against the end-edge help button, not where the numbers end; the style guide records why.

- [2026-12-24] **[Verify]**
  Unit tests failed 6 times and browser tests 3 times on round 1 sources; then 2921 fast tests, 122 table browser tests, and lint passed.
  - Evidence in validation-proof.md, Review round 1 rework.

- [2026-12-24] **[Visual]**
  Captured the rework at 1440, 1024, 800, 390 and 320 px, light and dark, 100% and 200% text, with text spacing.
  - Before: round 1 review screenshots in review-r1-agent/.
  - After: [help open](T0379-add-a-sticky-total-row-header-help-or/after-r1/help-open-1440-light-100.png), [sticky](T0379-add-a-sticky-total-row-header-help-or/after-r1/help-open-sticky-1440-dark-100.png).

- [2026-12-24] **[Verify]**
  Started supervised full check: plan tasks supervise T0379 -- python scripts/devops.py check, PID 2696029, run 20261224T001818-2695984-b649c1.

- [2026-12-24] **[Verify]**
  Supervised check failed only menu.spec.js:282 in 4 projects: the totals table adds a second gallery label tooltip, breaking a strict locator.
  - Fixed the locator at the test's shown tooltip; 4 projects pass.
  - Undeclared file: tests/e2e/menu.spec.js, 2 lines.

- [2026-12-24] **[Verify]**
  Started supervised full check: plan tasks supervise T0379 -- python scripts/devops.py check, PID 2905467, run 20261224T004015-2905379-294083.

- [2026-12-24] **[Verify]**
  Supervised full check exited 0 at 54a41efa: lint, 2921 Vitest, 1806 Playwright with 146 skipped, 7 integration tests, and package dry run passed.
  - Evidence in validation-proof.md.
  - Files touched: 10.
  - Lines touched: 1279.
  - Reopenings: 0.

- [2026-12-24] **[Review]**
  Round 2 requested (mode: human).

- [2026-12-24] **[Review]**
  Round 2 rejected by @gpellicciotta: Round 2 rejected: fix R2-01 (end-justify short numeric header links) and R2-02 (end-align inline help in numeric headers) per review-findings-2-agent.md, with tests.
  - Findings: [review-findings-2.md](T0379-add-a-sticky-total-row-header-help-or/review-findings-2.md).

- [2026-12-24] **[Implement]**
  Fixed R2-01 and R2-02 at 24a96aa9: short numeric label links end-justify, and numeric inline help end-aligns.
  - components.md records both rules; CHANGELOG entry already covers the unreleased feature.

- [2026-12-24] **[Verify]**
  Two browser tests failed first with 8 px and 41.7 px offsets; then 124 table browser tests passed.
  - Evidence in validation-proof.md, Review round 2 rework.

- [2026-12-24] **[Visual]**
  Captured round 2 rework at 1440 and 390 px, light and dark, with numeric help open.
  - After: after-r2/short-numeric-desktop-light.png and after-r2/totals-help-open-desktop-dark.png.
  - Before: review-r2-agent/short-numeric-href-misaligned-1280-light.png and help-inline-open-1280-light.png.

- [2026-12-24] **[Verify]**
  Started supervised full check: plan tasks supervise T0379 -- python scripts/devops.py check, PID 3216221, run 20261224T012059-3216144-1f40ef.

- [2026-12-24] **[Verify]**
  Supervised check failed only table-state.spec.js:5 desktop-light: icons.svg request aborted by page.reload; 1807 tests passed.
  - Ten repeats per project reproduced it once in 20; T0379 never touches that test.

- [2026-12-24] **[Suspended]**
  Continuation checkpoint suspended the task: scope decision needed: split proposal for 1 independent deliverables. Next action: Decide the split proposal recorded in the continuation record, then resume the task.

- [2026-12-24] **[Decide]**
  @gpellicciotta accepted the split: the icons.svg reload flake in table-state.spec.js:5 moves to T0400; T0379 keeps 24a96aa9 and resumes for round 3 review.

- [2026-12-24] **[Verify]**
  Resumed after the T0400 split; at 24a96aa9, 2921 fast tests and 170 table, wireframe and menu browser tests passed.
  - Evidence in validation-proof.md, Round 3 resume.

- [2026-12-24] **[Review]**
  Round 3 requested (mode: human).

- [2026-12-24] **[Review]**
  Round 3 rejected by @gpellicciotta: Round 3 rejected: column help is unreachable in phone card mode; show each column's help beside its label in the first card only (H3-01), and fix R3-01.
  - Findings: [review-findings-3.md](T0379-add-a-sticky-total-row-header-help-or/review-findings-3.md).

- [2026-12-24] **[Implement]**
  Fixed H3-01 and R3-01 at ee8e75c4: the first card holding each field carries its column help, and numeric sort arrows center.
  - Decided: a field the Total card leaves out takes help to the first data card.
  - Size note: rework brings the task to 10 files, 1701 lines.

- [2026-12-24] **[Verify]**
  Three unit and two browser tests failed first; then 22 table unit and 174 table, wireframe and menu browser tests passed.
  - Evidence in validation-proof.md, Review round 3 rework.

- [2026-12-24] **[Visual]**
  Captured first-card help at 390 px light and dark, 320 px with 200% text, and numeric sort focus at 1440 px.
  - After: after-r3/cards-390-help-open-mobile-light.png.
  - Before: review-r3-human/cards-390-no-help.png.

- [2026-12-24] **[Verify]**
  Started supervised full check: plan tasks supervise T0379 -- python scripts/devops.py check, PID 588090, run 20261224T092456-587997-b0323c.

- [2026-12-24] **[Verify]**
  Supervised full check exited 0 at ee8e75c4: lint, 2924 Vitest, 1810 Playwright with 150 skipped, 7 integration tests, and package dry run passed.
  - Evidence in validation-proof.md.
  - Files touched: 10.
  - Lines touched: 1701.
  - Reopenings: 0.

- [2026-12-24] **[Review]**
  Round 4 requested (mode: human).

- [2026-12-24] **[Review]**
  Round 4 rejected by @gpellicciotta: Round 4 rejected: fix R4-01 to R4-04 in the card-mode help per review-findings-4-agent.md, keeping H3-01's first-card-only decision.
  - Findings: [review-findings-4.md](T0379-add-a-sticky-total-row-header-help-or/review-findings-4.md).

- [2026-12-24] **[Implement]**
  Fixed R4-01 to R4-04 at 2cf983a3: short card label links reach 44 px, card labels wrap, column 0 help labels the first data card title, stale rule removed.
  - Decided: the column 0 label sits on its own line above the title.
  - Size note: rework brings the task to 10 files, 1869 lines.

- [2026-12-24] **[Verify]**
  Three unit tests and the new browser test failed first, at 16 px and 165 px; then 25 unit and 176 table browser tests passed.
  - Evidence in validation-proof.md, Review round 4 rework.

- [2026-12-24] **[Visual]**
  Captured the synthetic card table at 390 px and 320 px with 200% text and spacing, light and dark.
  - After: after-r4/card-edges-320-200-spacing-dark.png.
  - Before: review-r4-agent/synthetic-card-edges-390-light.png.

- [2026-12-24] **[Verify]**
  Started supervised full check: plan tasks supervise T0379 -- python scripts/devops.py check, PID 929675, run 20261224T100347-929633-f82465.

- [2026-12-24] **[Verify]**
  Supervised full check exited 0 at 2cf983a3: lint, 2927 Vitest, 1812 Playwright with 152 skipped, 7 integration tests, and package dry run passed.
  - Evidence in validation-proof.md.
  - Files touched: 10.
  - Lines touched: 1869.
  - Reopenings: 0.

- [2026-12-24] **[Review]**
  Round 5 requested (mode: human).

- [2026-12-24] **[Review]**
  Round 5 rejected by @gpellicciotta: Round 5 rejected: fix R5-01 (column 0 card help right under its label) and R5-02 (non-sortable data columns keep data-label and card help, no action-slot overlap), with tests.
  - Findings: [review-findings-5.md](T0379-add-a-sticky-total-row-header-help-or/review-findings-5.md).

- [2026-12-24] **[Implement]**
  Fixed R5-01 and R5-02 at 01a4d6a6: column 0 card help opens under its label, and non-sortable data columns keep card labels and help.
  - Decided: non-sortable columns with type, numeric, help, or links hold data.
  - Size note: rework brings the task to 10 files, 2019 lines.

- [2026-12-24] **[Verify]**
  Two unit and two browser tests failed first, at 32 px and a missing # link; then 2928 fast and 178 table browser tests passed.
  - Evidence in validation-proof.md, Review round 5 rework.

- [2026-12-24] **[Visual]**
  Captured column 0 help and non-sortable data cards at 390 px, light and dark.
  - After: after-r5/card-col0-open-390-mobile-light.png.
  - Before: review-r5-agent/r5-card-col0-open-390-light.png.

- [2026-12-24] **[Verify]**
  Started supervised full check: plan tasks supervise T0379 -- python scripts/devops.py check, PID 1347478, run 20261224T104218-1347415-f64af4.

- [2026-12-24] **[Verify]**
  Supervised full check exited 0 at 01a4d6a6: lint, 2928 Vitest, 1814 Playwright with 154 skipped, 7 integration tests, and package dry run passed.
  - Evidence in validation-proof.md.
  - Files touched: 10.
  - Lines touched: 2019.
  - Reopenings: 0.

- [2026-12-24] **[Review]**
  Round 6 requested (mode: human).

- [2026-12-24] **[Review]**
  Human check by @gpellicciotta at 01a4d6a: at 390 and 320 px with 200% text, only the first card holds column help; Help for Turns opens 4 to 8 px under its label; no console errors.

- [2026-12-24] **[Review]**
  Round 6 rejected by @gpellicciotta: Round 6 rejected only for R6-01: formatTableCsv must keep non-sortable data columns by reusing isActionsColumn, with a unit test.
  - Findings: [review-findings-6.md](T0379-add-a-sticky-total-row-header-help-or/review-findings-6.md).

- [2026-12-24] **[Implement]**
  Addressed R6-01: formatTableCsv now reuses isActionsColumn, so only Actions columns leave the CSV; added a unit test with non-sortable data and Actions columns, failing first.

- [2026-12-24] **[Verify]**
  Fast suite passed 2929 Vitest tests, ESLint clean, and ui-wireframes-table Playwright passed 82 with 82 skipped at 11850f15.

- [2026-12-24] **[Verify]**
  Started supervised full check: plan tasks supervise T0379 -- python scripts/devops.py check, PID 1652956, run 20261224T111729-1652915-a3ca17.

- [2026-12-24] **[Verify]**
  Supervised check failed only admin-system-events mobile-light on an aborted icons.svg request; it passed 10 of 10 repeats alone, and the CSV-only diff cannot reach it.

- [2026-12-24] **[Verify]**
  Reran supervised full check at 11850f15: plan tasks supervise T0379 -- python scripts/devops.py check, PID 1991292, run 20261224T113916-1991107-6dbd08.

- [2026-12-24] **[Verify]**
  Supervised full check exited 0 at 11850f15: lint, 2929 Vitest, 1814 Playwright with 154 skipped, 7 integration tests, and package dry run passed; evidence in validation-proof.md.

- [2026-12-24] **[Review]**
  Round 7 requested (mode: human).

- [2026-12-24] **[Review]**
  Final human review by @gpellicciotta: round 7 approved; R7-01 to R7-03 concern formatTableCsv beyond this task's scope and moved to T0401, which the release now needs.

- [2026-12-24] **[Review]**
  Round 7 approved by @gpellicciotta.
  - Findings: [review-findings-7.md](T0379-add-a-sticky-total-row-header-help-or/review-findings-7.md).

- [2026-12-24] **[Verify]**
  Merged main at 2cce262b, kept both CHANGELOG sides; fast tests passed (68 + 3048); started 'plan tasks supervise T0379 -- python scripts/devops.py check' as PID 2373520.

- [2026-12-24] **[Verify]**
  Supervised 'python scripts/devops.py check' (PID 2373520) exited 0 on merge commit 2cce262b: 2348 browser tests passed, 160 skipped, 7 integration tests passed.

- [2026-12-24] **[Complete]**
  Task completed successfully.

- [2026-12-24] **[Review]**
  Final check by @gpellicciotta on main 1dff7359: 3048 unit and 302 table and word-wrap browser tests pass; header help shows at 1280 px and in the first card on phones, no page scroll at 320 px with 200% text.

