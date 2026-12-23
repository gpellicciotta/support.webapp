---
task: T0384
round: 3
verdict: rejected
reviewer: '@gpellicciotta'
reviewed_at: 2026-12-23T14:21:35Z
---

# T0384 Independent Review Findings (Round 3)

TL;DR: Reject — two Medium regressions remain from Round 3 (read-only chip labels pin to the top border and overflow in Warm; short-viewport popups extend 12–80 px past the viewport bottom including at 256 px WCAG 1.4.10 height), alongside two Low items.

## Earlier Findings Disposition (F1–F14)
- F1 (High — synchronous popups anchor before rendering): Fixed at standard viewport heights (`900 px`). Across `1280`, `390`, and `320 px` (`100%` and `200%` text), all five live lists (`Agents`, `Needs`, `Agent models`, `Copybook libraries`, `Reviewers`) open inside the viewport with `dx = 0 px`, `dw = 0 px`, and `gap = 4 px` (`100%`) or `8 px` (`200%`). Opening `Agent models` at the viewport bottom flips above (`gap = 4 px` / `8 px`), and narrowing with `zz` stays anchored.

- F2 (High — reorderable buttons split onto two rows at 320 px 200%): Fixed. At `320 px` with `200%` text and with `200% + text spacing` (light and dark), all three buttons in gallery (`Agents`, `Disabled`) and wireframe (`Agents`) stay on one row (`btnRows = 1`) at `79.3 × 88.0 px` inside the `256 px` chip (`chipH = 167.5 px`, `171 px` with text spacing).

- F3 (High — open popups clip past viewport at 200% and wireframe hides T0106): Fixed at `900 px` height (`inside = true` on all five live lists) and in wireframe `#wf-chip-combo` (`visibleOpts = 3/3`, `lbClientH = lbScrollH = 780 px` at `320 px 200%` and `972 px` with text spacing, showing `T0106 Show refusal reasons`). Short-viewport clipping at `<= 256 px` height is tracked in F17.

- F4 (Medium — wireframe `#wf-chip-combo` heading overflows under text spacing): Fixed via T0388. At `320 px` with `200%` text plus WCAG 1.4.12 text spacing (light and dark), `document.documentElement.scrollWidth = 320 px` (`0 px` overflow) and `escapingText` returns `[]`.

- F5 (Medium — gallery vs wireframe discrepancies): Fixed for functional parity. Wireframe open inputs carry `.is-focus`, live and static popups share the `--space-1` gap (`4 px` / `8 px`), and gallery's refusal specimen now pairs a focused `T0105` input with its chosen `T0105 Draw the review queue` chip (see F13).

- F6 (Medium — multi-line chip buttons center vertically): Fixed for removable chips (`firstLineOffset = 0.3–0.5 px` across `1280`, `390`, and `320 px` at `100%`, `200%`, and `200% + spacing`). Leaving `align-items: flex-start` unscoped on `.chip-combo__chip` caused a read-only alignment regression (see F16).

- F7 (Low — `.chip-combo__message` uses `<p>`): Fixed. Every `.chip-combo__message` in gallery and wireframe is a `<div>` with `margin-bottom: 0px` under WCAG 1.4.12 text spacing.

- F8 (Low — stale `after-*.png` screenshots): Regressed in Round 3. The 12 `after-*.png` files are still from Round 2 (`12:57`) and do not reflect Round 3's compact read-only chips, paired `Refused choice` specimen, or reduced wrapped-chip height (see F19).

- F9 (Info — Round 1 passing checks): Still passing for refusals, value-line rule, keyboard behavior, and word wrapping. `python scripts/devops.py check` exited with code `1` due to one unrelated transient reload flake in `table-state.spec.js` that passed on re-run (see F20).

