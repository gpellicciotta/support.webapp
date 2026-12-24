---
task: T0379
round: 1
verdict: rejected
reviewer: '@gpellicciotta'
reviewed_at: 2026-12-24T00:00:17Z
---
# T0379 Review Round 1

TL;DR: Rejected (4 High, 3 Medium, 2 Low). The sticky total row and Load more paging mostly work, but header help violates the human help rules, breaks link-help centering, clips header-link focus, and misses 44 px targets on short header links.

## Summary of Checks
- Automated tests: `npx vitest run tests/unit/table.test.js` passed (15 passed, 0 failed); `npx playwright test tests/e2e/table.spec.js tests/e2e/table-state.spec.js tests/e2e/ui-wireframes-table.spec.js` passed (120 passed, 84 skipped, 0 failed).
- Matrix (`1280`, `390`, `320 px` × light, dark × `100%`, `200%`, `200%` + WCAG 1.4.12 text spacing): zero mid-word breaks, zero escaping text, zero cell overlaps, and zero horizontal overflow inside `#table` (`288 px` at `320 px`, `351 px` at `390 px`; pre-existing gallery header and `#avatar` overflow the page at 200% text).
- Sticky scroll (`1280 × 700 px`, light and dark, all 15 rows loaded, scrolled 210–235 px into the table): `thead th` sticks at `0..48.5 px` and `tr.table__total` sticks at `48.5..97.5 px` (`0 px` seam gap across 26 one-pixel scroll steps, zero data-row leaks).
- Wireframe comparison: `Example agent sessions` matches `#wf-table` (`48.5 px` headers, `12px 16px` padding, matching card layout at `390 px`); `Example work logs` matches the base styling except for the header and `<dl>` findings below.
- Load more placement: sits below the table and empty states, never in the Actions menu; focus stays on `Load more` through loading and last page, announcing `Loaded 6 more tasks.` and `Loaded 3 more tasks.`.

## Findings

### R1-01 (High): Clicking header help never shows help inline under the label
- Observation: Clicking `Help for Turns` (`button.table__help`) at `1280 × 900 px` sets `aria-expanded="true"` and opens floating tooltip `#tooltip-13` (`192 × 81 px` at `x: 575.3, y: 476.2`), with no inline help element (`hasInlineHelpInTh: false`). The tooltip covers `136 × 48 px` of the `Total` row's `Turns` cell (`40`) and row `T0101` (`2`). Moving focus outside closes the tooltip (`afterClickBlur.visible: false`, `aria-expanded="false"`), contradicting the docs' claim that a click pins it open. This breaks the human UI rule requiring hover or focus to show a tooltip first and a click to show help inline right under the label.
- Evidence: [header-help-clicked-1280-light.png](review-r1-agent/header-help-clicked-1280-light.png).
- Proposed change: Keep hover and keyboard focus showing the tooltip preview first. Make clicking `button.table__help` close the tooltip and toggle inline help text right under the column label (with `aria-controls` and `aria-expanded`), letting `ResizeObserver` update `--_app-table-head-block-size` so the sticky total row moves cleanly below the expanded header. Update [components.md](../../../../docs/specs/components.md) and [visual-style-guide.md](../../../../docs/specs/visual-style-guide.md).

### R1-02 (High): Header help detaches from non-numeric sortable labels and precedes numeric columns in Tab order
- Observation: In [table.css](../../../../src/css/components/table.css), `.table__head > .table__sort:not(.table__sort--beside)` sets `flex: 1 1 auto`, stretching a non-numeric sortable column's button across the whole cell (`321.4 px` of `365.4 px` for `Name`) and pushing `.table__help` (`x: 519..563`) over `260 px` away from `Name ↕` right against the next column (`Info ↕` at `x: 563`). Meanwhile, non-sortable `Note` keeps `?` right beside `Note` (`x: 1075.8`). On numeric columns (`Turns`, `Tokens`), `createTable` runs `parts.unshift(help)`, placing `Help for Turns` (Tab stop 4) before `Turns` (Tab stop 5) and `Help for Tokens` (Tab stop 7) before `Tokens` (Tab stop 8), while `16 px` left padding on `.table__sort` leaves a `28 px` gap between the `?` glyph (`x: 607.3`) and `↕` (`x: 635.3`). This breaks the human UI rule that help sits beside the label it describes and violates logical focus order (WCAG 2.4.3).
- Evidence: [synthetic-headers-1280-light.png](review-r1-agent/synthetic-headers-1280-light.png), [totals-1280-light-100.png](review-r1-agent/totals-1280-light-100.png).
- Proposed change: Keep the help control after the label or sort button in DOM order for all columns so keyboard navigation always reads the column name before its help. For non-numeric columns, size the sort button to its label (or keep `.table__help` directly beside the label) instead of pushing `?` to the neighboring column's edge. For numeric columns, remove the extra inner padding between `.table__help` and `.table__sort` so `?` sits directly beside the label.

