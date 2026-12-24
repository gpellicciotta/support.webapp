---
id: T0397
owner: "@claude"
session: claude-20261223-47369f
needs: []
branch: task/T0397-show-field-help-text-without-a-background-in
worktree: .plan/work/T0397-show-field-help-text-without-a-background-in
status: completed
started_at: "2026-12-23T22:00:29Z"
ended_at: "2026-12-24T00:23:28Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 6, duration_s: 5793.6, input: 391643, output: 134463, cache_read: 22160861, cache_write: 152125}
  review: {turns: 2, duration_s: 379.4, input: 123731, output: 30413, cache_read: 2673052, cache_write: 72500}
review_status: approved
review_round: 2
review_requested_at: "2026-12-24T00:20:26Z"
review_session: antigravity-20261224-4ef54b
work_duration: 8577.3
contributors: "@gemini"
reviewed_by: "@gemini"
completion-commit: cf08728d5befb58a8f2f432409ca7e97473782c5
---
# T0397: Show field help text without a background, in the hint color, through its own help-text token

## Goals
Make field help consistent, as the human decided on 2026-12-23 in T0368's round 12 review.
- The help button always sits beside the label or name it describes, never in a column of its own.
- Hovering or focusing the help button shows the help as a tooltip first.
- Clicking it shows the help inline, right under that label or name; in a side label column it wraps inside that column.
- Opened help text has no background and the hint's color, through `.field__help` and a new `--color-text-help` token.
Completion check: `npx playwright test tests/e2e/form.spec.js tests/e2e/ui-wireframes.spec.js` and the CSS contract unit tests.

## Task Execution Steps
- [x] **[Implement]** Implement required changes for T0397.
- [x] **[Verify]**    Verify implementation with automated test suites.
- [x] **[Doc]**       Update documentation and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-23] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-23] **[Implement]**
  Added `--color-text-help` to contract and all looks, placed column-form help buttons beside labels, enabled focus preview, and styled `.field__help` without background.
  - Size note: 17 files needed for atomic contract, look, field/form, gallery, doc, and test parity.

- [2026-12-23] **[Verify]**
  Verified Vitest (2946), Playwright (208 form/wireframes/field/polish, 180 word-wrap/gallery), pytest (68), ESLint, and Markdown lint.
  - Before: [field](T0397-show-field-help-text-without-a-background-in/before-field-desktop-light.png), [form](T0397-show-field-help-text-without-a-background-in/before-form-desktop-light.png).
  - After: [field](T0397-show-field-help-text-without-a-background-in/after-field-desktop-light.png), [form](T0397-show-field-help-text-without-a-background-in/after-form-desktop-light.png).

- [2026-12-23] **[Doc]**
  Updated visual-style-guide.md, components.md, gallery token specimen, and CHANGELOG.md for `--color-text-help`, focus preview, and help button placement.

- [2026-12-23] **[Verify]**
  Recorded task outcomes.
  - Files touched: 17.
  - Lines touched: 205.
  - Reopenings: 0.

- [2026-12-23] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-23] **[Review]**
  Round 1 rejected by @claude: The four goals are met.
  - Findings: [review-findings-1.md](T0397-show-field-help-text-without-a-background-in/review-findings-1.md).

- [2026-12-23] **[Decide]**
  Human decided the token is --color-text-help, matching --color-text and --color-text-muted; rename --color-help-text everywhere before review.

- [2026-12-23] **[Verify]**
  Ran the regression test red then green, and passed the full devops check with Markdown lint, Ruff, ESLint, pytest, Vitest, Playwright, and package dry-run.
  - Evidence: [validation-proof.md](T0397-show-field-help-text-without-a-background-in/validation-proof.md), Round 2 Rework section.
  - Before: [mobile](T0397-show-field-help-text-without-a-background-in/before-counter-mobile-light.png); after: [mobile](T0397-show-field-help-text-without-a-background-in/after-counter-mobile-light.png).

- [2026-12-23] **[Doc]**
  Added a CHANGELOG entry for the counter track fix in column-form fields with a help button.

- [2026-12-23] **[Implement]**
  Gave column-form help fields with a counter a fourth max-content counter track, dropped the 6ch hint reservation, and fixed the stale form.css header comment.
  - Track 3 is 0fr; a zero-height ::after spanning tracks 3-4 keeps control width.
  - Added a regression test with a long hint and a 1200 / 5000 counter.

- [2026-12-23] **[Implement]**
  Renamed --color-help-text to --color-text-help in the contract, looks, field CSS, gallery, docs, CHANGELOG, and tests, per the recorded decision.

- [2026-12-23] **[Verify]**
  Started the post-rename full devops check on 7404e380 under plan tasks supervise, since the earlier rerun ended with its session.
  - Vitest 2946 passed and ESLint passed after the rename.

- [2026-12-23] **[Decide]**
  Human decided in T0368 round 13: opened help always appears under its label; in a side label column it wraps inside that column.

- [2026-12-24] **[Implement]**
  Moved opened column-form help under its label, wrapping inside the label column, per the round 13 decision; the control spans rows 1 and 2 so messages stay under it.
  - Size note: 17 files, 413 lines; label-column help reworks form.css row rules.

- [2026-12-24] **[Verify]**
  Ran the new help placement test red then green; the completion check, field specs, Vitest, ESLint, and Markdown lint passed.
  - Evidence: validation-proof.md, Round 13 Rework section.
  - Before: [desktop](T0397-show-field-help-text-without-a-background-in/before-help-under-label-desktop-light.png); after: [desktop](T0397-show-field-help-text-without-a-background-in/after-help-under-label-desktop-light.png).

- [2026-12-24] **[Doc]**
  Documented label-column help in visual-style-guide.md and components.md, and added a CHANGELOG entry.

- [2026-12-24] **[Verify]**
  Started the full devops check on 91721d3e under plan tasks supervise, PID 2535791.
  - Command: .venv/bin/python scripts/devops.py check.
  - Run 20261224T000009-2535701-55ed8b.

- [2026-12-24] **[Verify]**
  Supervised full devops check on 91721d3e exited 0: Markdown lint, Ruff, pytest 68, Vitest 2946, Playwright 1726 passed, integration 7, package dry-run.
  - Evidence: validation-proof.md, Round 13 Rework section.

- [2026-12-24] **[Verify]**
  Recorded task outcomes.
  - Files touched: 17.
  - Lines touched: 413.
  - Reopenings: 0.

- [2026-12-24] **[Review]**
  Round 2 requested (mode: agent).

- [2026-12-24] **[Review]**
  Round 2 approved by @gemini: Approved.
  - Findings: [review-findings-2.md](T0397-show-field-help-text-without-a-background-in/review-findings-2.md).

- [2026-12-24] **[Complete]**
  Task completed successfully.

- [2026-12-24] **[Review]**
  Final check by @gpellicciotta on main: 2966 unit and 296 field browser tests pass; focus shows a tooltip 4 px under a closed help button; open help sits under the label at its text start, hint-colored, no background.

