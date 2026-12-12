## Technical Specifications

### Source
`../todos.webapp/src/css/views.css` lines ~369–392 define `.editor-columns`, used by its task, list, and food editors:
- Every `.field` row shares one grid template:
  `clamp(var(--width-field-label-min), calc(100% - var(--width-text-min) - var(--space-3)), var(--width-field-label)) minmax(0, 1fr)`.
- Every part but the label goes to column 2.
- The label sits in row 1 with `align-self: start` and `padding-block-start: calc(var(--space-2) + var(--border-width))`.
  That pad puts the label's first line level with the control's first text line, also beside a text area.
Its rules: stack narrow fields with labels on the inline start and controls on a shared end column; align labels with the first text line of their control.

### Change
- Add a layout class in `src/css/components/form.css`; pick its name by `docs/specs/naming.md`, such as `.form--columns`.
- Use contract tokens only. Add `--width-field-label`, `--width-field-label-min`, and `--width-text-min` to the contract if missing, with todos.webapp's values from its `src/css/tokens.css`.
- Derive the label pad from the control's block padding and border, not a new magic number.
- Messages (hint, error, counter, status) stay in column 2 and keep the field text inset.
- Rows hold one control, or a control group such as a segmented control, without breaking the template.
- Gallery: a specimen with a text input, a select, a text area, a field with an error, and a segmented control.
- Guide: when to use it (editor panels and settings), and when not (narrow dialogs, single-field forms).

### Declared Files
- src/css/components/form.css
- src/css/base.css
- src/contract.json
- src/demo/visual-style-gallery.html
- docs/specs/visual-style-guide.md
- tests/e2e/form.spec.js

Use the actual base token file if it is not `src/css/base.css`, and log the path.
If T0315 has landed, use its geometry module in the browser test.

### Tests
- Unit: the contract test finds any new tokens.
- Integration: at 390 and 1440 px, each label's first text line is within 1 px of its control's first text line, and every control starts at the same x.

Completion check: `npm run lint`, `npm test`, and `npx playwright test tests/e2e/form.spec.js` pass.

Size estimate: 6 files, 140 lines
