---
task: T0384
round: 1
verdict: rejected
reviewer: '@gpellicciotta'
reviewed_at: 2026-12-23T12:51:05Z
---

# T0384 Independent Review Findings

TL;DR: Reject — three High and three Medium findings remain across popup anchoring, 320 px button wrapping, 200% viewport clipping, wireframe parity, and multi-line chip alignment.

## Findings

### F1: Synchronous popups anchor before rendering options
- Severity: High
- Observed: In [chip-combo.js](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/src/js/chip-combo.js), `update()` calls `show()` (which runs `place()` and `anchorPanel()`) before `settle()` renders options, and `settle()` never calls `place()`.
  - At 1280 px with 200% text, opening Agent models near the bottom (`inp.top=792`, `inp.bottom=880` in a 900 px viewport) measures an empty 18 px popup, flips to `top=770`, and then grows to 336 px (`bottom=1106`), painting over the input and extending 206 px past the viewport bottom ([bug-popup-overlap-1280-200.png](review-agent-1/bug-popup-overlap-1280-200.png)).
  - At 390 px and 320 px with 100% text, opening Agent models at `inp.top=856, bottom=900` places the 169 px popup at `top=842, bottom=1011` (`belowGap=-58 px`), overlapping the input and extending 111 px off-screen; at `inp.top=836, bottom=880` it opens below at `top=884, bottom=1053`, 153 px off-screen ([bug-popup-overlap-390-100.png](review-agent-1/bug-popup-overlap-390-100.png)).
  - Narrowing a flipped popup at 390 px 100% text by typing `z` shrinks height from 169 px to 47 px (`No matches.`) while leaving `pop.top=663, pop.bottom=710`, detached 126 px above the input at `inp.top=836` and sitting directly under the preceding Needs field ([bug-popup-detached-390-100.png](review-agent-1/bug-popup-detached-390-100.png)).
- Proposed change: Call `place()` at the end of `settle()` and after `refuse()` updates the message line so `anchorPanel()` always uses rendered popup dimensions, and add a browser test covering first open near the viewport bottom and narrowing while flipped above.

### F2: Reorderable chip buttons split onto two rows at 320 px with 200% text
- Severity: High
- Observed: At 320 px with 200% text (`1rem=32 px`), the field is 256 px wide and the chip inner width is 238 px (`256 - 16` inline-start padding `- 2` border).
  - Each action button sizes to `--target-min` (`2.75rem=88 px`), so three buttons need 264 px and exceed 238 px.
  - Because `.chip-combo__chip-actions` sets `flex-wrap: wrap`, `<` and `>` sit on row 2 (176 px) while `×` drops alone onto row 3 (88 px), making each Agents and Disabled chip `256 × 237 px` (`244 px` with text spacing) in both gallery and wireframe ([gallery-320-light-200.png](review-agent-1/gallery-320-light-200.png), [gallery-320-dark-200.png](review-agent-1/gallery-320-dark-200.png), [wireframe-320-light-200.png](review-agent-1/wireframe-320-light-200.png), [wireframe-320-dark-200.png](review-agent-1/wireframe-320-dark-200.png)).
  - `squeezedChipButtons()` in [gallery-helpers.js](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/tests/e2e/gallery-helpers.js) checks only beside vs below the label and misses split button rows.
- Proposed change: Keep `.chip-combo__chip-actions` on one row (`flex-wrap: nowrap`) and clamp chip action button width inside narrow chips while preserving the 44 CSS px target minimum (for example `clamp(44px, 33.333%, var(--target-min))`), then assert a single button row in `squeezedChipButtons()`.

