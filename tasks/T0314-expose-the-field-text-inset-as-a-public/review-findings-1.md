---
task: T0314
round: 1
verdict: rejected
blocking: 1
reviewer: "@codex"
reviewed_at: 2026-12-21T20:55:11Z
reviewed_commit: "e970bb3"
base_commit: "89e7966"
branch: task/T0314-expose-the-field-text-inset-as-a-public
session: codex-20261221-a98530
session_agent: codex
session_created_at: 2026-12-21T20:54:14Z
---
# Review Findings: Task T0314 (Round 1)

## Summary
Lint, 2,653 unit tests, and 32 field browser tests passed.
The public token and guide match the specification, but the gallery misses the required text alignment.

## Defects
- Blocking. The assertion in `tests/e2e/field.spec.js:143–168` measures the alert icon’s left edge.
  A DOM Range around “Enter a unit.” measured 24 px beyond the input text start in both themes.
  Both 390 px and 1440 px exceeded the 1 px tolerance because the icon and gap precede the text.

## Process Gaps
- Non-blocking. The validation proof summarizes runs without exact commands and exit codes.
- Non-blocking. The companion directory lacks before and after gallery screenshots.
- Non-blocking. The execution log omits the scope expansion to gallery CSS and field unit tests.

## Required Rework
Measure the error text node with a DOM Range and confirm the current specimen fails.
Position the alert icon outside the text flow so the message starts at the public inset.
Verify the text starts agree within 1 px at both widths in both themes.
