---
task: T0368
round: 10
verdict: rejected
reviewer: '@gpellicciotta'
---

# T0368 wireframe review, round 10

TL;DR: Reject round 10, on one Medium finding (AF1). AD1 to AD4 and AE1 to AE5 are fixed or done as stated, with measurements below.
AF1: the screen's 10 markerless editor lists lack `role="list"`, which the style guide requires; it is a two-attribute fix.
The rest are Low: card Help opens off-screen (AF2), read-only values lost their names (AF3), version numbers split (AF4), stale base IDs (AF5).

## Scope and Method
- Branch `task/T0368-add-list-and-map-editor-fields-to-the` at `f73a3f7`; merge base and `main` are both `e50b2f2`.
- `git diff --stat main...HEAD` touches `CHANGELOG.md`, `docs/design/ui-wireframes.html`, and `tests/e2e/ui-wireframes.spec.js`.
  - Wireframe hunks sit only in the `wf-list-map` style block and the `#wf-list-map` section.
  - The spec adds `#wf-list-map` tests, plus the shared `net::ERR_ABORTED` filter in `trackErrors`, which round 5 already raised as V6.
- The style guide has no "Layout integrity" section on this branch or on `main`. I applied Text wrapping, Fields and forms, Lists and data tables, and Verification.
- Browser runs used Playwright from this worktree, with an in-process static server at the worktree root, as the spec does.
  `scripts/serve.mjs` serves `src/` only, so it cannot serve `docs/design/`.
  - HTTP matrix: 90 runs. Widths 1280, 390, and 320 px; light and dark; `filled`, `empty`, `loading`, `error`, `readonly`; 100%, 200%, and 200% text plus WCAG 1.4.12 spacing.
  - `file://` matrix: 54 runs, with `filled`, `empty`, and `readonly`.
  - Viewport heights: 900 px at 1280, 844 px at 390, and 640 px at 320. Pickers also ran at 1280 by 600 px.
  - Overlays: 54 form help openings, 36 table or card help openings, and 60 chip combo popups.
- Gallery: `node scripts/serve.mjs --port 41874`, PID `4114395`, HTTP 200 confirmed; stopped with `processes kill 4114395 --yes`.
- Spec: `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line`, as background task `bey4t6msc`.
- Screenshots are in [review-wireframe-r10-agent/](review-wireframe-r10-agent/).

## Status of Round 9 Findings and Round 10 Entries
- **AD1 / AE1: fixed.**
  - The branch sits on `main` `e50b2f2`; the `Copybook libraries` exemption is gone from the spec.
  - 0 mid-word breaks in 144 runs, so X6 stays fixed without the exemption.
  - All 60 picker popups open `4 px` from their input at 100% text and `8 px` at 200%, start-aligned, inside the viewport, and never over their input.
  - Agent models at 390 px opens below its input ([ae1-picker-models-390-light-100.png](review-wireframe-r10-agent/ae1-picker-models-390-light-100.png)).
  - Needs scrolls its list only at 320 px with 200% text and spacing ([ae1-picker-needs-320-light-200-spacing.png](review-wireframe-r10-agent/ae1-picker-needs-320-light-200-spacing.png)).
    AE1 says "at 320 px with 200% text"; without spacing the list fits and does not scroll.
  - `e50b2f2` added a chip-button escape check for `#wf-chip-combo` only. The same check on this screen's pickers finds 0 escaped and 0 squeezed buttons in 36 runs.
- **AD2 / AE2: fixed.**
  - Read-only values are `span.map-field__value-text`. All 13 have `scrollWidth == clientWidth` at 320 px with 200% text and spacing.
  - Against the gallery's read-only input, the box has the same ground, radius, and height, and the same 13 px text inset (0 + 13 px vs 1 + 12 px).
  - At 1280 px, key, value, and label text tops match to 0 px ([ae2-readonly-form-models-1280-light.png](review-wireframe-r10-agent/ae2-readonly-form-models-1280-light.png)).
  - See AF3 and AF4 for what the change lost.
