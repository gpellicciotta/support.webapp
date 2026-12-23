---
task: T0368
round: 6
verdict: rejected
reviewer: '@gpellicciotta'
---

# T0368 wireframe review, round 6

TL;DR: Reject round 6: list errors scroll the page 31–194 px at 200% text, card mode leaves all four hidden help rows visible, read-only list rows double-pad and break mid-word, `overflow-wrap: anywhere` remains, and `setError` drops unmatched errors when another row is invalid.

## Scope and Method
- Branch `task/T0368-add-list-and-map-editor-fields-to-the` at `6faa4a2`, based on `main` at `843fb01`.
- Diff check (`git diff --stat main...HEAD`): changes `docs/design/ui-wireframes.html` (`+1112/-2`, scoped strictly to `#wf-list-map` style and section), `tests/e2e/ui-wireframes.spec.js` (`+34/-1`), and `CHANGELOG.md` (`+5`). Nothing under `src/` changed.
- Verified with Playwright over HTTP and `file://`, plus `node scripts/serve.mjs --port 47285` for the gallery (stopped via `processes kill` afterwards).
- Matrix: 90 HTTP runs (1280, 390, and 320 px; light and dark; `filled`, `empty`, `loading`, `error`, and `readonly`; 100% text, 200% text, and 200% text + WCAG 1.4.12 text spacing), 6 pre-load 200% runs, and 27 `file://` runs.
- Overlays: opened every form help toggle (6), table help toggle (4), and chip combo list (`Needs`, `Agents`, `Agent models`), plus triggered list validation, duplicate, server row, server banner, and stray-agent errors.
- Keyboard: recorded full Tab order (85 stops) and drove every add, remove, move, Escape, Save, and picker flow.
- Gallery comparison: measured computed styles, layout alignment, icons, and hover tooltips against the real gallery components.
- Full repository check: `python scripts/devops.py check` exited with code `0` (`29` markdown files, Ruff, ESLint, `68` pytest, `70` Vitest files / `2836` tests, Playwright `1534` passed / `62` skipped / `0` failed, `3` generated-app files / `7` tests, `npm pack`).
- Screenshots and raw probe data live in [review-wireframe-r6-agent/](review-wireframe-r6-agent/).

## Status of Round 5 Findings (V1 to V3) and Review Entries (T1 to T7)
- V1 (label-column labels break mid-word at 320 px): Fixed. Round 5 broke 5 words on 48 px lines (`Project`, `Embed`, `origins`, `default`, `models`). Round 6 sets `data-label-fit`, stacks `Project roots`, `Embed origins`, and `Agent default models` at 320 px 100% text (both HTTP and `file://`), and leaves 0 mid-word breaks.

- V2 (200% text overflows form and squeezes paths): Partly fixed, regressions remain (X1, X3, X4). On initial `filled` load at 390 and 320 px with 200% text, page `scrollWidth` is 390 and 320 px (0 controls outside viewport, 0 misplaced labels vs 4 misplaced labels in round 5). However, triggering list errors scrolls the page 31–194 px sideways (X1), read-only list rows break `modernization` mid-word on a 147 px line (X3), and `empty` card lists spill 2.56 px (X1).

- V3 (composed Agents chips break letter by letter at 200% text): Mitigated on `main`, follow-up queued in T0384. At 390 and 320 px with 200% text, `claude-code` and `codex` keep 116–142 px label widths with 0 mid-word breaks. Buttons split across two rows (at 320 px, 1 button sits at `top: 9434` beside the label and 2 sit below at `top: 9530`); T0384 owns the remaining chip and popup fixes.

- T1 (Labels that do not fit stack above their editors): Done. At 320 px 100% text, 3 of 4 fields stack (`Project roots`, `Embed origins`, `Agent default models`); `Agent usage limits` stays beside its editor; 0 mid-word breaks; `L1` removed from [technical-spec.md](technical-spec.md).

- T2 (200% text keeps the form inside the page): Partly done; fails on error states (X1). Initial loads have 0 px sideways scroll and 0 misplaced labels at 1280, 390, and 320 px across all 5 starts, but list validation and duplicate errors overflow by 60–194 px (X1).

