---
task: T0384
round: 4
verdict: rejected
reviewer: '@gpellicciotta'
reviewed_at: 2026-12-23T15:09:13Z
---

# T0384 Independent Review Findings (Round 4)

TL;DR: Reject — F16, F17 (initial open), F19, and F1–F15 are fixed, and F18 holds as Low, but Round 4's `scrollIntoView` inside `place()` runs on every `scroll` event and creates a Medium bounce-back scroll trap at `256–295 px` viewport height with `200%` text.

## Earlier Findings Disposition (F1–F19)
- F1–F15: All stay fixed in fresh browser runs.
  All five live lists (`Agents`, `Needs`, `Agent models`, `Copybook libraries`, `Reviewers`) open next to their input with `dx = 0 px`, `dw = 0 px`, `gap = 4 px` (`100%`) or `8 px` (`200%`), and `inside = true` (F1, F3, F10).
  At `320 px` with `200%` text and `200% + text spacing`, reorderable chip buttons stay on one row (`btnRows = 1`) at `79.3 × 88.0 px`, and narrow fields (`140`, `136`, `120`, `100 px`) keep buttons `>= 44 CSS px` (`44 × 44 px` at `100%`; `51–82 × 88 px` at `200%`) via `--target-floor: 44px` with `0` overflow (F2, F11).
  Wireframe `#wf-chip-combo` has `0 px` horizontal overflow (`docOverflow = 0`, `escapingText = []`) at `320 px` with `200% + text spacing`, keeps `T0106 Show refusal reasons` visible (`visibleOpts = 3/3`, `0` value spans), and puts `.is-focus` on open inputs (F3, F4, F5).
  Removable multi-line chips keep buttons aligned to line 1 within `0.0–0.8 px` across `neutral`, `warm`, and `bright` looks; wrapped button gaps stay `<= 17 px` (F6, F14).
  All `.chip-combo__message` nodes are `<div>` with `0 px` bottom margin under WCAG 1.4.12 text spacing, and gallery `Refused choice` pairs focused `value="T0105"` with its matching `T0105 Draw the review queue` chip (F7, F13).
  Read-only chips match plain `.chip` height (`24 px` at `100%`, `48 px` at `200%`) (F12).

- F16 (Medium — read-only chip labels pinned to top border and overflowed in Warm): Fixed.
  Scoping `align-items: flex-start` to `.chip-combo__chip:has(> .chip-combo__chip-actions)` in [chip-combo.css](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/src/css/components/chip-combo.css) restores `.chip`'s `align-items: center` on read-only chips without regressing removable or disabled chips (`maxRemOffset = 0.0–0.8 px`).
  Fresh measurements on gallery `Read-only` (`claude`, `gemini`) across `1280`, `390`, and `320 px`:
  - `100%` text: `h = 24 px` (plain `.chip = 24 px`), `centerOffset = 0.00 px` in Neutral (`textTopGap = 3.3 px`, `textBottomGap = 3.8 px`), Warm (`2.7 px` / `3.3 px`), and Bright (`2.3 px` / `3.8 px`).
  - `200%` text: `h = 48 px` (plain `.chip = 48 px`), `centerOffset = 0.00–0.01 px` in Neutral (`6.5 px` / `7.5 px`; [f16-readonly-neutral-320-200.png](review-agent-4/f16-readonly-neutral-320-200.png)), Warm (`5.3 px` / `5.7 px`, fixing the `-3.0 px` top overflow; [f16-readonly-warm-320-200.png](review-agent-4/f16-readonly-warm-320-200.png)), and Bright (`6.5 px` / `6.5 px`).
  - `200% + WCAG 1.4.12 text spacing`: `h = 48 px`, `centerOffset = 0.00 px`, `textTopGap = 5–7 px` across all three looks.
  - Wireframe `?start=readonly` (including wrapped 2-, 3-, and 4-line read-only chips): `centerOffset = 0.00 px` across `1280`, `390`, and `320 px` ([f16-wireframe-readonly-320-200.png](review-agent-4/f16-wireframe-readonly-320-200.png)).