### F3: Open popups clip past the viewport bottom at 200% text and wireframe hides option T0106
- Severity: High
- Observed: `--_chip-combo-list-max: 20rem` scales to 640 px at 200% text, exceeding available viewport space and scrolling wireframe options out of view.
  - In the gallery at 1280, 390, and 320 px with 200% text (and 200% + text spacing), opening Needs at `inp.top=406, bottom=494` renders a fixed 658 px popup at `top=498, bottom=1156`, extending 256 px past the 900 px viewport bottom; Agent models reaches `bottom=1062` (+162 px) and Copybook libraries reaches `bottom=1038` to `1050` (+138 to +150 px).
  - In wireframe `#wf-chip-combo` at 320 px with 200% text, the Needs listbox has `scrollHeight=780 px` inside `clientHeight=640 px`, clipping the 3rd option (`T0106 Show refusal reasons`) completely below the fold (`visibleOpts=2/3`); with WCAG 1.4.12 text spacing `scrollHeight=972 px` and only 1 of 3 options fits ([wireframe-320-dark-200.png](review-agent-1/wireframe-320-dark-200.png), [wireframe-320-light-200-spacing.png](review-agent-1/wireframe-320-light-200-spacing.png)).
- Proposed change: Bound `.chip-combo__listbox` height to the remaining viewport height in `place()` (or cap with viewport units) so fixed popups stay within the viewport at 200% text, and adjust the wireframe static listbox cap so `T0106 Show refusal reasons` remains visible at 320 px.

### F4: Wireframe `#wf-chip-combo` heading overflows its box and viewport under text spacing
- Severity: Medium
- Observed: At 320 px with 200% text plus WCAG 1.4.12 text spacing (light and dark), the `h3` heading `"modernize.server profile view"` in [ui-wireframes.html](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/docs/design/ui-wireframes.html) overflows its box by 59 px and widens `document.documentElement.scrollWidth` to 347 px (+27 px horizontal scroll) ([wireframe-320-light-200-spacing.png](review-agent-1/wireframe-320-light-200-spacing.png)).
  - [ui-wireframes.spec.js](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/tests/e2e/ui-wireframes.spec.js) excludes `#wf-chip-combo` from `escapingText()` with a comment citing T0388, so this overflow went untested in `#wf-chip-combo`.
- Proposed change: Apply `breakable()` (or `<wbr>` after `.`) to wireframe use source headings and remove the `#wf-chip-combo` skip from `escapingText()` in [ui-wireframes.spec.js](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/tests/e2e/ui-wireframes.spec.js).

### F5: Visible discrepancies remain between gallery `#chip-combo` and wireframe `#wf-chip-combo`
- Severity: Medium
- Observed: Side-by-side comparison at 1280, 390, and 320 px (light and dark; 100%, 200%, and 200% + text spacing) shows six visible differences ([gallery-1280-light-100.png](review-agent-1/gallery-1280-light-100.png), [wireframe-1280-light-100.png](review-agent-1/wireframe-1280-light-100.png), [gallery-1280-light-200.png](review-agent-1/gallery-1280-light-200.png), [wireframe-1280-light-200.png](review-agent-1/wireframe-1280-light-200.png), [gallery-390-light-200.png](review-agent-1/gallery-390-light-200.png), [wireframe-390-light-200.png](review-agent-1/wireframe-390-light-200.png)):
  - Refusal specimen pairing: Wireframe pairs `value="T0105"` and chip `T0105 Draw the review queue` with `"T0105 Draw the review queue is already chosen."`, whereas gallery's `Loading, empty, and refusal lines` leaves `value="T9"` with no chips above the same T0105 refusal message.
  - Hidden value-line specimen: Wireframe's open list shows `T0106 Show refusal reasons` (value omitted because the label starts with the ID), whereas gallery's static `Open list` only shows `codex` (where `label === value`).
  - Combobox focus ring: Gallery's static `Open list` applies `.is-focus` to its input to match the active option glow; wireframe's open `Needs` and refusal inputs omit `.is-focus`, leaving option `T0368` glowing while its input looks unfocused.
  - Grid column widths at 1280 px: Gallery `.field-specimens` uses `12rem` minimum (5 columns at 214.4 px at 100%, 2 columns at 573 px at 200%), whereas wireframe uses `22rem` (3 columns at 373.3 px at 100%, 1 column at 1152 px at 200%), causing gallery Needs chips to wrap to 2 lines and Copybook libraries to 3 lines while wireframe keeps 1 and 2 lines.
  - Specimen chip data: Wireframe shows `support.webapp#T0367 Sortable table`, 3 Agents (`claude-code`, `codex`, `gemini`), and 2 Agent models; gallery shows `T0367 Add a sortable and filterable table` plus `T0105`, 2 Agents (`claude`, `codex`), and 1 Agent model.
  - Popup gap at 200% text: Static popups in wireframe and gallery inherit `.field`'s `gap: var(--space-1)` (8 px at 200% text), while live popups hardcode `GAP = 4` (4 px at 200% text).
