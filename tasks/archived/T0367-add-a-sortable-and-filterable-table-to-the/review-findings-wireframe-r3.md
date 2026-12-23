# T0367 Wireframe Review, Round 3
Agent review of the `#wf-table` wireframe at `6919268`, before the human sees it.

## Verdict
- **Reject** the wireframe at `6919268`.
- Round 3 applies Q1 to Q5 and fixes N-01 to N-15 in substance.
- Two new High findings block approval: zone-less times, and menus that open out of reach.

Reviewer comment (30 words max):
> Show Started as local time with a UTC tooltip. Keep row and screen menus inside the viewport and anchored on scroll. Fix "Sessi/ons" at 200% text.

## Scope and Method
- `git diff main...6919268` touches `CHANGELOG.md`, `docs/design/ui-wireframes.html` and two wireframe tests.
- No library code changed: nothing under `src/`; the `tests/` changes are `tests/e2e/ui-wireframes-table.spec.js` and one assertion in `tests/unit/ui-wireframes.test.js`.
- Playwright Chromium opened the page from `file://`.
  - Widths 1280, 820, 390, 360 and 320 px, light and dark, in all five start states.
  - A width sweep from 1280 to 320 px in 20 px steps, checking word breaks, overlap and page scroll.
  - Normal viewports 1280 by 900, 390 by 844 and 320 by 640 for menu placement.
- It opened the screen menu and the first and last row menus by click, Enter, Space and ArrowDown.
  It also scrolled and resized the page with a menu open.
- It sorted by header click, Enter and Space, toggled Started, used every Sort by option, filtered, and paged both ways.
- WCAG 1.4.12 text spacing and 200% text at 1280, 390 and 320 px; contrast from computed token colors.
- The worker's spec passes: `npx playwright test tests/e2e/ui-wireframes-table.spec.js` gave 50 passed, 50 skipped.
- No console errors, page errors or failed requests anywhere.
- Screenshots and `report.json`: [review-wireframe-r3-agent/](review-wireframe-r3-agent/).

## Shared Page
- The screen lives only in `<section id="wf-table">` and `<style data-screen="wf-table">`.
  - Every selector there starts with `#wf-table`; every id in the section starts with `wf-table`.
  - The script runs in one arrow function and declares no top-level name.
  - Against `main`, the diff only replaces the screen's placeholder and its empty style block.
- The shared Theme control switches the screen in place; the screen has no theme control.
- `git merge-tree` results:
  - `main` (`2b80327`): clean.
  - T0368 (`ed0b998`) and T0369 (`16fef6f`): only `CHANGELOG.md` conflicts; `ui-wireframes.html` merges cleanly.
  - T0370 (`224af22`): `CHANGELOG.md` plus an add/add conflict in `ui-wireframes.html`.
    T0370 predates the T0376 skeleton and conflicts with `main` the same way, so T0367 does not cause it.

## Human Decisions on the Round 2 Questions
- Q1, one Sort by select: **Applied.** Ten options in words, such as "Log size, largest first"; `optgroup` per column above six columns.
- Q2, cards below 48rem, overridable: **Applied.** `data-cards-below="48rem"`; the screen control tries 40rem and 64rem.
- Q3, header sticky to the page: **Applied.** No scroll frame; the header sticks at the page top under `--table-sticky-offset`.
- Q4, two-state default column: **Applied.** Started goes newest, oldest, newest.
- Q5, dates newest first: **Applied.** A first click on Started from another sort gives newest first.

## Round 2 Rejection Points
- Mid-word breaks at 640 to 760 px: **Fixed** at 100% text.
  The sweep finds no broken word from 1280 to 320 px; cards start below 768 px. See X4 for 200% text.
- Actions menu for CSV: **Fixed.** The ⋯ "Session actions" menu holds Refresh and Download CSV; no visible CSV button.
  Its placement fails at the viewport edge and on scroll: see X2 and X3.
- Sort announcement: **Fixed.** Header and Sort by both announce, such as "Sorted by Log size, largest first."

## Round 2 Findings
- N-01: **Fixed** at 100% text; X4 remains at 200%.
- N-02: **Fixed** in content; X2 and X3 cover placement.
- N-03: **Fixed.** View is gone; each row's ⋯ holds Open log, a separator, then Stop or Delete session.
- N-04: **Fixed.** A visually hidden polite status announces each sort.
- N-05: **Fixed.** Paged modes make the pager text the polite status, such as "Page 1 of 2 · 1–5 of 8 sessions (filtered from 12)".
- N-06: **Fixed.** Clear filters shows only with an active filter and rows; on no match only the empty state's button shows.
- N-07: **Fixed** by scope. A Status select is the second filter; total row, header help and Load more moved to T0379.
- N-08: **Fixed.** Loading shows "Loading sessions…"; error shows "Sessions did not load" with Retry.
- N-09: **Fixed.** Row links and sort buttons are 48 px tall; every control is at least 44 px. See X5.
- N-10: **Fixed.** No nested scroll.
- N-11: **Fixed.** Card-mode fields take the full width; Clear filters and the count share a row.
- N-12: **Fixed.** Screen controls sit in a dashed, sunken frame; no page scroll at 320 px with 200% text.
- N-13: **Fixed.** The count uses `margin-inline-start: auto`.
- N-14: **Fixed** by statement in the intro. See X8.
- N-15: **Fixed.** review.html keeps decisions in `localStorage`, has shortcuts, per-row decisions and Markdown export.

