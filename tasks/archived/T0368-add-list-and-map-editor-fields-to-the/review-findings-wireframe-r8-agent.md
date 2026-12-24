---
task: T0368
round: 8
verdict: rejected
reviewer: '@gpellicciotta'
---

# T0368 wireframe review, round 8

TL;DR: Reject round 8: Z1, Z4, Z5, and Z6 are fixed and Z3 is fixed on map rows, but the Z2 `@container (inline-size < 16rem)` rule overrides `[hidden]` on `.field__error` to `display: block` in 60 of 90 matrix runs (injecting 8–72 px of phantom space per hidden error, up to 1,152 px total with WCAG 1.4.12 text spacing), and `createListField` `Escape` still clears active pending/validation errors while restoring invalid text.

## Scope and Method
- Branch `task/T0368-add-list-and-map-editor-fields-to-the` at `1ae7b5e`, based on `main` at `cde3ce8`.
- Diff check (`git diff --stat main...HEAD`): changes [ui-wireframes.html](../../work/T0368-add-list-and-map-editor-fields-to-the/docs/design/ui-wireframes.html) (`+1152/-3`, two hunks scoped strictly to `<style data-screen="wf-list-map">` and `<section id="wf-list-map">`), [ui-wireframes.spec.js](../../work/T0368-add-list-and-map-editor-fields-to-the/tests/e2e/ui-wireframes.spec.js) (`+269/-0`), and [CHANGELOG.md](../../work/T0368-add-list-and-map-editor-fields-to-the/CHANGELOG.md) (`+7`). Nothing under `src/` changed.
- Verified with Playwright over HTTP and `file://`, plus `node scripts/serve.mjs --port 40215` for [visual-style-gallery.html](../../work/T0368-add-list-and-map-editor-fields-to-the/src/demo/visual-style-gallery.html) (HTTP 200 confirmed; PID `496232` stopped via `processes kill 496232` afterwards).
- Matrix: 90 HTTP runs (1280, 390, and 320 px; light and dark; `filled`, `empty`, `loading`, `error`, and `readonly`; 100% text, 200% text, and 200% text + WCAG 1.4.12 text spacing), 6 pre-load 200% runs, 30 `file://` runs (100% and 200% text), and 7 triggered-error runs across form, settings table/cards, and modernize sections.
- Overlays: opened all 6 form help toggles, all 4 table/card help toggles across 8 width/text configurations (`320`, `390`, `600`, and `1280` px), and all 3 chip combo popups (`Needs`, `Agents`, `Agent models`) across 8 width/text configurations plus `loading` and `error` starts.
- Keyboard: recorded full Tab order (85 stops) and drove list add/duplicate/Escape/remove/choices re-add, map Add/key change/Escape (valid, invalid-to-bad, invalid-to-valid, server-error)/`setError`/banner, and `Needs`/`Agents`/`Agent models` pickers.
- Automated spec: `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line` exited with code `0` (`176 passed` in `2.1m` across all 4 projects; an earlier run executed concurrently with the audit script hit one 120 s `waitForLoadState('networkidle')` timeout on `desktop-dark` over `file://` under load contention, which passed cleanly on the standalone run).
- Screenshots live in [review-wireframe-r8-agent/](review-wireframe-r8-agent/).

## Status of Round 7 Findings (Z1 to Z6) and Review Entries (AA1 to AA6)
- Z1 / AA1 (opened card help rows span the card): Fixed and done. Adding `grid-column: 1 / -1; grid-row: auto;` to `.wf-list-map-help-row > td` aligns every opened card help row with its setting name (`maxStartDiff = 0 px`, `maxWidthDiff = 0 px`, `overlapsPrev = false`, `0 px` page overflow, `0` mid-word breaks, `0` escaping text) across all 8 tested configurations: 320, 390, and 600 px at 100% text; 320, 390, and 1280 px at 200% text; and 320 and 1280 px at 200% + WCAG 1.4.12 text spacing. See [z1-help-open-390-100.png](review-wireframe-r8-agent/z1-help-open-390-100.png), [z1-help-open-1280-200.png](review-wireframe-r8-agent/z1-help-open-1280-200.png), and [z1-help-open-320-200.png](review-wireframe-r8-agent/z1-help-open-320-200.png).

- Z2 / AA2 (error words stay whole below `16rem` of editor width): Word wrapping fixed, but introduces a `[hidden]` override regression (AB1). Triggered list and map errors across form, settings cards, and modernize form show `0` mid-word breaks, `0` escaping text, and `0 px` page overflow at 1280, 390, and 320 px (100%, 200%, and 200% + text spacing) in light and dark themes ([z2z4-form-errors-320-light-200.png](review-wireframe-r8-agent/z2z4-form-errors-320-light-200.png), [z2z4-table-errors-320-dark-200+spacing.png](review-wireframe-r8-agent/z2z4-table-errors-320-dark-200+spacing.png)). However, the new `@container (inline-size < 16rem)` rule sets `display: block` without `:not([hidden])`, overriding `[hidden] { display: none; }` on every hidden `.field__error` below `16rem` (AB1).

