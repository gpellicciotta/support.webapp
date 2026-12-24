# T0368 wireframe review, round 3

## Verdict
Reject the wireframe.
Phone table hides remove, Add, Context and Help off-frame; show plan's settings as phone cards.
Keep remove with its row below 16rem; keep removed stored choices re-addable.

## Scope
- Branch `task/T0368-add-list-and-map-editor-fields-to-the` at `195e035`.
- Reviewed `review.html` entries N1 to N15 and L1, `technical-spec.md`, `validation-proof.md`, and `#list-and-map-editors`.
- Checked plan at `434cd2ac`: `views/config.js`, `web/config.py`, `web/agents.py`, `core/config.py`, `core/quota_limits.py`, `utils/numbers.py`, `agents/__init__.py`.
- Checked modernize.server `views/profile.js` at `e1f28122`: `chipPicker`, `control`, and `edited()`.
- No library code landed: the branch changes only `CHANGELOG.md`, `docs/design/ui-wireframes.html` and `docs/index.md`.
- Nothing under `src/` or `tests/` changed.
- The worktree was left clean; no server or background process was started.

## Method
- Playwright opened the wireframe from `file://` at 1280, 390 and 320 px, light and dark.
- Each width loaded the filled, read-only and empty starts: 18 runs, plus 6 help-open runs.
- Probes measured page and frame scroll, part overlap, text fit, label offsets, remove placement and targets.
- Probes drove choices lists, key changes, aliases, Escape, blank rows, Save, `setError`, Tab order and remove-all.
- One probe ran `review.html` at 1440 px: both panes, `j`, `2`, reload, and export.
- No console errors, page errors or failed requests in any run.
- Probe scripts, output and screenshots are in [review-wireframe-r3/](review-wireframe-r3/).

## Round 2 items
- **N1, fixed.** `get()` omits `error` when valid; an untouched stored row returns `{ value }` only.
- **N2, fixed in the editors.** Cells stay `nowrap`; editor text wraps; nothing spills at any width.
  - The table itself now scrolls sideways on phones; see P1.
- **N3, fixed in the wireframe, open in plan.** Aliases and case variants resolve, with notes and one row per agent.
  - Plan cannot feed `keyOf` today; see P3.
- **N4, fixed below 30rem, new issue below 16rem.** Values take the full row; no value text clips there.
  - Below 16rem the remove button floats alone between rows; see P2.
- **N5, fixed.** The browser grammar matches `parse_quota_limits` on every case we tried but two edge cases; see P8.
  - `setError` exists; a key without a row drops its message; see P6.
- **N6, fixed as a decision.** The editors do not join `attachForm`; `FormData` carries the hidden JSON inputs.
- **N7, fixed, with a regression.** Program names fill `defaultJavaName`; the choices list is drawn; see P4.
- **N8, fixed.** Both Add buttons end their row at every width.
- **N9, fixed.** Every group names existing hint and help ids; table editors name their help row.
- **N10, fixed, with one leak.** Add-input typing raises no form change; see P7.
- **N11, fixed for hover.** The hover ground differs from the row; the focus ring still paints past it; see P9.
- **N12, fixed.** Save, Discard and Server rejects codex sit in the dashed harness bar.
- **N13, fixed.** Read-only rows keep their end inset and the unknown-key note ends at "plan keeps its value."
- **N14, partly open.** Size and Decide step agree with plan's size rules; declared files still miss two files; see P10.
- **N15, fixed.** The panes stay sticky; `j` lands N4 at 541 px, under the panes ending at 525 px.
- **L1, measured as stated.** At 320 px `claude-sonnet-4-5` needs 139 px in a 130 px label-column input.
  - Its claim that the table fits at 320 px is false; see P1.

## New findings
- **P1, major:** on phones, plan's settings table hides most editor controls off-frame.
  - Observed: the table is 639 px wide inside a 356 px frame at 390, and a 286 px frame at 320.
  - Remove buttons, Add, Context and Help sit right of the visible frame; text items are cut mid-word.
  - The human rule says tables become cards on phones; the worker check only tests the frame edge.
  - T0367's round 1 table wireframe has no card mode yet, so nothing else covers it.
  - See [table-390-light.png](review-wireframe-r3/table-390-light.png) and [table-320-dark.png](review-wireframe-r3/table-320-dark.png).
  - Proposed: below a phone width, show each setting as a card: name, full-width editor, Context, Help.
  - Make the check assert that no frame scrolls sideways at 390 and 320 px.
- **P2, minor:** below 16rem the remove button floats alone between rows.
  - Observed: in the label-column form at 390 and 320, the editor is under 16rem wide.
  - Each row stacks key, value, note, then a lone remove button 44 px tall at the end.
  - Rows have no boundary, so remove sits about as close to the next key as to its own note.
  - See [usage-field-390-light.png](review-wireframe-r3/usage-field-390-light.png) and [usage-field-320-dark.png](review-wireframe-r3/usage-field-320-dark.png).
  - Proposed: keep remove beside the key or value, or give each row a sunken ground or divider.
