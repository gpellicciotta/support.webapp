---
id: T0382
owner: "@claude"
needs: []
branch: task/T0382-stop-the-library-card-s-overflow-wrap-anywhere
worktree: .plan/work/T0382-stop-the-library-card-s-overflow-wrap-anywhere
status: completed
started_at: "2026-12-23T11:08:11Z"
ended_at: "2026-12-23T11:32:49Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 3, duration_s: 1948.7, input: 38, output: 9777, cache_read: 3539041, cache_write: 24397}
work_duration: 1864.9
review_status: approved
review_round: 3
review_requested_at: "2026-12-23T11:32:46Z"
reviewed_by: "@gpellicciotta"
completion-commit: 9209b0dc490540083cc0870fb2367b3677832156
---
# T0382: Stop the library card's overflow-wrap: anywhere breaking words mid-word at 320 px with 200% text

## Goals
Keep every word whole in library cards on phones with large text.

## Source
Agent wireframe review of support.webapp#T0370 round 3 (S2, S10), 2026-12-23: at 390 and 320 px with 200% text, words broke mid-word across the screen (Retry read R/e/t/r/y); the library `.card` rule `overflow-wrap: anywhere` contributes. T0367 and T0369 reviews saw the same at 200% text.

## Requirements
- Replace `overflow-wrap: anywhere` on `.card` and other library containers with rules that wrap at spaces and only break long unbreakable tokens such as paths and IDs, with a tooltip or truncation where needed.
- Never let a button label wrap inside a word; let buttons grow or stack instead.
- Document the rule in the style guide.

## Verification
- Browser tests at 390 and 320 px with 200% text on the gallery and the shared wireframe page assert no breaks inside words.

## Task Execution Steps
- [x] **[Implement]** Implement required changes for T0382.
- [x] **[Verify]**    Verify implementation with automated test suites.
- [x] **[Doc]**       Update documentation and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-23] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-23] **[Verify]**
  Started the full check in the background as PID 1892996, task bkxd2jgv3.
  - Command: python3 scripts/devops.py check.
  - Output: /tmp/t0382/check.txt.

- [2026-12-23] **[Review]**
  Review raised from agent to human.

- [2026-12-23] **[Implement]**
  Replaced overflow-wrap anywhere with break-word, kept button labels whole, and fixed squeezed cards, facts lists, chips, and entry-list tracks.
  - Commit: f49870c.

- [2026-12-23] **[Verify]**
  Focused specs pass on all four projects; full check passes apart from load flakes that pass on rerun.
  - Proof: validation-proof.md.
  - Screenshots: before and after pairs at 320 px, 200% text.

- [2026-12-23] **[Verify]**
  Recorded the task outcomes.
  - Files touched: 9.
  - Lines touched: 173.
  - Reopenings: 0.

- [2026-12-23] **[Verify]**
  Size note: the entry-list track fix adds a ninth counted file; it fixes a regression this sweep caused, so it stays.

- [2026-12-23] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-23] **[Review]**
  Round 1 rejected by @gpellicciotta: Selection rows now overflow their row and fieldset at 320 px with 200% text. Entry-list chips still clip long tokens without ellipsis or tooltip. Tighten the probe to catch overflow.

- [2026-12-23] **[Decide]**
  Human chose follow-up tasks for overflow outside the review findings: T0385 to T0388 own the excluded gallery sections.

- [2026-12-23] **[Implement]**
  Added the escaping-text probe; selection rows use a grid with narrow-screen stacking; chips cap at container width; entry-list chips wrap.
  - Commit: 75cb03a and follow-ups.
  - Chip-combo button grouping, review F3, stays with T0384.

- [2026-12-23] **[Verify]**
  Red phase: new probe tests failed on selection rows and entry-list chips; word-wrap and wireframe specs then passed, 108 of 108.

- [2026-12-23] **[Verify]**
  Full devops check passed after the last change: 2828 unit tests and 1418 browser tests; proof and round 2 screenshots in validation-proof.md.

- [2026-12-23] **[Verify]**
  Size note: round 2 crosses the typical line at 11 counted files; the probe and both fixes answer one rejection.
  - Files touched: 11.
  - Lines touched: 354.
  - Reopenings: 0.

- [2026-12-23] **[Review]**
  Round 2 requested (mode: human).

- [2026-12-23] **[Review]**
  Round 2 rejected by @gpellicciotta: Help page steps now clip text at 320 px with 200% text, and chip-combo buttons drop below wrapped labels at normal text sizes. Probe the help page too.

- [2026-12-23] **[Decide]**
  Human chose to fix the round 2 agent regressions, then approve; the review page is removed.

- [2026-12-23] **[Implement]**
  Fixed help steps clipping, chip-combo buttons dropping at 100% text, and hidden entry-list chips showing; probed the help page too.
  - Help 320 px mid-word breaks and two top-bar escapes go to T0388.
  - Merged-branch wireframe escapes, agent N3, stay with their tasks.

- [2026-12-23] **[Verify]**
  Red: six new tests failed on the three regressions; green: 250 related browser tests passed on four projects.

- [2026-12-23] **[Verify]**
  Full devops check passed after round 3: 2828 unit and 1446 browser tests; the earlier run's nine failures were network errors.
  - Files touched: 12.
  - Lines touched: 366.
  - Reopenings: 0.

- [2026-12-23] **[Review]**
  Round 3 requested (mode: human).

- [2026-12-23] **[Review]**
  Round 3 approved by @gpellicciotta.

- [2026-12-23] **[Complete]**
  Task completed successfully.

