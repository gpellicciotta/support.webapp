# T0367 Wireframe Review, Round 1
Agent review of the wireframe proposal at `f22077b`, before the human sees it.

## Verdict
**Reject.**
The wireframe dodges the hard cases: action columns, consumer data types, mobile, and the existing filter toolbar.

Reviewer comment (30 words max):
> Rebuild on `.toolbar`, `.field`, `.empty-state` and `table-state`. Add a non-sortable Actions column, a mid-table numeric column, and consumer-like data. Resolve mobile cards versus scrolling first.

## Scope and Method
- Diff `main...f22077b` touches only `CHANGELOG.md`, `docs/design/ui-wireframes.html` and `docs/index.md`.
- No component code has landed: `src/`, `table-state.js`, the gallery and the guide are unchanged.
- Playwright Chromium opened the wireframe from `file://` at 1280, 390 and 320 px, light and dark.
- It sorted by mouse and by keyboard (Space, Enter, Enter), filtered, emptied, hovered and focused.
- It also checked 200% root font size at 640 px and WCAG 1.4.12 text spacing.
- No console errors, page errors or failed requests occurred. The page never scrolls horizontally.
- Comparison sources:
  - support.webapp gallery `#toolbar` and `#table`, `components.md`, `visual-style-guide.md`.
  - modernize.server `webapp/dom.js` `table()` and `css/app.css` `.table__sort`.
  - plan `views/projects.js`, `work-logs.js`, `sessions.js`, `protocols.js`.
- Screenshots are in [review-wireframe-r1/](review-wireframe-r1/).

## What Works
- Sort buttons are real `<button>` elements inside `th`, with the global focus glow in both themes.
- `aria-sort` sits on the sorted `th` only, and is removed in the default state.
- The cycle is ascending, descending, default, by mouse, Enter and Space.
- Filter and sort survive a reload through the hash; `replaceState` adds no history entries.
- Header buttons are 44 px tall; the focus glow stays clear of the frame borders.

## Findings
| ID     | Severity | Finding                                                         |
|--------|----------|-----------------------------------------------------------------|
| WF-01  | High     | Action column dropped, so "every column sorts" is untested      |
| WF-02  | High     | Filter bypasses `.toolbar`, `.field__label`, `.field__control`  |
| WF-03  | High     | Header alignment hard-coded to the last column                  |
| WF-04  | High     | Mobile layout conflicts with plan's card tables                 |
| WF-05  | Medium   | Example data hides the consumers' sort cases                    |
| WF-06  | Medium   | Result count wording and placement diverge from `table-state`   |
| WF-07  | Medium   | Empty result is a bare sentence under an empty header row       |
| WF-08  | Medium   | Hash keys `filter` and `dir` diverge from `q` and `sort=-key`   |
| WF-09  | Medium   | "Default" means DOM order, not the table's declared default     |
| WF-10  | Medium   | Server paging and Load more are not shown                       |
| WF-11  | Medium   | No sticky header, unlike modernize.server                       |
| WF-12  | Low      | Sort styles are wireframe-only and drift from modernize         |
| WF-13  | Low      | Caption removed; region named by a different `aria-label`       |
| WF-14  | Low      | Review page and proof do not meet the review rules              |

### WF-01: Action column dropped (High)
- Observed: the gallery table this replaces has a `Details` column with a `View Monday` button.
  The wireframe removes it, leaving three data columns ([review-page-1280.png](review-wireframe-r1/review-page-1280.png)).
- Plan's Projects table ends with `Actions` (Rename, Unregister); Sessions ends with `Actions` (View).
- The requirement says every column header sorts. Sorting an Actions column is meaningless.
- The text filter also matches every cell's `textContent`, so "Rename" would match every project row.
- Proposed: keep the `Details` column as a plain, non-sortable `th`.
  Document that action and selection columns opt out of sorting and filtering.
  Filter on declared column keys, not raw cell text.

### WF-02: Filter bypasses the design system (High)
- Observed: `<label class="field">` wraps a bare `<input type="search">`.
  It has no `.field__label`, no `.field__control`, no `.toolbar`, no `role="search"`.
- The input is 21 px tall at every width, below the 44 px target ([wireframe-390-light.png](review-wireframe-r1/wireframe-390-light.png)).
  The gallery toolbar control is 44 px plus ([gallery-toolbar-390-light.png](review-wireframe-r1/gallery-toolbar-390-light.png)).
- No visible clear control. Only Chromium's native search cancel and Escape clear the text.
- Every admin module already uses `search.toolbar` with `q` and a `Clear filters` button.
- Proposed: compose `.toolbar role="search"` with one `.field`, stacked label, and a `Clear filter` button.
  Stacked labels are correct here; the guide rules out `.form--columns` for single-field forms.

### WF-03: Header alignment tied to the last column (High)
- Observed: `th:last-child button { margin-inline-start: auto; }` right-aligns only the last header.
- Plan's Sessions has `Prompts` fifth of six; Work Logs has `Size` fourth of five.
  Their numeric headers would start-align over end-aligned numbers.
- Wrapped header labels center inside the button, because buttons default to `text-align: center`.
  See "Meter location" at 390 px ([wireframe-390-light.png](review-wireframe-r1/wireframe-390-light.png)).
- Proposed: key alignment on `.table__numeric > .table__sort`, as modernize does, and set `text-align: start`.

### WF-04: Mobile layout conflicts with plan (High)
- Observed: the wireframe scrolls the frame sideways.
  The frame overflows by 32 px at 390 and 102 px at 320 px.
  At 320 px the numeric column and its sort button are off-screen ([wireframe-320-dark.png](review-wireframe-r1/wireframe-320-dark.png)).
