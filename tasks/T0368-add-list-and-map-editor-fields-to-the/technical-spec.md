## Technical Specifications
This spec covers the list and map editor fields, promoted from modernize.server commit `ba7a8ae9`.
The source is `chipPicker` in `src/modernize_server/webapp/views/profile.js`.
The wireframe is [ui-wireframes.html](../../work/T0368-add-list-and-map-editor-fields-to-the/docs/design/ui-wireframes.html#list-and-map-editors).
Round 1 was rejected; see [review-findings-wireframe-r1.md](review-findings-wireframe-r1.md).
The round 2 decisions awaiting approval are in [review.html](review.html), entries W1 to W13.
The consumers are plan `views/config.js` and modernize.server `views/profile.js`.

### Proposed Behavior
- Both fields sit in a `.field` with a `span.field__label`, an optional help toggle, and a hint.
- Each editor is a `role="group"` node named by `aria-labelledby`, so it fits `.form--columns` and table cells.
- List field: one sunken row per item, in insertion order; item text wraps anywhere; a remove icon button ends each row.
- List field: a text input and a secondary `Add` button with the plus icon; Enter adds; `Add` is disabled while blank.
- List field: a duplicate, or an item a `validate(item)` hook refuses, shows an error line and is not added.
- List field: an optional `choices` array swaps the input for a select of unused choices, as the source does.
- Map field: one row per entry with a key select, a value input, a remove icon button, and an error line.
- Map field: each key select lists its own key, even an unknown stored one, plus keys no other row uses.
- Map field: an unknown stored key gets an app-worded note line under its row.
- Map field: `Add` appends the first unused key, focuses its select, and is disabled when every key has a row.
- Map field: a blank value, or one `validate(value)` refuses, is a row error; `report()` shows all and returns the first invalid control.
- Map field: below 30rem of field width, the key select takes the full row and the value sits under it with remove.
- Both fields compare exactly by default; `ignoreCase` compares without case.
- `readOnly` hides Add, remove, and the add input, and shows keys as text and values as read-only inputs.
- Both fields show an app-worded muted empty line, aligned with control text, while empty.
- Escape restores a value input or add input to its value on focus.
- `get()` returns `{ value, error }`: `string[]` or `{[key: string]: string}`, and `[]` or `{}` when empty.
- Map values keep stored key order, with new keys after them, so re-adding a removed key reads as unedited.
- Add, remove, and key changes dispatch a bubbling `change` event; value inputs bubble their own events.
- In a table cell, the consumer gives the editor `min-inline-size: var(--width-text-min)`.
- Plan's adapter sends `get().value`, refuses Save while `error` is set, and compares JSON text as today.

### Declared Files
- src/js/list-field.js (new)
- src/js/map-field.js (new)
- src/css/components/list-field.css (new)
- src/css/components/map-field.css (new)
- src/css/style.css
- src/demo/visual-style-gallery.html
- src/demo/gallery.js
- docs/specs/visual-style-guide.md
- docs/specs/components.md
- src/css/components/form.css
- docs/design/ui-wireframes.html
- tests/unit/list-field.test.js (new)
- tests/unit/map-field.test.js (new)
- tests/e2e/list-field.spec.js (new)

Size estimate: 6 files, 350 lines

### Tests
- Unit: list add, blank refusal, duplicate refusal, remove keeps order, empty line toggles, `get` and `set` round-trip arrays.
- Unit: map add uses the first unused key, select lists its own and unused keys, unknown keys stay, duplicate keys are refused.
- Unit: map blank and invalid values return errors, stored key order is kept, read-only hides edits, `set` round-trips objects.
- Integration: Playwright drives both gallery fields at 1280, 390, and 320 px in light and dark, in a label-column form and a table cell.
- Integration: it checks value shape, overflow, select text fit, label alignment, read-only, help toggles, and change events.

Completion check: `python scripts/devops.py check`, including the new unit and Playwright specs.