- Z3 / AA3 (`Escape` keeps map form data and errors in step): Fixed on map rows, missing the parallel fix on list fields (AB2). Verified all four map `Escape` paths with `0` spurious form `change` events:
  - Valid row (`codex` `100%` -> `50%` -> `Escape`): restores `100%`, syncs `FormData` back from `50%` to `100%`, updates `#wf-list-map-value`, keeps `aria-invalid: null`, `formChanges` unchanged.
  - Invalid row to invalid (`antigravity` `""` invalid -> `bad` -> `Escape`): restores `""`, keeps `aria-invalid="true"`, keeps error visible, syncs `FormData` to `""`, `changesDiff = 0`.
  - Invalid row to valid (`antigravity` `""` invalid -> `80%` hiding error -> `Escape`): restores `""`, re-sets `aria-invalid="true"`, restores visible error, syncs `FormData` to `""`.
  - Server-rejected row (`Server rejects codex` -> `90%` hiding server error -> `Escape`): restores `100%`, re-sets `aria-invalid="true"`, restores `"The server refused this limit for codex."`, syncs `FormData` to `100%`.
  - However, `createListField` still clears its active error unconditionally on `Escape` (AB2).

- Z4 / AA4 (list errors start at control text): Fixed and done. All 6 triggered error lines (form list duplicate, form list invalid URL, form map invalid limit, table/card list invalid URL, table/card map invalid limit, modernize map invalid Java name) measure `iconAlignDiff = 0 px` against their control's inner text start across 1280, 390, and 320 px at 100%, 200%, and 200% + text spacing ([z2z4-form-errors-1280-light-100.png](review-wireframe-r8-agent/z2z4-form-errors-1280-light-100.png), [z2z4-table-errors-1280-light-100.png](review-wireframe-r8-agent/z2z4-table-errors-1280-light-100.png)).

- Z5 / AA5 (no doubled bottom border with help closed): Fixed and done. At 1280, 390, and 320 px with the 4th help row closed, the 4th setting row and all its cells measure `borderBottomWidth = 0px`. Opening the 4th help row restores `1px` between the 4th setting row and help row in desktop table mode while keeping `0px` on the 4th help row itself against `.table__frame`, and keeps `0px` on both rows in card mode.