- **P3, minor:** plan cannot supply the alias table, and its example data cannot occur.
  - Observed: `/api/agents` returns `name`, `installed`, `quota` and `models`, but no aliases.
  - It also lists `dummy`, with alias `test`, which the wireframe's key set omits.
  - Plan's `_validate_agent_max_usage` canonicalizes keys, so the API never returns `gemini` or `Codex` there.
  - Only `work-agent-default-models` keeps stored spellings, as plan's own example shows.
  - Proposed: move the alias and case examples to default models, and queue plan's aliases field as a plan task.
  - Consider offering each agent's `models` as suggestions for the model value.
- **P4, minor:** a removed stored item outside the choices cannot be added back.
  - Observed: after `set(['copybooks', 'old/removed-folder'])`, removing the folder leaves it out of the select.
  - Modernize's `chipPicker` adds stored and removed keys to its choices, so removal can be undone.
  - Proposed: keep stored items among the choices, as the map field already does for unknown keys.
- **P5, minor:** the four wireframes cannot share one page as written.
  - Observed: T0367, T0368, T0369 and T0370 each declare top-level `const theme` in a classic script.
  - T0368 and T0367 both declare `body`; T0368, T0369 and T0370 all declare `params`.
  - A second classic script redeclaring a `const` throws a SyntaxError, so its whole screen stops working.
  - Each page also has its own theme control and `start` reload, so one control must serve all screens.
  - Proposed: wrap each screen's script in its own scope, and share one theme and start control.
- **P6, nit:** `setError` on a key without a row drops the message.
  - Observed: `setError('copilot', …)` with no copilot row returned `null` and showed nothing.
  - Plan's server errors also have no key field; they read `Invalid work_agent_max_usage entry for 'codex': …`.
  - Proposed: state that the adapter shows unmatched or unkeyed errors in the view banner.
- **P7, nit:** Escape after typing raises a form change with no net edit.
  - Observed: typing `x` in a value, then Escape, moved the form count from 4 to 5; the value was unchanged.
  - Proposed: dispatch only when the restored value differs from the last committed value.
- **P8, nit:** two grammar edge cases differ from plan.
  - Python rounds half to even and JavaScript half up: plan rejects `0.5m=80%`, the wireframe accepts it.
  - Plan's `float()` accepts `nan`, which the wireframe refuses; plan should refuse it too.
  - Proposed: note both, or round half to even in the browser copy.
- **P9, nit:** the end remove button's focus ring paints past its sunken row.
  - Observed: the button ends at the row end, and the 2 px ring with 2 px offset draws outside it.
  - The UI rule asks to inset painted states clear of the surrounding row.
  - See [list-remove-focus-1280-light.png](review-wireframe-r3/list-remove-focus-1280-light.png).
- **P10, nit:** declared files miss `src/contract.json` and `docs/index.md`.
  - Observed: new modules such as `table-state` and `data-loader` are listed in `contract.json` components.
  - The branch already changes `docs/index.md`; T0370 declares both files for the same reason.
- **P11, nit:** at 1280 px the review panes need sideways scrolling.
  - Observed: the panes are 2580 px wide in a 1392 px area, so round 3 sits off-screen.
  - Proposed: stack the panes, or scale them, when the chosen width exceeds half the page.

## Checks that passed
- No page scrolling at 1280, 390 or 320 px, in any start or theme, also with every help open.
- No overlap between row parts, and no clipped key or value text, except L1.
- Every control in the screen is at least 44 by 44 px.
- Label first lines sit level with the first item line, within 2 px, at all widths.
- Tab runs help, then key, value, remove per row, then Add.
- Removing every row focuses Add and shows the empty line; four Adds disable Add and focus the new select.
- Save shows every blank row's error and focuses the first; earlier, no error showed before Save.
- `review.html` loads both panes, steps with `j`, decides with `2`, keeps it after reload, and exports Markdown.

## Merge conflicts
- No library code landed on T0367, T0368, T0369 or T0370; all four change only docs and the changelog.
- `git merge-tree` of T0368 with each other branch conflicts in `docs/design/ui-wireframes.html` (add/add).
- It also conflicts in `CHANGELOG.md` with all three.
- `docs/index.md` conflicts with T0367 and T0369; T0370 adds its link on another line and merges cleanly.
- Beyond the text conflicts, the scripts clash at run time; see P5.

## Comment for the worker
Phone table hides remove, Add, Context and Help off-frame; show plan's settings as phone cards. Keep remove with its row below 16rem; keep removed stored choices re-addable.
