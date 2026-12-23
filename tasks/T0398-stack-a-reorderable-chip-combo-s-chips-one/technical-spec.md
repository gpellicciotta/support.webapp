### Declared Files
- src/js/chip-combo.js
- src/css/components/chip-combo.css
- src/demo/visual-style-gallery.html
- docs/design/ui-wireframes.html
- docs/specs/components.md
- docs/specs/visual-style-guide.md
- tests/unit/chip-combo.test.js
- tests/e2e/chip-combo.spec.js

### Tests
- Unit: with `reorderable: true`, each chip gets "Move up" and "Move down" buttons using the up and down chevron icons; the first chip's Move up and the last chip's Move down are disabled with a reason; the chips list carries a modifier class for stacking.
- Integration: `chip-combo.spec.js` checks the gallery's reorderable picker at 1280 and 320 px: every chip sits on its own row at full width, the move buttons sit at the chip's end edge, keyboard Move up and Move down reorder and keep focus on the moved chip, the order is announced, and nothing breaks mid-word at 200% text.

Completion check: `npx vitest run tests/unit/chip-combo.test.js` and `npx playwright test tests/e2e/chip-combo.spec.js tests/e2e/ui-wireframes.spec.js`.

### Exact change
- Non-reorderable chip combos keep wrapping chips side by side, unchanged.
- Reorderable chip combos add `chip-combo__chips--stacked`: one chip per row, full width, label at the start, Move up, Move down and Remove at the end edge.
- Rename the move buttons' labels from back and forward to "Move up" and "Move down", with up and down chevrons; mouse drag stays and moves vertically.
- Update the gallery's reorderable specimen, the `#wf-chip-combo` wireframe's drawn chips, the component spec and the style guide.
- If the looks' icon sprites lack up and down chevrons, add them to every look's sprite.
