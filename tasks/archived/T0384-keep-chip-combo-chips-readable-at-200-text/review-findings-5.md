---
task: T0384
round: 5
verdict: approved
reviewer: '@gpellicciotta'
reviewed_at: 2026-12-23T16:08:01Z
---

# T0384 Independent Review Findings (Round 5)

TL;DR: Approve — F21 and F22 are fixed with fresh measurements, F1–F17 stay fixed, F18 holds as Low, no High or Medium regressions remain, and all 394 related Playwright tests pass.

## Earlier Findings Disposition (F1–F22)
- F21 (Medium — `place()` called `scrollIntoView` on scroll events, trapping upward scroll at `256–295 px` height with `200%` text): Fixed.
  In [chip-combo.js](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/src/js/chip-combo.js), `show()` now binds `follow = () => place(false)` for `scroll` and `resize`, while `show()`, `update()`, and `refuse()` call `place()` (`makeRoom = true`).
  Fresh measurements on `Agent models` at `1280 × 256`, `320 × 256`, `1280 × 280`, and `320 × 280` (`200%` text):
  - Ten consecutive `-20 px` wheel ticks up move `window.scrollY` monotonically by `[-20, -40, -60, -80, -100, -120, -140, -160, -180, -200]` (`inpTop` advances smoothly from `15.9–16.4 px` to `215.9–216.4 px`, with `inView = true` and `coversInput = false` at every tick; [f21-320x256-after-scroll-up-200px.png](review-agent-5/f21-320x256-after-scroll-up-200px.png)).
  - Five consecutive `-80 px` wheel ticks up move `window.scrollY` monotonically by `[-80, -160, -240, -320, -400]` (previously pinned at `0 px`).
  - Scrolling down `+30 px` into the former dead zone (`inpTop = 130 px` to `100 px`) yields an exact `+30 px` delta (previously jumped `+130 px`).
  - Scrolling inside the open popup with `+120 px` wheel advances `popup.scrollTop` to `120 px` while keeping `window.scrollY` steady (`43154 -> 43154` at `1280 × 256`; `91645 -> 91645` at `320 × 256`).
  - Typing `"g"` after scrolling `-60 px` up (`inpTop = 76 px`, `popH = 76 px`) calls `update()` and `place(true)`, restoring `inpTop = 16 px` and `popH = 136 px` (`popTop = 112`, `popBottom = 248`, `inView = true`).

- F22 (Low — top edge of input focus glow clipped at `y = 0` after `scrollIntoView` outside shell): Fixed.
  Adding `.chip-combo__input { scroll-margin-block: var(--space-2); }` in [chip-combo.css](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/src/css/components/chip-combo.css) computes to `8px` at `100%` text and `16px` at `200%` text outside the shell, while yielding to `.app--scroll-page > .app__main [id]` (`128px` at `200%` text) in [shell.css](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/src/css/shell.css).
  Fresh measurements at `1440 × 256`, `1280 × 256`, `390 × 256`, and `320 × 256` (`200%` text and `200% + text spacing`):
  - Opening cramped lists lands `inpTop = 15.9–16.4 px` across `neutral`, `warm`, and `bright` looks, clearing both the solid contour (`2–3 px`) and outer halo (`blur 4–6 px + spread 2–3 px`) ([f22-1280x256-200-models.png](review-agent-5/f22-1280x256-200-models.png), [f22-320x256-200-models.png](review-agent-5/f22-320x256-200-models.png), [f22-1280x256-200-needs-refusal.png](review-agent-5/f22-1280x256-200-needs-refusal.png), [f22-320x256-200-needs-refusal.png](review-agent-5/f22-320x256-200-needs-refusal.png)).
  - Remaining space below stays usable (`popTop = 111.9–112.4 px`, `popBottom = 245.9–248.0 px`, `popH = 134–136.1 px`, `inView = true`, `coversInput = false`, `gap = 8 px`, `messageInside = true`), and `Agent models` options (`106 px`) still fit cleanly inside `popClientH = 134 px` (`optFitsPop = true` at `200%` text across `1440`, `1280`, `390`, and `320 px`).