- Plan's Work Logs and Sessions use `.app__responsive-table`. It turns rows into `data-label` cards below the breakpoint.
  In card mode the header row disappears, and with it every sort button.
- Proposed: show the phone layout the consumers will use.
  Either scroll for all consumers, or cards with a `Sort by` select plus a direction button.
- **[Feedback Needed]** Cards with a sort select, or horizontal scrolling, on phones?

### WF-05: Example data hides the consumer cases (Medium)
- Observed: "Day" sorts by original row index, so ascending equals the default order.
  A reviewer clicking it sees no change except the arrow.
- `parseFloat` works on "18.50 kWh" but not on plan's "1.2 MiB" versus "980 KiB", or on dates.
- No missing values. Plan shows "—" for a missing task; modernize sorts absent values last.
- No link, badge or code cells, which Projects, Logs and Sessions all have.
- Proposed: use placeholder rows shaped like the consumers.
  Include a link name, a status badge, a date, a byte size, a "—" value and an Actions column.
  Show a declared sort key per column, so formatted values sort by raw value.

### WF-06: Result count (Medium)
- Observed: "3 of 3 readings" shows below the table, even with no filter.
  On a long table the count sits far from the filter that changes it.
- `table-state` already formats "Page 1 of 1 · 1–3 of 3 items (filtered from 9)" with pluralization.
- Proposed: put the count in the toolbar row, at its end, as a polite live status.
  Say "3 readings" unfiltered and "2 of 3 readings" filtered, via `table-state`'s `pluralize`.
  On paged tables, let the pager text carry it instead.

### WF-07: Empty filter result (Medium)
- Observed: an empty `tbody` under the header row, then "No matching readings." below the frame.
- The column widths jump when rows vanish; the 390 px overflow drops from 32 px to none ([empty-390-light.png](review-wireframe-r1/empty-390-light.png)).
- The guide says to use `.empty-state` for search results; admin modules say "No changes match these filters."
- Proposed: replace the table with `.empty-state`, title "No readings match", and a `Clear filter` action.

### WF-08: Hash parameter names (Medium)
- Observed: `#readings?filter=kitchen&sort=energy&dir=desc`.
- Every admin module stores text search as `q`.
  modernize.server's server-paged matrix stores `sort=key` and `sort=-key` in one parameter.
- Proposed: `q` for text, and one `sort` parameter with a `-` prefix for descending.

### WF-09: Meaning of "default" (Medium)
- Observed: the third click restores DOM order.
- modernize tables declare an initial sort, such as `sort: ['Programs', 'descending']`.
  For them, "default" must restore that declared sort, not insertion order.
- modernize also starts numeric columns descending; the requirement says ascending first.
- **[Feedback Needed]** Should numeric columns start descending, as in modernize.server?

### WF-10: Paging not shown (Medium)
- The requirement extends `table-state`, which owns paging. Plan's Work Logs loads server pages with a bookmark and `Load more`.
- Client sorting of loaded rows only would mislead there.
- Proposed: show a paged variant with the pager. State that server-paged tables delegate sort and filter, as modernize's `onSort` does.

### WF-11: No sticky header (Medium)
- Observed: `thead th` is `position: static` with a transparent ground.
- modernize.server pins the header row and an optional total row.
- Proposed: decide sticky headers in the wireframe; show a total row only if modernize keeps needing it.

### WF-12: Wireframe-only sort styles (Low)
- Observed: the sort button styles live in the wireframe `<style>`, with `gap: .35rem` and `min-height: 44px` literals.
- The sorted label turns primary and underlines on hover, so it reads as a link.
- The `↕` glyph uses full text color; modernize mutes it and uses `--text-xs`.
- Proposed: draft `.table__sort` from modernize's tokens, so the wireframe shows the real component.

### WF-13: Caption removed (Low)
- Observed: the gallery's `caption` and `aria-labelledby` became `aria-label="Weekly readings"` and `"Readings this week"`.
- Proposed: keep the caption and name the region by it, as the table guide requires.

### WF-14: Review page and proof (Low)
- review.html has one undecidable entry, without finding IDs or severities.
- At 1280 the two iframes sit side by side, so the proposal is off-screen in a 1440 px window ([review-page-1280.png](review-wireframe-r1/review-page-1280.png)).
- Its "current" side is a hand-copied excerpt, not the real gallery at `#table`.
- validation-proof.md lacks the command line and exit code; 320 px and 200% text are untested.
- `docs/index.md` puts the wireframe link before README. It names modernize commit `0f089e1eb`.
  modernize's `.table__sort` CSS changed after that commit (help buttons in headers).
  Name the current commit, `a7023854`, instead.

## Answer to the Worker's Question
- Three sortable data columns: no.
  Keep a non-sortable Actions column, and use consumer-shaped columns with declared sort keys.
- Filter placement: yes, above the table, but as the existing `.toolbar` with a 44 px `.field__control` and `Clear filter`.
- Result count: no. Move it into the toolbar row, reuse `table-state` wording, and use `.empty-state` for no matches.

## Checks Without Findings
- No console errors, failed requests or page-level horizontal scroll at 1280, 390 or 320 px.
- At 200% text and with WCAG text spacing, overflow stays inside the focusable frame.
- The theme switch sets `data-theme`; both themes render the tokens.
- No menus, popovers or tooltips exist in the proposal, so none needed placement checks.
