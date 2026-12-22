## Technical Specifications
This spec covers the list and map editor fields, promoted from modernize.server commit `ba7a8ae9`.
The source is `chipPicker` in `src/modernize_server/webapp/views/profile.js`.
The wireframe is [ui-wireframes.html](../../work/T0368-add-list-and-map-editor-fields-to-the/docs/design/ui-wireframes.html#wf-list-map), screen `#wf-list-map` of the shared page from T0376.
Rounds 1 to 3 were rejected; see [round 1](review-findings-wireframe-r1.md), [round 2](review-findings-wireframe-r2.md), and [round 3](review-findings-wireframe-r3.md).
The round 4 decisions awaiting approval are in [review.html](review.html), entries P1 to P11, L1, and M1.
The consumers are plan `views/config.js` and modernize.server `views/profile.js`.

### Proposed Behavior
- Both fields sit in a `.field` with a `span.field__label`, an optional help toggle, and a hint.
- Each editor is a `role="group"` node named by `aria-labelledby` and described by its hint and help ids.
- Both editors set `white-space: normal`, so they wrap inside nowrap table cells such as plan's.
- List field: one sunken row per item, in insertion order; item text wraps anywhere; a remove icon button ends each row.
- List field: remove hover raises the button to the surface, as the removable chip does.
- List field: a text input and a secondary `Add` button with the plus icon at the field end; Enter adds.
- List field: `Add` is disabled while blank; a duplicate, or an item `validate(item)` refuses, shows an error line.
- List field: `choices` swaps the input for a select of unused choices, still added with `Add`.
- List field: stored items outside `choices` join them, so a removed stored item can be added back.
- `keyOf(item)` decides duplicates and replaces `ignoreCase`; the default compares exactly.
- Map field: one row per entry with a key select, a value input, note and error lines, and a remove icon button last.
- Map field: `keyOf(key)` names the key a stored spelling means, such as plan's agent aliases in any case.
- Map field: the select shows the canonical key; the row keeps its stored spelling until its key changes.
- Map field: a note says `Stored as gemini, a name of antigravity.`, or `Stored as Codex.` for case variants.
- Map field: an unknown stored key keeps its own option and gets an app-worded note.
- Map field: each select lists its own key plus keys no other row uses; two stored rows for one key raise a row error.
- Map field: `Add` sits at the field end, appends the first unused key, prefills `defaultValue(key)`, and focuses the select.
- Map field: `Add` is disabled when every key has a row.
- Map field: rows the user touched are validated with `validate(value)`; untouched stored rows are left to the server.
- Map field: `setError(key, message)` shows a server error on that key's row and returns its control, or `null` without a row.
- Map field: `suggest(key)` offers value suggestions in a datalist, such as each agent's reported models.
- Map field: below 30rem of field width, key and remove share a line and the value takes the next.
- Map field: below 16rem, key, value, notes, errors, and remove each take a line, remove at the end.
- Map field: below 16rem, a divider and one spacing step separate rows, so remove ends inside its own row.
- `readOnly` hides Add, remove, and the add input; read-only maps drop the remove column and keep row end insets.
- Both fields show an app-worded muted empty line, aligned with control text, while empty.
- Escape restores a value input or add input to its value on focus; an add resets that value.
- Escape dispatches `change` only when the restored value differs from the last committed value.
- A remove button at a sunken row's end uses `--focus-glow-inset`, so its glow stays inside the row.
- `get()` returns `{ value }` when valid and `{ value, error }` only while invalid, as modernize's controls expect.
- `report()` shows every row error and returns the first invalid control.
- Map values keep stored key order, with new keys after them, so re-adding a removed key reads as unedited.
- Add-row and key-select events stop at the editor, which dispatches one bubbling `change` per add, remove, or key change.
- A `name` option adds a hidden input holding the JSON value, so `FormData` carries it.
- The editors do not join `attachForm` in this task; apps read `get()`, as plan and modernize do.
- The `.form--columns` placement rule lives in the editor stylesheets; `form.css` stays unchanged.
- In a table cell, the consumer gives the editor `min-inline-size: var(--width-text-min)`.
- On phones, a consumer's settings table shows each row as a card: name, full-width editor, then Context and Help.
- The cards reset the `.table` cell `block-size`, which a block cell would otherwise keep as a fixed height.
- Plan's adapter sends `get().value`, refuses Save while `error` is set, and compares JSON text.
- Plan's adapter puts server errors on rows with `setError`, and errors without a row in the view's danger banner.
- Plan's adapter needs agent aliases from `/api/agents` before it can pass `keyOf`; that plan change awaits approval.
- The browser copy of plan's limit grammar rounds window minutes half to even, as Python does.
- Known limit: at 320 px a label-column field leaves 130 px of input text; T0375 stacks labels below a container width.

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
- src/contract.json
- docs/index.md
- docs/design/ui-wireframes.html
- tests/unit/list-field.test.js (new)
- tests/unit/map-field.test.js (new)
- tests/e2e/list-field.spec.js (new)

Size estimate: 7 files, 380 lines

The estimate counts modified files only; new files, such as the modules, stylesheets, and tests, are not counted.
The counted files are `style.css`, the gallery page, `gallery.js`, `visual-style-guide.md`, `components.md`, `contract.json`, and `docs/index.md`.

### Tests
- Unit: list add, blank refusal, duplicate refusal, remove keeps order, empty line toggles, `get` and `set` round-trip arrays.
- Unit: map add uses the first unused key and defaultValue, selects list own and unused keys, keyOf resolves aliases, unknown keys stay.
- Unit: map touched blank and invalid values return errors, error is absent when valid, setError marks a row, key order is kept.
- Unit: one change event per edit, hidden input JSON, read-only hides edits, and `set` round-trips objects.
- Integration: Playwright drives both gallery fields at 1280, 390, and 320 px in light and dark, in a label-column form and a table cell.
- Integration: it checks value shape, overflow in nowrap cells, select and value text fit, label alignment, read-only, help, and events.

Completion check: `python scripts/devops.py check`, including the new unit and Playwright specs.
