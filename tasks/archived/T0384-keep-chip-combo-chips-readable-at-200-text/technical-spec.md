## Technical Specifications

### Approach
- Group the move and remove buttons in `.chip-combo__chip-actions`, which sits beside the label and wraps below it as one unit.
- Give the label `flex: 1 1 0` with its longest word as minimum, so buttons stay beside any label whose words fit.
- Let `exclude` return a reason string; the list shows it as `.chip-combo__message--refusal` and announces it.
- Name a typed chosen value as "already chosen", by its label.
- Hide an option's value line when its label already starts with that value as a whole word.
- Draw the refusal line and the grouped buttons in the `#wf-chip-combo` wireframe screen first.

### Declared Files
- src/js/chip-combo.js
- src/css/components/chip-combo.css
- src/demo/gallery.js
- src/demo/visual-style-gallery.html
- docs/design/ui-wireframes.html
- docs/specs/components.md
- docs/specs/visual-style-guide.md
- tests/unit/chip-combo.test.js
- tests/e2e/chip-combo.spec.js
- tests/e2e/gallery-helpers.js
- tests/e2e/ui-wireframes.spec.js
- tests/e2e/button-alignment.spec.js
- src/css/base.css
- src/contract.json
- src/demo/gallery.css

Size estimate: 11 files, 520 lines

Measured: 12 files and 580 lines, after fixing the load-sensitive banner test that blocked the full check.
Round 2 measured 12 files and 729 lines, below the large line, after the list placement and button row fixes.
Round 3 measured 15 files and 845 lines, adding the `--target-floor` token to base.css, contract.json, and gallery.css.

Size note: one component change needs its wireframe, gallery, docs, and three test files; splitting would leave the wireframe and app apart.

### Tests
- Unit: `tests/unit/chip-combo.test.js` covers refusal reasons from `exclude`, async results, and messages, plus "already chosen".
- Unit: the same file covers hidden value lines and the grouped button element.
- Integration: `tests/e2e/chip-combo.spec.js` asserts whole-word labels and grouped buttons at 200% text, and visible refusal reasons.
- Integration: `tests/e2e/ui-wireframes.spec.js` checks `#wf-chip-combo` at 1280, 390, and 320 px with 200% text.
- Integration: `tests/e2e/word-wrap.spec.js` from T0382 keeps buttons beside wrapped labels at 100% text.
- Integration: `tests/e2e/chip-combo.spec.js` opens lists near the viewport bottom and asserts they stay inside it, 4 px or 8 px from the input.
- Integration: the shared `squeezedChipButtons` helper asserts one button row, level with the label's first line.

Completion check: python scripts/devops.py check
