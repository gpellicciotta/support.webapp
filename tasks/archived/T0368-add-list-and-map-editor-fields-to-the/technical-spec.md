## Technical Specifications
This spec covers the list and map editor fields, promoted from modernize.server commit `ba7a8ae9`.
The source is `chipPicker` in `src/modernize_server/webapp/views/profile.js`.
The wireframe is [ui-wireframes.html](../../work/T0368-add-list-and-map-editor-fields-to-the/docs/design/ui-wireframes.html#wf-list-map), screen `#wf-list-map` of the shared page from T0376.
Rounds 1 to 11 were rejected; see [round 1](review-findings-wireframe-r1.md), [round 2](review-findings-wireframe-r2.md), [round 3](review-findings-wireframe-r3.md), [round 4](review-findings-wireframe-r4.md), [round 5](review-findings-wireframe-r5.md), [round 6](review-findings-wireframe-r6-agent.md), [round 7](review-findings-wireframe-r7-agent.md), [round 8](review-findings-wireframe-r8-agent.md), [round 9](review-findings-wireframe-r9-agent.md), [round 10](review-findings-wireframe-r10-agent.md), and [round 11](review-findings-wireframe-r11-agent.md); round 12's seven decisions are in the task file.
The round 13 wireframe awaiting approval is in [review.html](review.html), entries AJ1 to AJ7 (commit `1e60773`, based on `main` at `25d4c1a`).
The consumers are plan `views/config.js`, plan#T0926's task pages, and modernize.server `views/profile.js`.

### Pickers for Plan's Task Pages
- The chip combo box of T0378, `createChipCombo` in `src/js/chip-combo.js`, serves plan#T0926's three pickers.
- This task adds no picker module: the wireframe and gallery compose `createChipCombo` with plan's options.
- Needs: `choices` is an async lookup of `{ value, label }` tasks; the label is the task ID and title.
- Needs: other projects' tasks read `{{project}}#{{task-id}}`; the edited task never offers itself.
- Needs: lookups show `Loading tasks…`, `No matching tasks.`, or `Could not load tasks. Type again to retry.`.
- Agents: `reorderable` chips stack one per row and move with Move up and Move down, and a mouse drag (T0398).
- The wireframe draws T0398 with screen styles and `earlier` and `later` messages reading up and down.
- Agents: each move is announced as `codex moved to 1 of 2`, through the `moved` message.
- Agent models: one combo box of `{{agent}}={{model}}` values, labeled `{{agent}} {{model}}`, from `/api/agents`.
- Agent models: `exclude` hides pairs of an agent with a model, and of agents outside a set Agents list.
- Agent models: the adapter turns the values into a `{ agent: model }` map, the same shape a map field emits.
- Agent models: `validate` refuses a model whose agent left Agents: `codex is not in Agents: add it there or remove its model.`.
- Agent models: a change of Agents calls `validate()` on Agent models, so the error shows at once.
- The wireframe loads the module with `import()` over http (where clicking or tapping an input opens the full list and typing narrows it); opened as a file, it draws the same data statically with `chip-combo__chip-actions` button groups and `chip-combo.js` break chances.
- Opened as a file, the Needs picker is drawn open before any typing, listing all 7 offered tasks.
- Known gap: the chip combo cannot explain refusals such as "T0105 is already chosen"; see question S2.

### Proposed Behavior
- Both fields sit in a `.field` with a `span.field__label`, an optional help toggle, and a hint.
- Each editor is a `role="group"` node named by `aria-labelledby` and described by its hint and help ids.
- Both editors set `white-space: normal`, so they wrap inside nowrap table cells such as plan's.
- Markerless editor lists (`ul.list-field__items`, `ul.map-field__rows`, and `ul.chip-combo__chips` both drawn and live via `22462dd` / T0393) set `role="list"` so WebKit and VoiceOver keep list semantics.
- List field: the add row and its error come first, then one sunken row per item, in insertion order.
- List field: a remove icon button ends each row; `reorderable` adds Move up and Move down before it.
- List field: a move keeps focus on the pressed button, or its sibling once disabled, and is announced.
- List field: below 20em, a reorderable row's buttons take their own line; they narrow toward 44 px.
- Project roots and Copybook libraries are reorderable (AJ7); Embed origins is not.
- List field: below 14em of field width, as at 200% text on phones, remove takes its own line at the row end.
- List field: item text has a `<wbr>` break chance after `/`, `:`, `=`, `-`, and after `.` or `,` not followed by a digit, keeping version numbers and decimals whole.
- List field: item text uses `overflow-wrap: break-word`, breaking inside a part only when it is wider than its line.
- List field: remove hover raises the button to the surface, as the removable chip does.
- List field: a text input and a secondary `Add` button with the plus icon on the first row; Enter adds.
- List field: `Add` is disabled while blank; a duplicate, or an item `validate(item)` refuses, shows an error line.
- List field: removing an item rechecks the pending input and clears a stale duplicate error from both `shown` and `shownOnFocus`.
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
- Map field: `setError(key, message)` shows a server error on that key's row and returns that row's value input.
- Map field: `setError` returns `null` without a row, even while another row is invalid.
- Both fields: an error line wraps its message in a span beside the alert icon, so long paths wrap inside it.
- Both fields: error lines start where their control's text starts; a map row error follows the row's key select.
- Both fields: below 16rem, an error line flows as text after the icon, with no end inset, so words stay whole.
- Map field: `suggest(key)` offers value suggestions in a datalist, such as each agent's reported models.
- Map field: below 30rem of field width, key and remove share a line and the value takes the next.
- Map field: below 16rem, key, value, notes, errors, and remove each take a line, remove at the end.
- Map field: below 16rem, a divider and one spacing step separate rows, so remove ends inside its own row.
- `readOnly` hides Add, remove, and the add input; read-only maps drop the remove column, keep row end insets, and render values as wrapping `span.map-field__value-text` boxes with a visually hidden `{{valueLabel}}: ` prefix.
- Both fields show an app-worded muted empty line, aligned with control text, while empty.
- Escape restores a value input or add input to its value on focus; an add resets that value.
- Escape dispatches `change` only when the restored value differs from the last committed value.
- Otherwise Escape refreshes the form data and dispatches `input` from the editor.
- Escape on a map value restores the row's error state from focus, so a restored invalid value keeps its error.
- A remove button at a sunken row's end uses `--focus-glow-inset`, so its glow stays inside the row.
- `get()` returns `{ value }` when valid and `{ value, error }` only while invalid, as modernize's controls expect.
- `report()` shows every row error and returns the first invalid control.
- Map values keep stored key order, with new keys after them, so re-adding a removed key reads as unedited.
- Add-row and key-select events stop at the editor, which dispatches one bubbling `change` per add, remove, or key change.
- A `name` option adds a hidden input holding the JSON value, so `FormData` carries it.
- The editors do not join `attachForm` in this task; apps read `get()`, as plan and modernize do.
- The `.form--columns` placement rule lives in the editor stylesheets; `form.css` stays unchanged.
- In `.form--columns`, an open `.field__help` sits in row 1 beside its toggle and above the list or map editor.
- Opened help has no background and uses `var(--color-text-help, var(--color-text-muted))` (T0397).
- Each help button previews its closed help in a tooltip on hover or focus, 4 px below it; a click opens the help.
- Below 40rem of form width, the form drops `form--columns`, and each label shows in semibold above its editor.
- Opening form help scrolls it into view with `block: 'nearest'`, matching table and card help, so toggles near the bottom edge never open help off-screen.
- Form and table hints and help text pass through `breakable()`, and the Needs hint uses `project#T0101` with a break chance before `#`, keeping IDs and window specs whole at 320 px with 200% text and spacing.
- That rule applies only at 16em of form width and up, and skips `.field--stacked`, as `form.css` does.
- Label-column forms run `fitColumnLabels`, so a label whose word does not fit stacks above its editor.
- In a table cell, the consumer gives the editor `min-inline-size: var(--width-text-min)`.
- A settings table shows cards below 40rem of frame width, or when the table would overflow its frame, as T0367 does.
- The table has Name, Value, and Context columns; each help button follows its setting name in the name cell.
- Open table help sits in the name cell right under the name; `contain: inline-size` keeps the column width.
- Each card puts the name and its help button on the first line, then open help, Value, and Context.
- A name too wide for its card line puts the help button on the next line; card padding stops at 5vw.
- The Value caption takes its own line, and the editor below it spans the card width.
- The cards reset the `.table` cell `block-size`, which a block cell would otherwise keep as a fixed height.
- Open table help sets `white-space: normal`, as plan's `.app__row-help td` does, so long help wraps.
- Each setting has its own `tbody`; opening help scrolls it into view with `block: 'nearest'`.
- The view's danger banner has `tabindex="-1"`, so focus can move to it.
- The editors take their help toggle, with its desktop hover tooltip, from `field.js` in the app phase.
- Plan's adapter sends `get().value`, refuses Save while `error` is set, and compares JSON text.
- Plan's adapter puts server errors on rows with `setError`, and errors without a row in the view's danger banner.
- Plan's adapter needs agent aliases from `/api/agents` before it can pass `keyOf`; that plan change awaits approval.
- The browser copy of plan's limit grammar rounds window minutes half to even, as Python does.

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
- src/js/editor-parts.js (new, added in Phase 2: shared editor shell and helpers)
- src/js/field.js (added in Phase 2: exports attachHelpToggle)
- src/demo/gallery.css (added in Phase 2: table cell and heading specimens)
- tests/unit/tokens.test.js (added in Phase 2: form and field companions of the editor partials)

Size estimate: 7 files, 380 lines

The estimate counts modified files only; new files, such as the modules, stylesheets, and tests, are not counted.
The counted files are `style.css`, the gallery page, `gallery.js`, `visual-style-guide.md`, `components.md`, `contract.json`, and `docs/index.md`.

### Tests
- Unit: list add, blank refusal, duplicate refusal, remove keeps order, empty line toggles, `get` and `set` round-trip arrays.
- Unit: map add uses the first unused key and defaultValue, selects list own and unused keys, keyOf resolves aliases, unknown keys stay.
- Unit: map touched blank and invalid values return errors, error is absent when valid, setError marks a row, key order is kept.
- Unit: one change event per edit, hidden input JSON, read-only hides edits, and `set` round-trips objects.
- Integration: Playwright drives both gallery fields at 1280, 390, and 320 px in light and dark, in a label-column form and a table cell.
- Integration: at 390 and 320 px with 200% text and text spacing, no word breaks mid-word and no text escapes its box.
- Integration: it checks value shape, overflow in nowrap cells, select and value text fit, label alignment, read-only, help, and events.

Completion check: `python scripts/devops.py check`, including the new unit and Playwright specs.
