---
task: T0392
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-23T19:20:04Z
reviewed_commit: "c1874d7"
base_commit: "e50b2f2"
branch: task/T0392-let-the-chip-combo-open-its-full-option
session: claude-20261223-1b7976
session_agent: claude-code
session_created_at: 2026-12-23T19:15:42Z
---
# Review Findings: Task T0392 (Round 1)

## Summary
Approved: a click or tap on a closed, editable input now opens the list with no active option.
Keyboard, ARIA, and stray-text validation stay unchanged.

- `onInputClick` in `src/js/chip-combo.js` calls `update('none')` only when `editable() && !isOpen`.
  It reuses the existing Alt+Down path, so array and async sources, the count announcement, and placement behave as before.
- Focus alone, such as Tab, still leaves the list closed; disabled, read-only, and destroyed combos ignore the click.
- A second click on an open list leaves it, its active option, and the lookup untouched.
- The required 390 px browser test taps the Agents input and checks every remaining option (`gemini`, `copilot`).
  It also checks anchoring, the top layer, and the 4 px gap.
  A second test confirms typing still filters and stray text still fails validation on blur.
- The gallery specimen, `docs/specs/components.md`, `docs/specs/visual-style-guide.md`, and `CHANGELOG.md` all describe the new behavior.
- The before and after captures (390 px and 1440 px, light and dark) show the open list anchored under the Agents input.

Reviewer reruns in the worktree:

- `vitest run tests/unit/chip-combo.test.js`: 54 passed.
- `playwright test tests/e2e/chip-combo.spec.js`: 178 passed, 2 skipped, across all 4 projects.
- `eslint .`: clean.
- `lint-markdown check --offline`: all 29 files passed.
- `plan tasks validate T0392 --completion`: passed.

## Defects
None.

## Process Gaps
- When stray text remains in the input, a click opens the list filtered by that text, not the full list.
  This matches Alt+Down and is reasonable.
  However, `docs/specs/components.md` says "opens the full list" without that qualifier.
  A follow-up could add "filtered by any typed text" (non-blocking).
- The Execution Log reports "Files touched: 6" and "Lines touched: 130".
  The commit touches 7 files with 131 changed lines; `CHANGELOG.md` is apparently left out of the count (non-blocking).

## Required Rework
None.