### R1-03 (High): `.table__head > :is(a, span)` overrides `a.table__help` padding, misaligning the icon
- Observation: In [table.css](../../../../src/css/components/table.css), `.table__head > :is(a, span)` (specificity `0,1,1`) beats `.table__help { padding: 0 }` (`0,1,0`) when a column uses `helpHref` (`<a class="table__help">`). In `Example work logs`, `Tokens`'s `a.table__help` (`x: 1059..1103`, `44 × 44 px`) inherits `padding: 12px 0px 12px 16px`, pushing its `20 px` `?` SVG `8 px` off-center (`x: 1079..1099`: `20 px` left margin, `4 px` right margin vs `12 px` / `12 px` on `Turns`'s `button.table__help`). On a non-numeric `helpHref` column (`Info`), `:last-child` adds `16 px` end padding too, widening `a.table__help` to `52 × 44 px`.
- Evidence: [totals-1280-light-100.png](review-r1-agent/totals-1280-light-100.png), [synthetic-headers-1280-light.png](review-r1-agent/synthetic-headers-1280-light.png).
- Proposed change: Exclude `.table__help` from the label-link padding rule (`.table__head > :is(a:not(.table__help), span)`) or give label links a dedicated class such as `.table__head-label`.

### R1-04 (High): Short header label links fail the 44 px target width and clip their focus glow
- Observation: `.table__head > :is(a, span)` omits `min-inline-size: var(--target-min)`, omits inline-end padding before `.table__sort--beside`, and inherits the outer `--focus-glow` rather than `--focus-glow-inset`. A short column label with `href` (`ID`) renders at `32 × 48 px`, `12 px` below the 44 px style-guide target minimum. When `Status` (`66 × 48 px`) receives keyboard focus in `Example work logs`, the `2 px` blue focus contour presses against the letter `s` (`0 px` end gap), clips along the header cell's top and bottom edges, and paints over adjacent borders.
- Evidence: [focus-status-link-1280-light.png](review-r1-agent/focus-status-link-1280-light.png), [synthetic-headers-1280-light.png](review-r1-agent/synthetic-headers-1280-light.png).
- Proposed change: Give `.table__head > a:not(.table__help)` `display: inline-flex; align-items: center; min-inline-size: var(--target-min); padding-inline: var(--space-4) var(--space-2);` and apply `box-shadow: var(--focus-glow-inset)` with `outline: var(--focus-ring-width) solid transparent` (and forced-colors `Highlight` outline), matching `.table__sort` and `.table__help`.

### R1-05 (Medium): Numeric column with `href` misaligns the header label from its numeric cells
- Observation: `createTable` always appends `[link, sortBeside]` in that order, even when `column.numeric` is `true`. On `{ key: 'score', label: 'Score', numeric: true, href: '#score-help' }`, `.table__sort--beside` (`44 px`) sits to the right of `Score`, ending `Score` at `x: 977.8` while numeric values (`170`, `90`, `80`) end at `x: 1005.8` (`28 px` misalignment). This breaks the style guide and `#wf-table` rule that numeric header labels end where cell numbers end.
- Evidence: [synthetic-headers-1280-light.png](review-r1-agent/synthetic-headers-1280-light.png).
- Proposed change: For numeric columns with `href`, place `.table__sort--beside` before the label link and keep `padding-inline-end: var(--space-4)` on the label link so the label end edge aligns within `1 px` of the cell numbers.

