# T0367 Wireframe Review, Round 2
Agent review of the `#wf-table` wireframe at `0d45b94`, before the human sees it.

## Verdict
**Reject.**
Round 2 fixes all 14 round 1 findings in substance. Two new High findings block approval: mid-word breaks and unplaced actions.

Reviewer comment (30 words max):
> Fix mid-word breaks between 640 and 760 px, show CSV and row actions in Actions menus, announce sorts, hide idle Clear filter, and make review decisions persist.

## Scope and Method
- Diff `main...0d45b94` touches `CHANGELOG.md`, `docs/design/ui-wireframes.html`, and two wireframe tests.
- No library code landed: `src/`, `table-state.js`, the gallery and the guide are unchanged.
  The only `tests/` changes are `tests/e2e/ui-wireframes-table.spec.js` and one assertion in `tests/unit/ui-wireframes.test.js`.
- The task folder has no `technical-spec.md`; the task file's Requirements and Verification serve instead.
- Playwright Chromium opened the page from `file://` at 1280, 1024, 768, 700, 640, 390 and 320 px, light and dark.
- It sorted every column by click, Enter and Space, and every Sort by option at 390 and 320 px.
- It filtered, cleared by both buttons and Escape, reloaded, and opened shared links with a hash query.
- It also checked long values, 108 extra rows, paging variants, all five start states, 200% text and WCAG 1.4.12 spacing.
- No console errors, page errors or failed requests occurred anywhere.
- The worker's specs pass again: 58 Playwright checks passed, 26 skipped; 14 Vitest tests passed.
- Screenshots are in [review-wireframe-r2/](review-wireframe-r2/), prefixed `agent-`.

## Shared Skeleton (T0376)
- The screen lives in `<section id="wf-table">` and its `<style data-screen="wf-table">` block only.
- Every rule in that block starts with `#wf-table`; every id in the section starts with `wf-table`.
- The page defines no new global name compared with main; only main's `wireframe` exists.
- The shared Theme control switches the screen in place; no screen-level theme control exists.
- `git merge-tree` results:
  - `main`: clean.
  - T0368 (`3252299`): only `CHANGELOG.md` conflicts; `ui-wireframes.html` merges cleanly.
  - T0369 (`73071b5`) and T0370 (`224af22`): `CHANGELOG.md` plus an add/add conflict in `ui-wireframes.html`.
    Both branches predate T0376 and conflict with `main` alike, so T0367 does not cause it.

## Round 1 Findings
| ID    | Status | Evidence                                                                                      |
|-------|--------|-----------------------------------------------------------------------------------------------|
| WF-01 | Fixed  | Actions column has no sort button; filtering "view" finds 0 rows.                             |
| WF-02 | Fixed  | `.toolbar role="search"`, stacked `.field`, 44 px input and Clear filter. See N-06.           |
| WF-03 | Fixed  | Log size label ends at x=920, where every size value ends; Session label and cells start at 73. |
| WF-04 | Fixed  | Cards with Sort by at 390 and 320 px, no sideways scroll. The breakpoint fails: see N-01.     |
| WF-05 | Fixed  | Link, badge, date, byte sizes, "—" last in both directions. Consumer gaps remain: see N-07.   |
| WF-06 | Partly | Unpaged count is a polite status. Paged modes hide it and announce nothing: see N-05.         |
| WF-07 | Fixed  | No match swaps the table for `.empty-state` with Clear filter; focus returns to the input.   |
| WF-08 | Fixed  | `#wf-table?q=fail&sort=-size` restores on reload and on a fresh shared link.                  |
| WF-09 | Fixed  | Third click restores Started, newest first; the hash drops the default sort.                 |
| WF-10 | Fixed  | Client and server pagers shown. Plan's Load more is not; see N-07.                            |
| WF-11 | Fixed  | Header sticks at the frame top while the frame scrolls. The bounded frame raises Q3.          |
| WF-12 | Fixed  | Token-only `.table__sort`, muted ↕, primary ▲▼, empty alt text, hover ground.                  |
| WF-13 | Fixed  | Caption "Example agent sessions" names the region.                                            |
| WF-14 | Open   | Proof is complete now, but review.html misses three review-page rules: see N-15.              |