- Z6 / AA6 (base commit named correctly in `review.html`): Fixed and done. [review.html](review.html) names `cde3ce8` (matching `git rev-parse --short main`), renders all 6 entries `AA1` to `AA6`, loads both `wireframe-r7.html` and round 8 `#wf-list-map` with `0` console/HTTP errors and `0 px` pane overflow at 1440 px, persists `j` / `2` (`AA2 = Change`) across reload, and generates the Markdown export link ([review-html-1440.png](review-wireframe-r8-agent/review-html-1440.png)). (The text `6f3b062` appears only inside AA6's `Observed` quote of Z6.)

## Findings

### AB1 — Medium — `@container (inline-size < 16rem)` overrides `[hidden]` on `.field__error`, injecting 8–72 px of phantom blank space per hidden error
- Violates: Component catalog `[hidden]` guard (`[hidden]` must remain `display: none` even when a component sets its own `display`), visual style guide Layout integrity (proximity of a map row's remove button to its row; approved round 3 P2 / S1), and WCAG 2.2 AA 1.4.12 (Text Spacing) / 4.1.2.
- Observation: Round 8's Z2 rule in [ui-wireframes.html](../../work/T0368-add-list-and-map-editor-fields-to-the/docs/design/ui-wireframes.html#L349-L354) declares:
  ```css
  @container (inline-size < 16rem) {
      #wf-list-map .list-field > .field__error,
      #wf-list-map .map-field__row > .field__error { display: block; padding-inline-end: 0; }
  }
  ```
  Specificity `(1, 2, 0)` beats both `page.css`'s `[hidden]:not([hidden='until-found' i]) { display: none; }` `(0, 2, 0)` and `field.css`'s `.field :is(.field__help, .field__status, .field__error)[hidden] { display: none; }` `(0, 3, 0)`. Across **60 of 90** matrix runs (and 4 of 6 pre-load 200% runs), every hidden `<p class="field__error" hidden>` inside an editor narrower than `16rem` computes `display: block` and remains a grid item in `.list-field` and `.map-field__row`:
  - At **390 px, 100% text**: **8** hidden `.field__error[hidden]` elements compute `display: block` in `#wf-list-map-form`, doubling `codex` value-to-remove spacing from `8 px` to `16 px`, tripling list add-to-hint spacing from `4 px` to `12 px`, and adding **+64 px** of phantom height to `#wf-list-map-form` (`2323 px` vs `2259 px`).
  - At **320 px, 100% text**: **11** hidden `.field__error[hidden]` elements compute `display: block` (3 in `Agent usage limits` + 8 in settings cards), doubling `codex` value-to-remove spacing from `8 px` to `16 px` in both form and cards, and adding **+24 px** to `#wf-list-map-form` and **+64 px** to the settings cards (`2407 px` vs `2343 px`).
  - At **390 px and 320 px, 200% text**: all **18** hidden `.field__error[hidden]` elements compute `display: block`, doubling value-to-remove spacing from `16 px` to `32 px`, tripling list add-to-hint spacing from `8 px` to `24 px`, and adding **+128 px** to `#wf-list-map-form` and **+128 px** to the settings cards.
  - At **320 px, 200% text + WCAG 1.4.12 text spacing**: `p { margin-block-end: 2em !important; }` applies a `56 px` bottom margin to each of the **18** hidden `<p class="field__error" hidden>` elements plus `16 px` grid row-gap (**+72 px** dead space per hidden error). Value-to-remove spacing inflates from `16 px` to **88 px** (visually detaching every `×` remove button from its map row), list add-to-hint spacing inflates from `8 px` to **80 px**, and phantom blank space reaches **+576 px** in `#wf-list-map-form` (`7344 px` vs `6768 px`) and **+576 px** in settings cards (`7499 px` vs `6923 px`, **1,152 px** combined).
- Evidence: [hidden-error-gap-form-320-light-200-spacing.png](review-wireframe-r8-agent/hidden-error-gap-form-320-light-200-spacing.png), [hidden-error-gap-cards-320-light-200-spacing.png](review-wireframe-r8-agent/hidden-error-gap-cards-320-light-200-spacing.png), [z2z4-form-errors-320-light-100.png](review-wireframe-r8-agent/z2z4-form-errors-320-light-100.png), [z2z4-table-errors-320-light-100.png](review-wireframe-r8-agent/z2z4-table-errors-320-light-100.png).
- Proposed change: Add `:not([hidden])` to both selectors in `@container (inline-size < 16rem)`:
  ```css
  #wf-list-map .list-field > .field__error:not([hidden]),
  #wf-list-map .map-field__row > .field__error:not([hidden]) { display: block; padding-inline-end: 0; }
  ```
  Add a test in [ui-wireframes.spec.js](../../work/T0368-add-list-and-map-editor-fields-to-the/tests/e2e/ui-wireframes.spec.js) asserting that every `[hidden]` element inside `#wf-list-map` computes `display: none` at 390 and 320 px with 100% and 200% text.

### AB2 — Medium — `Escape` in `createListField` hides an active pending or validation error while restoring invalid text
- Violates: WCAG 2.2 AA 3.3.1 (Error Identification) and parity with round 7's Z3 / AA3 (`Escape` restores the error state from focus when restoring an invalid value).
- Observation: In `createListField` ([ui-wireframes.html](../../work/T0368-add-list-and-map-editor-fields-to-the/docs/design/ui-wireframes.html#L745-L748)), `restoreOnEscape` always calls `showError(addError, input, '')`:
  - Typing `https://new.example.com` into `Embed origins`, clicking `Save` (`report()` shows `"Add or clear the new origin."`, sets `aria-invalid="true"`, and focuses the input), typing `/path`, and pressing `Escape` restores `"https://new.example.com"`, clears `aria-invalid` to `null`, and sets `errVisible = false` (`hidden: true`) while `get()` still returns `{ value: ["https://intranet.example.com:8443"], error: "Add or clear the new origin." }`.
  - Typing `not-a-url`, pressing `Enter` (`"Enter an origin such as https://example.com, without a path."` shown, `aria-invalid="true"`), blurring, focusing again, typing `2`, and pressing `Escape` restores `"not-a-url"`, clears `aria-invalid`, and hides the error while `get()` still reports an error.
- Proposed change: Record the shown error text on `focus` (cleared on `rebase()` after a successful add) and pass it to `showError(addError, input, onFocusError)` inside `restoreOnEscape`, clearing the error only when the restored value is empty or had no error on focus. Cover this in [ui-wireframes.spec.js](../../work/T0368-add-list-and-map-editor-fields-to-the/tests/e2e/ui-wireframes.spec.js) beside the map `Escape` test.

### AB3 — Low — `.map-field__row > .field__hint` keeps `padding-inline-end` below `16rem`, stranding a lone `.` below `antigravity`
- Observation: Below `16rem`, `.map-field__row > .field__error` drops `padding-inline-end: 0` (yielding `197 px` of width in a `222 px` card at 320 px 200% text), while `.map-field__row > .field__hint` retains `padding-inline: var(--field-text-inset)` (`25 px` on both sides, `172 px` content width). At 320 px with 200% text + WCAG 1.4.12 text spacing, `Stored as gemini, a name of antigravity.` renders `antigravity` (`167 px`) on line 4 and strands the trailing `.` (`10 px`) alone on line 5.
- Evidence: [hidden-error-gap-cards-320-light-200-spacing.png](review-wireframe-r8-agent/hidden-error-gap-cards-320-light-200-spacing.png), [z2z4-table-errors-320-dark-200+spacing.png](review-wireframe-r8-agent/z2z4-table-errors-320-dark-200+spacing.png).
- Proposed change: Add `#wf-list-map .map-field__row > .field__hint { padding-inline-end: 0; }` inside `@container (inline-size < 16rem)`.

### AB4 — Low — Carried-over upstream blockers (`X6`, `X7`) and low gallery/file deviations (`X8`–`X10`)
- `X6` (upstream `field.css`, queued as `T0390`): `Copybook libraries` still breaks mid-word at 320 px with 200% text + WCAG 1.4.12 text spacing in all 10 matching matrix runs.
- `X7` (upstream `chip-combo.js`, tracked in `T0384`, prerequisite before T0368 app implementation): on a 900 px viewport, `Agent models` still overlaps its own input (`belowGap: -58 px`, `exitsBottom: 52 px`) at 390 and 320 px 100% text ([overlay-models-390-100.png](review-wireframe-r8-agent/overlay-models-390-100.png)) and exits bottom at 1280 px (`+18 px`), 600 px (`+18 px`), and 320 px 200%+spacing (`+56 px`); `Needs` exits bottom by `+256 px` at 1280, 390, and 320 px 200% text ([overlay-needs-320-200.png](review-wireframe-r8-agent/overlay-needs-320-200.png)); `Agents` exits bottom by `+204 px` at 1280 px 200% text.
- `X8`–`X10` (Low, unchanged per AA6): native `<select>` labels clip at 320 px 200% text; `file://` `drawnPickers()` omits hints, `draggable="true"`, and `loading`/`error` branches; inline `#wf-list-map-icon-help` and `#wf-list-map-icon-alert` SVG paths differ slightly from [icons.svg](../../work/T0368-add-list-and-map-editor-fields-to-the/src/looks/neutral/icons.svg), and wireframe help toggles omit the desktop hover tooltip from `field.js` (`visibleTooltips: 0` vs `2` in [gallery-form-1280-light.png](review-wireframe-r8-agent/gallery-form-1280-light.png), deferred to the app phase per round 4 Q8).

## Checks That Passed
- `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line`: exit code `0`, `176 passed` (`2.1m`).
- Zero `console.error`, `pageerror`, failed requests, or HTTP `>= 400` responses across all 90 HTTP matrix runs, 6 pre-load 200% runs, 30 `file://` runs, 7 triggered-error runs, overlay runs, keyboard runs, gallery comparison, and `review.html`.
- Zero horizontal page scroll (`pageOverflow = 0 px`), zero `.table__frame` scroll (`frameOverflow = 0 px`), zero escaping text (`escapingText = []`), zero non-`Copybook` / non-`<pre>` mid-word breaks, zero misplaced form labels, zero controls below 44 by 44 px, and zero visible help rows on load (`[0, 0, 0, 0]`) across all 90 HTTP matrix runs and 6 pre-load 200% runs.
- All 6 form help toggles open inline directly below their toggle, inside the viewport, with `0` overlap across all 8 tested width/text configurations.
- Column form geometry matches the gallery at 1280 px light (`colLabelTop = 234.5 px`, `colItemTop = 234.5 px`, `colItemStart = 241 px`, `colHintStart = 241 px`, `errPadL = 13px`, `errGap = 4px`, `errFontSize = 14px`, help toggle 44 by 44 px).
- Keyboard flows pass (outside AB2): 85-stop Tab order; list Enter add, duplicate refusal (`aria-invalid="true"`), clean Escape from empty focus, remove focus progression, and choices re-add of `old/removed-folder` (`edited: false`); map Add focus on new select (`Agent 4`, `claude-code`), all 4 map Escape flows (Z3), `setError` on `codex` keeping `antigravity` invalid, and unmatched `setError` focusing `#wf-list-map-form-banner`; `Needs` async lookup excluding `T0104`, ArrowDown/Enter/Backspace, and `Loading tasks…` / `Could not load tasks. Type again to retry.`; `Agents` Move earlier moving `codex` to 1 of 2, focusing `Move codex later`, and announcing `codex moved to 1 of 2`; `Agent models` emitting `{"claude-code":"claude-opus-4-1","codex":"gpt-5"}` and validating immediately when `claude-code` leaves `Agents`.
