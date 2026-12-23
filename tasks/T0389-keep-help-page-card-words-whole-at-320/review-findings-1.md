---
task: T0389
round: 1
verdict: rejected
blocking: 1
reviewer: "@claude"
reviewed_at: 2026-12-23T14:00:41Z
reviewed_commit: "c35511b"
base_commit: "f4274fc"
branch: task/T0389-keep-help-page-card-words-whole-at-320
session: claude-20261223-41e320
session_agent: claude-code
session_created_at: 2026-12-23T13:56:53Z
---
# Review Findings: Task T0389 (Round 1)

## Summary
The help page goal is met; the global `--gutter` cap breaks drawer glyph alignment at 200% text on phones.

- The completion check passes: `npx playwright test tests/e2e/word-wrap.spec.js -g "help page|nested card"` ran 24 tests, all passed.
- These also pass: `npm run lint`, `npm test` (2835 tests), and `plan tasks validate T0389 --completion`.
- These browser specs pass: `shell`, `card`, `help-page`, and `word-wrap` (304 passed, 24 skipped).
- The help page tests now call `midWordBreaks` with `allowWideWords: false` at 320 px and 390 px.
  They cover 200% text, with and without text spacing.
  A new test also expands every FAQ and release note first.
- The red phase in `validation-proof.md` shows real mid-word breaks, such as "Application" and "demonstrating".

## Defects
1. **Blocking: the `--gutter` cap in `src/css/base.css` puts the drawer glyphs out of line at 200% text.**
   - The new `--gutter: min(clamp(1rem, 4vw, 2rem), 5vw)` gives 16 px at 320 px with 200% text.
     The old value gave 32 px.
   - The drawer sets `padding-inline` to `calc(max(var(--gutter), …) - var(--space-3))` in `src/css/shell.css`.
     At 200% text, `--space-3` is 24 px, so the result is negative and clamps to 0.
   - The nav item glyphs then sit right of the nav toggle glyph.
     That breaks the rule in `shell.css` that drawer glyphs "line up with the nav toggle's glyph on the bar gutter".
   - I measured it with a probe on `demo/shell-admin-console.html`, with the drawer open.
     The probe compared the branch against the same page with the old gutter forced back:

     | Viewport | Text | Branch (nav − toggle) | Old gutter (nav − toggle) |
     | -------- | ---- | --------------------- | ------------------------- |
     | 320 px   | 200% | 8.00 px               | 0.00 px                   |
     | 390 px   | 200% | 4.50 px               | 0.00 px                   |
     | 600 px   | 200% | 0.00 px               | 0.00 px                   |
     | 320 px   | 100% | 0.00 px               | 0.00 px                   |

   - No test catches this: the drawer alignment test in `tests/e2e/shell.spec.js` runs only at 100% text.
   - The change is in an undeclared file and affects every shell page, not just the help page.

## Process Gaps
- Three files were not declared: `src/css/base.css`, `tests/e2e/gallery-helpers.js`, and `docs/specs/visual-style-guide.md`.
  The Execution Log records them honestly.
- `.card:has(.card)` gives inline-size containment to any card that holds a card.
  Containment ignores content when sizing, so the outer card could shrink to its padding inside a flex row or an `auto` grid track.
  I found no current example of this; consider a short note in the style guide or a narrower selector.
- `midWordBreaks` now strips trailing punctuation before its path check, which makes it stricter for every caller.
  All current specs pass with it, but the JSDoc does not mention the change.
- The after screenshots are very tall (400 × 11084 px), so they are hard to read at normal zoom.
  The automated checks are the stronger evidence.

## Required Rework
1. At 200% text on 320 px and 390 px, the drawer nav item glyphs must line up with the nav toggle glyph (within 0.5 px).
   Two ways to do it:
   - Scope the narrow gutter cap away from the shell bar and drawer.
   - Ease the drawer and nav item inset together so their sum still equals `--gutter`.
2. Add a browser check for the drawer glyph alignment at 320 px with 200% text.
   It must fail before the fix and pass after it.
3. Rerun the completion check and the `shell`, `card`, `help-page`, and `word-wrap` specs, then update `validation-proof.md`.
