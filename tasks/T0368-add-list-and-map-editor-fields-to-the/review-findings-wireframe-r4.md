# T0368 wireframe review, round 4

## Verdict
Reject the wireframe.
The round 3 items are fixed, but plan#T0926 now needs chips, type-ahead and label/value candidates the API lacks.
Phone cards also diverge from plan's and T0367's card patterns.

## Scope
- Branch `task/T0368-add-list-and-map-editor-fields-to-the` at `ed0b998`, rebased on `main` at `2b80327` (T0376).
- Reviewed `#wf-list-map` in the shared `docs/design/ui-wireframes.html`, `review.html` entries P1 to P11, L1 and M1.
- Read `technical-spec.md`, `validation-proof.md` and [round 3](review-findings-wireframe-r3.md).
- Checked plan at `6f63fea8`: `views/config.js` and the `.app__config-table` rules in `css/app.css`.
- Checked modernize.server at `625981d9`: `chipPicker` in `views/profile.js`.
- Checked plan#T0926's round 6 human decisions on Needs, Agents and agent-model pairs.
- The branch changes only `CHANGELOG.md` and `docs/design/ui-wireframes.html`; nothing under `src/` or `tests/`.
- The worktree was left clean; no server or background process was started.

## Method
- Playwright opened the page from `file://` at 1280, 390, 360 and 320 px, light and dark.
- Each run loaded the filled, empty, read-only, loading and error starts, with every help open: 40 runs.
- Filled runs repeated with WCAG 1.4.12 text spacing: 8 runs.
- A sweep measured the table frame at viewport widths from 560 to 1100 px.
- Probes measured page and frame scroll, controls outside the frame, targets, clipped text, mid-word breaks and overlap.
- Probes computed text contrast against painted grounds with the neutral look's real tokens, which plan and modernize load.
- Interaction probes drove re-adding stored choices, Escape, both server errors, Tab order, focus and map Add.
- One probe ran `review.html` at 1440 px: three pane widths, `j`, `2`, reload and export.
- One probe loaded a merge of T0367, T0368 and T0369 built with `git merge-file`.
- No console errors, page errors or failed requests in any run.
- Probe scripts, output and screenshots are in [review-wireframe-r4/](review-wireframe-r4/).

## Round 3 items
- **P1, fixed at 320 to 390 px; new gap at tablet widths.** Below 36rem the table shows cards.
  - The frame does not scroll and every control stays inside it at 390, 360 and 320 px.
  - Between 576 and 640 px of frame width the table still scrolls sideways; see Q2.
- **P2, fixed as proposed.** Below 16rem a divider separates rows, and each remove ends above the next row.
  - Remove still takes its own line, two to four lines below its key; see Q6.
- **P3, fixed in the wireframe, open in plan.** Aliases moved to default models; models are offered as suggestions.
  - Plan's `/api/agents` aliases and the `nan` refusal wait for plan tasks the human must approve.
- **P4, fixed.** Removing `old/removed-folder` puts it back among the choices; re-adding it reads as unedited.
- **P5, fixed.** The screen sits only in `#wf-list-map`, with one prefixed style block and one scoped script.
  - It uses the shared theme and start controls and declares no top-level name.
- **P6, fixed.** `setError` on a key without a row returns `null`; the harness shows the message in the banner.
- **P7, fixed.** Typing then Escape left the form change count unchanged at every width.
- **P8, fixed.** The browser copy rounds window minutes half to even.
- **P9, fixed.** The row-end remove draws an inset glow inside its row; see [card-remove-focus-390-dark.png](review-wireframe-r4/card-remove-focus-390-dark.png).
- **P10, fixed.** The spec declares `src/contract.json` and `docs/index.md`.
- **P11, fixed.** At 1440 px the panes fit side by side for 1280, 390 and 320; decisions survive reload and export.
- **L1, unchanged as stated.** Label-column labels and inputs at 320 px wait for T0375.
- **M1, fixed.** See Merge conflicts.

## New findings
- **Q1, major:** the API cannot serve plan#T0926's Needs, Agents and agent-model fields.
  - The human chose this component for plan's New Task and Edit Task on 2026-12-22.
  - Needs: a combo box that narrows as you type, offers only existing tasks, includes `project#Txxxx`, and shows chips with x.
  - Observed: the list field offers a free-text input, which accepts any text, or a native `select` of fixed `choices`.
  - No type-ahead filtering; no async or paged candidates for hundreds of tasks across projects.
  - No way to change `choices` after creation; `set()` only adds stored items.
  - No display label apart from the value, such as `T0368 Add list and map editor fields` for `support.webapp#T0368`.
  - Items show as full-width sunken rows, not as chips under the input.
  - Select and `Add` take two steps; modernize's `chipPicker` adds on change.
  - Agents fit `choices`, except the chip display.
  - Agent-model pairs fit a list field with pair `choices` and `keyOf` returning the agent, emitting an array, not a map.
  - Neither use is drawn, so the human cannot judge them in this round.
  - Proposed: add a chip display and a combo box add control, drawn with plan's Needs and agent-model examples.
  - Proposed API: `choices` as an array or `async (query) => [{ value, label }]`, `labelOf(value)`, and `free: false`.
  - Show "No matching tasks", a result cap, and keyboard selection, following the ARIA combobox pattern.