- F10 (High — tight-viewport message overflow and 0 px listbox): Partially fixed. At `320 × 568` (`200%` and `200% + spacing`) and `667 × 375` (`200%`), `overflow-y: auto` on `.chip-combo__popup` keeps refusal messages inside the popup border (`insideViewport = true`, `coversInput = false`) and preserves non-zero listbox height (`lbClientH = 318–640 px`). However, `Math.max(box.height, room)` pushes the popup `12–80 px` past the viewport bottom when viewport height is `<= 256 px` (F17), and leaving `overflow-y: auto` + `max-block-size: 20rem` on `.chip-combo__listbox` introduces nested vertical scrolling (F18).

- F11 (Medium — `min-inline-size: 0` allowed sub-44 px buttons): Fixed via `--target-floor: 44px` in [base.css](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/src/css/base.css), [contract.json](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/src/contract.json), and [chip-combo.css](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/src/css/components/chip-combo.css). Buttons stay `88 × 88 px` at `1280` and `390 px` (`200%`), narrow to `79.3 × 88.0 px` on 1 row at `320 px` (`200%`), and wrap cleanly to 2–3 rows in `140`, `136`, `120`, and `100 px` fields while staying `>= 44 CSS px` (`44 × 44 px` at `100%`; `51–88 × 88 px` at `200%`) with `0` overflow.

- F12 (Medium — read-only chips doubled in height): Partially fixed. Scoping `.chip-combo__chip-label` padding to `:has(+ .chip-combo__chip-actions)` restored read-only chip height to match plain `.chip` (`24 px` at `100%`, `48 px` at `200%`), but left `align-items: flex-start` active on read-only chips, pinning their labels to the top border (see F16).

- F13 (Medium — gallery static refusal and open-list specimens diverge from wireframe): Fixed for refusal pairing, and the author's deferral on the static open list holds. Gallery [visual-style-gallery.html](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/src/demo/visual-style-gallery.html) now has a dedicated `Refused choice` specimen with focused `value="T0105"`, `"T0105 Draw the review queue is already chosen."`, and the matching `T0105 Draw the review queue` chip. Declining a starts-with-ID option in static `Open list` holds: visually it renders identically to `codex` (single-line option with `0` `.chip-combo__option-value` elements), breaks no rule in [visual-style-guide.md](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/docs/specs/visual-style-guide.md) or WCAG 2.2 AA, and the live `Needs` specimen (`T0106`) plus unit and Playwright tests cover the rule.

- F14 (Low — excessive vertical padding between single-line label and wrapped buttons): Fixed. Setting `padding-block-end: var(--space-1)` reduced wrapped reorderable chip height at `390` and `320 px` (`200%`) from `186 px` to `167.5 px` (`belowGap = 17 px`; `20 px` with text spacing).

## Findings

