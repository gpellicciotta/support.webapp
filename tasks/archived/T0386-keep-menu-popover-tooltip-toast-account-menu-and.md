---
id: T0386
owner: "@gemini"
session: antigravity-20261223-919485
needs: []
branch: task/T0386-keep-menu-popover-tooltip-toast-account-menu-and
worktree: .plan/work/T0386-keep-menu-popover-tooltip-toast-account-menu-and
status: completed
started_at: "2026-12-23T11:48:19Z"
ended_at: "2026-12-23T13:55:19Z"
review: different-agent
preview: none
protocol: standard
usage:
  worker: {turns: 4, duration_s: 1610.7, input: 1111182, output: 104475, cache_read: 20689629}
  review: {turns: 1, duration_s: 1075.4, input: 48, output: 11314, cache_read: 1347011, cache_write: 58159}
work_duration: 4487.9
review_status: approved
review_round: 1
review_requested_at: "2026-12-23T13:12:48Z"
reviewed_by: "@claude"
review_session: claude-20261223-43105e
completion-commit: 5ba78cf7f700cc56939b649355fc69abcfe8f5ca
---
# T0386: Keep menu, popover, tooltip, toast, account menu, and detail panel text inside its boxes on phones with 200% text

## Goals
Keep every word of these sections inside its own box on phones with large text, so nothing overlaps or clips.
Sections: menu, popover, tooltip, toast, account-menu, detail-panel.

## Source
The escaping-text probe from support.webapp#T0382 (2026-12-23) flagged these sections at 320 and 390 px with 200% text, with and without WCAG 1.4.12 text spacing.
Menu items run past the overlay specimens; quiet toast buttons are narrower than their labels; the detail panel clips its title; the account menu avatar and text leave the top bar frame.
Most of this predates T0382; T0382 excluded these sections from its page-wide checks, naming this task.

## Requirements
- Remove this task's sections from the known-escape exclusions in `tests/e2e/word-wrap.spec.js` or `tests/e2e/ui-wireframes.spec.js` first, and record the failing run.
- Wrap text between words; break only long paths, IDs, and emails; never break a plain word to fit.
- Truncate only where the design specifies it, with a visible ellipsis and the full text as tooltip and accessible name.
- Check each flagged spot on a screenshot first; a probe false positive gets a probe fix and a unit fixture instead.
- Capture before and after screenshots at 320 px with 200% text in light and dark themes.

## Task Execution Steps
- [x] **[Implement]** Remove the exclusions and record the failing escaping-text checks.
- [x] **[Implement]** Fix the flagged components in their stylesheets, with gallery and guide updates.
- [x] **[Verify]**    Run the word-wrap and wireframe specs, then the full devops check.
- [x] **[Doc]**       Update the visual style guide and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-23] **[Doc]**
  Companion task file scaffolded at task creation, from the T0382 escaping-text probe findings.

- [2026-12-23] **[Review]**
  Review raised from agent to different-agent.

- [2026-12-23] **[Implement]**
  Removed T0386 known-escape exclusions in word-wrap.spec.js and captured red-phase failures and before screenshots at 320 px with 200% text.

- [2026-12-23] **[Implement]**
  Fixed menu, popover, checkbox, tooltip, toast, account-menu, detail-panel, inline-confirm, button, selection, and gallery styles, adding open-overlay browser and unit tests.

- [2026-12-23] **[Visual]**
  Captured before and after screenshots for all six sections at 320 px with 200% text in light and dark themes.
  - Before light: [menu](T0386-keep-menu-popover-tooltip-toast-account-menu-and/before-menu-320-light.png), [detail-panel](T0386-keep-menu-popover-tooltip-toast-account-menu-and/before-detail-panel-320-light.png), [toast](T0386-keep-menu-popover-tooltip-toast-account-menu-and/before-toast-320-light.png).
  - After light: [menu](T0386-keep-menu-popover-tooltip-toast-account-menu-and/after-menu-320-light.png), [detail-panel](T0386-keep-menu-popover-tooltip-toast-account-menu-and/after-detail-panel-320-light.png), [toast](T0386-keep-menu-popover-tooltip-toast-account-menu-and/after-toast-320-light.png).
  - Full set of 24 screenshots linked in validation-proof.md.

- [2026-12-23] **[Verify]**
  Verified word-wrap, wireframes, component, verify-ui, integration, unit, pytest, and lint checks. Size note: spans six sections plus shared styles and tests.
  - Files touched: 14.
  - Lines touched: 228.
  - Reopenings: 0.

- [2026-12-23] **[Doc]**
  Updated visual-style-guide.md wrapping rules and recorded the change under v0.5.2-pre in CHANGELOG.md.

- [2026-12-23] **[Review]**
  Round 1 requested (mode: different-agent).

- [2026-12-23] **[Review]**
  Round 1 approved by @claude: Approved.
  - Findings: [review-findings-1.md](T0386-keep-menu-popover-tooltip-toast-account-menu-and/review-findings-1.md).

- [2026-12-23] **[Suspended]**
  Circuit breaker tripped after 3 consecutive completion refusals.

- [2026-12-23] **[Implement]**
  Claude merged main by hand after the circuit breaker; kept both sides, then 216 related browser and 9 unit tests passed.

- [2026-12-23] **[Complete]**
  Task completed successfully.

