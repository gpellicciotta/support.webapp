# T0368 wireframe review, round 1

## Verdict
**Reject the wireframe.**
Rejected: long items overflow phones, unknown stored keys display wrong, map rows clip agent names, no read-only state, ignores label-column layout; redo with plan's agent settings.

## Scope
- Branch `task/T0368-add-list-and-map-editor-fields-to-the` at `9732939`.
- Reviewed `review.html` entries W1 to W8 and the `#list-and-map-editors` wireframe.
- Checked consumers: plan `views/config.js` and `core/config.py`, modernize.server `views/profile.js` at `ba7a8ae9`.
- No library code landed: the branch changes only `CHANGELOG.md`, `docs/design/ui-wireframes.html` and `docs/index.md`.
- The worktree was left clean.

## Method
- Playwright opened the wireframe at 1280, 390 and 320 px, light and dark, from `file://`.
- Each pass also loaded consumer-shaped data: a long path, an origin URL, and agent names.
- It injected a stored key outside the key set, and added `form--columns` to test the T0316 layout.
- It drove add, blank, trimmed and case-variant duplicates, remove focus, key change, Escape, and remove-all.
- No console errors or failed requests at any width or theme.
- Screenshots are in [review-wireframe-r1/](review-wireframe-r1/).

## Findings
- **F1, major: long list items overflow the page.**
  - Observed: `.chip` sets `white-space: nowrap`, so a long path never wraps.
  - At 390 and 320 px, page `scrollWidth` grows to 659 px.
  - At 1280 px, the chip ends 35 px past its list.
  - Plan's list settings hold paths and origins, such as `server_project_roots`.
  - See [consumer-data-390-dark.png](review-wireframe-r1/consumer-data-390-dark.png) and [form-columns-1280-light.png](review-wireframe-r1/form-columns-1280-light.png).
  - Proposed: let list chips wrap anywhere, or use list rows, and show a long path in the wireframe.
- **F2, major: a stored key outside the key set shows the wrong key.**
  - Observed: with `{"Calories": "kcal", "Steps": "steps"}`, row 1 shows `Water` but emits `Calories`.
  - Any later key change in that row silently drops `Calories`.
  - Plan's `work-agent-max-usage` can hold agents no longer configured.
  - The modernize source adds stored keys to its choices; the wireframe does not.
  - Proposed: always include the row's own key as an option, marked as unknown if needed.
- **F3, major: map rows do not stack on phones, so key selects clip agent names.**
  - Observed: the key select is 124 px at 390 and 96 px at 320, minus 48 px padding and chevron.
  - `claude-code` needs 92 px of text and `antigravity` 75 px.
  - The wireframe's counter keys, such as `Weight`, already clip at 320 px.
  - Proposed: stack key above value under a container width, keeping remove at the row end.
- **F4, major: no read-only or disabled state.**
  - Observed: plan passes `readOnly` to every value control; modernize passes `editing`.
  - The wireframe has no state where chips, rows, Add and remove are locked.
  - Proposed: add a read-only start to the wireframe and W-entry.
- **F5, major: blank map values break plan's settings.**
  - Observed: W7 emits `""` for a row with a blank value.
  - Plan's `format_quota_limits_spec("")` raises `empty quota limit`, so a save fails.
  - Plan's default-models validator silently drops the same row.
  - No per-row error line exists for a value the server rejects.
  - Proposed: mark a blank value invalid in its row, or omit it; show per-row error lines.
- **F6, major: the map field does not fit the T0316 label-column layout.**
  - Observed: with `form--columns`, the list label sits beside its control.
  - The map field's `legend` cannot take grid column 1, so its rows start on a new line.
  - The wireframe adds its own `fieldset.field` styles instead of the existing `.field-group`.
  - No field shows the `.field__help-toggle` help placement.
  - Proposed: show both fields in `form--columns` with help toggles, using design-system parts only.
- **F7, major: the example data is not consumer-shaped.**
  - Observed: the map shows counter units such as Steps and Water.
  - The human asked for rows of agent select plus value.
  - Plan shows settings in a Name, Value, Context, Help table, so fields must fit a table cell.
  - This repeats the T0367 rejection reason.
  - Proposed: use `work-agent-max-usage` and `work-agent-default-models` with agent keys, also inside a table cell.
- **F8, minor: the `get` contract differs from the source.**
  - Observed: modernize's controls return `get(): {value, error}`; W8 returns a bare value.
  - Plan compares `JSON.stringify` text, so re-adding a removed key changes key order and reads as edited.
  - Proposed: return `{value, error}`, keep stored key order, and document the plan adapter.
- **F9, minor: the wireframe dispatches no `change` event.**
  - Observed: a form-level `change` listener counted 0 events after Add unit.
  - The spec promises bubbling `change` events.
  - Proposed: dispatch them in the wireframe, so reviewers see `attachForm` dirty tracking work.
- **F10, minor: the two Add controls differ.**
  - Observed: the list shows `Add` without an icon; the map shows `+ Add unit`.
  - Proposed: use one Add pattern for both fields.
- **F11, nit: Escape does not restore a value input.**
  - Observed: Escape in a map value input kept the typed text.
  - Proposed: restore the value on focus, as the forms rule asks.
- **F12, nit: case variants are not duplicates.**
  - Observed: `Test-Data` was added beside `test-data`.
  - Proposed: state the rule; paths are case-sensitive, agent names are not.

## Checks that passed
- Blank input keeps Add disabled; trimmed duplicates show the error line and set `aria-invalid`.
- Removing the last chip focuses the add input; the empty line then shows.
- Removing the last map row focuses Add; Add disables when every key is used.
- Remove buttons are 44 by 44 px.
- `review.html` loads both panes, saves decisions, steps with `j` and `k`, and exports Markdown.

## Answers to worker questions
- The add/add conflict on `docs/design/ui-wireframes.html` affects T0367, T0368, T0369 and T0370.
  - All four add the file as new.
  - We suggest landing one page skeleton first, then adding each screen as its own section.
