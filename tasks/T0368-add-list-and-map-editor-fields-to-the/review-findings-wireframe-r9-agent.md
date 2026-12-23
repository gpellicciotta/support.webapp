---
task: T0368
round: 9
verdict: rejected
reviewer: '@gpellicciotta'
---

# T0368 wireframe review, round 9

TL;DR: Reject round 9. AC1 to AC3 are fixed and measured. AC4 misreports X6 and X7: T0384 landed on main before this round and T0390 landed during it, and the branch was not rebased (AD1). Read-only map values are also cut off without an ellipsis at 390 and 320 px with 200% text (AD2).

## Scope and Method
- Branch `task/T0368-add-list-and-map-editor-fields-to-the` at `4992f54`, based on `cde3ce8`; `main` is now `f5465d9`.
- Round 9 delta (`git diff 1ae7b5e HEAD`): three edits inside `#wf-list-map` (`:not([hidden])` on the 16rem error rule, a note end inset of 0 below 16rem, `shown`/`shownOnFocus` in `createListField`), a split border selector, 79 lines of tests, and one CHANGELOG line.
- `git diff --stat main...HEAD` touches only `CHANGELOG.md`, `docs/design/ui-wireframes.html` (the `#wf-list-map` style block and section), and `tests/e2e/ui-wireframes.spec.js`.
- Worktree browser runs used Playwright with an in-process static server at the repository root, since `scripts/serve.mjs` serves `src/` only and the wireframe needs `../../src`.
  - Matrix: 90 HTTP runs (1280, 390, and 320 px; light and dark; `filled`, `empty`, `loading`, `error`, `readonly`; 100%, 200%, and 200% text plus WCAG 1.4.12 spacing) and 3 runs with the text styles loaded before first layout.
  - Matrix over `file://`: 54 runs (3 widths, 2 themes, `filled`, `empty`, `readonly`, 3 text modes).
  - Overlays: 48 form help openings, 32 table or card help openings, and 24 chip combo popups across 8 width and text configurations, plus `Needs` in the `loading` and `error` starts.
  - Viewport heights: 900 px at 1280 and 600 px, 844 px at 390 px, and 640 px at 320 px.
- Gallery: `node scripts/serve.mjs --port 41873` (PID `1653798`, HTTP 200 confirmed), stopped afterwards with `processes kill 1653798 --yes`.
- Rebase check: `git merge-tree --write-tree main HEAD` gave tree `a800b98`; only `CHANGELOG.md` conflicts. I extracted that tree to a temporary folder and repeated the matrix, the overlays, and the spec there.
- Screenshots are in [review-wireframe-r9-agent/](review-wireframe-r9-agent/).

## Status of Round 8 Findings and Round 9 Entries
- **AB1 / AC1: fixed.**
  - 0 hidden parts compute a `display` other than `none` in all 93 HTTP runs and 54 `file://` runs.
  - The `codex` value-to-remove gap is back to `8 px` at 100% text and `16 px` at 200% text in form and cards at 390 and 320 px. With text spacing it is `16 px`, down from round 8's `88 px`.
  - See [ac1-form-codex-row-320-light-200-spacing.png](review-wireframe-r9-agent/ac1-form-codex-row-320-light-200-spacing.png) and [ac1-card-codex-row-320-dark-200-spacing.png](review-wireframe-r9-agent/ac1-card-codex-row-320-dark-200-spacing.png).
- **AB2 / AC2: fixed.** Each case ran at 1280 px; `get()` reported `"Add or clear the new origin."` throughout, as before.
  - Save, then type `/path`, then Escape: restores `https://new.example.com`, `aria-invalid="true"`, and `"Add or clear the new origin."`.
  - Refused `not-a-url`, then blur, focus, type, and Escape: restores the text and its reason.
  - A refusal in the same focus, then Escape back to empty: clears the error and `aria-invalid`.
  - Pending text without a shown error: stays unflagged after Escape.
  - See [ac2-save-escape-1280-light.png](review-wireframe-r9-agent/ac2-save-escape-1280-light.png). One stale-error case remains (AD4).