- **AD3 / AE3: done for the label-column form.**
  - Beside its label, open help starts level with the toggle (`0 px`), `12 px` after it at 100% text and `24 px` at 200%.
  - Stacked, it starts `4 px` below the toggle at 100% and `8 px` at 200%. It always ends above the editor.
  - Round 9's 108 to 788 px distances are gone. Style and color match the gallery's `.field__help`.
  - See [ae3-form-help-open-1280-light-100.png](review-wireframe-r10-agent/ae3-form-help-open-1280-light-100.png) and [ae3-form-help-open-390-light-200.png](review-wireframe-r10-agent/ae3-form-help-open-390-light-200.png).
  - The table and cards still have the round 9 problem; see AF2. AF6 covers label alignment while help is open.
- **AD4 / AE4: fixed.** Each step ran at 1280 px on Embed origins:
  - Enter `https://intranet.example.com:8443`: the duplicate error and `aria-invalid="true"` show.
  - Remove that item: the error and `aria-invalid` clear, and the text stays.
  - Focus, type `x`, Escape: no error comes back. Enter then re-adds the item.
  - Duplicate again, remove, focus, type `/`, Escape: no error.
  - Save with pending text, then remove another item: `Add or clear the new origin.` stays.
  - `not-a-url` still shows its validate refusal.
- **AE5: accurate.**
  - X8: editable inputs and selects clip in 32 of 90 HTTP runs and 16 of 54 `file://` runs, all at 390 or 320 px with 200% text.
    For example, `claude-sonnet-4-5` needs `378 px` in a `172 px` card input with spacing.
  - X9: `drawnPickers()` still draws no hints, `draggable`, or `loading` and `error` branches.
  - X10: `help` and `alert` paths still differ from `src/looks/neutral/icons.svg`; `close`, `plus`, and `chevron-down` match.

## Findings

