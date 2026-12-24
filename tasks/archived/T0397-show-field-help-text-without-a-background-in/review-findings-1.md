---
task: T0397
round: 1
verdict: rejected
blocking: 1
reviewer: "@claude"
reviewed_at: 2026-12-23T22:24:47Z
reviewed_commit: "970cb7be"
base_commit: "fe9bd9f"
branch: task/T0397-show-field-help-text-without-a-background-in
session: claude-20261223-a5e40e
session_agent: claude-code
session_created_at: 2026-12-23T22:21:19Z
---
# Review Findings: Task T0397 (Round 1)

## Summary
The four goals are met.
- The help button sits beside its label in stacked and column forms.
- Hover and keyboard focus show the preview tooltip.
- A click toggles inline help.
- `.field__help` has no background and takes `--color-help-text`, which defaults to `--color-text-muted` in every look.

Checks I ran on `970cb7be`:
- `npx vitest run`: 2946 passed.
- `npx eslint .`: clean.
- `lint-markdown check --offline`: 29 files passed.
- `plan tasks validate T0397 --completion`: passed.
- `npx playwright test tests/e2e/form.spec.js tests/e2e/ui-wireframes.spec.js tests/e2e/field.spec.js tests/e2e/field-polish.spec.js`: 208 passed.

The screenshots match the goals, and controls keep one shared start column at 390, 800, and 1440 px.
I reject for one layout regression the new column-form grid introduced.

## Defects
1. **Blocking: in column forms, a field with a help toggle and a counter can overlap its hint with its counter.**
   - Cause: `src/css/components/form.css` puts the hint and counter in one grid cell (column 3, same row).
   - The hint reserves a fixed `calc(var(--field-text-inset) + 6ch + var(--_form-column-gap))` end margin for the counter.
   - On `main`, the counter had its own `auto` track, so the two could never overlap.
   - Repro: a probe Playwright spec outside the repo used the gallery's column-form Title field.
     It set `maxlength=5000`, typed 1200 characters, and set a long hint.
   - The counter `1200 / 5000` overlaps the hint text at 390 px (hint right 293, counter left 275).
     It also overlaps at 800 px (hint right 677, counter left 669).
   - A three-digit counter (`120 / 500`) has zero gap at 390 px (hint right 293, counter left 293).
   - Fields without a help toggle keep the separate counter track and do not overlap.

## Process Gaps
Non-blocking:
- The header comment in `src/css/components/form.css` still says "help toggles share column 1".
  Help toggles now sit in column 2 beside the label.
- `--_form-label-column` now resolves against `100cqi` instead of the field's `100%`.
  That holds only while each field spans the `.form--columns` container.
  A field nested in a padded wrapper, such as a fieldset, would push its control out of line with the other fields.
  No current gallery or wireframe markup hits this case.
- The validation proof ran Markdown lint and pytest from a sibling repository's `.venv` (`auth.server`).
  It did not run `python scripts/devops.py check`, which the project requires before completing a task.

## Required Rework
1. Give the counter its own track in column-form fields that also have a help toggle, for example a fourth `auto` column.
   No counter width may let the hint overlap the counter.
   Drop the fixed `6ch` reservation.
2. Add a Playwright regression test for that field at 390 px.
   Use a long hint and a counter of at least `1200 / 5000`.
   Assert that the hint's text box ends before the counter's text box starts.
3. Update the stale `form.css` header comment about help toggles in column 1.