## New Findings
| ID | Severity | Finding                                                         |
| :- | :------- | :-------------------------------------------------------------- |
| X1 | High     | Started shows a zone-less time, with no UTC tooltip             |
| X2 | High     | Menus open below the viewport edge, out of pointer reach        |
| X3 | Medium   | Open menus stay put when the page scrolls or resizes            |
| X4 | Medium   | "Sessions" breaks mid-word at 320 px with 200% text             |
| X5 | Low      | In cards, the row link and ⋯ targets overlap the Status line    |
| X6 | Low      | Read-only rows swap the ⋯ menu for a visible Open log button    |
| X7 | Low      | The pager leaves Last alone on a second row at 320 px           |
| X8 | Low      | Server paging sends `offset`, but the intro speaks of bookmarks |
| X9 | Low      | Intro code names break at hyphens                               |

### X1: Zone-less times (High)
- Observed: Started shows `2026-12-22 09:05` from `2026-12-22T09:05`, a value without a zone.
- No cell has a `title` or tooltip; nothing says whether the time is local or UTC.
- The human's rule: local times, with UTC in a tooltip.
- Proposed: store example times in UTC with `Z`, show them in the reader's local zone, and put the UTC time in a tooltip.
  - Keep `<time datetime>` in UTC; document the date column's formatting in the component.

### X2: Menus out of reach at the viewport edge (High)
- Observed: `attachMenu` always places the menu 4 px under its button, with `position: fixed`.
- With the last row near the bottom:
  - 1280 by 900: the row menu spans 894 to 1001 px.
  - 390 by 844: 838 to 945 px ([row-menu-bottom-390-light.png](review-wireframe-r3-agent/row-menu-bottom-390-light.png)).
  - 320 by 640: 634 to 741 px.
- A fixed menu does not move with page scroll, so a pointer user cannot reach Stop or Delete session.
- The screen menu behaves alike when its button sits low.
- Proposed: open the menu above the button when the space below is short, and clamp it inside the viewport.

### X3: Menus detach on scroll and resize (Medium)
- Observed: at 1280 px the screen menu opens at 420 px under its button.
  After a 200 px scroll the button sits at 172 px; the menu stays at 420 px ([screen-menu-scrolled-1280-light.png](review-wireframe-r3-agent/screen-menu-scrolled-1280-light.png)).
- Resizing from 1280 to 900 px leaves the menu 340 px to the right of its button.
- T0369 owns anchored Actions menus, yet T0367 builds its own `attachMenu` and does not need T0369.
- Proposed: reposition on scroll and resize, or close the menu on scroll.
  Then say that T0369's menu replaces `attachMenu` in the app phase, and add T0369 to `needs`.

### X4: Mid-word break at 200% text (Medium)
- Observed: at 320 px with 200% text, the view title breaks as "Sessi/ons" ([text-200-320-bar.png](review-wireframe-r3-agent/text-200-320-bar.png)).
  The title has `overflow-wrap: anywhere` and shrinks to 144 px beside the ⋯ button.
- In cards at 390 and 320 px, session names such as `iris-comet` break at their hyphen.
- Proposed: let the title take the free width and wrap only between words; keep session names unbroken.

### X5: Card targets overlap the next line (Low)
- Observed: the row link reaches 44 px through negative margins, so its box covers the Status line by 4 px.
- The ⋯ button covers it by 2 px.
- The layout rules forbid one border box overlapping another.
- Proposed: give the card title row a 44 px minimum height instead of negative margins.

### X6: Read-only swaps the row control (Low)
- Observed: read-only rows show a visible "Open log" button instead of the ⋯ menu.
- The screen menu keeps Refresh and Download CSV, which read-only also allows.
- The rule asks for visible buttons only where they add a lot of value.
- **[Feedback Needed]** Should one-action rows keep the ⋯ menu, so the layout does not change with permissions?

### X7: Ragged pager on phones (Low)
- Observed: at 320 px, First, Previous and Next fill one row and Last sits alone on the next.
- Proposed: wrap the four buttons as two pairs, or use a two-column grid.

### X8: Offset paging against bookmarks (Low)
- Observed: Server pages log `GET /api/sessions?...&limit=5&offset=0`.
  The intro says server pages restart at page 1 because bookmarks expire.
- plan pages by bookmark (`start-bookmark`, `end-bookmark`).
- Proposed: show a bookmark request, so the example matches its own text and plan's API.

### X9: Intro code breaks at hyphens (Low)
- Observed: `data-cards-below` and `--table-sticky-offset` break at hyphens at several widths between 340 and 940 px.
- This is wireframe prose, not the screen.
- Proposed: keep code names unbroken in the intro.

## Checks Without Findings
- Sorting matches the expected order on every column, by click, Enter and Space; Actions has no sort button.
- `aria-sort` sits on exactly one header; focus stays on the header button after sorting.
- The hash keeps `q`, `status` and `sort`; the default sort drops from the hash.
- Escape clears the filter; Clear filters returns focus to the filter input.
- Menus open with Enter, Space and ArrowDown, focusing the first item.
  End moves to the last item; Escape returns focus to the button; Tab closes the menu.
- The destructive row action sits last, after a separator.
- The sticky header stays at the page top while the table scrolls under it.
- No page-level horizontal scroll at any tested width, theme, text spacing or 200% text.
- Contrast: sort indicators 6.9:1 light and 6.3:1 dark, the active ▼ 4.7:1 and 6.5:1.
  Badges are at least 5.0:1; the count 7.2:1 and 7.9:1.
