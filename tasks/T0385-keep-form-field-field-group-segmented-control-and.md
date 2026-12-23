---
id: T0385
owner: "@gemini"
session: antigravity-20261223-8b35e3
needs: []
branch: task/T0385-keep-form-field-field-group-segmented-control-and
worktree: .plan/work/T0385-keep-form-field-field-group-segmented-control-and
status: completed
started_at: "2026-12-23T12:07:09Z"
ended_at: "2026-12-23T13:45:04Z"
review: different-agent
preview: none
protocol: standard
usage:
  worker: {turns: 4, duration_s: 1753.5, input: 1045903, output: 105961, cache_read: 20002569}
  review: {turns: 1, duration_s: 528.3, input: 36, output: 8006, cache_read: 803072, cache_write: 51259}
work_duration: 4412.2
review_status: approved
review_round: 1
review_requested_at: "2026-12-23T13:30:48Z"
reviewed_by: "@claude"
review_session: claude-20261223-a09cd1
completion-commit: 843fb011846a53c35c1d3a1603f594b90be38e48
---
# T0385: Keep form field, field group, segmented control, and switch text inside its boxes at 320 px with 200% text

## Goals
Keep every word of these sections inside its own box on phones with large text, so nothing overlaps or clips.
Sections: form, field, field-group, segmented, switch.

## Source
The escaping-text probe from support.webapp#T0382 (2026-12-23) flagged these sections at 320 and 390 px with 200% text, with and without WCAG 1.4.12 text spacing.
Field labels, hints, help, errors, and counters run past their boxes; radio and checkbox labels leave their field groups; segmented options leave the control; the switch label leaves its state row.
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
  Removed T0385 exclusions, fixed form, field, field-group, checkbox, radio, segmented, switch, and heading wrapping, and added regression tests.
  - Size note: 12 files, 429 lines across five coupled form-family sections and reindented form.css.

- [2026-12-23] **[Visual]**
  Captured before and after 320 px 200% text screenshots in light and dark themes.
  - Before: [form](T0385-keep-form-field-field-group-segmented-control-and/before-form-320-200pct-light.png), [field](T0385-keep-form-field-field-group-segmented-control-and/before-field-320-200pct-light.png), [switch](T0385-keep-form-field-field-group-segmented-control-and/before-switch-320-200pct-light.png), [field-group](T0385-keep-form-field-field-group-segmented-control-and/before-field-group-320-200pct-light.png), [segmented](T0385-keep-form-field-field-group-segmented-control-and/before-segmented-320-200pct-light.png).
  - After: [form](T0385-keep-form-field-field-group-segmented-control-and/after-form-320-200pct-light.png), [field](T0385-keep-form-field-field-group-segmented-control-and/after-field-320-200pct-light.png), [switch](T0385-keep-form-field-field-group-segmented-control-and/after-switch-320-200pct-light.png), [field-group](T0385-keep-form-field-field-group-segmented-control-and/after-field-group-320-200pct-light.png), [segmented](T0385-keep-form-field-field-group-segmented-control-and/after-segmented-320-200pct-light.png).

- [2026-12-23] **[Verify]**
  Verified ESLint, 2831 Vitest unit tests, 29 Markdown files, 68 pytest, pack/vendor integration, and 1466 Playwright tests.
  - Files touched: 12.
  - Lines touched: 429.
  - Reopenings: 0.

- [2026-12-23] **[Review]**
  Round 1 requested (mode: different-agent).

- [2026-12-23] **[Review]**
  Round 1 approved by @claude: Approved: the five sections keep their text inside at 390 and 320 px with 200% text and text spacing.
  - Findings: [review-findings-1.md](T0385-keep-form-field-field-group-segmented-control-and/review-findings-1.md).

- [2026-12-23] **[Complete]**
  Task completed successfully.

