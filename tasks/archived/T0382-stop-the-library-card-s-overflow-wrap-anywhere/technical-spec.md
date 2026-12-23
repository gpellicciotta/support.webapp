## Technical Specifications

### Approach
- Replace `overflow-wrap: anywhere` with `overflow-wrap: break-word` in every library and gallery stylesheet.
  `break-word` keeps each word's width in min-content sizing, so flex and grid items no longer shrink below a word.
- Reset `.button` to `overflow-wrap: break-word; word-break: normal`, so a consumer container cannot split its label.
- Cap `.card` padding at `min(var(--space-6), 7.5vw)`; the default look is unchanged at 320 px and wider.
- Stack `.list--facts` terms above values below a 16em container width.
- Let `.chip-combo__chip` wrap its buttons below the label.
- Document the rule in the visual style guide under Components, Text wrapping.

### Declared Files
- src/css/components/button.css
- src/css/components/card.css
- src/css/components/chip-combo.css
- src/css/components/list.css
- src/css/components/entry-list.css
- src/css/components/chip.css
- src/css/components/selection.css
- src/css/components/help-page.css
- tests/e2e/gallery-helpers.js
- tests/e2e/ui-wireframes.spec.js
- docs/specs/components.md
- docs/specs/visual-style-guide.md

Added files: `tests/e2e/word-wrap.spec.js`, `tests/unit/word-wrap.test.js`.

Mechanical command: sed -i 's/overflow-wrap: anywhere;/overflow-wrap: break-word;/' src/css/components/*.css src/demo/gallery.css
Mechanical files: src/css/components/account-menu.css, src/css/components/badge.css, src/css/components/empty-state.css, src/css/components/inbox.css, src/css/components/release-notes.css, src/css/components/row.css, src/css/components/tabs.css, src/css/components/tooltip.css, src/css/components/view-header.css, src/demo/gallery.css

Size estimate: 8 files, 170 lines

Size note: round 2 adds chip.css, selection.css, and the escaping-text probe, for 11 files and 354 lines.
Round 3 adds help-page.css for the steps track, for 12 files and 366 lines.
The probe and both fixes answer the round 1 rejection together; the probe has no other user.

Size note: the entry-list track fix, found by the full check, adds a ninth file; splitting it would leave main overflowing.

The hand fixes are fix-ups the sweep requires: without them, squeezed chips and facts still fail the browser check.

### Tests
- Unit: `tests/unit/word-wrap.test.js` bans `overflow-wrap: anywhere` and `word-break: break-all` in every stylesheet under `src/`.
- Unit: the same file requires `.button` to set `overflow-wrap: break-word` and `word-break: normal`.
- Integration: `tests/e2e/word-wrap.spec.js` probes the whole gallery at 390 and 320 px with 200% text for mid-word breaks.
- Integration: it also checks a card with three buttons, and a Retry button inside an `anywhere` flex banner, at 320 px.
- Integration: `tests/e2e/ui-wireframes.spec.js` probes every wireframe screen at 390 and 320 px with 200% text.
- Integration: `escapingText` in `tests/e2e/gallery-helpers.js` fails on text past its box or clipped without an ellipsis.
  A fixture test proves it flags both and spares ellipsis text with a title and scroll containers.
- Integration: selection, chip, and entry-list sections pass both probes at 390 and 320 px, with and without text spacing.
- Integration: page-wide gallery and wireframe escape checks pass, minus sections owned by T0385 to T0388.
- Integration: the help page demo passes the escape probe at 390 and 320 px, and whole words at 390 px.
- Integration: chip-combo buttons stay beside wrapped labels at 1280 and 390 px with 100% text.
- Integration: a hidden entry-list chip computes to display none.

The probe, `midWordBreaks` in `tests/e2e/gallery-helpers.js`, flags a word that spans two lines.
It allows a path, URL, or ID wider than its line, and a plain word wider than a line at least half the viewport wide.
200% text is simulated with `html { font-size: 200% !important; }`, as the T0370 wireframe review did.

Completion check: python scripts/devops.py check
