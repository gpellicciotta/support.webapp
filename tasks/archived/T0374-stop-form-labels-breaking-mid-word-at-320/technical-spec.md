## Technical Specifications

**[Decided]** A small script measures each label and adds `.field--stacked` when a word does not fit.
**[Why]** CSS cannot compare a word's width with the grid track, so pure CSS cannot pick which labels stack.

- `fitColumnLabels(form)` in `src/js/form.js` lays labels out with `overflow-wrap: normal`.
- It stacks a field when any label text rect leaves the label content box, which excludes the help toggle padding.
- It measures again on form or field width changes, label or field edits, and web font loads.
- `attachForm` calls it for `.form--columns` forms; the gallery calls it for its column form specimen.
- Every `.form--columns` rule skips `.field--stacked`, which then keeps the plain stacked field layout.
- Without the script, labels keep `overflow-wrap: break-word`, so a long word never overflows into the control.
- The list and map editors of T0368 are not merged yet; any `.field` with a `.field__label` is covered.
  The T0368 wireframe must call `fitColumnLabels` on its column form, since it does not use `attachForm`.

### Declared Files
- src/js/form.js
- src/css/components/form.css
- src/demo/gallery.js
- src/demo/visual-style-gallery.html
- tests/unit/form.test.js
- tests/e2e/form.spec.js
- docs/specs/components.md
- docs/specs/visual-style-guide.md

### Tests
- Unit: `fitColumnLabels` stacks overflowing labels, skips hidden labels, re-measures on edits, and cleans up (L1 to L8).
- Integration: the gallery column form at 320, 360, 390, then 320 px has no label word breaking or overflowing.

Completion check: `python scripts/devops.py check`
