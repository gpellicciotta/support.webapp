---
id: T0313
owner: "@claude-code"
needs: []
branch: —
worktree: —
status: completed
started_at: "2026-12-11T11:00:37Z"
ended_at: "2026-12-11T11:43:54Z"
review: agent
preview: none
protocol: standard
review_status: approved
review_round: 1
review_requested_at: "2026-12-11T11:22:48Z"
reviewed_by: "@codex"
review_session: codex-20261211-19b0b1
completion-commit: 12251476aa6d6cff1cc05fac7d581356835320d0
---
# T0313: Keep label tooltips from throwing when a closing popover returns focus to an icon-button trigger

## Goals
A keyboard-closed popover hides its panel, and Chromium moves focus back to the trigger during that hide.
The label tooltip's `focusin` then calls `showPopover()` mid-hide, which throws `InvalidStateError` and leaves the label hidden.
Make `attachLabelTooltips` and `attachTooltip` wait for the running show or hide to finish, then show the tooltip.
The todos webapp found this in its T0441, and the user chose this upstream fix and a 0.6.1 release.
Completion check: `npx playwright test tests/e2e/tooltip.spec.js` passes with no page errors.
Size estimate: 2 files, 60 lines

### Declared Files
- src/js/tooltip.js
- tests/e2e/tooltip.spec.js

### Tests
- Unit: none (jsdom has no popover top layer, so the error cannot occur there)
- Integration: keyboard-close an icon-button menu, then expect no page errors and a visible label tooltip.

## Task Execution Steps
- [x] **[Implement]** Add an e2e test that keyboard-closes a popover with an icon-button trigger.
- [x] **[Verify]**    Prove the test fails with InvalidStateError before the fix.
- [x] **[Implement]** Retry showPopover after the running hide in both tooltip kinds.
- [x] **[Verify]**    Run the tooltip, popover, and menu e2e tests and the full checks.
- [x] **[Doc]**       Update CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-11] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-11] **[Verify]**
  Reproduced the InvalidStateError in two new e2e tests, then fixed both tooltip kinds; tooltip, popover, menu e2e and full checks pass.
  - Files touched: 2.
  - Lines touched: 72.
  - Reopenings: 0.

- [2026-12-11] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-11] **[Review]**
  Round 1 approved by @codex: [Decided]** Approved.
  - Findings: [review-findings-1.md](T0313-keep-label-tooltips-from-throwing-when-a-closing/review-findings-1.md).

- [2026-12-11] **[Review]**
  Codex approved round 1 with no defects; findings in review-findings-1.md.

- [2026-12-11] **[Complete]**
  Task completed successfully.

