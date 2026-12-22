## Technical Specifications
This spec covers the list and map editor fields, promoted from modernize.server commit `ba7a8ae9`.
The source is `chipPicker` in `src/modernize_server/webapp/views/profile.js`.
The wireframe is [ui-wireframes.html](../../work/T0368-add-list-and-map-editor-fields-to-the/docs/design/ui-wireframes.html#list-and-map-editors).
The decisions awaiting approval are in [review.html](review.html), entries W1 to W8.

### Proposed Behavior
- List field: a text input and an `Add` button; Enter also adds; `Add` stays disabled while the input is blank.
- List field: items render as removable chips in insertion order; duplicates show an error line instead of adding.
- List field: an optional `choices` array swaps the input for a select of unused choices, as the source does.
- Map field: one row per entry with a key select, a value input, and a remove icon button.
- Map field: each key select lists only unused keys; `Add` appends the first unused key and focuses its select.
- Both fields show an app-worded muted empty line while empty.
- Values: the list emits `string[]`, the map emits `{[key: string]: string}`; empty fields emit `[]` and `{}`.
- Both fields dispatch a bubbling `change` event on every add, remove, or edit, so `attachForm` sees them.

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
- docs/design/ui-wireframes.html
- tests/unit/list-field.test.js (new)
- tests/unit/map-field.test.js (new)
- tests/e2e/list-field.spec.js (new)

Size estimate: 5 files, 300 lines

### Tests
- Unit: list add, blank refusal, duplicate refusal, remove keeps order, empty line toggles, `get` and `set` round-trip arrays.
- Unit: map add uses the first unused key, select lists unused keys, duplicate keys are refused, remove, `get` and `set` round-trip objects.
- Integration: Playwright drives both gallery fields at 1280 and 390 px in light and dark, checking value shape and overflow.

Completion check: `python scripts/devops.py check`, including the new unit and Playwright specs.