- F17 (Medium — short-viewport popups extended past viewport bottom): Fixed for initial open, but introduced Round 4 regression F21.
  Fresh measurements on open at `200%` text and `200% + text spacing`:
  - `1280 × 256` and `1440 × 256`: `Needs` refusal `popTop = 96 px`, `popBottom = 230–248 px` (`inView = true`, `coversInput = false`, `gap = 8 px`); `Agent models` `popTop = 96 px`, `popBottom = 248 px`, `popH = 152 px`, `optFitsPop = true` ([f17-1280x256-200-models.png](review-agent-4/f17-1280x256-200-models.png), [f17-1280x256-200-needs-refusal.png](review-agent-4/f17-1280x256-200-needs-refusal.png)).
  - `390 × 256` and `320 × 256`: `Needs` refusal `popTop = 96 px`, `popBottom = 248 px`, `popH = 152 px` (`inView = true`, `coversInput = false`, `gap = 8 px`; [f17-320x256-200-needs-refusal.png](review-agent-4/f17-320x256-200-needs-refusal.png), [f17-320x256-spacing-needs-refusal.png](review-agent-4/f17-320x256-spacing-needs-refusal.png)); `Agent models` `popTop = 96 px`, `popBottom = 248 px` (`optFitsPop = true` at `200%`; `optH = 154 px` inside `150 px` scrolling popup at `320 × 256` with `200% + text spacing`; [f17-320x256-200-models.png](review-agent-4/f17-320x256-200-models.png)).
  - `1280 × 220`, `320 × 220`, `320 × 568`, and `667 × 375`: `inView = true`, `coversInput = false`, `gap = 8 px` ([f17-320x220-200-models.png](review-agent-4/f17-320x220-200-models.png)).

- F18 (Low — nested vertical scroll containers): Low severity holds, though the author's scope note ("only in viewports shorter than the list") does not hold.
  At `200%` text (`Needs`, 7 options), nested scrolling also occurs at `900 px` viewport height (`260 px` taller than the `640 px` listbox cap) whenever the input sits near the vertical middle: `1280 × 900` has `popClientH = 388 / popScrollH = 656` wrapping `lbClientH = 640 / lbScrollH = 916`; `390 × 900` has `388 / 656` wrapping `640 / 1396` ([probe-arrowdown-390x900-200.png](review-agent-4/probe-arrowdown-390x900-200.png)); `320 × 568` has `222 / 656` wrapping `640 / 1636`.
  Low still holds because keyboard `ArrowDown` and `ArrowUp` across all 7 options keep every option that fits the popup unclipped (`maxClipDown = 0 px`, `maxClipUp = 0 px`), and mouse wheel scrolling chains cleanly from `.chip-combo__listbox` to `.chip-combo__popup` (`popScrollTop = popMax`, `lbScrollTop = lbMax`), breaking no WCAG 2.2 AA or style-guide rule.

- F19 (Low — stale `after-*.png` screenshots): Fixed.
  All 12 `after-*.png` screenshots were regenerated (`14:23–14:24`) right before commit `862839c` and match `HEAD` (compact centered read-only chips, paired `Refused choice`, single-row buttons, and reduced wrapped-chip height).

## Findings