## New Findings
| ID   | Severity | Finding                                                                 |
|------|----------|-------------------------------------------------------------------------|
| N-01 | High     | Words break mid-word between about 640 and 760 px                       |
| N-02 | High     | Download CSV and screen actions have no place in the wireframe          |
| N-03 | Medium   | Every row shows a View button that duplicates the row link              |
| N-04 | Medium   | Header sorts are not announced                                          |
| N-05 | Medium   | Paged modes hide the live count                                         |
| N-06 | Medium   | Clear filter stays visible and enabled with no filter                   |
| N-07 | Medium   | Consumer features missing: total row, header help, multi-field filters |
| N-08 | Medium   | No loading or error state                                               |
| N-09 | Medium   | Row links are 20 to 24 px tall                                          |
| N-10 | Low      | Default example already scrolls inside a nested frame on desktop        |
| N-11 | Low      | Phone toolbar is ragged and orphans the count                           |
| N-12 | Low      | Screen controls look like screen content; 320 px with 200% text scrolls |
| N-13 | Low      | Count uses a physical margin                                            |
| N-14 | Low      | Server paging drops `page` from the hash                                |
| N-15 | Medium   | review.html loses decisions and lacks shortcuts and per-finding verdicts |

### N-01: Mid-word breaks in the table band (High)
- Observed: at 700 px the table view is 668 px, above the 40rem card switch.
  Six columns squeeze: "Completed" breaks as "Complet/ed", "approval" as "approva/l" ([agent-width-700.png](review-wireframe-r2/agent-width-700.png), [agent-long-values-700-crop.png](review-wireframe-r2/agent-long-values-700-crop.png)).
- Dates break at the hyphen ("2026-12-/22"); session names stack over two lines.
- 768 px (736 px view) shows no breaks; 640 px already shows cards.
- Proposed: raise the default switch to 48rem and let each table set its own.
  Keep badges and short dates on one line, as modernize's `nowrap` and `unbroken` columns do.

### N-02: Download CSV and screen actions unplaced (High)
- modernize's `table()` builds a visible `Download CSV` button in the table bar.
  Views hold 113 `table(` calls; only 34 pass `hideCsv: true`.
- The human rule puts Download CSV in the screen's Actions menu, never as a default visible button.
- The wireframe shows neither a CSV action nor an Actions menu, so adopters will keep the visible button.
- Proposed: show the screen's ⋯ Actions menu, anchored under its button, holding `Download CSV`.
  Have the table expose a CSV action for the menu, not a button. Link T0369 for the menu.

### N-03: View button duplicates the row link (Medium)
- Observed: each row has a `iris-comet` link and a `View iris-comet` button to near-identical targets.
- In cards the button adds a 44 px row to every card; 12 cards take 2,800 px at 390 px.
- plan's Projects rows hold two actions (Rename, Unregister); the wireframe shows no multi-action row.
- Proposed: drop View where the name link opens the row.
  Show a row ⋯ menu for rows with two or more actions, with the destructive one last.

### N-04: Header sorts are not announced (Medium)
- Observed: clicking or pressing Enter on a header changes `aria-sort` and the order only.
  No live region changes ([agent-focus-size-header.png](review-wireframe-r2/agent-focus-size-header.png)).
- The Sort by select announces "Sorted by Log size, smallest first." through the wireframe's own log, not the component.
- Proposed: the component announces "Sorted by {{column}}, {{direction}}" in its polite status for both paths.

### N-05: Paged modes hide the live count (Medium)
- Observed: in Client and Server pages, `#wf-table-count` is hidden; the pager text is not live.
  Typing "completed" changes the rows silently.
- Proposed: keep one polite status in every mode, or make the pager text the live region.

### N-06: Clear filter shown with nothing to clear (Medium)
- Observed: the toolbar `Clear filter` is visible and enabled on load, with an empty filter.
- On no match, three clear controls show at once: the native ✕, the toolbar button and the empty-state button ([agent-no-match-390-light.png](review-wireframe-r2/agent-no-match-390-light.png)).
  Two share the name "Clear filter".
- The rule allows visible buttons only where they add a lot of value.
- Proposed: show the toolbar Clear filter only while a filter is active, and hide it on no match.
  The active text stays visible in the field, so the filter state stays visible and clearable.

### N-07: Consumer features missing (Medium)
- modernize: 9 views pass a `total` row that sticks under the header; its card form is undefined.
- modernize: headers with a link or help button use `table__sort--beside`; not shown.
- modernize: filters are multi-field forms with an "Active filters" chip bar and Clear all.
- plan Work Logs: kind select, task field and archived checkbox, then bookmark paging with `Load more`.
- plan Projects: a long `code` Path column; Protocols has no table yet.
- Proposed: add a total row and a second filter field with "Clear filters" to the example.
  Otherwise record each gap as out of scope, with a follow-up task.