- F1–F17: All stay fixed in fresh Round 5 browser runs.
  - F1, F3, F10: All five live lists (`Agents`, `Needs`, `Agent models`, `Copybook libraries`, `Reviewers`) across `1280`, `390`, and `320 px` (`100%`, `200%`, `200% + text spacing`) open with `dx = 0 px`, `dw = 0 px`, `gap = 4 px` (`100%`) or `8 px` (`200%`), `inside = true`, and `coversInput = false`. Bottom-of-viewport flip on `Agent models` opens above (`gap = 4 / 8 px`, `inside = true`) and narrowing with `zz` stays anchored above (`gap = 4 / 8 px`, `inside = true`).
  - F2, F11: At `320 px` (`200%` and `200% + text spacing`), reorderable chip buttons stay on one row (`maxBtnRows = 1`) at `79.3 × 88.0 px`. Narrow fields (`140`, `136`, `120`, `100 px`) keep buttons `>= 44 CSS px` (`44 × 44 px` at `100%`; `51–82 × 88 px` at `200%`) with `0` overflow; `--target-floor` shows `44px` (`44 px` bar) in `#tokens-sizes` at both `100%` and `200%` text.
  - F3, F4, F5, F13: Wireframe `#wf-chip-combo` has `0 px` horizontal overflow (`docOverflow = 0`, `secOverflow <= 0`, `escapedCount = 0`) across all 18 runs including `320 px 200% + text spacing`; `T0106 Show refusal reasons` stays visible (`visibleInList = true`, `valueSpans = 0`) in all 9 width×mode combinations; open wireframe inputs carry `.is-focus`; gallery `Refused choice` pairs focused `value="T0105"` with its chosen `T0105 Draw the review queue` chip.
  - F6, F12, F14, F16: Multi-line removable chips keep buttons aligned to line 1 within `0.0–0.5 px` across `neutral`, `warm`, and `bright` looks (`remSqueezed = []`); wrapped button gaps are `<= 17 px` (`200%`) and `<= 20 px` (`200% + spacing`). Read-only chips match plain `.chip` height (`24 px` at `100%`, `48 px` at `200%` and `200% + spacing`) and center vertically within `0.00–0.01 px` (`textTopGap = 2.3–7.0 px`, `textBottomGap = 3.3–7.5 px`) across `neutral`, `warm`, and `bright` looks and in wireframe `?start=readonly` (`centerOffset = 0.00 px` on all 9 chips).
  - F7: Every `.chip-combo__message` element is a `<div>` with `margin-bottom: 0px` under WCAG 1.4.12 text spacing.
  - F17: All short viewports (`1440 × 256`, `1280 × 256`, `390 × 256`, `320 × 256`, `1280 × 220`, `320 × 220`, `320 × 568`, `667 × 375`) keep `inView = true`, `coversInput = false`, `gap = 8 px` (`4 px` at `100%`), and `messageInside = true` ([f22-1280x220-200-models.png](review-agent-5/f22-1280x220-200-models.png), [f22-320x220-200-models.png](review-agent-5/f22-320x220-200-models.png)).

- F18 (Low — nested vertical scroll containers): Low severity holds.
  Nested scrolling (`popup` and `listbox` both scrollable) still occurs in `900 px` viewports when `Needs` opens near the middle (`1280 × 900`: `popClientH = 388 / popScrollH = 656` wrapping `lbClientH = 640 / lbScrollH = 916`; `390 × 900`: `388 / 656` wrapping `640 / 1396`), not only in viewports shorter than the list, and at `320 × 568` (`222 / 656` wrapping `640 / 1636`).
  Low still holds because every option that fits the popup (`optH <= popClientH`) is scrolled into view with `0 px` clipping on `ArrowDown` (`1280 × 900`, `390 × 900`, `1280 × 256` `models`), any clipping at `320 × 568` (`21–69 px`) reflects individual wrapped options taller than the popup (`244–292 px` vs `222 px`) while both scrollers still advance (`popScrollTop` `8 -> 426`, `lbScrollTop` `0 -> 996`), and mouse wheel reaches both maximums cleanly (`popScrollTop = popMax`, `lbScrollTop = lbMax`), breaking no WCAG 2.2 AA or style-guide rule.

## Findings

### F24: `roomBeside()` is uncapped by viewport height when an open input scrolls off-screen, and capture-phase `scroll` still re-places on inner popup scroll
- Severity: Low
- Observed: In [chip-combo.js](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/src/js/chip-combo.js), `roomBeside = (rect) => Math.max(view.innerHeight - rect.bottom, rect.top) - 2 * gap` does not clamp to `view.innerHeight - 2 * gap`, and `follow` listens to all capture-phase `scroll` events including those inside `popup`.
  - While the input remains in view (`inpTop` in `0..216 px` at `256 px` height), `roomBeside` stays within the viewport (`inView = true` on all 10 upward scroll ticks).
  - If the user scrolls an open combobox completely off the bottom (`-400 px` at `320 × 256`, `inpTop = 416`, `inpBottom = 504`), `roomBeside` computes `400 px` (`> 256 px`), and `anchorPanel()` flips the popup to `popTop = 8`, `popBottom = 408` (`152 px` past the viewport bottom), covering the viewport while its input is off-screen ([probe-320x256-input-offscreen-below.png](review-agent-5/probe-320x256-input-offscreen-below.png)). Similarly, shrinking an open window from `1280 × 900` (`inpTop = 406`) to `1280 × 256` leaves `popTop = 62`, `popBottom = 398` (`inView = false`).
  - Capture-phase `scroll` inside `popup` or `listbox` still invokes `place(false)`, though verified harmless (`0 px` `window.scrollY` shift, `popup.scrollTop` advances normally).
  - Because this only occurs after the user scrolls or resizes the focused input completely out of the viewport (and `Escape` or an outside click closes the popup), it is a Low polish issue rather than a WCAG 2.2 AA or style-guide failure.
- Proposed change: In a future follow-up, clamp `roomBeside` to `view.innerHeight - 2 * gap` (or close the popup if the input leaves the viewport) and skip `follow` when `popup.contains(event.target)`.

