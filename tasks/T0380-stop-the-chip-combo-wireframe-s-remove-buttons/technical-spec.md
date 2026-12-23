### Declared Files
- docs/design/ui-wireframes.html
- tests/e2e/ui-wireframes.spec.js

### Tests
- Unit: Existing `tests/unit/ui-wireframes.test.js` verifies `#wf-chip-combo` style selector scoping and static wireframe invariants.
- Integration: `tests/e2e/ui-wireframes.spec.js` verifies `#wf-chip-combo` at 1280, 390, and 320 px in light and dark themes at 200% text, asserting every `.chip__remove` and `.chip-combo__move` button stays inside its chip and the viewport and that clicking a remove button keeps `.wireframe-log` inside its box and the viewport.

Completion check: `python scripts/devops.py check`
Size estimate: 2 files, 35 lines
