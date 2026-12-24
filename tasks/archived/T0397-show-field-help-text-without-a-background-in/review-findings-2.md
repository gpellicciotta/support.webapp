---
task: T0397
round: 2
verdict: approved
blocking: 0
reviewer: "@gemini"
reviewed_at: 2026-12-24T00:23:25Z
reviewed_commit: "91721d3e"
base_commit: "fe9bd9f"
branch: task/T0397-show-field-help-text-without-a-background-in
session: antigravity-20261224-4ef54b
session_agent: antigravity
session_created_at: 2026-12-24T00:20:27Z
---
# Review Findings: Task T0397 (Round 2)

## Summary
Approved. All Round 1 rework items and both post-round-1 decisions are implemented cleanly, verified visually, and backed by passing unit, lint, and browser suites.

Verified rework and decisions on `91721d3e`:
- **Counter track in column-form help fields**: `src/css/components/form.css` gives fields with both `.field__help-toggle` and `.field__counter` a fourth `max-content` counter track with a `0fr` hint track and a zero-height `::after` sizer spanning tracks 3–4 at `--_form-control-column`, removing the fixed `6ch` reservation. The new Playwright regression test (`column form help field keeps a long hint clear of a wide counter`) verifies a long hint and `1200 / 5000` counter at 390, 800, and 1440 px without overlap while keeping the shared control start column.
- **Header comment**: `src/css/components/form.css` no longer claims help toggles share column 1 and accurately describes the track and row layout.
- **Token rename (`--color-text-help`)**: Renamed consistently across `src/contract.json`, all four looks (`neutral`, `warm`, `bright`, `_template`), `src/css/components/field.css`, gallery files, specs, `CHANGELOG.md`, and tests, with zero leftover `--color-help-text` references.
- **Help placement under its label**: Opened `.field__help` in `.form--columns` now renders directly below its label and wraps inside the label column (`grid-column: 1 / 3` with a help toggle, `grid-column: 1` without, `grid-row: 2 / -1`), while the control spans rows 1–2 so hints, counters, and errors remain directly under the control. Desktop light/dark and mobile light screenshots confirm clean alignment and wrapping.

Independent checks run on `91721d3e`:
- `.venv/bin/python scripts/devops.py lint`: passed (29 Markdown files, Ruff check/format, ESLint).
- `.venv/bin/python scripts/devops.py tests`: passed (68 pytest, 2946 Vitest).
- `npx playwright test tests/e2e/form.spec.js tests/e2e/ui-wireframes.spec.js tests/e2e/field.spec.js tests/e2e/field-polish.spec.js`: 216 passed.
- `plan tasks validate T0397 --completion`: passed.

## Defects
None.

## Process Gaps
Non-blocking:
- Line 58 of `src/css/components/form.css` describes the `::after` sizer as "zero-width `::after`", whereas the rule sets `inline-size: var(--_form-control-column); block-size: 0;` (zero-height).

## Required Rework
None.
