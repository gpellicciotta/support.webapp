### Declared Files
- src/js/chip-combo.js
- src/demo/visual-style-gallery.html
- docs/design/ui-wireframes.html
- docs/specs/components.md
- tests/unit/chip-combo.test.js
- tests/e2e/chip-combo.spec.js

### Tests
- Unit: `createChipCombo` renders `.chip-combo__chips` with `role="list"`.
- Integration: a `chip-combo.spec.js` test finds every `.chip-combo__chips` in the gallery and asserts `role="list"`, and its chips expose the list role in the accessibility tree.

Completion check: `npx vitest run tests/unit/chip-combo.test.js` and `npx playwright test tests/e2e/chip-combo.spec.js tests/e2e/ui-wireframes.spec.js`.
