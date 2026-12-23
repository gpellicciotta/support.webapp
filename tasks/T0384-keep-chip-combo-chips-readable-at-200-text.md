---
id: T0384
owner: "@claude"
session: claude-20261223-e3206d
needs: []
branch: task/T0384-keep-chip-combo-chips-readable-at-200-text
worktree: .plan/work/T0384-keep-chip-combo-chips-readable-at-200-text
status: completed
started_at: "2026-12-23T09:08:50Z"
ended_at: "2026-12-23T16:08:09Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 1800.2, input: 4, output: 8}
work_duration: 1808.6
review_status: approved
review_round: 5
review_requested_at: "2026-12-23T15:16:34Z"
reviewed_by: "@gpellicciotta"
completion-commit: 030269df056b93579ec80b6c9ab50ef7d1dd4acd
---
# T0384: Keep chip combo chips readable at 200% text, show why a choice is refused, and drop duplicate task IDs in options

## Goals
Make the chip combo box usable at large text sizes and clear about refused choices.

## Source
Agent review of support.webapp#T0368 wireframe round 5 (2026-12-23): V3 found Agents chips breaking one letter per line at 390 and 320 px with 200% text, caused by chip-combo CSS from T0378. Worker questions S2 (refusal reasons such as "T0105 is already chosen") and S3 (task ID shown twice in an option) were accepted as this follow-up. plan#T0926 requires no mid-word breaks at 320 px with 200% text.

## Requirements
- Wireframe the change in the `#wf-chip-combo` section first and compare app and wireframe side by side.
- At 200% text and 320 px, chip labels never break inside a word; move and remove buttons wrap below the label instead of squeezing it.
- Announce and show a refusal reason when a choice is rejected, for example an already chosen item.
- Hide an option's second line when its label already starts with that ID.
- Keep the reorderable mode and keyboard behavior from T0378.

## Verification
- Playwright tests at 1280, 390 and 320 px, light and dark, with 200% text, assert no mid-word breaks and visible refusal reasons.

## Task Execution Steps
- [x] **[Implement]** Draw the grouped buttons and refusal line in the wireframe screen.
- [x] **[Implement]** Author failing unit and browser tests for wrapping, refusals, and value lines.
- [x] **[Implement]** Implement the button group, refusal reasons, and value line rule.
- [x] **[Verify]**    Run the related specs and the full devops check.
- [x] **[Doc]**       Update the components spec, style guide, and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-23] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-23] **[Review]**
  Review raised from agent to human.

- [2026-12-23] **[Implement]**
  Took over from idle session claude-20261223-e3206d at the user's request; committed its 491 uncommitted lines as found.
  - Rebased on main after T0382 and T0381.

- [2026-12-23] **[Implement]**
  Resolved rebase conflicts: kept T0382's label flex basis 0 with T0384's grouped buttons, so desktop buttons stay beside labels.

- [2026-12-23] **[Verify]**
  After the rebase, 50 chip combo unit tests and 258 related browser tests passed on four projects.

- [2026-12-23] **[Verify]**
  Full devops check passed: 2840 unit and 1490 browser tests; fixed a load-sensitive banner alignment test that measured across a reflow.
  - Files touched: 12.
  - Lines touched: 580.
  - Reopenings: 0.

- [2026-12-23] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-23] **[Review]**
  Round 1 rejected by @gpellicciotta: Agent-first review by Antigravity (session review-T0384-1): popups anchor before options render and clip at 200% text; buttons split rows at 320 px; multi-line chips center buttons.
  - Findings: [review-findings-1.md](T0384-keep-chip-combo-chips-readable-at-200-text/review-findings-1.md).

- [2026-12-23] **[Implement]**
  Round 2: re-placed the list after rendering and capped its height; buttons stay on one row, level with the first line; message is a div.
  - Declined F5 specimen data: the wireframe shows modernize.server data by design.
  - F4 belongs to T0388, which fixes wireframe headings.

- [2026-12-23] **[Verify]**
  Round 2 full check passed: 2841 unit and 1514 browser tests; after rebasing onto T0388, 318 related browser tests passed.

- [2026-12-23] **[Review]**
  Round 2 requested (mode: human).

- [2026-12-23] **[Implement]**
  Round 3: popup scrolls within its capped box, never shorter than the input; buttons narrow to the new 44 px --target-floor; only labels beside buttons get top centering padding.
  - Size note: 15 files, 845 lines; the token needs contract and gallery entries.
  - Paired the gallery refusal with its chip; kept the live T0106 value-line demo.

- [2026-12-23] **[Review]**
  Round 2 rejected by @gpellicciotta: Agent-first review by Antigravity (session review-T0384-2): list overflows in short viewports, buttons below 44 px in narrow fields, read-only chips too tall.
  - Findings: [review-findings-2.md](T0384-keep-chip-combo-chips-readable-at-200-text/review-findings-2.md).

- [2026-12-23] **[Verify]**
  Round 3 full check passed: 2851 unit and 1546 browser tests; after rebasing onto T0385 to T0387, 418 related browser tests passed.

- [2026-12-23] **[Review]**
  Round 3 requested (mode: human).

- [2026-12-23] **[Review]**
  Round 3 rejected by @gpellicciotta: Agent-first review by Antigravity (session review-T0384-3): read-only chip labels pin to the top border; short viewports push the list off screen.
  - Findings: [review-findings-3.md](T0384-keep-chip-combo-chips-readable-at-200-text/review-findings-3.md).

- [2026-12-23] **[Implement]**
  Round 4: only chips with buttons align to the top; a cramped input scrolls to the viewport top so its list fits; screenshots regenerated.
  - Left F18 nested scrolling, Low: both scrollers stay usable.

- [2026-12-23] **[Verify]**
  Round 4 check failed only on a verify-ui load timeout that passes alone; after rebasing onto the merged main, 2864 unit and 422 related browser tests passed.

- [2026-12-23] **[Review]**
  Round 4 requested (mode: human).

- [2026-12-23] **[Review]**
  Round 4 rejected by @gpellicciotta: Agent-first review by Antigravity (session review-T0384-4): place() scrolls the input on every scroll event, trapping upward scrolling in short viewports.
  - Findings: [review-findings-4.md](T0384-keep-chip-combo-chips-readable-at-200-text/review-findings-4.md).

- [2026-12-23] **[Implement]**
  Round 5: scroll and resize only re-place the list, never scroll the input; the input keeps a scroll margin for its glow.
  - 2864 unit and 394 related browser tests passed.

- [2026-12-23] **[Review]**
  Round 5 requested (mode: human).

- [2026-12-23] **[Verify]**
  Final full check passed on 33a5123: 29 markdown files, 2864 unit, 1650 browser and 7 script tests.

- [2026-12-23] **[Review]**
  Round 5 approved by @gpellicciotta: Approved after Antigravity's round 5 approval, Claude's screenshot check, and a passing full check.
  - Findings: [review-findings-5.md](T0384-keep-chip-combo-chips-readable-at-200-text/review-findings-5.md).

- [2026-12-23] **[Verify]**
  Recorded task outcomes.
  - Files touched: 15.
  - Lines touched: 922.
  - Reopenings: 0.

- [2026-12-23] **[Complete]**
  Task completed successfully.