### F16: Read-only chip labels pin to the top border and overflow above the chip in Warm
- Severity: Medium
- Observed: Round 3 scoped vertical centering padding to `.chip-combo__chip-label:has(+ .chip-combo__chip-actions)` in [chip-combo.css](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/src/css/components/chip-combo.css), restoring compact height (`24 px` at `100%`, `48 px` at `200%`), but left `align-items: flex-start` on `.chip-combo__chip`, overriding `.chip`'s `align-items: center`.
  - Plain `.chip` (`claude`) centers vertically within `0.5 px`: `topGap = 3.3 px`, `bottomGap = 3.8 px` (`100%` Neutral); `6.5 px` / `7.5 px` (`200%` Neutral); `5.3 px` / `5.7 px` (`200%` Warm).
  - Read-only `.chip-combo__chip` labels in gallery `Read-only` (`claude`, `gemini`) and wireframe `?start=readonly` sit glued to the top border across `1280`, `390`, and `320 px`:
    - Neutral `100%`: `topGap = 1.0 px`, `bottomGap = 6.0 px` (`2.5 px` off vertical center, exceeding the `1 px` center tolerance in [visual-style-guide.md](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/docs/specs/visual-style-guide.md)).
    - Neutral `200%`: `topGap = 1.0 px`, `bottomGap = 13.0 px` (`6.0 px` off vertical center; [bug-readonly-top-pinned-200.png](review-agent-3/bug-readonly-top-pinned-200.png)).
    - Bright `200%`: `topGap = 1.0 px`, `bottomGap = 12.0 px` (`5.5 px` off vertical center).
    - Warm `200%`: `topGap = -3.0 px`, `bottomGap = 14.0 px` (`8.5 px` off vertical center, with the text box escaping `3 px` above the chip's top border, violating the text-inside-box rule in [visual-style-guide.md](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/docs/specs/visual-style-guide.md); [bug-readonly-warm-200.png](review-agent-3/bug-readonly-warm-200.png)).
- Proposed change: Scope `align-items: flex-start` in [chip-combo.css](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/src/css/components/chip-combo.css) to `.chip-combo__chip:has(.chip-combo__chip-actions)` (or `.chip--removable.chip-combo__chip`) so read-only chips inherit `.chip`'s `align-items: center`, and assert vertical centering of read-only chips within `1 px` in [chip-combo.spec.js](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/tests/e2e/chip-combo.spec.js).

### F17: Popup `box.height` floor pushes open lists past the viewport bottom in short viewports (including 256 px WCAG 1.4.10 height)
- Severity: Medium
- Observed: In [chip-combo.js](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/src/js/chip-combo.js), `place()` sets `popup.style.maxBlockSize = "${Math.max(box.height, room)}px"`. At `200%` text (`box.height = 88 px`, `gap = 8 px`), whenever `room < 88 px` (viewport height `<= 295 px` with a centered input), `anchorPanel()` places the `88 px` fixed popup below the input and past `window.innerHeight`, violating the inside-viewport rule in [visual-style-guide.md](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/docs/specs/visual-style-guide.md) and [components.md](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/docs/specs/components.md):
  - At `1280 × 256` and `320 × 256` (WCAG 1.4.10 Reflow height) with `200%` text (`Agent models`, `inp: 84..172`), `popup` renders at `180..268` (`12 px` past viewport bottom), clipping the active option's value line `codex=gpt-5` ([bug-1280x256-200-models-past-viewport.png](review-agent-3/bug-1280x256-200-models-past-viewport.png)).
  - At `1280 × 220` (`inp: 66..154`), `popup` renders at `162..250` (`30 px` past viewport bottom, `58 px` visible; [tight-1280x220-models-list.png](review-agent-3/tight-1280x220-models-list.png)).
  - At `320 × 200` (`inp: 56..144`), `popup` renders at `152..240` (`40 px` past viewport bottom, `48 px` visible, slicing `"T0105 Draw"` in half; [tight-320x200-needs-refusal.png](review-agent-3/tight-320x200-needs-refusal.png)).
  - At `320 × 140` (`inp: 26..114`), `popup` renders at `122..210` (`70 px` past viewport bottom, only `18 px` visible — no text readable; [tight-320x140-models-list.png](review-agent-3/tight-320x140-models-list.png)).
  - At `320 × 120` (`inp: 16..104`), `popup` renders at `112..200` (`80 px` past viewport bottom, only `8 px` visible).
  - The Round 3 test in [chip-combo.spec.js](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/tests/e2e/chip-combo.spec.js) (`lines 346–384`) omitted an assertion that `popup.top >= 0 && popup.bottom <= window.innerHeight`, so these `12–80 px` off-screen overflows went undetected.
- Proposed change: In `place()` (or `show()`), keep `popup.style.maxBlockSize` within the real viewport room whenever `room > 0` (and if `room < box.height` on a viewport taller than `box.height + 2 * gap`, scroll the input toward the nearer edge on open so the popup gets at least `box.height` inside the viewport without leaving it), and assert `popup.top >= -0.5 && popup.bottom <= window.innerHeight + 0.5` at `1280 × 256` and `320 × 256` in [chip-combo.spec.js](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/tests/e2e/chip-combo.spec.js).

### F18: `.chip-combo__popup` and `.chip-combo__listbox` create nested vertical scroll containers at 200% text
- Severity: Low
- Observed: Round 3 removed `display: flex; flex-direction: column;` from `.chip-combo__popup` and added `overflow-y: auto` while leaving `max-block-size: var(--_chip-combo-list-max)` (`20rem = 640 px` at `200%`) and `overflow-y: auto` on `.chip-combo__listbox` in [chip-combo.css](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/src/css/components/chip-combo.css).
  - At `390 × 900`, `320 × 900`, and `1280 × 900` (centered input, `200%` text), opening `Needs` (`T03` or `ArrowDown`) makes both containers scroll simultaneously: `.chip-combo__popup` (`clientHeight = 388 px`, `scrollHeight = 656 px`) wraps `.chip-combo__listbox` (`clientHeight = 640 px`, `scrollHeight = 916–1588 px`; [bug-nested-scroll-390x900-200-t03.png](review-agent-3/bug-nested-scroll-390x900-200-t03.png), [bug-nested-scroll-320x900-200-t03.png](review-agent-3/bug-nested-scroll-320x900-200-t03.png)).
  - At `320 × 568` (`200%`), `popClientH = 222 / popScrollH = 656` wraps `lbClientH = 640 / lbScrollH = 1252` ([tight-320x568-needs-t03.png](review-agent-3/tight-320x568-needs-t03.png)); at `390 × 600` (`200%`), `popClientH = 238 / popScrollH = 656` wraps `lbClientH = 640 / lbScrollH = 1588` ([probe-nested-scroll-390x600-200.png](review-agent-3/probe-nested-scroll-390x600-200.png)).
  - Keyboard `ArrowDown` still scrolls every active option into view at `900 px` height (`clipTop = 0`, `clipBottom = 0`), so this is a usability polish defect rather than a WCAG failure.
- Proposed change: Let `.chip-combo__popup` be the sole scroll container (cap `.chip-combo__popup` with `min(var(--_chip-combo-list-max), room)` and drop `max-block-size` and `overflow-y: auto` from `.chip-combo__listbox`) so only one vertical scroll region exists.

### F19: Task `after-*.png` screenshots are stale from Round 2
- Severity: Low
- Observed: All 12 `after-*.png` screenshots in the task folder are timestamped `Dec 23 12:57–12:58` (Round 2) and predate commit `017baf3` (`13:53`): [after-gallery-1280-light-text-200.png](after-gallery-1280-light-text-200.png) and [after-gallery-320-light-text-200.png](after-gallery-320-light-text-200.png) still show `90 px` read-only chips, the old unpaired `"Loading, empty, and refusal lines"` specimen (`T9`, `0` chips), and taller `186 px` wrapped chips.
- Proposed change: Regenerate all 12 `after-*.png` screenshots from the final Round 4 commit.

### F20: Passing checks (`--target-floor`, 100% buttons, 200% word wrapping, refusals, value-line rule, keyboard, and `devops.py check`)
- Severity: Info
- Observed:
  - `--target-floor` token: Defined as `44px` in [base.css](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/src/css/base.css), registered in [contract.json](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/src/contract.json), rendered in `#tokens-sizes` as a `44 px` bar at both `100%` and `200%` text, and active across `neutral`, `warm`, and `bright` looks.
  - `100%` text buttons: `0` buttons dropped below labels across `1280`, `390`, and `320 px` (light and dark) in both gallery and wireframe; first-line offset `0.3–0.5 px`.
  - `200%` text and WCAG 1.4.12 text spacing: `0` mid-word breaks and `0` escaping text across `#chip-combo` and `#wf-chip-combo` at `1280`, `390`, and `320 px` (light and dark).
  - Refusals and live region: Typing `T0105` in `Needs` shows `"T0105 Draw the review queue is already chosen."`, announces it through `[data-live-region="polite"]`, and `Enter` adds nothing and re-announces (also after `Escape` then `Enter`); typing `T0104` shows and announces `"T0104 cannot need itself."` and `Enter` adds nothing.
  - Value-line rule: Typing `T0106` in `Needs` renders `T0106 Show refusal reasons` with `0` `.chip-combo__option-value` spans; typing `T03` renders `4/4` options with value lines.
  - Keyboard behavior (T0378): `ArrowDown` and `ArrowUp` wrap `aria-activedescendant`, `Enter` adds (`Added gemini.`), `Backspace` removes (`Removed gemini.`), first `Escape` closes the list keeping text (`ge`) and second `Escape` clears text, and move buttons reorder via `Enter` and `Space` while keeping focus and announcing `"Moved claude to position 2 of 2."` and `"Moved claude to position 1 of 2."`.
  - Full check: `python scripts/devops.py check` exited with code `1` (`7m 12s`): `lint-markdown` (`29` files), `ruff check`, `ruff format --check`, `eslint`, `pytest` (`68` passed), and `vitest` (`2856` passed) all passed; Playwright passed `1613`, skipped `62`, and failed `1` unrelated test (`[desktop-dark] › tests/e2e/table-state.spec.js:5:1`, transient `"request failed: http://127.0.0.1:43047/looks/neutral/icons.svg"` during reload). Re-running `npx playwright test tests/e2e/table-state.spec.js --project desktop-dark` passed (`1 passed (3.7s)`). All `chip-combo`, `ui-wireframes`, `word-wrap`, `button-alignment`, and `verify-ui` specs passed.
- Proposed change: None.

## Review Screenshots
- Gallery `100%` light: [1280 px](review-agent-3/gallery-1280-light-100.png), [390 px](review-agent-3/gallery-390-light-100.png), [320 px](review-agent-3/gallery-320-light-100.png).
- Wireframe `100%` light: [1280 px](review-agent-3/wireframe-1280-light-100.png), [390 px](review-agent-3/wireframe-390-light-100.png), [320 px](review-agent-3/wireframe-320-light-100.png).
- Gallery `200%` light and dark: [1280 light](review-agent-3/gallery-1280-light-200.png), [1280 dark](review-agent-3/gallery-1280-dark-200.png), [390 light](review-agent-3/gallery-390-light-200.png), [320 light](review-agent-3/gallery-320-light-200.png), [320 dark](review-agent-3/gallery-320-dark-200.png).
- Wireframe `200%` light and dark: [1280 light](review-agent-3/wireframe-1280-light-200.png), [1280 dark](review-agent-3/wireframe-1280-dark-200.png), [390 light](review-agent-3/wireframe-390-light-200.png), [320 light](review-agent-3/wireframe-320-light-200.png), [320 dark](review-agent-3/wireframe-320-dark-200.png).
- Gallery `200%` + WCAG 1.4.12 text spacing: [1280 light](review-agent-3/gallery-1280-light-200-spacing.png), [320 light](review-agent-3/gallery-320-light-200-spacing.png), [320 dark](review-agent-3/gallery-320-dark-200-spacing.png).
- Wireframe `200%` + WCAG 1.4.12 text spacing: [1280 light](review-agent-3/wireframe-1280-light-200-spacing.png), [320 light](review-agent-3/wireframe-320-light-200-spacing.png), [320 dark](review-agent-3/wireframe-320-dark-200-spacing.png).
- Round 3 regressions and tight-viewport captures: [read-only top-pinned Neutral](review-agent-3/bug-readonly-top-pinned-200.png), [read-only top-overflow Warm](review-agent-3/bug-readonly-warm-200.png), [1280×256 WCAG 1.4.10 past viewport](review-agent-3/bug-1280x256-200-models-past-viewport.png), [1280×220 past viewport](review-agent-3/tight-1280x220-models-list.png), [320×200 past viewport](review-agent-3/tight-320x200-needs-refusal.png), [320×140 past viewport](review-agent-3/tight-320x140-models-list.png), [320×568 refusal fixed](review-agent-3/tight-320x568-needs-refusal.png), [320×568 nested scroll](review-agent-3/tight-320x568-needs-t03.png), [390×900 nested scroll](review-agent-3/bug-nested-scroll-390x900-200-t03.png), [320×900 nested scroll](review-agent-3/bug-nested-scroll-320x900-200-t03.png), [390×600 nested scroll](review-agent-3/probe-nested-scroll-390x600-200.png).