- Proposed change: Give gallery's static refusal specimen a matching `T0105` input and chip, include a label-starts-with-value option in gallery's static open list, add `.is-focus` to wireframe's open combobox inputs, align specimen chip sets across both pages, and compute the live popup gap from `--space-1` so static and live spacing match at 200% text.

### F6: Multi-line chip buttons center vertically instead of aligning with the first label line
- Severity: Medium
- Observed: `.chip` sets `align-items: center` and `.chip-combo__chip` does not override it.
  - At 100% text, no button drops below a label (`droppedCount=0`), but on the 3-line gallery chip `src/main/cobol/copy-books-from-the-old-mainframe` at 1280 px (`chipH=62.5 px`), the first text line center is 13.5 px from chip top while the `×` button starts at 9.3 px and centers at 31.3 px (+17.8 px below line 1, centered on line 2) ([gallery-1280-light-100.png](review-agent-1/gallery-1280-light-100.png)).
  - At 320 px with 200% text, on 6- and 7-line chips (`Needs` `T0367`, `chipH=228 px`; `Copybook libraries`, `chipH=263 px`), `×` floats in the vertical middle (`btnTop=70 px` and `87.5 px`, +88 px and +105.5 px below line 1 center at 26 px) ([gallery-320-dark-200.png](review-agent-1/gallery-320-dark-200.png), [wireframe-320-dark-200.png](review-agent-1/wireframe-320-dark-200.png)).
- Proposed change: Set `align-items: flex-start` on `.chip-combo__chip` and adjust `.chip-combo__chip-label` block padding (for example matching single-line vertical centering against `--target-min`) so buttons stay level with the first line on wrapped chips while single-line chips remain centered.

### F7: `.chip-combo__message` uses `<p>`, adding 56 px empty bottom space under WCAG 1.4.12 text spacing
- Severity: Low
- Observed: Because `.chip-combo__message` is a `<p>` element, WCAG 1.4.12 text spacing (`p { margin-block-end: 2em !important; }`) adds `margin-bottom: 56px` at 200% text inside every popup (gallery Needs refusal popup grows from 260 px to 316 px at 320 px, leaving 56 px of blank space between the text at `y=749` and the popup border at `y=814`) ([gallery-320-light-200-spacing-needs-refusal.png](review-agent-1/gallery-320-light-200-spacing-needs-refusal.png), [gallery-320-light-200-spacing.png](review-agent-1/gallery-320-light-200-spacing.png), [wireframe-320-light-200-spacing.png](review-agent-1/wireframe-320-light-200-spacing.png)).
- Proposed change: Change `.chip-combo__message` from `<p>` to `<div>` in [chip-combo.js](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/src/js/chip-combo.js), [visual-style-gallery.html](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/src/demo/visual-style-gallery.html), [ui-wireframes.html](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/docs/design/ui-wireframes.html), and [components.md](../../work/T0384-keep-chip-combo-chips-readable-at-200-text/docs/specs/components.md) so paragraph spacing applies only to prose.

### F8: Task `after-*.png` screenshots are stale from before the rebase onto T0382
- Severity: Low
- Observed: The 12 `after-*.png` files in the task folder (timestamped `09:38`, prior to commit `d006352`) show `×` dropped below `claude · opus`, `T0105 Draw the review queue`, and `src/main/cobol/...` at 320 px 200% text ([after-gallery-320-light-text-200.png](after-gallery-320-light-text-200.png)), whereas HEAD (`80cf95f`) keeps `×` beside those labels at 320 px 200% text ([gallery-320-light-200.png](review-agent-1/gallery-320-light-200.png)).
- Proposed change: Regenerate all `after-*.png` screenshots from HEAD after applying the fixes.