### F21: `place()` calls `input.scrollIntoView({ block: 'start' })` on `scroll` events, trapping upward scroll and causing jumps at `256–295 px` viewport height with `200%` text
- Severity: Medium
- Observed: In [chip-combo.js](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/src/js/chip-combo.js), `place()` calls `input.scrollIntoView?.({ block: 'start' })` whenever `roomBeside(box) < box.height`, and `show()` binds `place` directly as a capture-phase `scroll` listener (`view?.addEventListener('scroll', place, true)`).
  - At `200%` text (`box.height = 88 px`, `gap = 8 px`), in any viewport `256–295 px` tall (including the `256 px` WCAG 1.4.10 Reflow height at `320` to `1440 px` wide), opening a list scrolls `input` to `inpTop = 0 px` and pushes its `<label>` off the top of the viewport (`labelTop = -56 px`).
  - Whenever `inpTop` moves into `(64, 104)` px (`roomBeside < 88 px`), the `scroll` event triggers `place()`, which calls `input.scrollIntoView({ block: 'start' })` and snaps `window.scrollY` back to `inpTop = 0 px`.
  - Trackpad / incremental scroll up (`-20 px` wheel ticks at both `1280 × 256` and `320 × 256` on `Agent models`): `inpTop` loops `0 → 20 → 40 → 60 → 0 → 20 → 40 → 60 → 0` (`deltaFromBase: -20, -40, -60, 0, -20, -40, -60, 0`), blocking the user from scrolling up to read the off-screen field label or reach content above while the popup is open.
  - Mouse wheel scroll up at `1280 × 256`: five consecutive `-80 px` ticks (`-400 px` total) and a `-100 px` tick produce `0 px` net movement (`scrollY` stays pinned at `43170`, `inpTop = 0.375 px`); only a single tick larger than `104 px` (`-120 px`) escapes the trap.
  - Scrolling down `30 px` from `inpTop = 130 px` (popup open above at `popTop = 8 px`, `scrollY = 43040`) enters the dead zone (`inpTop = 100 px`) and triggers an immediate `+130 px` jump to `scrollY = 43170` (`inpTop = 0 px`, flipping popup to `popTop = 96 px`).
  - Because the listener runs in capture phase (`true`), scrolling inside `.chip-combo__popup` or `.chip-combo__listbox` also fires `place()` and re-evaluates `scrollIntoView` on every scroll event.
- Proposed change: Run `input.scrollIntoView({ block: 'start' })` only when opening the list (for example via a `scroll` flag passed from `show()`, or in `show()` before attaching the `scroll` listener), never from the `scroll` or `resize` listeners, and ignore capture-phase `scroll` events whose `event.target` is inside `popup`. Add a Playwright regression test at `1280 × 256` and `320 × 256` (`200%` text) confirming that scrolling up while the list is open moves `window.scrollY` without snapping back.

### F22: Top edge of the input focus glow clips at `y = 0` after `scrollIntoView({ block: 'start' })` outside the app shell
- Severity: Low
- Observed: Outside `.app__main` (which sets `scroll-margin-block` in [shell.css](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/src/css/shell.css)), `.chip-combo__input` has `scroll-margin-top: 0px`, so scrolling it to `block: 'start'` at `256 px` height pins its top border to `y = 0` and clips the upper outer halo of `--focus-glow` ([f17-1280x256-200-models.png](review-agent-4/f17-1280x256-200-models.png), [f17-320x256-200-needs-refusal.png](review-agent-4/f17-320x256-200-needs-refusal.png)). The focused input border remains visible, so this is visual polish rather than a WCAG 2.4.7 failure.
- Proposed change: Give `.chip-combo__input` a small default `scroll-margin-block-start` (such as `var(--space-1)` or `var(--space-2)`) when not overridden by `.app__main [id]`.

