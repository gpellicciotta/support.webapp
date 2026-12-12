## Technical Specifications

### Background
`src/css/shell.css` sets `--_app-glyph-inset: calc((var(--target-min) - var(--icon-md)) / 2)`.
It gives the top bar's first and last icon buttons a negative inline margin of that size, so their glyphs line up with the content.
todos.webapp needs the same alignment elsewhere: panel close buttons, entry remove buttons, period navigation, and quick log close.
It repeats `calc((var(--icon-md) - var(--target-min)) / 2)` in at least six places.
Its style guide also forbids scaling a token by a bare number, which this formula does; a public token ends that conflict.

### Change
- Add a contract token, owner `base`, for the glyph inset of a medium icon button; name it by `docs/specs/naming.md`.
  Value: `calc((var(--target-min) - var(--icon-md)) / 2)`. Add a small-icon variant only if a component needs it.
- Record it in `src/contract.json`.
- Make shell.css derive `--_app-glyph-inset` from it.
- Add modifiers in `src/css/components/icon-button.css`, such as `.icon-button--edge-start` and `.icon-button--edge-end`.
  They set a negative `margin-inline-start` or `margin-inline-end` of the token, with logical properties for right-to-left text.
- Gallery: a card with an edge-end close button whose glyph meets the card's content edge.
- Guide: align a borderless icon button at a container edge by its glyph, not by its touch target; use the modifier.

### Declared Files
- src/css/components/icon-button.css
- src/css/shell.css
- src/css/base.css
- src/contract.json
- src/demo/visual-style-gallery.html
- docs/specs/visual-style-guide.md
- tests/e2e/icon-button.spec.js

Use the actual base token file and icon button spec names if they differ, and log the paths.

### Tests
- Unit: the contract test finds the new token.
- Integration: at 390 and 1440 px, the gallery's edge-end button glyph's right edge is within 1 px of the content edge; the shell's top bar glyphs stay aligned.

Completion check: `npm run lint`, `npm test`, and `npx playwright test tests/e2e/icon-button.spec.js tests/e2e/shell.spec.js` pass.

Size estimate: 7 files, 80 lines