### F9: Passing checks (refusals, value-line rule, keyboard behavior, word wrapping, and devops check)
- Severity: Info
- Observed:
  - Refusal reasons and live region: Typing `T0105` in Needs shows `"T0105 Draw the review queue is already chosen."`, announces it through `[data-live-region="polite"]`, and Enter clears and re-announces the reason without adding a chip (also after Escape then Enter); typing `T0104` shows and announces `"T0104 cannot need itself."` and Enter adds nothing; typing `claude=sonnet` in Agent models shows and announces `"claude · sonnet cannot be chosen."`.
  - Value-line rule: Typing `T0106` in Needs shows `T0106 Show refusal reasons` with 0 `.chip-combo__option-value` elements; typing `T03` shows 4/4 options with their value lines.
  - Keyboard behavior (T0378): ArrowDown and ArrowUp wrap with `aria-activedescendant`, Enter adds the active option (`Added gemini.`), Backspace in an empty input removes the last chip (`Removed gemini.`), Escape closes the list and a second Escape clears text, and move buttons reorder via Enter and Space while preserving focus and announcing `"Moved claude to position 2 of 2."`.
  - Word wrapping: Zero mid-word breaks occurred across chip labels, option labels, option values, and messages in gallery `#chip-combo` and wireframe `#wf-chip-combo` across 1280, 390, and 320 px (light and dark; 100%, 200%, and 200% + text spacing).
  - Full check: `python scripts/devops.py check` exited with code `0` (`6m 52s`: 29 Markdown files passed, Ruff check and format passed, ESLint passed, 68 pytest passed, 2840 Vitest passed, 1490 Playwright passed / 62 skipped, 7 package tests passed).
- Proposed change: None.

## Review Screenshots
- Gallery 100% light: [1280 px](review-agent-1/gallery-1280-light-100.png), [390 px](review-agent-1/gallery-390-light-100.png), [320 px](review-agent-1/gallery-320-light-100.png).
- Wireframe 100% light: [1280 px](review-agent-1/wireframe-1280-light-100.png), [390 px](review-agent-1/wireframe-390-light-100.png), [320 px](review-agent-1/wireframe-320-light-100.png).
- Gallery 200% light and dark: [1280 light](review-agent-1/gallery-1280-light-200.png), [1280 dark](review-agent-1/gallery-1280-dark-200.png), [390 light](review-agent-1/gallery-390-light-200.png), [320 light](review-agent-1/gallery-320-light-200.png), [320 dark](review-agent-1/gallery-320-dark-200.png).
- Wireframe 200% light and dark: [1280 light](review-agent-1/wireframe-1280-light-200.png), [1280 dark](review-agent-1/wireframe-1280-dark-200.png), [390 light](review-agent-1/wireframe-390-light-200.png), [320 light](review-agent-1/wireframe-320-light-200.png), [320 dark](review-agent-1/wireframe-320-dark-200.png).
- Gallery 200% + WCAG 1.4.12 text spacing: [1280 light](review-agent-1/gallery-1280-light-200-spacing.png), [1280 dark](review-agent-1/gallery-1280-dark-200-spacing.png), [390 light](review-agent-1/gallery-390-light-200-spacing.png), [320 light](review-agent-1/gallery-320-light-200-spacing.png), [320 dark](review-agent-1/gallery-320-dark-200-spacing.png), [320 Needs refusal](review-agent-1/gallery-320-light-200-spacing-needs-refusal.png).
- Wireframe 200% + WCAG 1.4.12 text spacing: [1280 light](review-agent-1/wireframe-1280-light-200-spacing.png), [1280 dark](review-agent-1/wireframe-1280-dark-200-spacing.png), [390 light](review-agent-1/wireframe-390-light-200-spacing.png), [320 light](review-agent-1/wireframe-320-light-200-spacing.png), [320 dark](review-agent-1/wireframe-320-dark-200-spacing.png).
- Popup anchoring defects: [overlap at 1280 200%](review-agent-1/bug-popup-overlap-1280-200.png), [off-screen at 390 100%](review-agent-1/bug-popup-overlap-390-100.png), [detached 126 px above input at 390 100%](review-agent-1/bug-popup-detached-390-100.png).