- **Q2, minor:** the 36rem card switch is below the table's minimum width.
  - Observed: at 620 to 660 px viewports the frame scrolls 53 to 13 px sideways and the Help column is cut.
  - See [table-620-light.png](review-wireframe-r4/table-620-light.png) and [probe-widths-output.txt](review-wireframe-r4/probe-widths-output.txt).
  - In plan the table sits beside the sidebar, so a 1024 px window can give a frame this narrow.
  - Proposed: switch to cards at 40rem, as T0367 does, or when the table would overflow; add the 600 to 680 px band to the check.
- **Q3, minor:** the cards are a third card pattern, apart from plan's own and T0367's.
  - Plan already turns `.app__config-table` into wrapping flex rows below a 64rem viewport, with help rows wrapping.
  - The wireframe says it copies plan's cell rules, but omits that mode and draws a new grid card at 36rem.
  - T0367 proposes `.table--cards` at 40rem, with `data-label` captions before each value.
  - The T0368 cards hide the header, so Context shows a bare `project` select with no visible label.
  - Proposed: draw plan's settings with T0367's `.table--cards`, labeling Context, and state the plan CSS change.
- **Q4, minor:** desktop help rows keep `white-space: nowrap`.
  - Observed: a 190-character help text made the 1280 px frame scroll 263 px; text spacing alone made it scroll 242 px.
  - Then 21 controls, every remove, Add, Context and Help, sit outside the frame.
  - Plan's `.app__row-help td` sets `white-space: normal`, so the copy is wrong, not plan.
  - See [table-1280-long-help-light.png](review-wireframe-r4/table-1280-long-help-light.png).
  - Proposed: copy plan's rule, and run the frame check with text spacing and a long help text.
- **Q5, nit:** paths break mid-word on phones.
  - Observed: `checkout|s` at 390 and 360 px, and `example.com:84|43` at 360 and 320 px.
  - `overflow-wrap: anywhere` breaks at the last fitting letter, leaving one or two letters alone.
  - Proposed: add break chances after `/`, `.`, `:` and `-`, keeping `anywhere` as the last resort.
- **Q6, nit:** below 16rem remove sits on its own line, far from its key.
  - The divider keeps it inside its row, as the human asked, but each row grows by 44 px.
  - Proposed: keep it, or place remove beside the value input; ask the human.
- **Q7, nit:** the banner for an unmatched server error does not take focus.
  - `role="alert"` announces it, but `focus()` on a `div` without `tabindex` does nothing.
  - Proposed: either add `tabindex="-1"`, or drop the focus call from the spec.
- **Q8, nit:** the help toggles skip the desktop hover tooltip `main` added in `b532389`.
  - The wireframe hand-rolls its toggle; the components will get the tooltip through `field.js`.
  - Proposed: state that the editors use `field.js` help, or draw the tooltip.

## Checks that passed
- No page scrolling at 1280, 390, 360 or 320 px, in any start or theme, also with text spacing.
- At 390, 360 and 320 px the cards keep every control inside the frame, with no overlapping parts or cards.
- Every control in the screen is at least 44 by 44 px.
- Text contrast meets AA in both themes; only disabled Add buttons fall below, at 2.34 and 2.15, which AA exempts.
- Remove and help icons meet 3:1 on their grounds.
- Label text never overlaps its help toggle; the label box spans the toggle, as `main`'s label column draws it.
- Tab runs remove buttons, input, Context, then Help in each card; map Add focuses the new key select.
- Re-added stored items, Escape, row errors and the banner behave as the spec says.

## Merge conflicts
- T0368 is based on `main` and merges cleanly with it.
- With T0367 and T0369, `git merge-tree` conflicts only in `CHANGELOG.md`, with adjacent lines.
- With T0370 it also conflicts in `docs/design/ui-wireframes.html`, since T0370 is not rebased on T0376 yet.
- T0369 has not drawn its screen in the shared page yet.
- A three-way merge of T0367, T0368 and T0369 loads with no errors and no duplicate ids; both drawn screens work.

## Comment for the worker
Draw plan#T0926 Needs and agent-model pickers: chips, type-ahead, async labeled choices. Use T0367's card pattern at 40rem with labels; wrap help rows.
