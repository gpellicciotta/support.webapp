---
id: T0316
owner: "@gemini"
session: antigravity-20261221-8716fd
needs: []
branch: task/T0316-add-a-label-column-form-layout-whose-labels
worktree: .plan/work/T0316-add-a-label-column-form-layout-whose-labels
status: completed
started_at: —
ended_at: "2026-12-22T07:24:57Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 7, duration_s: 884.6, input: 872183, output: 101047, cache_read: 18815946}
review_status: approved
review_round: 7
review_requested_at: "2026-12-21T20:59:11Z"
reviewed_by: "@gpellicciotta"
completion-commit: 97810f0534cadc74335e6dc4f7e1da0874b4cf2f
---
# T0316: Add a label-column form layout whose labels align with the first text line of their controls

## Goals
Add a form layout with labels in a shared start column and controls in a shared end column, from todos.webapp `editor-columns`.
Each label starts level with the first text line of its control, also beside a text area.
Show it in the gallery and document when to use it.
See [technical-spec.md](T0316-add-a-label-column-form-layout-whose-labels/technical-spec.md).

## Task Execution Steps
- [x] **[Read]**      Read todos.webapp editor-columns rules, and this repo's form.css, field.css, and Fields and forms guide.
- [x] **[Implement]** Write failing browser tests for label and control alignment at 390 and 1440 px.
- [x] **[Verify]**    Run the new tests and record their failure output.
- [x] **[Implement]** Add the layout class to form.css with tokens only.
- [x] **[Verify]**    Run lint, unit tests, and the form browser tests until all pass.
- [x] **[Doc]**       Add a gallery specimen, the guide entry, and the CHANGELOG.md line.
- [x] **[Visual]**    Capture gallery screenshots in light and dark themes at both widths.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-12] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-12] **[Doc]**
  Specified at the owner's request from an audit of the todos.webapp layout and alignment rules.

- [2026-12-12] **[Review]**
  Review raised from different-agent to human.

- [2026-12-21] **[Implement]**
  Added .form--columns in form.css, width tokens in base.css and contract.json, gallery specimen, guide entry, and tests.

- [2026-12-21] **[Verify]**
  Recorded task outcomes.
  - Files touched: 8.
  - Lines touched: 155.
  - Reopenings: 0.

- [2026-12-21] **[Read]**
  Read form.css, field.css, visual-style-guide.md, and todos.webapp tokens.css.

- [2026-12-21] **[Visual]**
  Captured and inspected before/after screenshots in light and dark themes at 390 and 1440 px.

- [2026-12-21] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-21] **[Review]**
  Round 1 rejected by @gpellicciotta: Help toggle and multi-line labels break the columns; segmented label sits 5 px high. Align controls to start and cover these parts with tests.

- [2026-12-21] **[Implement]**
  Aligned controls to start, placed help toggle in column 3, and matched segmented label offset.

- [2026-12-21] **[Review]**
  Round 2 requested (mode: human).

- [2026-12-21] **[Review]**
  Round 2 rejected by @gpellicciotta: Hint and counter still stack, segmented options stack at 390, radio/checkbox groups lack columns, help toggle narrows its control. Fix these and add tests for them.

- [2026-12-21] **[Implement]**
  Shared hint/counter row, kept help toggle in column 1, added radio/checkbox columns, and kept segmented options inline at 390 px.

- [2026-12-21] **[Review]**
  Round 3 rejected by @gpellicciotta: Segmented options still wrap at 390 px with three options; restore Calendar in the gallery, fix the wrap, and test labels longer than two lines.

- [2026-12-21] **[Implement]**
  Kept three segmented options on one row at 390 px, restored Calendar, and tested three-plus-line labels.

- [2026-12-21] **[Review]**
  Round 4 rejected by @gpellicciotta: Errors and hints under a multi-line label start 41 px below their control; let the label span rows and test the gap. Equalize segmented option widths.

- [2026-12-21] **[Implement]**
  Spanned label rows with 1fr trailing row for 4 px message gap, and equalized segmented option widths.

- [2026-12-21] **[Review]**
  Round 5 rejected by @gpellicciotta: Error detaches below tall labels when help, hint and error all show; Calendar overflows its segmented option at 390. Make the label span all rows and test every message gap.

- [2026-12-21] **[Implement]**
  Spanned labels across all message rows and fitted segmented option text at 390 px.

- [2026-12-22] **[Review]**
  Round 6 rejected by @gpellicciotta: Show one Column form field with its help open. In the Form section, place the help button right after the label text, not at the far right of the label line.

- [2026-12-22] **[Implement]**
  Placed help toggle directly after label text in field.css and opened Column form help in gallery.

- [2026-12-22] **[Review]**
  Round 7 approved by @gpellicciotta.

- [2026-12-22] **[Complete]**
  Task completed successfully.

