## Technical Specifications
Follow-up to findings PM2 to PM5 of the T0364 post-merge review.

### Declared Files
- src/js/tooltip.js
- src/js/field.js
- tests/unit/tooltip.test.js
- tests/unit/field.test.js
- tests/e2e/field.spec.js
- docs/specs/visual-style-guide.md
- docs/specs/components.md

### Tests
- Unit: `createTooltip` anchors flush below by default and `gap` pixels below with the option.
- Unit: the field help preview opens 4 px below the help button.
- Unit: the button drops the preview from `aria-describedby` while expanded, keeping authored ids.
- Integration: on the gallery Field, Form, and Column form, hover opens the preview 4 px below the button.
- Integration: the preview stays inside the viewport and aligns with the button start.
- Integration: with touch emulation, taps toggle inline help and never show the preview.

Completion check: `npx playwright test tests/e2e/field.spec.js tests/e2e/form.spec.js tests/e2e/tooltip.spec.js`.

Size estimate: 7 files, 200 lines