### F23: Passing checks (matrix parity, 100% buttons, 200% wrapping, refusals, value-line rule, keyboard, and related Playwright specs)
- Severity: Info
- Observed:
  - Gallery `#chip-combo` vs wireframe `#wf-chip-combo` matrix (`36` runs: `1280`, `390`, `320 px` × `light`, `dark` × `100%`, `200%`, `200% + text spacing` × both pages): `0` console/page/HTTP errors, `0` broken words, `0` escaping text, `0` chips exceeding field or viewport width, and `0` visible functional discrepancies.
  - `100%` text buttons: `0` buttons dropped below labels across `1280`, `390`, and `320 px` (light and dark) in both gallery and wireframe; first-line vertical offset `<= 0.5 px`.
  - Refusals and live region: Typing `T0105` in `Needs` shows `"T0105 Draw the review queue is already chosen."`, announces it through `[data-live-region="polite"]`, and `Enter` adds no chip and re-announces (also after `Escape` then `Enter`); typing `T0104` shows and announces `"T0104 cannot need itself."` and `Enter` adds no chip.
  - Value-line rule: Typing `T0106` in `Needs` renders `"T0106 Show refusal reasons"` with `0` `.chip-combo__option-value` spans; typing `T03` renders `4/4` options with value lines.
  - Keyboard behavior (T0378): `ArrowDown` and `ArrowUp` wrap `aria-activedescendant`, first `Escape` closes the list keeping `"ge"`, second `Escape` clears text, `Enter` adds (`"Added gemini."`), `Backspace` removes (`"Removed gemini."`), and move buttons reorder via `Enter` and `Space` while keeping focus and announcing `"Moved claude to position 2 of 2."` and `"Moved claude to position 1 of 2."`.
  - Related Playwright specs: `npx playwright test tests/e2e/chip-combo.spec.js tests/e2e/ui-wireframes.spec.js tests/e2e/word-wrap.spec.js` exited with code `0` (`390 passed, 2 skipped` in `5.9m`).
- Proposed change: None.

## Review Screenshots
- Gallery `100%` light: [1280 px](review-agent-4/gallery-1280-light-100.png), [390 px](review-agent-4/gallery-390-light-100.png), [320 px](review-agent-4/gallery-320-light-100.png).
- Wireframe `100%` light: [1280 px](review-agent-4/wireframe-1280-light-100.png), [390 px](review-agent-4/wireframe-390-light-100.png), [320 px](review-agent-4/wireframe-320-light-100.png).
- Gallery `200%` light and dark: [1280 light](review-agent-4/gallery-1280-light-200.png), [1280 dark](review-agent-4/gallery-1280-dark-200.png), [390 light](review-agent-4/gallery-390-light-200.png), [320 light](review-agent-4/gallery-320-light-200.png), [320 dark](review-agent-4/gallery-320-dark-200.png).
- Wireframe `200%` light and dark: [1280 light](review-agent-4/wireframe-1280-light-200.png), [1280 dark](review-agent-4/wireframe-1280-dark-200.png), [390 light](review-agent-4/wireframe-390-light-200.png), [320 light](review-agent-4/wireframe-320-light-200.png), [320 dark](review-agent-4/wireframe-320-dark-200.png).
- Gallery `200%` + WCAG 1.4.12 text spacing: [1280 light](review-agent-4/gallery-1280-light-200-spacing.png), [320 light](review-agent-4/gallery-320-light-200-spacing.png), [320 dark](review-agent-4/gallery-320-dark-200-spacing.png).
- Wireframe `200%` + WCAG 1.4.12 text spacing: [1280 light](review-agent-4/wireframe-1280-light-200-spacing.png), [320 light](review-agent-4/wireframe-320-light-200-spacing.png), [320 dark](review-agent-4/wireframe-320-dark-200-spacing.png).
- F16, F17, F18, and Round 4 probes: [F16 Neutral read-only](review-agent-4/f16-readonly-neutral-320-200.png), [F16 Warm read-only](review-agent-4/f16-readonly-warm-320-200.png), [F16 wireframe read-only](review-agent-4/f16-wireframe-readonly-320-200.png), [F17 1280×256 models](review-agent-4/f17-1280x256-200-models.png), [F17 1280×256 refusal](review-agent-4/f17-1280x256-200-needs-refusal.png), [F17 320×256 models](review-agent-4/f17-320x256-200-models.png), [F17 320×256 refusal](review-agent-4/f17-320x256-200-needs-refusal.png), [F17 320×256 spacing refusal](review-agent-4/f17-320x256-spacing-needs-refusal.png), [F17 320×220 models](review-agent-4/f17-320x220-200-models.png), [F18 390×900 nested scroll](review-agent-4/probe-arrowdown-390x900-200.png), [320×256 ArrowDown](review-agent-4/probe-arrowdown-320x256-200.png), [shell sticky bar 1280×256](review-agent-4/probe-shell-sticky-1280x256-200.png).
