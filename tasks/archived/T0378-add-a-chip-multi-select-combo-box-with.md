---
id: T0378
owner: "@claude"
session: claude-20261222-0d25fe
needs: []
branch: task/T0378-add-a-chip-multi-select-combo-box-with
worktree: .plan/work/T0378-add-a-chip-multi-select-combo-box-with
status: completed
started_at: "2026-12-22T22:57:58Z"
ended_at: "2026-12-23T00:08:04Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 5, duration_s: 3369.6, input: 96, output: 24516, cache_read: 11963537, cache_write: 57983}
  review: {turns: 2, duration_s: 443.3, input: 104, output: 29610, cache_read: 3096277, cache_write: 181872}
work_duration: 4206.5
review_status: approved
review_round: 2
review_requested_at: "2026-12-23T00:04:50Z"
review_session: claude-20261223-5b09c4
reviewed_by: "@claude"
completion-commit: eeb313759de43a959675f6bef6466e99fb74d38d
---
# T0378: Add a chip multi-select combo box with type-ahead over labeled, async choices, promoted from modernize.server's profile view

## Goals
Give the design system one combo box for choosing several values from a known set: chips for the chosen values, type-ahead to add more.

## Source
Human decisions of 2026-12-22 for plan#T0926 (Needs, Agents and agent-model pickers on plan's New Task and Edit Task pages), and support.webapp#T0368 wireframe review round 4, finding Q1. The human chose a separate support.webapp task, with T0368's list field built on it.

## Requirements
- Chosen values show as chips under the input, each with a remove (x) button of at least 44 px target.
- Typing narrows the candidate list; Enter or a click adds the highlighted candidate; only candidates can be added unless `allowNew` is set.
- Candidates have a value and a display label; a chosen candidate leaves the list; `exclude(value)` hides others (for example an agent that already has a model).
- Candidates come from an array or an async function `(query) => Promise<candidates>`, with loading, empty and error states, debounced.
- An opt-in `reorderable` mode: each chip gets ← → move buttons (44 px targets, keyboard accessible) and drag on desktop; order changes are announced; `get()` keeps chip order.
- Full keyboard support per the WAI-ARIA combobox pattern; Backspace in an empty input removes the last chip; read-only and disabled states; `get()` returns `{value}` or `{value, error}` like the other fields.
- Wireframe first, in its own section of `docs/design/ui-wireframes.html`, showing plan#T0926's three uses: Needs (cross-project `project#Txxxx`), Agents, and agent-model pairs; and modernize.server's profile view.

## Verification
- Unit tests for filtering, exclusion, async results, keyboard and `get()`.
- Browser tests at 1280, 390 and 320 px, light and dark; screen reader names and announcements.

## Task Execution Steps
- [x] **[Implement]** Draw the `wf-chip-combo` wireframe screen with plan's three uses and modernize's profile.
- [x] **[Implement]** Author the chip combo unit and browser tests from technical-spec.md.
- [x] **[Verify]**    Run the new tests and record their failing output.
- [x] **[Implement]** Build `chip-combo.js`, its partial, and the gallery section.
- [x] **[Verify]**    Run the new and affected tests, lint, and the full check; record output.
- [x] **[Visual]**    Screenshot the gallery and wireframe at 1280, 390 and 320 px, light and dark.
- [x] **[Doc]**       Update the catalog, the style guide, and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-22] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-22] **[Decide]**
  Chose key chip-combo, reused the chevron icon for move buttons, and a manual popover listbox; see technical-spec.md.

- [2026-12-22] **[Verify]**
  Red phase: chip-combo unit suite fails to resolve chip-combo.js; all 20 browser tests fail with no #chip-combo section.

- [2026-12-22] **[Implement]**
  Built chip-combo.js, its partial, gallery section, and catalog entry at 7073f75 and f6cfb4c.

- [2026-12-22] **[Implement]**
  Size note: 10 counted files cross the typical line; gallery.css and ui-wireframes.test.js were undeclared, needed for the static specimens and the screen list.

- [2026-12-22] **[Verify]**
  Full devops check passed at f6cfb4c; chip-combo unit and browser suites green at 1280, 390, 320 px, light and dark; see validation-proof.md.

- [2026-12-22] **[Verify]**
  Recorded task outcomes.
  - Files touched: 10.
  - Lines touched: 342.
  - Reopenings: 0.

- [2026-12-22] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-22] **[Review]**
  Round 1 rejected by @claude: Rejected for one blocking defect: async choices can show stale results, and Enter then adds the wrong value.
  - Findings: [review-findings-1.md](T0378-add-a-chip-multi-select-combo-box-with/review-findings-1.md).

- [2026-12-23] **[Review]**
  Reworked round 1 at ff9c3ca: a new query aborts the running lookup before its debounce; Escape clears silently; added the agent-model gallery specimen.

- [2026-12-23] **[Verify]**
  Regression test failed first, then passed; full devops check passed at ff9c3ca; see validation-proof.md.

- [2026-12-23] **[Verify]**
  Recorded task outcomes after round 1 rework.
  - Files touched: 10.
  - Lines touched: 356.
  - Reopenings: 0.

- [2026-12-23] **[Review]**
  Round 2 requested (mode: agent).

- [2026-12-23] **[Review]**
  Round 2 approved by @claude: Approved: the round 1 rework fixes the stale async lookup, and the non-blocking notes are handled too.
  - Findings: [review-findings-2.md](T0378-add-a-chip-multi-select-combo-box-with/review-findings-2.md).

- [2026-12-23] **[Complete]**
  Task completed successfully.

