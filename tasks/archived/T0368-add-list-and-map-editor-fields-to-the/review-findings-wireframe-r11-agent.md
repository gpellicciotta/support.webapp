---
task: T0368
round: 11
verdict: rejected
reviewer: '@gpellicciotta'
---

# T0368 wireframe review, round 11

TL;DR: Reject round 11 on one Medium finding (AH1). AF1, AF3, AF4, and AG1 to AG4 are fixed as stated.
AH1: the file:// drawn picker chips break the chip rules that the live chips keep; the fix is a markup copy.
The rest are Low: stale commit IDs again (AH2), unbreakable hint tokens (AH3), table help distance (AH4), form help off-screen (AH5).

## Scope and Method
- Branch at `1d64038`, on `main` `9097fab`. `git range-diff` maps `9e7bb6b` to `1d64038` with identical patches.
- `git diff --stat main...HEAD` touches `CHANGELOG.md`, `docs/design/ui-wireframes.html`, and `tests/e2e/ui-wireframes.spec.js`.
  - Wireframe hunks sit only in the `wf-list-map` style block and the `#wf-list-map` section.
  - The spec removes only the shared `requestfailed` line, replaced by the `net::ERR_ABORTED` filter.
- The style guide still has no "Layout integrity" section. I applied Text wrapping, Fields and forms, Lists and data tables, and Verification.
- Wireframe runs used an in-process static server at the worktree root, as the spec does.
  `scripts/serve.mjs` serves `src/` only, so it cannot serve `docs/design/`.
- Gallery: `node scripts/serve.mjs --port 41911`, PID `728205`, HTTP 200; stopped with `processes kill 728205 --yes`.
- Layout matrix: 144 runs.
  - Over http: 90 runs, at 1280, 390, and 320 px; light and dark; `filled`, `empty`, `loading`, `error`, `readonly`.
  - Over `file://`: 54 runs, with `filled`, `empty`, and `readonly`.
  - Each start ran at 100%, 200%, and 200% text plus WCAG 1.4.12 spacing.
  - Viewport heights: 900 px at 1280, 844 px at 390, and 640 px at 320.
- Overlays: 108 form help openings, 72 table or card help openings, and 216 picker popups by click and by ArrowDown.
- Spec: `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line`, as background task `bmfr44rhr`.
- Screenshots are in [review-wireframe-r11-agent/](review-wireframe-r11-agent/).

## Status of Round 10 Findings and Round 11 Entries
- **AF1 / AG1**: fixed.
  - In every start, over http and `file://`, the 5 `list-field__items` and 5 `map-field__rows` lists carry `role="list"`.
  - The 3 drawn `chip-combo__chips` lists carry it over `file://`.
  - Over http, the 3 live chip lists still lack it; that is `main`'s `chip-combo.js`, queued as T0393, now active.
- **AF2 / AG2**: fixed in cards; the table keeps plan's help row.
  - Card help opens `8 px` below Help at 100% text and `16 px` at 200%, in all 64 card openings.
  - It starts `0 px` from the name and ends `8 px` or `16 px` above Value.
    See [table-help-cards-390-light-100.png](review-wireframe-r11-agent/table-help-cards-390-light-100.png).
  - Help text starts inside the viewport in 72 of 72 openings. It fits whole in 70; two help rows are `768 px` tall in a `640 px` viewport.
  - At 320 px with 200% text and spacing, `block: 'nearest'` scrolls Help off-screen in 6 of 72 openings.
    Button and help together need more than `640 px`, so no placement could show both.
  - In the 1280 px table, help still opens `70` to `235 px` below Help; see AH4.
- **AF3 / AG3**: fixed.
  - The accessibility tree reads `listitem: "claude-code Model: claude-sonnet-4-5"` and `"codex Usage limit: 100%"`.
  - 0 of 13 read-only values take focus. The style guide's read-only field still takes focus, so AG3's question stays open.
  - See [readonly-card-models-320-dark-200s.png](review-wireframe-r11-agent/readonly-card-models-320-dark-200s.png).
- **AF4 / AG4**: fixed.
  - My whole-text probe joins each element's text across `<wbr>` nodes. It found 0 split numbers or decimals in 144 runs.
  - `gemini-2.5-pro` wraps as `gemini-` / `2.5-pro`, and `claude-sonnet-4-5` as `claude-sonnet-` / `4-5`.
- **AF5 / AG5**: recurred; see AH2.
- **AF6 / AG5**: open question, unchanged. With help open at 1280 px, the label sits `48 px` above the editor at 100% text and `96 px` at 200%.
  The editor starts `11 px` below the help. Round 10 measured the same.

## Findings

### AH1 — Medium — The `file://` drawn picker chips break the chip rules that the live chips keep
- Violates: style guide, Text wrapping and Fields and forms.
  - "Chip labels never break inside a word that fits; at 200% text, chip buttons wrap below the label instead."
  - "Chip buttons wrap below the label as one group, instead of shrinking the label."