### F25: Passing checks (matrix parity, 100% buttons, 200% wrapping, refusals, value-line rule, keyboard, and related Playwright specs)
- Severity: Info
- Observed:
  - Gallery `#chip-combo` vs wireframe `#wf-chip-combo` matrix (`36` runs: `1280`, `390`, `320 px` × `light`, `dark` × `100%`, `200%`, `200% + text spacing` × both pages): `0` console/page/HTTP errors, `0` broken words (`brokenWords` and `midWordBreaks`), `0` escaping text, `0` squeezed chip buttons, `0` chips exceeding field or viewport width, and `0` visible functional discrepancies.
  - `100%` text buttons: `0` buttons dropped below labels across `1280`, `390`, and `320 px` (light and dark) in both gallery and wireframe; first-line vertical offset `<= 0.5 px`.
  - Refusals and live region: Typing `T0105` in `Needs` shows `"T0105 Draw the review queue is already chosen."`, announces it through `[data-live-region="polite"]`, and `Enter` adds no chip and re-announces (also after `Escape` then `Enter`); typing `T0104` shows and announces `"T0104 cannot need itself."` and `Enter` adds no chip and re-announces.
  - Value-line rule: Typing `T0106` in `Needs` renders `"T0106 Show refusal reasons"` with `0` `.chip-combo__option-value` spans; typing `T03` renders `4/4` options with value lines (`support.webapp#T0368`, `support.webapp#T0369`, `support.webapp#T0370`, `plan#T0312`).
  - Keyboard behavior (T0378): `ArrowDown` and `ArrowUp` wrap `aria-activedescendant`, first `Escape` closes the list keeping `"ge"`, second `Escape` clears text, `Enter` adds (`"Added gemini."`), `Backspace` removes (`"Removed gemini."`), and move buttons reorder via `Enter` and `Space` while keeping focus and announcing `"Moved claude to position 2 of 2."` and `"Moved claude to position 1 of 2."`.
  - Related Playwright specs: `npx playwright test tests/e2e/chip-combo.spec.js tests/e2e/ui-wireframes.spec.js tests/e2e/word-wrap.spec.js` exited with code `0` (`394 passed, 2 skipped` in `6.2m`).
- Proposed change: None.

## Review Screenshots
- Gallery `100%` light: [1280 px](review-agent-5/gallery-1280-light-100.png), [390 px](review-agent-5/gallery-390-light-100.png), [320 px](review-agent-5/gallery-320-light-100.png).
- Wireframe `100%` light: [1280 px](review-agent-5/wireframe-1280-light-100.png), [390 px](review-agent-5/wireframe-390-light-100.png), [320 px](review-agent-5/wireframe-320-light-100.png).
- Gallery `200%` light and dark: [1280 light](review-agent-5/gallery-1280-light-200.png), [1280 dark](review-agent-5/gallery-1280-dark-200.png), [390 light](review-agent-5/gallery-390-light-200.png), [320 light](review-agent-5/gallery-320-light-200.png), [320 dark](review-agent-5/gallery-320-dark-200.png).
- Wireframe `200%` light and dark: [1280 light](review-agent-5/wireframe-1280-light-200.png), [1280 dark](review-agent-5/wireframe-1280-dark-200.png), [390 light](review-agent-5/wireframe-390-light-200.png), [320 light](review-agent-5/wireframe-320-light-200.png), [320 dark](review-agent-5/wireframe-320-dark-200.png).
- Gallery `200%` + WCAG 1.4.12 text spacing: [1280 light](review-agent-5/gallery-1280-light-200-spacing.png), [320 light](review-agent-5/gallery-320-light-200-spacing.png), [320 dark](review-agent-5/gallery-320-dark-200-spacing.png).
- Wireframe `200%` + WCAG 1.4.12 text spacing: [1280 light](review-agent-5/wireframe-1280-light-200-spacing.png), [320 light](review-agent-5/wireframe-320-light-200-spacing.png), [320 dark](review-agent-5/wireframe-320-dark-200-spacing.png).
- Round 5 F21, F22, and edge probes: [F22 1280×256 models](review-agent-5/f22-1280x256-200-models.png), [F22 320×256 models](review-agent-5/f22-320x256-200-models.png), [F22 1280×256 refusal](review-agent-5/f22-1280x256-200-needs-refusal.png), [F22 320×256 refusal](review-agent-5/f22-320x256-200-needs-refusal.png), [F22 320×256 spacing refusal](review-agent-5/f22-320x256-200-spacing-needs-refusal.png), [F22 1280×220 models](review-agent-5/f22-1280x220-200-models.png), [F22 320×220 models](review-agent-5/f22-320x220-200-models.png), [F21 320×256 after scroll up](review-agent-5/f21-320x256-after-scroll-up-200px.png), [F24 320×256 input off-screen below](review-agent-5/probe-320x256-input-offscreen-below.png), [shell scroll-page 1280×256](review-agent-5/probe-shell-scroll-page-1280x256-200.png).