### R1-06 (Medium): Icon-only header controls (`a.table__help`, `.table__sort--beside`) lack desktop label tooltips
- Observation: Hovering `a.table__help` (`aria-label="Help for Tokens"`) or `button.table__sort--beside` (`aria-label="Sort by Status"`) at `1280 × 900 px` shows no label tooltip. [visual-style-guide.md](../../../../docs/specs/visual-style-guide.md) records the 2026-11-24 decision that icon-only controls always show their name as a `tooltip--label` on desktop hover and keyboard focus. Neither control matches `attachLabelTooltips`'s default `.icon-button` selector, and `attachTable` does not attach label tooltips to them.
- Evidence: Measured in Playwright (`tokensLinkLabelTip` and `statusSortLabelTip` returned zero tooltips from `#table`).
- Proposed change: Call `attachLabelTooltips(root, { selector: 'a.table__help, .table__sort--beside' })` inside `attachTable` and clean it up in `destroy()` (or reuse `.icon-button` where semantics match).

### R1-07 (Medium): Load more does not announce loading to screen readers and diverges from the spec's container skeleton
- Observation: Activating `Load more` sets `loadMoreText.textContent = 'Loading more tasks…'` and `aria-busy="true"` on the button, but `[data-table-load-more-text]` lacks `role="status"` (unlike `#wf-table-pager-text` in [ui-wireframes.html](../../../../docs/design/ui-wireframes.html)) and `loadMore()` makes no live-region announcement on load start. Captured live-region announcements during a two-page keyboard run included only `Loaded 6 more tasks.` and `Loaded 3 more tasks.`. In addition, [technical-spec.md](technical-spec.md) specifies `<div class="pager table__load-more" data-table-load-more>`, whereas [table.js](../../../../src/js/table.js) emits `<div class="table__load-more"><nav class="pager">`.
- Evidence: Measured in Playwright keyboard run (`duringLoad1.statusText: "Loading more tasks…"`, `announcements` lacked loading message).
- Proposed change: Announce the loading state politely (either via `role="status"` on `[data-table-load-more-text]` or an `announce(...)` call when loading starts, avoiding duplicate announcements on completion) and align [technical-spec.md](technical-spec.md) and [components.md](../../../../docs/specs/components.md) with the `<div class="table__load-more"><nav class="pager">` skeleton.

### R1-08 (Low): Gallery specimen uses an unstyled bare `<dl>` below Example work logs
- Observation: [visual-style-gallery.html](../../../../src/demo/visual-style-gallery.html) renders `#table-status-help` and `#table-tokens-help` inside a bare `<dl>` with no class (`dt` weight `400`, `dd` browser-default `40 px` left margin). At `320 px` with `200%` text, that fixed `40 px` indent takes `14%` of the `288 px` column width and looks unfinished next to the styled table.
- Evidence: [totals-1280-light-100.png](review-r1-agent/totals-1280-light-100.png), [totals-320-light-200-spacing.png](review-r1-agent/totals-320-light-200-spacing.png).
- Proposed change: Style the `<dl>` with `.list.list--definitions`, `.list__term`, and `.list__value` (plus top margin) so it follows the design system's List component.

### R1-09 (Low): Total card shows hover feedback in card mode, sticky `thead` loses its bottom divider, and `thead` shares `z-index` with total
- Observation: In card mode (`390 px`), hovering `tr.table__total` changes its background from transparent to `rgb(241, 245, 249)` (`--color-surface-hover`), unlike table mode where `.table tr.table__total :is(th, td)` stays `var(--color-surface)`. When scrolled in table mode, `thead th`'s collapsed `1px` bottom border stays at the top of the table and disappears between `thead` and `Total`. Finally, both `thead th` and `[data-table-total] > tr > :is(th, td)` share `z-index: 9`, so DOM order places `Total` above `thead`.
- Evidence: [sticky-scrolled-1280-light.png](review-r1-agent/sticky-scrolled-1280-light.png), [sticky-scrolled-1280-dark.png](review-r1-agent/sticky-scrolled-1280-dark.png), [totals-390-light-100.png](review-r1-agent/totals-390-light-100.png).
- Proposed change: Exclude `.table__total` from `.table tbody tr:is(:hover, .is-hover)` (`:not(.table__total)`), add an inset bottom hairline shadow to sticky `thead th` to match `tr.table__total`'s sticky divider approach, and layer `[data-table-total]` one z-index step below `thead th`.