- Observation:
  - `drawnPickers()` appends each chip's buttons straight into the `li`, with no `span.chip-combo__chip-actions` group.
  - It draws the label as plain text, with no break chances before `#` or after `/` and `.`.
  - `main`'s `chip-combo.js` has drawn both since `030269d`. `main`'s own `#wf-chip-combo` drawn chips copy them.
  - The spec's `squeezedChipButtons` and `brokenWords` helpers, run on `#wf-list-map-pickers`:
    - Over `file://`: 6 of 9 runs fail: all runs at 390 and 320 px, at 100%, 200%, and 200% text with spacing.
    - Over http: 0 of 9 runs fail.
  - At 390 and 320 px with 200% text, Agents chips split their buttons: Move earlier beside the label, Move later and Remove below.
  - At 100% text on 390 and 320 px, the Needs chip's Remove sits `9 px` off the label's first line.
  - At 320 px with 200% text, the label wraps as `support.webapp#T` / `0367`. With spacing at 390 px, `T0367` splits too.
    At 320 px with spacing, `webapp` splits.
    The live chip keeps both whole by wrapping before `#`.
  - See [pickers-file-320-light-200.png](review-wireframe-r11-agent/pickers-file-320-light-200.png) against [pickers-http-320-light-200.png](review-wireframe-r11-agent/pickers-http-320-light-200.png).
  - This predates round 11. Round 10 ran its chip-button check over http only, so it missed this.
- Proposed change:
  - Copy `#wf-chip-combo`'s drawn chip markup: the `chip-combo__chip-actions` group and `chip-combo.js`'s break-chance rule.
  - Add a `file://` page test that runs `squeezedChipButtons` and `brokenWords` on `#wf-list-map-pickers` at 390 and 320 px.

### AH2 — Low — The review page and task files name a base and commit the branch no longer has
- Observation:
  - review.html says round 11 is commit `9e7bb6b`, "based on main at e50b2f2".
  - The task log, technical-spec.md, and validation-proof.md say the same.
  - The branch is `1d64038` on `main` `9097fab`. `9e7bb6b` is on no branch.
  - The claims still hold: the patches are identical, and the spec passes 288 of 288 at `1d64038`.
  - `9097fab` made a click on the chip combo input open the full list. The screen's text still says "Needs candidates load as you type."
- Proposed change:
  - Restate the commit as `1d64038` and the base as `9097fab`, and relabel the evidence.
  - Mention click-to-open in the pickers paragraph.

### AH3 — Low — Hints keep ID-like tokens unbreakable, so they split inside a word
- The style guide allows it: each token is wider than its line. The screen's own values already avoid it with `breakable()`.
- Observation:
  - The Agent usage limits hint wraps `5h=90%,week=80%,` as `5h=90%,wee` / `k=80%,` at 320 px with 200% text and spacing (16 runs).
    It splits `80` the same way at 390 px (16 runs). The card help text holds the same token.
  - The Needs hint splits `project#Txxxx.` inside `Txxxx` at 320 px with 200% text and spacing (10 runs).
  - See [form-usage-320-light-200s.png](review-wireframe-r11-agent/form-usage-320-light-200s.png).
- Proposed change: Add spaces, as `5h=90%, week=80%`, or pass hints and help through `breakable()`. Write the Needs hint as `project#T0101`.

### AH4 — Low — In the 1280 px table, help still opens 70 to 235 px below its Help button
- It is Low: the row follows plan's `.app__row-help`, which round 8 approved. No style guide rule breaks.
- Observation:
  - The help row follows the whole setting. From the Help button's bottom: `122`, `70`, `210`, and `235 px`.
  - It now scrolls into view, so it is inside the 900 px viewport in all 8 table openings.
  - A border still separates the setting row from its open help row.
  - See [table-help-table-1280-light-100.png](review-wireframe-r11-agent/table-help-table-1280-light-100.png).
- Proposed change: Ask the human to confirm the table exception to "next to the control", and record it in the spec.

### AH5 — Low — Form help never scrolls into view, unlike table and card help
- Observation:
  - 8 of 108 form help openings put the help below the viewport, `4` or `8 px` under a toggle at the bottom edge.
  - Examples: Program names at 1280 px with 200% text, and Agent usage limits at 320 px with 200% text and spacing.
  - Table and card help call `scrollIntoView({ block: 'nearest' })`; form help does not.
- Proposed change: Scroll opened form help into view the same way, or record why only table help scrolls.

## Outside This Task
- `main`'s chip combo popup covers its own input after a layout shift. Since `9097fab`, a plain click reaches it.
- Steps: type `zz` in Needs, then click Agents. Needs adds `Choose a match or clear the typed text.` on blur, which moves Agents down.
  The popup keeps the position it got at the click.
  - Wireframe: it covers `21` of `44 px` of the input at 1280 and 390 px, and all `88 px` at 390 and 320 px with 200% text.
  - Gallery, Needs then Agent models: it covers all `88 px` at 390 px with 200% text.
  - Tab first, then click: it opens `4` or `8 px` below, as it should.
  - See [popup-covers-agents-390-light-200.png](review-wireframe-r11-agent/popup-covers-agents-390-light-200.png) and [gallery-popup-covers-input-390-light-200.png](review-wireframe-r11-agent/gallery-popup-covers-input-390-light-200.png).
