---
id: T0388
owner: "@gemini"
session: antigravity-20261223-b9349b
needs: []
branch: task/T0388-keep-banner-summary-table-gallery-heading-token-sample
worktree: .plan/work/T0388-keep-banner-summary-table-gallery-heading-token-sample
status: completed
started_at: "2026-12-23T11:48:16Z"
ended_at: "2026-12-23T13:01:22Z"
review: different-agent
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 1170.3, input: 339841, output: 62119, cache_read: 11981814}
  review: {turns: 1, duration_s: 646.5, input: 70, output: 15155, cache_read: 1857488, cache_write: 75580}
work_duration: 1826.0
review_status: approved
review_round: 1
review_requested_at: "2026-12-23T12:50:28Z"
reviewed_by: "@claude"
review_session: claude-20261223-beba59
completion-commit: 713b50b7c55094dcdc299b2122af6c1cddf88686
---
# T0388: Keep banner, summary table, gallery heading, token sample, and wireframe heading text inside its boxes with 200% text

## Goals
Keep every word of these sections inside its own box on phones with large text, so nothing overlaps or clips.
Sections: banner, table, collapsible, inline-confirm, segmented, theme-switch, tokens-fonts, tokens-type, and the wf-chip-combo wireframe screen.

## Source
The escaping-text probe from support.webapp#T0382 (2026-12-23) flagged these sections at 320 and 390 px with 200% text, with and without WCAG 1.4.12 text spacing.
Banner text leaves its box; the summary table without a scroll frame overflows its section; gallery h2 headings, notes, inline code, and token samples run past their boxes; the wf-chip-combo screen heading overflows.
The help page demo also has three: the top bar Gallery button and an inline code sample escape their boxes, and step words break mid-word at 320 px.
Most of this predates T0382; T0382 excluded these sections from its page-wide checks, naming this task.

## Requirements
- Remove this task's sections from the known-escape exclusions in `tests/e2e/word-wrap.spec.js` or `tests/e2e/ui-wireframes.spec.js` first, and record the failing run.
- Also remove the help page test's known escapes and its 320 px mid-word skip in `tests/e2e/word-wrap.spec.js`.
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
  Wrapped base headings, inline code, top bar, banner, token samples, summary table, and narrow help steps.
  - Size note: 10 files span all bundled T0388 sections and specs.

- [2026-12-23] **[Visual]**
  Captured 320 px 200% text light and dark screenshots in [validation-proof.md](T0388-keep-banner-summary-table-gallery-heading-token-sample/validation-proof.md).
  - Banner: [before](T0388-keep-banner-summary-table-gallery-heading-token-sample/before-gallery-banner-320-light.png), [after](T0388-keep-banner-summary-table-gallery-heading-token-sample/after-gallery-banner-320-light.png); help: [before](T0388-keep-banner-summary-table-gallery-heading-token-sample/before-help-page-320-light.png), [after](T0388-keep-banner-summary-table-gallery-heading-token-sample/after-help-page-320-light.png).

- [2026-12-23] **[Verify]**
  Full devops check passed with all T0388 exclusions removed.
  - Files touched: 10.
  - Lines touched: 102.
  - Reopenings: 0.

- [2026-12-23] **[Review]**
  Round 1 requested (mode: different-agent).

- [2026-12-23] **[Review]**
  Round 1 approved by @claude: Approved: the work meets every goal, and all checks pass with every T0388 exclusion removed.
  - Findings: [review-findings-1.md](T0388-keep-banner-summary-table-gallery-heading-token-sample/review-findings-1.md).

- [2026-12-23] **[Complete]**
  Task completed successfully.