- T3 (List rows give the text the full row): Partly done; broken in read-only (X3) and keeps banned `overflow-wrap: anywhere` (X4). Editable list items below `14em` move remove to row 2 and give text 172 px in 320 px cards, but read-only items double-apply end padding and shrink text to 147 px (X3).

- T4 (Setting names in cards stay whole): Done for setting names, but card mode breaks `[hidden]` help rows (X2). All four setting `code` names escape by 0 px at 320 px 200% text (down from 34, 20, 6, and 34 px in round 5), and Help wraps to row 2 below `10em`. However, card `tr` styles force every collapsed help row visible (X2).

- T5 (The intro breaks after `modernize.`): Done. Adding `<wbr>` yields 0 px overflow at 320 px with 200% text and WCAG 1.4.12 text spacing.

- T6 (Rebased, with 200% text checks): Partly done. Rebased on `843fb01`; `ui-wireframes.spec.js` passes 88/88 and `devops.py check` exits `0`. Neither suite tests `readonly` or `empty` starts, 200% + text spacing mid-word breaks, hidden help rows in cards, or triggered list errors, missing X1–X6.

- T7 (Chip combo follow-up queued): Done. T0384 exists (review round 3, pending human review) and covers V3, S2, S3, and popup placement (X7).

## Findings

### X1 — High — List errors escape their box and scroll the page sideways at 200% text
- Violates: WCAG 2.2 AA 1.4.4 / 1.4.10 / 1.4.12 and visual style guide Text wrapping (text never escapes its own box).
- Observation: Submitting `not-a-url` in Embed origins renders `p.field__error` (`display: flex` with an alert `<svg>` and a raw text node) inside `.list-field` (`display: grid` without `grid-template-columns: minmax(0, 1fr)`). At 320 px with 200% text, `p.field__error` (256 px wide) has `scrollWidth = 319 px` (63 px escape) and page `scrollWidth` grows to 351 px (+31 px scroll). With 200% text + WCAG 1.4.12 text spacing, `p.field__error` escapes by 130 px at 320 px and by 60 px at 390 px, scrolling the page sideways in both widths. Submitting a duplicate long path (`/srv/example-team/repositories/modernization-reference-software-options/checkouts`) in Project roots at 320 px with 200% text pushes page `scrollWidth` to 514 px (+194 px scroll). In addition, in `start=empty` at 320 px with 200% text + text spacing, `.list-field` inside the settings card computes `grid-template-columns: 224.562px` inside a 222 px box, spilling `p.list-field__empty` and `.list-field__add` by 2.56 px.
- Evidence: [error-overflow-form-320-200.png](review-wireframe-r6-agent/error-overflow-form-320-200.png), [errors-390-200__spacing.png](review-wireframe-r6-agent/errors-390-200__spacing.png), [errors-320-200__spacing.png](review-wireframe-r6-agent/errors-320-200__spacing.png).
- Proposed change: Add `grid-template-columns: minmax(0, 1fr);` to `.list-field` and `.map-field`. In `showError`, wrap the message in a `<span>` with `min-inline-size: 0; overflow-wrap: break-word;` (or lay out `.field__error` with `display: grid; grid-template-columns: auto minmax(0, 1fr);`) and pass echoed URLs and paths through `breakable()`. Add a 320 px 200% text + text spacing check with triggered list errors.

### X2 — High — Card mode overrides `[hidden]` on all four table help rows
- Violates: WCAG 2.2 AA 4.1.2 (Name, Role, Value) and the component catalog `[hidden]` guard.
- Observation: `#wf-list-map .wf-list-map-table--cards .table tbody > tr` sets `display: grid` (specificity `1,3,2`), beating `[hidden] { display: none; }` (`0,1,0`) in `page.css`. On load at 390 px, 320 px, and 1280 px at 200% text, all four `tr.wf-list-map-help-row[hidden]` rows render visibly with `display: grid` and heights of 97, 73, 97, and 120 px while their Help buttons declare `aria-expanded="false"`. Clicking a Help button flips `hidden` and `aria-expanded="true"` and removes the row divider, but the help row stays 97 px tall and never hides.
- Evidence: [cards-hidden-help-bug-390.png](review-wireframe-r6-agent/cards-hidden-help-bug-390.png), [http-filled-320-light-100_.png](review-wireframe-r6-agent/http-filled-320-light-100_.png).
- Proposed change: Change the card row selector to `#wf-list-map .wf-list-map-table--cards .table tbody > tr:not([hidden])` (or add an explicit `tr[hidden] { display: none; }` override). Assert in `preview.cjs` and `ui-wireframes.spec.js` that help rows have 0 height before clicking and positive height after clicking in card mode.

