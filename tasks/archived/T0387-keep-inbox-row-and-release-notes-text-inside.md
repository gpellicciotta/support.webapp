---
id: T0387
owner: "@gemini"
session: antigravity-20261223-743f11
needs: []
branch: task/T0387-keep-inbox-row-and-release-notes-text-inside
worktree: .plan/work/T0387-keep-inbox-row-and-release-notes-text-inside
status: completed
started_at: "2026-12-23T11:48:18Z"
ended_at: "2026-12-23T13:42:24Z"
review: different-agent
preview: none
protocol: standard
usage:
  worker: {turns: 3, duration_s: 1937.0, input: 696889, output: 82426, cache_read: 17401221}
  review: {turns: 1, duration_s: 679.9, input: 50, output: 9575, cache_read: 1139692, cache_write: 54251}
work_duration: 4287.6
review_status: approved
review_round: 1
review_requested_at: "2026-12-23T13:01:23Z"
reviewed_by: "@claude"
review_session: claude-20261223-d6a2cf
completion-commit: f4274fc811ab917cc273a5175c84c83576a7a04b
---
# T0387: Keep inbox row and release notes text inside its boxes on phones with 200% text

## Goals
Keep every word of these sections inside its own box on phones with large text, so nothing overlaps or clips.
Sections: inbox, release-notes.

## Source
The escaping-text probe from support.webapp#T0382 (2026-12-23) flagged these sections at 320 and 390 px with 200% text, with and without WCAG 1.4.12 text spacing.
Inbox titles, messages, times, chips, and badges run past the row main column; release notes text, tags, chips, filter chips, and the older-releases button leave the release notes box.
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
  Removed inbox and release-notes exclusions, captured before screenshots, and confirmed failing escaping-text checks.

- [2026-12-23] **[Implement]**
  Constrained inbox and release-notes grids, stacked narrow rows and status icons, and wrapped page headings.

- [2026-12-23] **[Visual]**
  Verified before and after 320 px 200% text screenshots in light and dark themes.
  - [before-inbox-320-200-light.png](T0387-keep-inbox-row-and-release-notes-text-inside/before-inbox-320-200-light.png).
  - [after-inbox-320-200-light.png](T0387-keep-inbox-row-and-release-notes-text-inside/after-inbox-320-200-light.png).
  - [before-inbox-320-200-dark.png](T0387-keep-inbox-row-and-release-notes-text-inside/before-inbox-320-200-dark.png).
  - [after-inbox-320-200-dark.png](T0387-keep-inbox-row-and-release-notes-text-inside/after-inbox-320-200-dark.png).
  - [before-release-notes-320-200-light.png](T0387-keep-inbox-row-and-release-notes-text-inside/before-release-notes-320-200-light.png).
  - [after-release-notes-320-200-light.png](T0387-keep-inbox-row-and-release-notes-text-inside/after-release-notes-320-200-light.png).
  - [before-release-notes-320-200-dark.png](T0387-keep-inbox-row-and-release-notes-text-inside/before-release-notes-320-200-dark.png).
  - [after-release-notes-320-200-dark.png](T0387-keep-inbox-row-and-release-notes-text-inside/after-release-notes-320-200-dark.png).

- [2026-12-23] **[Verify]**
  Verified linters, 68 pytest, 2834 vitest, 172 word-wrap/wireframe, integration, and pack checks.
  - Files touched: 6.
  - Lines touched: 182.
  - Reopenings: 0.

- [2026-12-23] **[Doc]**
  Updated visual-style-guide.md, CHANGELOG.md, and companion validation-proof.md.

- [2026-12-23] **[Review]**
  Round 1 requested (mode: different-agent).

- [2026-12-23] **[Review]**
  Round 1 approved by @claude: Approved: inbox and release-notes text now stays inside its boxes at 320 and 390 px with 200% text.
  - Findings: [review-findings-1.md](T0387-keep-inbox-row-and-release-notes-text-inside/review-findings-1.md).

- [2026-12-23] **[Complete]**
  Task completed successfully.

