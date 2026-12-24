---
task: T0368
round: 7
verdict: rejected
reviewer: '@gpellicciotta'
---

# T0368 wireframe review, round 7

TL;DR: Reject round 7: X1–X5 are fixed on their tested paths, but card-mode help rows land in `grid-column: 2` (shifted 12–73 px right), map row errors break `antigravity.` mid-word at 320 px 200% text, `Escape` on map values leaves `FormData` stale and hides still-active errors, and list errors sit 13 px left of control text.

## Scope and Method
- Branch `task/T0368-add-list-and-map-editor-fields-to-the` at `f17fa2a`, rebased on `main` at `cde3ce8`.
- Diff check (`git diff --stat main...HEAD`): changes `docs/design/ui-wireframes.html` (`+1121/-3`, two hunks scoped strictly to `<style data-screen="wf-list-map">` and `<section id="wf-list-map">`), `tests/e2e/ui-wireframes.spec.js` (`+130/-1`), and `CHANGELOG.md` (`+6`). Nothing under `src/` changed.
- Verified with Playwright over HTTP and `file://`, plus `node scripts/serve.mjs --port 40417` for [visual-style-gallery.html](../../work/T0368-add-list-and-map-editor-fields-to-the/src/demo/visual-style-gallery.html) (HTTP 200 confirmed; stopped with `processes kill` afterwards).
- Matrix: 90 HTTP runs (1280, 390, and 320 px; light and dark; `filled`, `empty`, `loading`, `error`, and `readonly`; 100% text, 200% text, and 200% text + WCAG 1.4.12 text spacing), 6 pre-load 200% runs, 12 `file://` runs, and 9 triggered-error runs across form, settings table/cards, pickers, and modernize sections.
- Overlays: opened all 6 form help toggles, all 4 table/card help toggles (including 600 px card width), and all 3 chip combo listboxes (`Needs`, `Agents`, `Agent models`) across widths and text modes.
- Keyboard: recorded full Tab order (85 stops) and drove list add/duplicate/Escape/remove/choices re-add, map Add/key change/Escape/blank/`setError`/banner, and `Needs`/`Agents`/`Agent models` pickers.
- Automated spec: `npx playwright test tests/e2e/ui-wireframes.spec.js` exited with code `0` (`136 passed` in 1.5m across all 4 projects).
- Screenshots and raw probe data live in [review-wireframe-r7-agent/](review-wireframe-r7-agent/).

## Status of Round 6 Findings (X1 to X10)
- X1 (list errors escape box and scroll page sideways at 200% text): Fixed for list errors and empty card grid, with two related error defects remaining (Z2, Z4). Adding `grid-template-columns: minmax(0, 1fr)` and `span.field__error-text` keeps `document.documentElement.scrollWidth` at `320 px` (`0 px` overflow) and every `.field__error` at `0 px` internal overflow across 1280, 390, and 320 px (100%, 200%, and 200% + text spacing) in both form and card list editors. Empty card `.list-field` now computes `222px` in a `222 px` box (`0 px` spill, down from `2.56 px`). However, `.list-field > .field__error` sits 13 px left of control text (Z4) and map row errors break `antigravity.` mid-word at 320 px 200% text (Z2).

- X2 (card mode overrides `[hidden]` on table help rows): Fixed for hiding, but opening card help rows exposes a grid-column placement bug (Z1). On load across all 90 matrix runs, 6 pre-load 200% runs, and 12 `file://` runs, all four `.wf-list-map-help-row` rows measure `0 px` height. Clicking toggles each row open and closed back to `[0, 0, 0, 0]`. When opened at card widths `>= 10em`, however, `td:last-child` traps the help cell in `grid-column: 2` (Z1).

- X3 (read-only list items double-pad below `14em` and break mid-word): Fixed. Scoping the end-padding rule to `.list-field__item:has(> .icon-button)` removes the duplicate padding: in `start=readonly` at 320 px with 200% text and 200% + text spacing, card items (`222 px` wide) have `itemPadR = 25 px`, `textPadR = 0 px`, and `textContentW = 172 px` (up from `147 px`), with 0 mid-word breaks on `modernization-reference-software-options/checkouts`.

- X4 (banned `overflow-wrap: anywhere` in `#wf-list-map` styles and spec): Fixed. Zero occurrences of `overflow-wrap: anywhere` or `word-break: break-all` remain in `<style data-screen="wf-list-map">` or [technical-spec.md](technical-spec.md); both use `overflow-wrap: break-word`. (The harness `<pre class="wf-list-map-value">` JSON dump still triggers `midWordBreaks` on spaceless JSON tokens such as `{"value":["https:`, which is expected for raw JSON in the harness box.)