- This breaks "Its list opens in the top layer under the input", so it would be Medium against `chip-combo.js`.
  It belongs to a `main` task that repositions the popup when its input moves, for example with a `ResizeObserver`.

## Carried Items Still Open
- X8: a select, input value, or placeholder clips in 32 of 90 http runs and 16 of 54 `file://` runs, at 390 or 320 px with 200% text.
  For example, `claude-code` needs `219 px` in a `124 px` card select with spacing.
  At 100% text, only the Embed origins placeholder at 390 px runs `7 px` into its end padding, and it stays readable.
  1.4.4 and 1.4.10 hold: 1280 px with 200% text and 320 px with 100% text clip no value.
- X9: `drawnPickers()` still draws no hints, no `draggable`, and no `loading` or `error` popups.
- X10: the screen's `help` and `alert` symbols still differ from `src/looks/neutral/icons.svg`; `close`, `plus`, and `chevron-down` match.

## Checks That Passed
- Spec: `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line` exited `0` with `288 passed (2.4m)`.
- Layout matrix, 144 runs:
  - 0 px page scroll, 0 px `.table__frame` scroll, and 0 escaping text runs.
  - 0 overlapping siblings, apart from each column label over its help toggle, as `field.css` intends.
  - 0 elements past the viewport, 0 `[hidden]` parts shown, and 0 targets under 44 by 44 px.
  - 0 console errors, page errors, failed requests, or HTTP 400 and up.
  - `midWordBreaks` flags only the harness's `Emitted values` JSON in 60 runs, which is no design part.
- Picker popups, 216 openings, including `Loading tasks…` and `Could not load tasks. Type again to retry.`:
  - Each opens `4 px` from its input at 100% text and `8 px` at 200%, below or above it.
  - Each starts level with its input, matches its width, stays inside the viewport, and never covers the input.
- Form help: beside the label, it starts level with the toggle in 34 openings. Stacked, it starts `4` or `8 px` below it in 74.
  It ends above the editor in all 108.
- Keyboard, at 1280 px with 100% text and at 390 px with 200% text:
  - Tab order: 85 stops, matching the 85 tabbable elements in DOM order, each with a focus glow.
  - List: Add is disabled while blank. Enter adds `/srv/new` and keeps focus in the input, and Escape clears typed text.
    Removing an item moves focus to the next Remove, or the previous one after the last item.
  - `HTTPS://intranet.example.com:8443` shows the duplicate error and `aria-invalid`. Removing the match clears both.
  - Copybook libraries: ArrowDown picks `copybooks/shared`, Tab reaches Add, and Enter adds it.
  - Map: Add focuses `Agent 4`, ArrowDown changes it to `copilot`, and Tab reaches value then Remove.
    Removing the row moves focus to `Remove old-agent`.
  - `abc` in codex shows the percent error. Escape after retyping restores `abc` and keeps the error.
  - Needs: `T010` offers T0101, T0102, T0103, and T0105, without T0104. ArrowDown and Enter add T0102; Backspace removes it.
  - Agents: `Move claude-code later` announces `claude-code moved to 2 of 2` and focuses `Move claude-code earlier`.
  - Removing `claude-code` from Agents shows `claude-code is not in Agents: add it there or remove its model.` at once.
- Gallery comparison, at 1280 and 390 px, light and dark, by computed style:
  - These match: help toggle, open help, error line, list Remove, table Help, key select, and value input.
  - The danger banner matches in color, border, and padding; only its height differs, with its text.
  - The read-only value draws `0 + 13 px` of border and inset where the read-only input draws `1 + 12 px`. The text start is the same.
- review.html over http: status 200, 5 entries, both panes loaded, 0 errors ([review-page-1440.png](review-wireframe-r11-agent/review-page-1440.png)).
- Matrix samples:
  - [matrix-1280-light-filled-100.png](review-wireframe-r11-agent/matrix-1280-light-filled-100.png) and [matrix-390-dark-filled-100.png](review-wireframe-r11-agent/matrix-390-dark-filled-100.png).
  - [matrix-320-light-filled-200s.png](review-wireframe-r11-agent/matrix-320-light-filled-200s.png) and [matrix-390-light-readonly-200.png](review-wireframe-r11-agent/matrix-390-light-readonly-200.png).
  - [matrix-320-dark-readonly-200s.png](review-wireframe-r11-agent/matrix-320-dark-readonly-200s.png) and [matrix-320-dark-empty-200s.png](review-wireframe-r11-agent/matrix-320-dark-empty-200s.png).
