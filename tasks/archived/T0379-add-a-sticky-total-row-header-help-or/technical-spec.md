## Technical Specifications
We add three consumer features that T0367 deferred (finding N-07): a sticky total row, header help or link beside sort buttons, and Load more paging.
The sources are modernize.server `dom.js` `table()` (`total`, `table__sort--beside`) and `app.css` `.helpbtn`, plus plan's Work Logs Load more.

### Total row
- `options.total` takes a row object keyed like data rows, or `(rows, state) => row | null`.
- The function receives the filtered rows across all loaded rows, so totals follow filters.
- `createTable` renders it as `<tr class="table__total">` inside `<tbody data-table-total>`, before the data `<tbody>`.
- The first cell is `<th scope="row">`; it shows `total[firstKey]` or `options.totalLabel` (`Total`).
- Other cells show `total[column.key]` as text or a node, carry `data-label`, and copy the numeric and nowrap classes.
- Sorting, filtering, paging, and CSV skip the total row.
- The total row hides with the frame when no row matches or the view is not filled.
- In table mode it sticks directly below the sticky header; JS measures the header into `--_table-head-block-size`.
- In card mode it renders as the first card, static, with a strong bottom border.

### Header help or link beside the sort button
- `column.help` (text) adds a `.table__help` icon button, named `Help for {label}`, after the label or sort button.
  It sits at the header cell's end edge, after the label in DOM and Tab order, numeric columns included.
  Hover and focus preview the text in a library tooltip; a click closes the tooltip and opens `p.table__head-help` under the label.
  The button carries `aria-controls` and `aria-expanded`; the sticky total row follows the taller header.
- `column.helpHref` adds a `.table__help` icon link to a help page instead, named `Help for {label}`.
- `column.href` turns the label into a `.table__head-label` link; the sort button stands beside it as `.table__sort--beside`, named `Sort by {label}`.
  In a numeric column the sort button comes first, so the label ends where the numbers end.
  Label links keep a 44 px target and an inset focus glow; icon-only header controls get label tooltips.
- A header with either feature wraps its content in `.table__head`, a flex row; numeric headers end-align it.
- `aria-sort` stays on the `<th>`; the indicator rules use descendant selectors.
- Card mode hides the header, so the first card showing a field carries its column help (review round 3, H3-01).
  The label becomes `[data-table-card-label]`: a help button opens `p.table__card-help` under it, tooltip first.
  A help or label link becomes the label's link; a field the total leaves empty takes its help to the first data card.
  A card title's help opens right under its label, above the title, in layout and DOM order (review round 5, R5-01).
- A non-sortable column declaring `type`, `numeric`, `help`, `helpHref`, or `href` is a data column (review round 5, R5-02).
  Its cells keep `data-label` and card help; only other non-sortable columns take `.table__actions`.

### Load more paging
- `options.onLoadMore` (async, returns `{ rows, hasMore }`) with `options.hasMore` enables Load more.
- Load more ignores `pageSize`; every loaded row shows, and sorting and filtering apply to loaded rows.
- `createTable` adds `<div class="table__load-more" data-table-load-more>` below the table and empty states.
  It holds a `<nav class="pager">` with status text and an end-aligned `Load more` secondary button, then the last-page hint.
- Status text reads `12 sessions loaded` while more exist, and `All 20 sessions loaded` at the end.
- On the last page the button gets `aria-disabled="true"`, stays focusable, and a visible hint reads `This is the last page.`, linked by `aria-describedby`.
- While loading, the button is `aria-disabled` and `aria-busy`, and the status reads and announces `Loading more sessions…`.
- Success appends rows, re-renders, and announces `Loaded 5 more sessions.`; failure announces `Could not load more sessions.` and re-enables the button.
- The toolbar count reads `3 of 12 loaded sessions` while filtering with more to load.
- The controller adds `loadMore()`, `appendRows(rows, { hasMore })`, and `setHasMore(value)`.
- The Load more row hides in empty, loading, and error modes.

### Declared Files
- src/js/table.js
- src/css/components/table.css
- src/css/shell.css
- src/demo/gallery.js
- src/demo/visual-style-gallery.html
- docs/specs/components.md
- docs/specs/visual-style-guide.md
- tests/unit/table.test.js
- tests/e2e/table.spec.js

### Tests
- Unit: `createTable` with `total` renders one `tbody[data-table-total]` row, which sorting, filtering, and `toCsv()` skip; a function total recomputes on filter.
- Unit: a `help` column renders a `Help for {label}` button that toggles `aria-expanded` and opens its tooltip; `helpHref` renders a link.
- Unit: an `href` column renders the label link and a `Sort by {label}` `.table__sort--beside` button that sorts.
- Unit: `onLoadMore` appends rows, updates status text and announcements, and marks the button `aria-disabled` with the last-page hint.
- Unit: a rejected `onLoadMore` announces the failure and keeps the button usable.
- Unit: table.css sticks `.table__total` cells below `--_table-head-block-size` and makes them static in cards.
- Unit: the first card showing each field carries its help button or link beside the label; later cards stay plain.
- Unit: column 0 card help sits right after its label, before the title; non-sortable data columns keep labels and help.
- Integration: at 390 px, `Help for Turns` in the Total card previews a tooltip, then opens inline under the `Turns` label.
- Integration: at 390 px, column 0 help opens under `Task` above the title; non-sortable data cells never overlap row actions.
- Integration: a Playwright gallery test scrolls the totals table and asserts the total row stays below the sticky header; it opens a header help tooltip, follows Load more to the last page, and checks cards at 390 px.

Completion check: `python scripts/devops.py check`

Size estimate: 9 files, 960 lines

Size note: the three features share one table component and one gallery specimen; splitting them would touch the same files three times.

Combined task: the task bundles three table features named in one PLAN line by T0367's N-07 deferral.