- X5 (`setError` returns another row's invalid input instead of `null`): Fixed, with an Escape regression on map rows (Z3). With `antigravity` blank and invalid (`aria-invalid="true"`), clicking `Server rejects codex` focuses `Usage limit for codex`, sets `codex` `aria-invalid="true"`, and keeps `antigravity` `aria-invalid="true"`. Clicking `Server error without a row` returns `null`, shows `#wf-list-map-form-banner` (`"Invalid work_agent_max_usage entry for 'copilot': empty quota limit"`), and focuses the banner. However, round 7's new `row.shown = false` inside `restoreOnEscape` hides an existing row error on Escape (Z3).

- X6 (`Copybook libraries` breaks mid-word at 320 px with 200% text + text spacing): Still reproduces on `main` at `cde3ce8` and properly queued as `T0390`. `Copybook` (`177 px` on a `156 px` line beside its `88 px` help toggle + `12 px` gap in a `256 px` field) breaks in all 10 matrix runs at 320 px with 200% + text spacing. Task file `T0390-keep-field-labels-beside-a-help-toggle-whole.md` exists and tracks the `field.css` fix.

- X7 (composed chip combo popups overflow viewport and `Agent models` overlaps its input): Still reproduces on `main` at `cde3ce8`; tracked in `T0384` (not yet merged to `main`). On a 900 px viewport, `Agent models` at 390 and 320 px (100% text) opens with `belowGap: -58 px` (`overlapsInput: true`) and `exitsBottom: +52 px` ([popup-models-390-100.png](review-wireframe-r7-agent/popup-models-390-100.png)), and exits bottom at 1280 px 100% (`+18 px`), 600 px 100% (`+18 px`), and 320 px 200%+spacing (`+56 px`). `Needs` (7 options after async load) exits bottom by `+256 px` at 1280, 390, and 320 px with 200% text ([popup-needs-320-200.png](review-wireframe-r7-agent/popup-needs-320-200.png)). `Agents` exits bottom by `+204 px` (1280 px 200%) and `+260 px` (1280 px 200%+spacing). Keep `T0384` as a prerequisite before implementing T0368's app code.

- X8 (Low — native `<select>` labels clip at 320 px with 200% text): Unchanged (left as-is per Y7). Card selects clip `antigravity` to `antigravit` at 320 px 200% text and `antigra` with text spacing ([card-map-error-320-200.png](review-wireframe-r7-agent/card-map-error-320-200.png)).

- X9 (Low — `file://` `drawnPickers()` omits hints, `draggable`, and `loading`/`error` states): Unchanged (left as-is per Y7). Over `file://`, `#wf-list-map-pickers` renders `0` `.field__hint` elements, `0` `[draggable="true"]` chips, and the 3-option `T01` popup even in `start=loading` and `start=error`.

- X10 (Low — gallery icon drift, help tooltip, and stale spec refs): Partly fixed. [technical-spec.md](technical-spec.md) now references rounds 1–6 and round 7 entries `Y1`–`Y7`. Inline `#wf-list-map-icon-help` and `#wf-list-map-icon-alert` SVG paths still differ slightly from `src/looks/neutral/icons.svg`, and `#wf-list-map` help toggles still omit the desktop hover tooltip (`visibleTooltips: 0` vs `2` in gallery; deferred to `field.js` per round 4 Q8 / round 5 R7).

## Status of Review Entries (Round 6 T1 to T7 and Round 7 Y1 to Y7)
- T1 (labels that do not fit stack above editors): Done. At 320 px 100% text, 3 of 4 column fields stack (`Project roots`, `Embed origins`, `Agent default models`); `Agent usage limits` stays beside its editor; 0 misplaced labels and 0 mid-word breaks across 1280, 390, and 320 px.
- T2 (200% text keeps form inside page): Done for horizontal scroll (`0 px` overflow across all 90 matrix runs and all triggered list/map error runs), but map error text breaks `antigravity.` mid-word at 320 px 200% text (Z2).
- T3 (list rows give text the full row): Done. Editable and read-only card rows both give text `172 px` at 320 px 200% text (X3 fixed) and use `overflow-wrap: break-word` (X4 fixed).
- T4 (setting names in cards stay whole): Done for setting names (`0 px` escape, Help wraps below `10em`) and hidden help rows on load (X2 fixed), but opened card help rows misalign in `grid-column: 2` at card widths `>= 10em` (Z1).
- T5 (intro breaks after `modernize.`): Done. `0 px` overflow and `0` mid-word breaks at 320 px with 200% text and WCAG 1.4.12 text spacing.
- T6 (rebased, with 200% text checks): Done for rebase (`cde3ce8`) and X1–X5 test coverage (`136 passed` in `ui-wireframes.spec.js`), though the new tests still do not check opened card help alignment at 100% text / 1280 px 200% (Z1), map errors at 320 px 200% text (Z2), or `Escape` on invalid map rows (Z3).
- T7 (chip combo follow-up queued): Done. `T0384` exists and tracks V3, S2, S3, and X7.
- Y1 (list errors wrap inside their field): Done for wrapping and page width (`0 px` overflow); list error start still misaligns by 13 px (Z4), and map errors still break mid-word at 320 px 200% (Z2).
- Y2 (card help rows stay hidden until Help opens them): Done for `[hidden]` toggling (`[0, 0, 0, 0]` closed), but opened help cells misalign by 12–73 px when card width `>= 10em` (Z1).
- Y3 (read-only list rows keep one end inset): Done (`textContentW = 172 px`, `textPadR = 0 px`, 0 mid-word breaks).
- Y4 (no text breaks anywhere): Done (`overflow-wrap: anywhere` and `word-break: break-all` removed and guarded by test).
- Y5 (`setError` returns matched row or `null`): Done for `setError` and kept errors; `restoreOnEscape` adds a regression on invalid map rows and leaves `FormData` stale (Z3).
- Y6 (`Copybook` label break queued as T0390): Done (`T0390` exists; `review.html` cites stale commit `6f3b062` instead of `cde3ce8`, see Z6).
- Y7 (X7–X10 left as they are): Recorded accurately; X7 stays with `T0384` and X8–X10 remain Low.

## Findings

### Z1 — Medium — Card-mode help rows land in `grid-column: 2`, shifting help text 12–73 px right at widths `>= 10em`
- Violates: Visual style guide Layout integrity / text alignment (`testing-guidelines` text-start alignment within 1–2 px) and the approved round 4 card pattern (Q3/R3: help rows span the card).
- Observation: `#wf-list-map .wf-list-map-table--cards .table td:last-child` (`docs/design/ui-wireframes.html` lines 165–169, specificity `1,4,1`) places the Help-button cell in `grid-column: 2; grid-row: 1;`. Each `tr.wf-list-map-help-row` has a single `<td colspan="4">`, so it matches `td:last-child`, and `.wf-list-map-help-row > td` (line 183) sets only `display: block; text-align: start;` without resetting `grid-column: 1 / -1`. Whenever the card container is `>= 10em` wide (so `@container (inline-size < 10em)` does not override `td:last-child`), the help cell is placed in the `auto` second column of `grid-template-columns: minmax(0, 1fr) auto`:
  - At 1280 px with 200% text (card mode, `prevPadLeft = 32 px`): `server-embed-origins-help` computes `grid-template-columns: 49px 1077px`, starting its text at `105 px` from the row's left edge instead of `32 px` (**73 px** right-shifted, visually right-aligned). The other three help rows compute `0px 1126px` and start at `56 px` instead of `32 px` (**24 px** right-shifted by `column-gap: var(--space-3)`).
  - At 600, 390, and 320 px with 100% text (card mode, `prevPadLeft = 16 px`): all four help rows compute `0px 522px`, `0px 312px`, and `0px 242px`, starting at `28 px` instead of `16 px` (**12 px** right-shifted and 12 px narrower than the card content width).
- Evidence: [table-help-open-1280-200.png](review-wireframe-r7-agent/table-help-open-1280-200.png), [table-help-open-600-100.png](review-wireframe-r7-agent/table-help-open-600-100.png), [table-help-open-390-100.png](review-wireframe-r7-agent/table-help-open-390-100.png), [table-help-open-320-100.png](review-wireframe-r7-agent/table-help-open-320-100.png).
- Proposed change: Add `grid-column: 1 / -1;` to `#wf-list-map .wf-list-map-table--cards .table .wf-list-map-help-row > td` (or scope the Help-button rule to `tr:not(.wf-list-map-help-row) > td:last-child`). Assert in `tests/e2e/ui-wireframes.spec.js` that an opened card help cell's left edge aligns within 1 px of its setting row's `th[scope="row"]` left edge at 390 px (100% text) and 1280 px (200% text).

### Z2 — Medium — Map row error text breaks `antigravity.` mid-word on a 124–158 px line at 320 px with 200% text
- Violates: Visual style guide Text wrapping (layout gives each text box room for its words instead of squeezing a line below half the viewport) and WCAG 2.2 AA 1.4.4 / 1.4.12.
- Observation: `#wf-list-map .map-field__row > .field__error` (`docs/design/ui-wireframes.html` line 300) applies `padding-inline: var(--field-text-inset)` (`25 px` on each side at 200% text = `50 px`), and `.field__error` places a `40 px` alert `<svg>` plus `8 px` gap beside `span.field__error-text`:
  - In a 320 px settings card (`222 px` `.map-field__row`), `span.field__error-text` is squeezed to **124 px** (`38.8%` of viewport width, below the `160 px` half-viewport floor). Blanking `antigravity` in `work-agent-max-usage` breaks `antigravity.` as `antigravit` / `y.` even at plain 200% text (`139 px` word on a `124 px` line) and as `antigra` / `vity.` with WCAG 1.4.12 text spacing (`181 px` word on a `124 px` line).
  - In `#wf-list-map-form` at 320 px (`256 px` `.map-field__row`), `span.field__error-text` is squeezed to **158 px** (`< 160 px`), breaking `antigravity.` as `antigravit` / `y.` with 200% text + WCAG 1.4.12 text spacing (`179 px` word on a `158 px` line).
- Evidence: [card-map-error-320-200.png](review-wireframe-r7-agent/card-map-error-320-200.png), [card-map-error-320-200+spacing.png](review-wireframe-r7-agent/card-map-error-320-200+spacing.png), [form-map-error-320-200+spacing.png](review-wireframe-r7-agent/form-map-error-320-200+spacing.png).
- Proposed change: Inside `@container (inline-size < 16rem)` (or `< 14em`) on `.map-field` and `.list-field`, drop or cap `padding-inline` on row messages (for example, `padding-inline: 0;`) so `span.field__error-text` keeps at least `174 px` in cards and `208 px` in forms at 320 px 200% text. Add a 320 px 200% text + text spacing test in `tests/e2e/ui-wireframes.spec.js` triggering map errors in both the form and the settings cards.

### Z3 — Medium — `Escape` on a map value input leaves `FormData` stale and hides still-active row errors
- Violates: WCAG 2.2 AA 3.3.1 (Error Identification) and approved Escape / `FormData` specifications in [technical-spec.md](technical-spec.md).
- Observation: In `createMapField` (`docs/design/ui-wireframes.html` lines 848–874):
  - Typing `50%` into `Usage limit for codex` (initial `100%`) updates `hidden.value` on `input` to `{"antigravity":"week=80%","codex":"50%","old-agent":"90%"}`. Pressing `Escape` restores `input.value` to `"100%"`, sees `row.value === row.committed`, skips `changed()`, and never updates `hidden.value`: `new FormData(form).get('work-agent-max-usage')` remains `{"antigravity":"week=80%","codex":"50%","old-agent":"90%"}` while the visible input reads `100%`.
  - Round 7 added `row.shown = false;` inside `restoreOnEscape`. When `antigravity` is already blank and invalid (`aria-invalid="true"`, `"Enter a usage limit for antigravity."` visible), focusing it, typing `bad`, and pressing `Escape` restores `""` (still invalid), sets `row.shown = false`, removes `aria-invalid`, and hides the error paragraph (`hidden: true`) while `get()` still reports `{ error: "Enter a usage limit for antigravity." }` and `FormData` still holds `"antigravity":"bad"`.
- Proposed change: In `createMapField`'s `restoreOnEscape` callback, always sync `hidden.value = JSON.stringify(read().value)`, keep `row.shown` when `problem(row)` is still non-empty (calling `showError(error, value, row.shown || row.serverError ? problem(row) : '')` rather than forcing `row.shown = false`), and refresh the harness display when `Escape` restores a value. Add a regression test checking `FormData` and `aria-invalid` after `Escape` on both valid and invalid map rows.

### Z4 — Medium — `.list-field > .field__error` omits `--field-text-inset`, sitting 13 px left of control text and hints
- Violates: Visual style guide Fields and forms ("Hint, counter, status, and error lines align their text start with the text inside their control") and component parity with `#field` / `#form` in [visual-style-gallery.html](../../work/T0368-add-list-and-map-editor-fields-to-the/src/demo/visual-style-gallery.html).
- Observation: In `field.css`, `.field > .field__error` receives `padding-inline: var(--field-text-inset)` (`13 px` at 100% text), aligning the alert icon with the input's text start (confirmed in [gallery-form-1280-light.png](review-wireframe-r7-agent/gallery-form-1280-light.png)). `.map-field__row > .field__error` repeats that rule (`padL = 13 px`, `svgLeft = 241 px`, matching `mapKey.innerLeft = 241 px` and `mapHint.textLeft = 241 px`). `.list-field > .field__error` is nested inside `.list-field` rather than a direct child of `.field` and omits the rule: at 1280 px, `listErr.padL = 0 px` and `listErr.svgLeft = 228 px`, sitting **13 px** left of `listInput.innerLeft = 241 px` and `listHint.textLeft = 241 px`.
- Evidence: [list-error-align-1280.png](review-wireframe-r7-agent/list-error-align-1280.png), [map-error-align-1280.png](review-wireframe-r7-agent/map-error-align-1280.png), [gallery-form-1280-light.png](review-wireframe-r7-agent/gallery-form-1280-light.png).
- Proposed change: Add `padding-inline: var(--field-text-inset);` to `#wf-list-map .list-field > .field__error` at normal widths (and ease it alongside `.map-field__row > .field__error` inside the narrow container query for Z2).

### Z5 — Low — Collapsed 4th help row leaves a trailing `1 px` border against `.table__frame`
- Observation: In both desktop table mode (`td` `borderBottomWidth: 1px`) and card mode (`tr` `borderBottomWidth: 1px`), `:last-child` matches the hidden 4th `tr.wf-list-map-help-row` instead of the 4th setting row, so when help is collapsed the last visible row keeps a `1 px` bottom border directly above the `.table__frame` bottom border.
- Evidence: [http-filled-1280-light-100.png](review-wireframe-r7-agent/http-filled-1280-light-100.png), [http-readonly-320-dark-200+spacing.png](review-wireframe-r7-agent/http-readonly-320-dark-200+spacing.png).
- Proposed change: Clear `border-block-end: 0` on `tbody > tr:has(+ .wf-list-map-help-row[hidden]:last-child)` (for `tr` in card mode and `th, td` in table mode).

### Z6 — Low — Stale base commit hash in `review.html`
- Observation: [review.html](review.html) line 32 and entry `Y6` state the worktree is rebased on `main` at `6f3b062`, whereas `main` is at `cde3ce8` (matching [validation-proof.md](validation-proof.md)).
- Evidence: [review-html-1440.png](review-wireframe-r7-agent/review-html-1440.png).
- Proposed change: Update `6f3b062` to `cde3ce8` (or the next rebase base) when preparing round 8.

## Checks That Passed
- `npx playwright test tests/e2e/ui-wireframes.spec.js`: exit code `0`, `136 passed` (`1.5m`).
- Zero console errors, page errors, or HTTP >= 400 / failed requests across all 90 HTTP matrix runs, 6 pre-load 200% runs, 12 `file://` runs, 9 error runs, overlay runs, keyboard runs, and `review.html`.
- Zero horizontal page scroll (`pageOverflow = 0 px`), zero table frame scroll (`frameOverflow = 0 px`), zero escaping text (`escapingText = []`), zero element overlaps, zero misplaced labels, and zero controls below 44 by 44 px across all 90 HTTP matrix runs and 6 pre-load 200% runs.
- Column form geometry matches the gallery at 1280 px light (`labelTop = 234.5 px`, `itemTop = 234.5 px`, `topDiff = 0 px`; `itemStart = 241 px`, `hintStart = 241 px`, `startDiff = 0 px`; help toggle 44 by 44 px).
- Keyboard flows pass (outside Z3): 85-stop Tab order is logical; list Enter add, duplicate refusal (`aria-invalid="true"`), Escape restore with 0 spurious form changes, remove focus progression to next remove button then input, and choices re-add of `old/removed-folder` (`edited: false`) all work; map Add focuses the new select (`Agent 4`, `claude-code`), `setError` focuses `codex` while preserving `antigravity`'s error, and unmatched `setError` opens and focuses the danger banner; `Needs` excludes `T0104`, supports ArrowDown/Enter/Backspace; `Agents` Move earlier moves `codex` to 1 of 2, focuses `Move codex later`, and announces `codex moved to 1 of 2` in `.visually-hidden[role="status"]`; `Agent models` emits `{"claude-code":"claude-opus-4-1","codex":"gpt-5"}` and validates immediately when `claude-code` leaves `Agents`.
- `review.html` at 1440 px renders all 7 entries (`Y1`–`Y7`), fits both panes with `0 px` pane overflow at 320, 390, and 1280 px, persists `j` / `2` decisions across reload, and builds the Markdown export link.