### AF1 — Medium — The list and map editors' markerless lists lack `role="list"`
- Violates: visual style guide, Lists and data tables: "Add `role="list"` to markerless unordered lists to preserve list exposure across accessibility implementations."
- Observation:
  - `ul.list-field__items` and `ul.map-field__rows` set `list-style: none` and carry `aria-label`, but no `role` ([list field](../../work/T0368-add-list-and-map-editor-fields-to-the/docs/design/ui-wireframes.html#L914), [map field](../../work/T0368-add-list-and-map-editor-fields-to-the/docs/design/ui-wireframes.html#L1057)).
  - The `filled` and `readonly` starts each hold 10 such lists: 5 list fields and 5 map fields.
  - WebKit drops the list role from lists styled this way, so VoiceOver loses the item count and the row grouping.
  - Chromium still exposes them as lists, so the spec and my Chromium accessibility snapshots cannot show the gap.
  - Every round since round 1 has shipped these lists, so this predates round 10. The rule still applies.
  - The 3 `ul.chip-combo__chips` lists from `src/js/chip-combo.js` have the same gap. That is `main`'s module, outside this task.
- Proposed change:
  - Add `role: 'list'` to both `el('ul', …)` calls, and to the drawn `chip-combo__chips` list for `file://`.
  - Add a page test: every `#wf-list-map` `ul` or `ol` with `list-style-type: none` has `role="list"`.
  - Queue the `chip-combo.js` gap on `main` as a separate task.

### AF2 — Low — Table and card Help opens its help row after the whole setting, off-screen in 29 of 36 openings
- Fails check 3 of this review: an opened help must sit next to the control that opened it and inside the viewport.
- It is Low, as AD3 was: plan's `.app__row-help` row follows its setting, so no style guide rule breaks.
- Observation:
  - Each help row opens directly below its setting row (`0 px`), with text starting at the name (`0 px`), as round 8 approved.
  - The Help button sits on the setting's first line, but the help row follows the whole editor.
  - Distance from the Help button's bottom to the help row's top, for each setting in order. `*` marks help that starts below the viewport:
    - 1280 px, 100% text, table: `121`, `69`, `209*`, `234 px`.
    - 1280 px, 200% text, cards: `558*`, `412`, `694*`, `744* px`.
    - 390 px, 100% text, cards: `282`, `184*`, `514*`, `522* px`.
    - 390 px, 200% text: `1240*`, `758*`, `1558*`, `1532* px`.
    - 320 px, 200% text and spacing: `1576*`, `854*`, `1782*`, `1770* px`.
  - At 390 px, pressing Help on `work-agent-max-usage` at `y = 400` opens help at `y = 958`, past the 844 px viewport.
    Nothing on screen changes ([card-help-off-screen-390-light-100.png](review-wireframe-r10-agent/card-help-off-screen-390-light-100.png), [card-help-off-screen-1280-light-200.png](review-wireframe-r10-agent/card-help-off-screen-1280-light-200.png)).
  - AE3 claims help is "immediately visible in the viewport at every width", but it fixed only the label-column form.
- Proposed change:
  - In cards, show the help right under the name line, above Value, as AE3 does for the form.
  - Or, if the help row must stay after the setting, scroll it into view with `block: 'nearest'` when it opens.
  - Extend AE3's page test to the table and cards.

### AF3 — Low — Read-only map values lost their accessible names and read as plain run-on text
- Observation:
  - Round 9's read-only value was an input named `Model for claude-code`; round 10's span has no name.
  - Chromium's accessibility tree now reads each row as `listitem: claude-code claude-sonnet-4-5`, with no cue that the second word is the model.
  - The value looks exactly like the gallery's read-only field (AE2 above), but takes no focus: all 13 spans have `tabIndex = -1`.
    The style guide's read-only field still takes focus and shows the focus border and glow.
  - The style guide offers term and value pairs as `.list--definitions` or `.list--facts`; the read-only map uses neither.
  - See [ae2-readonly-form-models-320-dark-200-spacing.png](review-wireframe-r10-agent/ae2-readonly-form-models-320-dark-200-spacing.png).
- Proposed change:
  - Keep the wrapping span, and give the pair its meaning back.
  - Either render read-only rows as `dt` key and `dd` value, or add a visually hidden `Model:` prefix from `valueLabel`.
  - Ask the human whether read-only values must stay focusable, as read-only fields are.

### AF4 — Low — `breakable()` splits version numbers at the dot, and the page tests cannot see it
- Observation:
  - Round 10 adds a break chance after every `.` in read-only values.
  - In the read-only card at 320 px with 200% text and spacing, `gemini-2.5-pro` wraps as `gemini-2.` / `5-pro` in both themes.
    The hyphen break `gemini-` / `2.5-pro` was also available and keeps `2.5` whole.
    See [ae2-readonly-card-models-320-dark-200-spacing.png](review-wireframe-r10-agent/ae2-readonly-card-models-320-dark-200-spacing.png).
  - `week=80%` wraps as `week=` / `80%` in the same runs; that reads fine.
  - `midWordBreaks` measures each text node alone. `breakable()` puts each part in its own node, so no test can see a split at a `<wbr>`.
    AE2's "zero mid-word breaks" claim is therefore blind to this case.
- Proposed change:
  - Skip the break chance after `.` and `,` when a digit follows, so version numbers and decimals stay whole.
  - Add a probe that measures each item's whole text across its `<wbr>` nodes.

### AF5 — Low — The review page and task log name a base and commit the branch no longer has
- Observation:
  - review.html says "rebased onto main at aca9e92", in its intro and in AE1. The task log says "Rebased onto main aca9e92 … at 139012d".
  - The branch now sits on `e50b2f2`. The round 10 commit is `f73a3f7`, committed at 18:42Z, 53 minutes after `e50b2f2` landed.
  - validation-proof.md ran its round 10 commands at `139012d`, which is no longer on the branch.
  - The claims still hold on `f73a3f7`: the spec passes 252 of 252, and `e50b2f2` changed only `#wf-chip-combo`.
- Proposed change: Restate the base as `e50b2f2` and the commit as `f73a3f7` in review.html and the task log. Rerun or relabel the evidence.

### AF6 — Low — While help is open, the column label sits level with the help, not with the editor
- Observation:
  - The style guide places column labels "level with each control's first text line".
    With help closed, label and first-row tops match within `2 px` at 100% text and `4 px` at 200%.
  - With help open, the label matches the help text (`1 px`). The editor starts `48 px` lower at 100% text, and `96 px` lower at 200%.
  - The editor starts `11 px` below the help at 1280 px, while the gallery leaves `4 px` between a control and its help.
    The 44 px toggle sets row 1's height.
  - See [ae3-embed-origins-help-open-1280-light.png](review-wireframe-r10-agent/ae3-embed-origins-help-open-1280-light.png) and [gallery-column-help-open-1280-light.png](review-wireframe-r10-agent/gallery-column-help-open-1280-light.png).
- Proposed change: Fold this into AE3's question to the human, and state the open-help exception in the spec if accepted.

## Checks That Passed
- Spec: `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line` gave exit code `0` and `252 passed (2.2m)`.
- Both matrices, 144 runs, found:
  - 0 px horizontal page scroll and 0 px `.table__frame` scroll.
  - 0 `escapingText` results and 0 mid-word breaks.
  - 0 overlapping siblings, ignoring each column label over its help toggle, which `field.css` reserves on purpose.
  - 0 elements past the viewport, and 0 `[hidden]` parts shown.
  - 0 targets under 44 by 44 px.
  - 0 console errors, page errors, failed requests, or HTTP 400 or higher.
- Keyboard, at 1280 px:
  - Tab order: 85 stops, matching the 85 tabbable elements in DOM order, each with a focus glow.
  - List: Enter adds `/srv/new` and keeps focus in the input. Removing the first item moves focus to `Remove /srv/example-team/tools`.
  - Map: Add focuses `Agent 4` on `claude-code`. ArrowDown changes it to `copilot` and keeps focus.
  - Needs: `T010` lists T0101, T0102, T0103, and T0105, without the edited T0104. ArrowDown and Enter add T0102; Backspace removes it.
  - Agents: `Move claude-code later` announces `claude-code moved to 2 of 2` and moves focus to `Move claude-code earlier`.
  - Agent models: removing `claude-code` from Agents shows `claude-code is not in Agents: add it there or remove its model.` at once.
- Table and card help rows: in all 36 openings, the row starts `0 px` below its setting, with text starting at the name (`0 px`).
- The `loading` and `error` starts show `Loading tasks…` and `Could not load tasks. Type again to retry.` `4 px` or `8 px` below Needs, at every width.
- review.html over HTTP: status 200, 5 entries, both panes loaded, 0 errors ([review-page-1440.png](review-wireframe-r10-agent/review-page-1440.png)).
- Matrix samples:
  - [matrix-1280-light-filled-100.png](review-wireframe-r10-agent/matrix-1280-light-filled-100.png) and [matrix-390-dark-filled-100.png](review-wireframe-r10-agent/matrix-390-dark-filled-100.png).
  - [matrix-320-light-filled-200.png](review-wireframe-r10-agent/matrix-320-light-filled-200.png) and [matrix-390-light-readonly-200.png](review-wireframe-r10-agent/matrix-390-light-readonly-200.png).
  - [matrix-320-dark-readonly-200-spacing.png](review-wireframe-r10-agent/matrix-320-dark-readonly-200-spacing.png) and [matrix-320-light-empty-200-spacing.png](review-wireframe-r10-agent/matrix-320-light-empty-200-spacing.png).

## Note Outside the Findings
- `chip-combo.js` places its popup when it opens, then follows only scroll and resize.
- If a key press lands within one frame of a click on Agents, the popup keeps a stale position.
  Leaving Needs with typed text adds Needs' pending line, which moves Agents down by `134 px`.
  At 390 px with 200% text, the popup then covers the whole Agents input.
- With a 400 ms pause after the click, all 60 popups placed correctly, so I filed no finding.
- Fresh opens: [agents-popup-390-844-1.png](review-wireframe-r10-agent/agents-popup-390-844-1.png).
- If the human wants it handled, it belongs to a `main` task that repositions on layout shifts with a `ResizeObserver`.