- **AB3 / AC3: fixed.** At 320 px with 200% text and spacing, all 6 map row notes in form and cards have `padding-inline-end: 0` and end `0 px` from their row's end. `Stored as gemini, a name of antigravity.` wraps to 4 lines, and `antigravity.` stays whole on the last one ([ac3-card-antigravity-note-320-light-200-spacing.png](review-wireframe-r9-agent/ac3-card-antigravity-note-320-light-200-spacing.png)).
- **AB4 / AC4: not done as stated.** X6 and X7 no longer reproduce on `main`; see AD1. X8 to X10 are unchanged; see AD5.

## Findings

### AD1 — Medium — Round 9 sits on a stale base, so AC4 asks to approve a picker status that main already changed
- Violates: round 6's decision to recheck carried items on the latest main ("X7 is T0384's; recheck X6 on the latest main"), and the task's rule that this screen pass main's checks after a rebase, before review.
- Observation:
  - T0384's chip combo fix landed as `030269d` at 16:08:09Z, 5 minutes before round 9's commit `4c543c1` at 16:13:42Z. T0390's label fix landed as `20a62f0` at 16:33:12Z.
  - AC4 still says "X6 and X7 still reproduce upstream", and review.html states base `cde3ce8`.
  - On the merged tree `a800b98`, X7 is gone: all 24 popups stay inside the viewport, `4 px` from their input at 100% text and `8 px` at 200%. Agent models flips above its input at 1280, 600, and 390 px; Agents flips at 1280 px with 200% text.
  - In the worktree, Agent models covers its input by `58 px` and runs `58 px` past the viewport at 390 px. Needs runs `386 px` past at 320 px with 200% text.
  - On the merged tree, X6 is gone: 0 mid-word breaks in 93 runs. The worktree still breaks `Copybook` in the 6 runs at 320 px with 200% text and spacing, over HTTP and `file://`.
  - The merged spec passes (`212 passed`, 1.7 m), but keeps this branch's now-obsolete `Copybook libraries` exemption ([ui-wireframes.spec.js](../../work/T0368-add-list-and-map-editor-fields-to-the/tests/e2e/ui-wireframes.spec.js#L189-L190)). That exemption would hide a regression of T0390's fix.
  - The pickers the human would approve also look different after the rebase. At 390 px, Agent models now opens above and covers the Agents chips ([x7-worktree-models-390-100.png](review-wireframe-r9-agent/x7-worktree-models-390-100.png) vs [x7-merged-models-390-100.png](review-wireframe-r9-agent/x7-merged-models-390-100.png)). Needs at 320 px is now capped and scrolls ([x7-worktree-needs-320-200-spacing.png](review-wireframe-r9-agent/x7-worktree-needs-320-200-spacing.png) vs [x7-merged-needs-320-200-spacing.png](review-wireframe-r9-agent/x7-merged-needs-320-200-spacing.png)).
- Proposed change:
  - Rebase onto `f5465d9` and resolve the `CHANGELOG.md` conflict.
  - Drop the `Copybook libraries` exemption.
  - Restate AC4 as "X6 fixed by T0390, X7 fixed by T0384", and recapture the picker screenshots from the rebased page.