### X3 — Medium — Read-only list items double-pad below `14em` and break mid-word at 320 px 200% text
- Violates: Visual style guide Text wrapping and WCAG 2.2 AA 1.4.4 / 1.4.12.
- Observation: `.list-field__item` sets `padding-inline: var(--field-text-inset)` (25 px per side at 200% text), and only `:has(> .icon-button)` resets `padding-inline-end: 0`. Inside `@container (inline-size < 14em)`, `.list-field__item > .list-field__text` adds `padding-inline-end: var(--field-text-inset)` unconditionally. In `start=readonly` (no remove button) at 320 px with 200% text, card list items (222 px wide) apply 50 px of right padding (25 px on `.list-field__item` plus 25 px on `.list-field__text`), shrinking the text line to 147 px (below 160 px, half the viewport). `midWordBreaks` fails on `modernization` (197 px on a 147 px line) across light, dark, HTTP, and `file://`; adding text spacing also breaks `reference` (169 px), `software` (154 px), and `checkouts` (181 px).
- Evidence: [http-readonly-320-light-200_.png](review-wireframe-r6-agent/http-readonly-320-light-200_.png), [file-readonly-320-light-200_.png](review-wireframe-r6-agent/file-readonly-320-light-200_.png).
- Proposed change: Scope the `@container (inline-size < 14em)` end-padding rule to `#wf-list-map .list-field__item:has(> .icon-button) > .list-field__text`, restoring a 172 px line width in read-only rows. Extend `ui-wireframes.spec.js` to run `midWordBreaks` and `escapingText` on `start=readonly` and `start=empty`.

### X4 — Medium — Banned `overflow-wrap: anywhere` remains in `#wf-list-map` styles and spec
- Violates: Visual style guide Text wrapping ("Never set `overflow-wrap: anywhere` or `word-break: break-all` on a container") and `tests/unit/word-wrap.test.js`.
- Observation: `docs/design/ui-wireframes.html` still declares `overflow-wrap: anywhere` on `.wf-list-map-value` (line 109) and on `.list-field__text, .map-field__key-text` (line 236). [technical-spec.md](technical-spec.md) (line 29) still specifies "wraps anywhere as a last resort." `midWordBreaks` flags `pre.wf-list-map-value` in 38 of 90 matrix runs (e.g., 238 px token on a 262 px line at 320 px 100% text). Promoting these rules into `src/css/components/` would fail `tests/unit/word-wrap.test.js`.
- Proposed change: Replace `overflow-wrap: anywhere` with `overflow-wrap: break-word` in `#wf-list-map` and update [technical-spec.md](technical-spec.md) to match.

