---
task: T0389
round: 2
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-23T14:06:32Z
reviewed_commit: "1170013"
base_commit: "f4274fc"
branch: task/T0389-keep-help-page-card-words-whole-at-320
session: claude-20261223-6f3a2d
session_agent: claude-code
session_created_at: 2026-12-23T14:04:16Z
---
# Review Findings: Task T0389 (Round 2)

## Summary
The round 1 rework is done: drawer glyphs line up with the nav toggle at 200% text on phones.

- `src/css/shell.css` adds `--_app-drawer-item-inset: min(var(--space-3), max(var(--gutter), …))`.
  The drawer padding and the nav item start padding now sum to the gutter at every text size.
- The new `shell.spec.js` tests check 320 px and 390 px at 200% text.
  Their red phase failed with 8 px and 4.5 px, the same gaps I measured in round 1.
- I probed the drawer on the branch at more sizes; nav and toggle glyphs differ by 0.00 px in each:
  - 200% text at 320, 390, 600, 800, and 1000 px.
  - 100% text at 320, 390, and 800 px.
- These pass on `1170013`:
  - `shell`, `card`, `help-page`, and `word-wrap` specs: 312 passed, 24 skipped.
  - `npm run lint`, `npm test` (2835 tests), and `lint-markdown check --offline` (29 files).
  - `plan tasks validate T0389 --completion`.
- The JSDoc of `midWordBreaks` now names the punctuation stripping.
- The style guide now notes the containment on a card that holds cards.

## Defects
None.

## Process Gaps
- `src/css/shell.css` and `tests/e2e/shell.spec.js` were not declared up front; the Execution Log records them.
- At 200% text on 320 px and 390 px, the first nav item now starts at the drawer edge (0 px).
  So the selected and hover backgrounds touch the screen edge.
  This follows from keeping the glyph on a 16 px gutter with a 16 px item inset; it is cosmetic.
- At 320 px with 200% text, the "System events" unread badge overflows the 232 px drawer.
  This also happens on `main`, where the overflow is 16 px wider; the change reduces it.
  A follow-up task could wrap or shrink drawer badges at large text.

## Required Rework
None.