### AD2 — Medium — Read-only map values are cut off without an ellipsis at 390 and 320 px with 200% text
- Violates: visual style guide, Text wrapping: "Truncate only where the design says so, with a visible ellipsis and the full text as tooltip and accessible name." The technical spec's integration test also requires "select and value text fit".
- Observation:
  - In the `readonly` start, each map value is still a `readonly` single-line `<input>` ([ui-wireframes.html](../../work/T0368-add-list-and-map-editor-fields-to-the/docs/design/ui-wireframes.html#L872-L874)). The key beside it is wrapping text ([line 852](../../work/T0368-add-list-and-map-editor-fields-to-the/docs/design/ui-wireframes.html#L852)).
  - Measured as `scrollWidth` against `clientWidth`:
    - 390 px with 200% text, card: `claude-sonnet-4-5` is `270` in `235 px`.
    - 320 px with 200% text: form `claude-sonnet-4-5` is `270` in `206 px`; card `claude-sonnet-4-5` is `270` in `172 px`, and `gemini-2.5-pro` is `207` in `172 px`.
    - 320 px with 200% text and spacing: form `335/206` and `261/206 px`; card `week=80%` is `188/172`, `claude-sonnet-4-5` is `335/172`, and `gemini-2.5-pro` is `261/172 px`.
  - The card shows the key as `claude-` / `code` and the value as `claude-so`, with no ellipsis and no title ([readonly-card-value-clipped-320-dark-200-spacing.png](review-wireframe-r9-agent/readonly-card-value-clipped-320-dark-200-spacing.png), [readonly-card-value-clipped-390-dark-200.png](review-wireframe-r9-agent/readonly-card-value-clipped-390-dark-200.png)).
  - Read-only users have no editing reason to scroll inside the box. `escapingText` reads text nodes only, so the spec cannot see input values.
  - X8 covered editable inputs as scrollable. This read-only case is new evidence.
- Proposed change: When `readOnly` is set, render the value as wrapping text, as the key already is: a `span.map-field__value-text` with `breakable(value)` and the same inset. Add a test that every read-only value has `scrollWidth <= clientWidth` at 390 and 320 px with 200% text, with and without spacing.

### AD3 — Low — In the label-column form, a help toggle opens its help after the whole editor, up to 788 px below the toggle
- Fails check 3 of this review: an opened help must sit next to the control that opened it and inside the viewport. It is Low because `form.css` places column help as a message row after the control, so no style guide rule breaks.
- Observation:
  - Distance from the toggle's bottom to the help's top, by field (Project roots, Embed origins, Agent usage limits, Agent default models):
    - 1280 px at 100% text: `108`, `56`, `197`, and `222 px`.
    - 390 px at 100% text: `372`, `178`, `602`, and `589 px`.
    - 1280 px at 200% text: `258`, `112`, `772`, and `788 px`.
  - At 390 px with the toggle at `y = 400`, the Agent usage limits help ends `561 px` below the 844 px viewport. Pressing the toggle changes nothing visible on screen.
  - In the gallery's column form, help sits `4 px` below its single-line control. In this screen's stacked layouts, it sits `36 px` below the toggle, above the editor.
  - Round 8 recorded these toggles as opening "directly below their toggle", which these numbers contradict.
  - See [help-far-from-toggle-390-light.png](review-wireframe-r9-agent/help-far-from-toggle-390-light.png) and [help-far-from-toggle-1280-light.png](review-wireframe-r9-agent/help-far-from-toggle-1280-light.png).
- Proposed change: For list and map editors in `.form--columns`, place `.field__help` in the control column above the editor, right after the label row, as the stacked layout does. Ask the human whether `form.css` should do the same for every tall control, such as textareas.

### AD4 — Low — A list duplicate error outlives the duplicate, and Escape now brings it back
- Observation:
  - Type `https://intranet.example.com:8443` into Embed origins and press Enter. The error reads `“https://intranet.example.com:8443” is already in the list.`
  - Remove that stored item. The list is now empty, but the error and `aria-invalid="true"` stay.
  - Focus the input, type `x`, and press Escape. AC2's `shownOnFocus` restores the same false error, although Add would now succeed.
  - See [stale-duplicate-error-1280-light.png](review-wireframe-r9-agent/stale-duplicate-error-1280-light.png).
- Proposed change: After a remove, check the pending text again. Clear a duplicate error, in both `shown` and `shownOnFocus`, when that text no longer matches an item.

### AD5 — Low — Carried items X8 to X10 are unchanged
- X8: native select labels clip in 34 of 93 HTTP runs, all at 390 or 320 px with 200% text. At 320 px with spacing, for example, `claude-code` needs `219 px` in a `124 px` card select, and `Choose a folder…` needs `313 px` in `158 px`.
- X9: `drawnPickers()` over `file://` still omits hints, `draggable`, and the `loading` and `error` branches.
- X10: `help` and `alert` symbol paths still differ from `src/looks/neutral/icons.svg`; `close`, `plus`, and `chevron-down` match. Hovering a help toggle shows `2` tooltips in the gallery and `0` in the wireframe, as deferred to `field.js` in the app phase.

## Checks That Passed
- `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line` in the worktree: exit code `0`, `200 passed` (1.4 m).
- The same spec on the merged tree `a800b98`: exit code `0`, `212 passed` (1.7 m).
- All 147 worktree runs had 0 console errors, page errors, failed requests, or HTTP 400 or higher, and 0 px horizontal page and `.table__frame` scroll. The only `escapingText` result is AD2's input values, which it cannot see.
  - Overlap probe: 0 overlapping children in fields, list rows, add rows, map rows, chips, table or card rows, and the harness bar. The probe flags each column label's box over its help toggle, which `field.css` reserves on purpose; screenshots show no text overlap.
  - Mid-word breaks: none outside X6's `Copybook` and the harness `<pre>`. Targets: 0 controls under 44 by 44 px.
- Table and card help: all 32 openings sit directly below their setting (`0 px` gap), with help text starting where the name text starts (`0 px`), inside the viewport ([table-help-open-320-200-spacing.png](review-wireframe-r9-agent/table-help-open-320-200-spacing.png)).
- Needs in the `loading` and `error` starts shows `Loading tasks…` and `Could not load tasks. Type again to retry.` `4 px` below its input, inside the viewport, at 390 and 320 px.
- Keyboard:
  - Tab order: 85 stops matching 85 tabbable elements, each with a visible focus glow.
  - List: Enter adds and keeps focus in the input; a case-only duplicate sets `aria-invalid="true"`; removing an item moves focus to the next remove.
  - Choices list: picking `copybooks/shared`, then Tab and Enter on Add, adds it and returns focus to the select.
  - Map: Add focuses `Agent 4` (`claude-code`); ArrowDown changes the key and keeps focus; removing the last row moves focus to the previous remove.
  - Needs: excludes `T0104`; ArrowDown and Enter add `T0102`; Backspace removes it.
  - Agents: Move claude-code later announces `claude-code moved to 2 of 2` and keeps focus on `Move claude-code earlier`.
  - Agent models: removing `claude-code` from Agents shows `claude-code is not in Agents: add it there or remove its model.` at once, with `aria-invalid="true"`.
- Gallery parity at 1280 px, light and dark:
  - Error line: 14 px font, 21 px line height, 20 px icon, and 4 px icon gap, the same as the gallery.
  - Help toggle, icon button, column label, disabled secondary button, and invalid control border: the same computed styles as the gallery ([gallery-field-1280-light.png](review-wireframe-r9-agent/gallery-field-1280-light.png)).
- Matrix samples: [matrix-filled-1280-light-100.png](review-wireframe-r9-agent/matrix-filled-1280-light-100.png), [matrix-filled-390-dark-100.png](review-wireframe-r9-agent/matrix-filled-390-dark-100.png), [matrix-filled-320-light-200.png](review-wireframe-r9-agent/matrix-filled-320-light-200.png), [matrix-readonly-320-dark-200-spacing.png](review-wireframe-r9-agent/matrix-readonly-320-dark-200-spacing.png), [matrix-empty-320-light-200-spacing.png](review-wireframe-r9-agent/matrix-empty-320-light-200-spacing.png).