### X5 — Medium — `setError` returns another row's invalid input instead of `null` when a key has no row
- Violates: Approved round 3 decision P6 and [technical-spec.md](technical-spec.md) (`setError(key, message)` returns the row's control, or `null` without a row).
- Observation: In `createMapField` (`docs/design/ui-wireframes.html` lines 906–913), `setError` runs `return list.querySelector('[aria-invalid="true"]');` even when `rows.find(...)` finds no row. Clicking `Server error without a row` on a clean page shows `#wf-list-map-form-banner` (`hidden: false`) and focuses it (`activeElement.id === "wf-list-map-form-banner"`). Clicking `Server rejects codex` first (or having any invalid row), then clicking `Server error without a row`, returns the `codex` input instead of `null`: `#wf-list-map-form-banner` remains `hidden: true`, focus moves to `Usage limit for codex`, the status line reports `"The server error shows on its row."`, and the `copilot` error is silently lost. Even when a row matches, `list.querySelector('[aria-invalid="true"]')` returns the first invalid row rather than the matched row.
- Proposed change: Return `null` immediately when `!row`, and when `row` matches, return `list.children[rows.indexOf(row)]?.querySelector('.map-field__value') ?? null`. Add a regression check calling `setError` for a missing key while another row is invalid.

### X6 — Medium — `Copybook libraries` breaks mid-word at 320 px with 200% text + WCAG 1.4.12 text spacing (upstream `field.css`)
- Violates: Visual style guide Text wrapping and WCAG 2.2 AA 1.4.4 / 1.4.12.
- Observation: In `#wf-list-map-modernize-form`, `field.css` lays out `.field:has(> .field__help-toggle)` with `grid-template-columns: minmax(0, auto) minmax(var(--target-min), 1fr)`. At 320 px with 200% text, the 256 px field allocates 88 px to the help button and 12 px to the gap, leaving 156 px (`< 160 px`, half the viewport) for the label. With WCAG 1.4.12 text spacing, `Copybook` measures 177 px and breaks as `Copyboo` / `k` in all 5 starts, both themes, and both HTTP and `file://`.
- Evidence: [copybook-midword-320-200-spacing.png](review-wireframe-r6-agent/copybook-midword-320-200-spacing.png).
- Proposed change: Queue a `field.css` fix so `.field:has(> .field__help-toggle)` wraps or narrows its help track below a container threshold when large text + text spacing squeeze labels below 160 px. Note this originates in `src/css/components/field.css` on `main`, not `#wf-list-map`.

### X7 — Medium — Composed chip combo popups overflow the viewport vertically and `Agent models` overlaps its input (upstream `chip-combo.js`, tracked in T0384)
- Violates: Layout integrity (open overlays stay inside the viewport and next to their trigger without overlapping it).
- Observation: On a 900 px tall viewport, `Agent models` at 390 and 320 px (100% text) opens at `top: 836`, `bottom: 952` (52 px past viewport) with `belowGap: -58 px`, covering its own input and cutting off its label. `Agent models` also exits the bottom at 1280 px 100% (`bottom: 918`) and 320 px 200%+spacing (`bottom: 956`). `Agents` exits the bottom at 1280 px 200% (`bottom: 1104`) and 200%+spacing (`bottom: 1160`). `Needs` (7 options after 800 ms async load) exits the bottom at 1280, 390, and 320 px with 200% text (`bottom: 1156`, 256 px past viewport). Root cause is `src/js/chip-combo.js` on `main` (`843fb01`), which calls `place()` before options render and does not cap height to remaining viewport space; T0384 fixes this and awaits human review.
- Evidence: [overlay-agent-models-390-100_.png](review-wireframe-r6-agent/overlay-agent-models-390-100_.png), [overlay-agents-1280-200_.png](review-wireframe-r6-agent/overlay-agents-1280-200_.png), [needs-populated-320-200_.png](review-wireframe-r6-agent/needs-populated-320-200_.png).
- Proposed change: Keep T0384 as a prerequisite before implementing T0368's app code, and re-verify all three pickers after T0384 lands. Update `preview.cjs` to wait past the 600 ms combined debounce + lookup delay before measuring the populated `Needs` popup.

### X8 — Low — Native select labels clip at 320 px with 200% text
- Observation: At 100% text (1280, 390, and 320 px), 0 selects or inputs clip. At 320 px with 200% text, `rem`-scaled padding in `field.css` (`24 px` start, `72 px` end on `<select>`) plus `.wireframe-screen` padding (`64 px`) and card padding (`32 px`) leaves `158 px` inside form selects and `124 px` inside card selects. Form selects clip `claude-code` (`177 px`, `-19 px`), `Choose a folder…` (`241 px`, `-83 px`), and `CUST-MAINT` (`193 px`, `-35 px`); card selects clip `antigravity` (`146 px`, `-22 px`), `old-agent` (`137 px`, `-13 px`), and `claude-code` (`177 px`, `-53 px`). Single-line text inputs also exceed their inner box (`claude-sonnet-4-5` is `270 px` in `206 px` form / `172 px` card) though native inputs scroll horizontally. `preview.cjs` runs `assertTextFits` only at 100% text.
- Evidence: [error-overflow-form-320-200.png](review-wireframe-r6-agent/error-overflow-form-320-200.png).
- Proposed change: Note the native `<select>` constraint at 320 px 200% text, and consider reducing card padding or `field.css` select chevron padding at narrow widths in a follow-up if needed.

### X9 — Low — File fallback `drawnPickers()` omits hints, `draggable`, and `loading`/`error` states
- Observation: Over HTTP, `livePickers()` renders 3 `.field__hint` paragraphs, `draggable="true"` on the 2 Agents chips, and `Loading tasks…` / `Could not load tasks. Type again to retry.` in `loading` and `error` starts. Opened as `file://`, `drawnPickers()` omits all 3 `.field__hint` lines (`hasHint: false`), omits `draggable="true"`, and draws the filled `T01` popup even when `start=loading` or `start=error`.
- Evidence: [file-filled-320-light-100_.png](review-wireframe-r6-agent/file-filled-320-light-100_.png).
- Proposed change: Add the three `.field__hint` lines, `draggable="true"` on reorderable chips, and `loading`/`error` popup branches to `drawnPickers()`.

### X10 — Low — Minor gallery deviations and stale round 5 references in `technical-spec.md`
- Observation: Hovering `.field__help-toggle` in the gallery opens a `[role="tooltip"]` and sets `aria-describedby="tooltip-1"`, whereas `#wf-list-map` hand-rolls the button with 0 tooltips and `aria-describedby: null` (deferred to `field.js` in the app phase per round 4 Q8 / round 5 R7). Inline `#wf-list-map-icon-alert` (`M12 7v6M12 16.5h.01`) and `#wf-list-map-icon-help` (`M9.5 9...V14M12 17h.01`) drift slightly from `src/looks/neutral/icons.svg` (`M12 8v5M12 16h.01` and `M9.5 9.5...v.2M12 16.5h.01`). [technical-spec.md](technical-spec.md) lines 4–5 still say "Rounds 1 to 4 were rejected" and "The round 5 decisions awaiting approval are in review.html, entries R1 to R8 and questions S1 to S3" instead of round 6 entries `T1` to `T7`.
- Proposed change: Copy the exact `<symbol>` paths from `src/looks/neutral/icons.svg` and update [technical-spec.md](technical-spec.md) to reflect round 5 rejection and round 6 entries.

## Checks That Passed
- Zero console errors, page errors, or HTTP >= 400 / failed requests across all 123 browser runs and `review.html`.
- All visible controls inside `#wf-list-map` meet the 44 by 44 px minimum target at every width, theme, start, and text size.
- Zero element overlaps inside `.field`, `.list-field__item`, `.list-field__add`, `.map-field__row`, `.chip-combo__chip`, `.wireframe-controls`, and table/card rows across all 90 matrix runs.
- Column form geometry matches the gallery (`gallery-form-columns-1280-light.png` vs `http-filled-1280-light-100_.png`): label text top (`235 px`) aligns with first list item text top (`235 px`), hint text start (`241 px`) aligns with item text start (`241 px`), and help toggle is 44 by 44 px.
- Keyboard flows pass: 85-stop Tab order is logical; list Enter add, duplicate refusal (`aria-invalid="true"`), Escape restore with 0 spurious form changes, remove focus progression to next button then input, and choices re-add of `old/removed-folder` (`edited: false`) all work; map Add focuses the new select, Escape restores with 0 spurious changes, and Save focuses the first invalid value; `Needs` excludes `T0104`, supports ArrowDown/Enter/Backspace, and shows `Loading tasks…` and `Could not load tasks. Type again to retry.`; `Agents` Move earlier moves `codex` to 1 of 2, shifts focus to `Move codex later`, and announces `codex moved to 1 of 2` in `.visually-hidden[role="status"]`; `Agent models` emits `{ agent: model }` and validates immediately when an agent leaves `Agents`.
- `review.html` at 1440 px renders all 7 entries (`T1`–`T7`), keeps panes side by side with 0 px pane scroll at 320, 390, and 1280 px, persists `j` / `2` decisions across reload, and builds the Markdown export link.
- `python scripts/devops.py check` exited with code `0`.
