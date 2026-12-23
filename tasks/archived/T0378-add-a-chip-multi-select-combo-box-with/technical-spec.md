## Technical Specifications
The chip combo is a new design system component with the key `chip-combo`.
It promotes `chipPicker` from modernize.server's `webapp/views/profile.js`, which adds a native select's choice as a removable chip.
We replace the select with a WAI-ARIA combobox that narrows as you type, as T0368 review round 4 finding Q1 asks.

- **[Decided]** The key is `chip-combo`, with `createChipCombo(doc, options)` in `src/js/chip-combo.js`.
  **[Why]** It names both parts, the chips and the combobox, and leaves the generic `combobox` key free for a single-select one.
- **[Decided]** Move buttons reuse the sprite's `chevron-down` icon, turned to point back and forward.
  **[Why]** A new arrow icon would need a drawing in every look sprite and a contract change, outside this task.
- **[Decided]** The listbox opens in the top layer as a manual popover, placed by `anchorPanel`.
  **[Why]** A dialog or a scrolling panel would clip an absolutely placed list.

### API
`createChipCombo(doc, options)` builds a `.field.chip-combo[data-chip-combo]` and returns its controller.

| Option        | Meaning                                                                                              |
| :------------ | :--------------------------------------------------------------------------------------------------- |
| `label`       | Field label; required                                                                                |
| `name`        | Form name; each chosen value submits as a hidden input of that name                                  |
| `id`          | Input id; a unique `chip-combo-{{n}}` by default                                                     |
| `hint`        | Hint line                                                                                            |
| `help`        | Help text behind the field's help toggle                                                             |
| `placeholder` | Input placeholder                                                                                    |
| `choices`     | Array of `{value, label}` or strings, or `async (query, {signal}) => candidates`                     |
| `value`       | Initial values, in chip order                                                                        |
| `labelOf`     | `(value) => label` for a value without a known candidate, such as a stored one                       |
| `exclude`     | `(value) => boolean`; hides more candidates, such as an agent that already has a model               |
| `allowNew`    | Let Enter add typed text that matches no candidate                                                   |
| `reorderable` | Give each chip move buttons and let a mouse drag it                                                  |
| `required`    | `get()` reports an error while no value is chosen                                                    |
| `validate`    | `(values) => message or null`, a synchronous extra check                                             |
| `readOnly`    | Chips only, without the input and remove buttons                                                     |
| `disabled`    | Input, chip buttons, and hidden inputs disabled                                                      |
| `limit`       | Maximum candidates shown, 50 by default; the list says when more match                               |
| `delay`       | Debounce of async lookups in milliseconds, 200 by default                                            |
| `messages`    | Texts and text functions that replace the English defaults; see `DEFAULT_MESSAGES` in `chip-combo.js` |

The controller holds `element`, `control`, `get()`, `set(values)`, `setChoices(choices)`, `setDisabled(flag)`, `setReadOnly(flag)`, `setError`, `validate()`, `clear()`, `close()`, and `destroy()`.
- `get()` returns `{value}`, or `{value, error}` while the input holds unadded text, a required field is empty, or `validate` fails.
- `get()` changes nothing on screen; `validate()` shows the same error through `attachField`.
- Every change of the chosen values dispatches a bubbling `change` event on the field.

### Behavior
- Typing filters candidates by label and value, case-insensitively; chosen and excluded candidates never show.
- A removed stored value without a candidate is offered again, under its `labelOf` label.
- Down and Up open the list and move the active option, wrapping; Alt+Down opens without moving; Alt+Up closes.
- Enter adds the active option; with `allowNew`, Enter adds the typed text when no option is active.
- With text typed, the first option becomes active, unless `allowNew` is set and no option matches the text exactly.
- Escape closes the list, or clears the text when the list is closed; Tab closes the list.
- Backspace in an empty input removes the last chip.
- A click on an option adds it and keeps focus in the input.
- Async choices: loading, empty, and error lines show in the popup; a newer query aborts the older one.
- Announcements: the result count, empty and error lines, and each added, removed, or moved chip.
- Reorderable chips: "Move earlier" and "Move later" buttons, disabled at the ends; focus stays on the pressed direction.
- A mouse drag moves a chip into the place of the chip it lands on; `get()` keeps chip order.

### Declared Files
- src/css/style.css
- src/contract.json
- src/demo/visual-style-gallery.html
- src/demo/gallery.js
- docs/design/ui-wireframes.html
- docs/specs/components.md
- docs/specs/visual-style-guide.md
- tests/e2e/ui-wireframes.spec.js
- tests/unit/ui-wireframes.test.js
- src/demo/gallery.css

New files, not counted: `src/js/chip-combo.js`, `src/css/components/chip-combo.css`, `tests/unit/chip-combo.test.js`, `tests/e2e/chip-combo.spec.js`.

Size estimate: 8 files, 650 lines
Size note: The required wireframe and gallery sections add about 450 lines to existing pages; splitting them would ship an undocumented component.

### Tests
- Unit: filtering by label and value, the result cap, exclusion, and chosen candidates leaving the list.
- Unit: async choices with debounce, loading, empty, error, and an aborted older query.
- Unit: keyboard: arrows, Enter, Escape, Backspace, Alt+arrows, and `aria-activedescendant`.
- Unit: `get()` with unadded text, required, `validate`, `allowNew`, reorder, read-only, disabled, and hidden inputs.
- Integration: Playwright drives the gallery `#chip-combo` at 1280, 390, and 320 px in light and dark.
  It types, picks with the keyboard and mouse, removes, reorders, checks 44 px targets, names, and the live region.
- Integration: the wireframe spec shows the `wf-chip-combo` screen without errors or sideways scrolling.

Completion check: `npx vitest run tests/unit/chip-combo.test.js tests/unit/tokens.test.js && npx playwright test tests/e2e/chip-combo.spec.js tests/e2e/ui-wireframes.spec.js`