### N-08: No loading or error state (Medium)
- Observed: `start=loading`, `error` and `readonly` show the filled table with a log line.
- plan loads every table asynchronously; a first load and a failed load are main states.
- Proposed: show a first-load placeholder and an error with Retry, or name T0370 as their owner.

### N-09: Row links below 44 px (Medium)
- Observed: the session link is 81 by 20 px at 1280 px and 95 by 24 px in cards.
- Proposed: give the row link a 44 px block size, or make the whole card title row the target.

### N-10: Nested scroll on desktop (Low)
- Observed: at 1280 by 900 px the 12 example rows need 924 px in a 512 px frame.
  Half the rows sit behind an inner scrollbar; the mouse wheel scrolls the frame, not the page.
- See Q3.

### N-11: Ragged phone toolbar (Low)
- Observed: at 390 px the filter is 274 px wide and Sort by 261 px, in a 358 px column.
  At 320 px the count sits alone on a fourth row, end-aligned ([agent-toolbar-cards-320-dark.png](review-wireframe-r2/agent-toolbar-cards-320-dark.png)).
- Proposed: full-width fields in card mode, with the count on the Clear filter row.

### N-12: Screen controls and 200% text (Low)
- The Paging control sits right above the toolbar without dashed chrome, so it reads as part of the table.
- At 320 px with 200% text and WCAG spacing, the page scrolls to 382 px.
  The intro's code paths and the Paging label do not wrap. The label style comes from T0376.
- Proposed: frame the screen's control bar like the page chrome, and let its labels wrap.

### N-13: Physical margin (Low)
- `.table-view__count` uses `margin: 0 0 0 auto`. Use `margin-inline-start: auto` for right-to-left text.

### N-14: Server page not in the hash (Low)
- Server paging always writes `#wf-table`, so a reload returns to page 1.
- Proposed: state that bookmark paging restarts on reload, or keep the bookmark in the hash.

### N-15: Review page rules (Medium)
- Decisions reset to Pending on reload; nothing is kept between visits.
- No keyboard shortcuts step or decide.
- The 14 round 1 rows cannot be marked Accept, Change, Drop or Discuss; only the five questions can.
- The 320 px option shows the 390 px gallery capture without saying so.
- Proposed: store decisions in `localStorage`, add `j`, `k`, `a`, `c`, `d`, `?` shortcuts, and a decision per row.

## Recommendations on the Five Questions
- **Q1, one Sort by select: Accept.**
  One control replaces two and states direction in words, such as "largest first".
  It needs no separate direction state to announce. Ten options for five columns stay scannable.
  For tables with more than six sortable columns, group options with one `optgroup` per column.
- **Q2, cards below 40rem: Change to 48rem, overridable per table.**
  N-01 measured mid-word breaks at a 668 px view and none at 736 px.
  Six columns need about 46rem; modernize tables with seven or more need a higher value.
- **Q3, sticky header in a 32rem frame: Keep sticky, drop the 32rem bound.**
  The bound already hides half of 12 rows on desktop and traps the wheel.
  Once cards take over before overflow, the frame needs no scroll in table mode.
  Then the header can stick to the page under the top bar.
  If a bound stays, use modernize's 70vh, so migration keeps its current height.
- **Q4, default column toggles two states: Accept.**
  For the default column, a third "default" state equals one of its two directions, so it adds a dead click.
  Started keeps `aria-sort="descending"` in the default state, which is correct.
- **Q5, dates ascending first: Change to descending first.**
  The table's own default is newest first, and plan's sessions and logs read by recency.
  A first click on Started from another sort now shows the oldest session, which surprises.
  Rule: descending first for numbers, sizes, durations and dates; ascending first for text.

## Checks Without Findings
- Sorting: all five columns match the expected order by click, Enter and Space; Actions has no button.
- Missing values stay last in both directions; ties keep server order.
- `aria-sort` sits on exactly one header, including the default Started.
- Focus stays on the header button after sorting, with the inset glow clear of the frame border.
- Tab order: filter, Clear filter, frame, five sort buttons, then row link and View per row.
- Every Sort by option at 390 and 320 px sorts correctly and writes the matching hash.
- Cards keep table, row, rowheader and cell roles in Chromium; WebKit was not tested.
- No page-level horizontal scroll at 1280, 1024, 768, 700, 640, 390 or 320 px, light or dark.
- 200% text and WCAG spacing at 390 and 1280 px stay inside the viewport.
- 108 extra rows: the header stays pinned at the frame top while the frame scrolls.
- The screen has no menus, popovers or tooltips; the native Sort by select opens in place.
