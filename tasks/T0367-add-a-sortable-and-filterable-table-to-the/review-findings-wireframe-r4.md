# T0367 Wireframe Review, Round 4
Agent review of the `#wf-table` wireframe at `a7003b6`, before the human sees it.

## Verdict
- **Reject** the wireframe at `a7003b6`.
- Round 4 fixes X1 to X9 at 100% text and with WCAG text spacing.
- At 320 px with 200% text, the row menu leaves the viewport, and card links overlap their ⋯ button.
- The screen still runs its own menu copy, which differs from T0369's, and puts the screen menu where T0369's rule does not.

Reviewer comment (30 words max):
> Keep menus and tooltips inside the viewport at 320 px with 200% text; stop card links overlapping ⋯. Reuse T0369's menu behavior exactly, and put screen actions where T0369 says.

## Scope and Method
- `git diff main...a7003b6` touches `CHANGELOG.md`, `docs/design/ui-wireframes.html`, `tests/e2e/ui-wireframes-table.spec.js` and `tests/unit/ui-wireframes.test.js`.
- No library code changed: nothing under `src/`.
- The branch sits on `main` at `eeb3137`; the worktree was left clean.
- Playwright Chromium opened the page from `file://`, in the `America/New_York` zone, so local and UTC times differ.
  - Widths 1280, 390, 360 and 320 px, light and dark, plus all five start states.
  - 200% text at 1280, 390 and 320 px; WCAG 1.4.12 text spacing at 390 and 320 px.
  - A touch context at 390 px tapped a Started time.
- It opened the screen menu, the last row's menu near the viewport bottom, and every Started tooltip by hover, focus and tap.
- It walked menus with ArrowDown, ArrowUp, Home, End, Enter, Tab and Escape, and scrolled and resized with them open.
- It sorted by header and by Sort by, downloaded the CSV, and paged in client and server modes.
- No console errors, page errors or failed requests in any run.
- Scripts, `report.json` and screenshots: [review-wireframe-r4-agent/](review-wireframe-r4-agent/).

## Shared Page
- The screen lives only in `<section id="wf-table">` and `<style data-screen="wf-table">`.
  - All 49 selectors start with `#wf-table`; every id in the section starts with `wf-table`.
  - The script is one arrow function, makes no `document` query, and declares no top-level name.
- The shared Theme control drives the screen; the section has no theme control of its own.
- `git merge-tree` results:
  - `main` (`eeb3137`): clean.
  - T0368 (`f318cac`), T0369 (`55353c5`) and T0370 (`15c5a56`): only `CHANGELOG.md` conflicts.
  - `ui-wireframes.html` and the shared `tests/unit/ui-wireframes.test.js` change merge cleanly; T0369 makes the same test edit.
- A four-way merge of all branches onto `main` renders five drawn screens.
  It has no duplicate ids, no unprefixed ids, no console errors and no page scroll at 1280, 390 and 320 px.

## Human Decisions Q1 to Q5
- Q1, one Sort by select: **kept.** Ten options in words, the default first as "Started, newest first (default)".
- Q2, cards below 48rem, overridable: **kept.** Cards at 390, 360 and 320 px; tables at 1280 px.
- Q3, header sticky to the page: **kept.**
- Q4, two-state default column: **kept.** Started goes newest, then oldest, then newest.
- Q5, dates newest first: **kept.**

## Round 3 Rejection Points
- Started as local time with a UTC tooltip: **fixed.** `<time datetime="2026-12-22T09:05Z">` shows `2026-12-22 04:05`; the tooltip says `2026-12-22 09:05 UTC`.
- Menus inside the viewport and anchored on scroll: **fixed at 100% text**, **open at 200% text**; see Y1.
- "Sessi/ons" at 200% text: **fixed.** The title stays whole at 320 px (256 px wide).
- Open log in the row menu: **fixed.** Read-only rows keep ⋯ with Open log only.

## Round 3 Findings
The round 3 findings list X1 to X9; there is no X10.
The rejection's fourth point, Open log in the row menu, is X6.
- X1: **fixed.** Hover, focus and tap open the tooltip; it stays while the pointer moves onto it; Escape closes it and keeps focus. The CSV keeps UTC. See Y2, Y6 and Y7.
- X2: **fixed at 100% text.** At every width the last row's menu flips above its button (button 790–834, menu 679–786 in an 844 px viewport). See Y1 for 200% text.
- X3: **fixed.** After a 200 px scroll the menu moved with its button (button top 444→244, menu top 492→292). After a resize to 900 px it stayed under the button. See Y4 and Y9.
- X4: **fixed** for the title. Session names and intro code names now break at hyphens; see Y8.
- X5: **fixed** at 100% text and at 390 px with 200% text; **regressed** at 320 px with 200% text; see Y3.
- X6: **fixed.** Read-only row menus hold Open log; the screen menu keeps Refresh and Download CSV.
- X7: **fixed.** The pager wraps as First and Previous, then Next and Last.
- X8: **fixed.** Server pages request `page=next&page-size=5&page-bookmark=amber-falcon`, as `table-state.js` `pageParams` builds it.
- X9: **fixed in substance.** Code names are atomic, but one wider than the line still breaks at a hyphen; see Y8.

## New Findings
| ID  | Severity | Finding                                                                  |
| :-- | :------- | :----------------------------------------------------------------------- |
| Y1  | High     | Row menu leaves the viewport at 320 px with 200% text                    |
| Y2  | Medium   | The UTC tooltip clips its text at 320 px with 200% text                  |
| Y3  | Medium   | Card links overlap their ⋯ button at 320 px with 200% text               |
| Y4  | Medium   | The screen runs its own menu copy, which differs from T0369's            |
| Y5  | Medium   | The screen menu sits in the view bar; T0369's rule puts it in the top bar |
| Y6  | Low      | Two UTC tooltips can show at once                                        |
| Y7  | Low      | Started times are 20 to 24 px tall targets                               |
| Y8  | Low      | Identifiers break at hyphens at 200% text                                |
| Y9  | Low      | An open menu stays on screen after its button scrolls away               |
| Y10 | Low      | The review page does not show round 3 beside round 4                     |
| Y11 | Info     | Disabled First and Previous give no reason                               |
| Y12 | Info     | Page scroll at 320 px with 200% text comes from main's chip combo screen |

### Y1: Row menu leaves the viewport (High)
- Observed: at 320 px with 200% text the row menu is 384 px wide and spans 8 to 392 px.
  "Delete session" is cut at the right edge ([text200-320-row-menu.png](review-wireframe-r4-agent/text200-320-row-menu.png)).
- At 390 px it spans 8 to 392 px, 2 px past the edge.
- Cause: the library `.menu` sets `min-inline-size: var(--width-menu)` (12rem), which beats its `max-inline-size`.
- The human rule: menus open next to their control and stay inside the viewport.
- Proposed: cap the menu width at the viewport minus both edge gaps, and wrap item text between words.
  T0369 owns `menu.css`; T0367 should show the capped width and test it at 320 px with 200% text.

### Y2: Tooltip clips its text (Medium)
- Observed: at 320 px with 200% text the tooltip box is 288 px wide; its text needs 341 px.
  It reads "2026-12-22 09:05 UT" ([text200-320-tooltip.png](review-wireframe-r4-agent/text200-320-tooltip.png)).
- Cause: the screen sets `#wf-table .tooltip { white-space: nowrap; }`.
- Proposed: let the tooltip wrap between words, as the UI guidelines ask, so "UTC" moves to a second line.

### Y3: Card links overlap ⋯ (Medium)
- Observed: at 320 px with 200% text, 10 of 12 card session links overlap their ⋯ button by 3 to 24 px.
- The layout rules forbid one border box overlapping another.
- Proposed: give the link column `minmax(0, 1fr)` with a wrapping link, so the link ends before the button.

### Y4: Local menu copy (Medium)
- Observed: T0367 now needs T0369, but the screen still draws menus with its own `attachMenu`, `placeUnder` and `follow`.
- It differs from T0369's drawn menu:
  - It keeps 8 px from the viewport edge; T0369 keeps 4 px.
  - When neither side fits, it clamps; T0369 scrolls the menu on the roomier side.
  - It lacks type-ahead and disabled items with reasons.
  - Clicking ⋯ while its menu is open closes and reopens it, since `toggle` fires after `click`. T0369's ⋯ closes it.
- The wireframe page forbids sharing code between screen scripts, so a literal reuse is not possible today.
- Proposed: copy T0369's `place()` and `attach()` unchanged, name `#wf-actions-menu` as their source, and test that ⋯ toggles.
  The intro already says T0369's menu replaces this sketch in the app.

### Y5: Screen menu placement (Medium)
- Observed: Refresh and Download CSV sit in a ⋯ "Session actions" button beside the Sessions title.
- T0369's style guide says each screen's Actions menu is a ⋯ button in the top bar, before the account menu.
- T0369's own Sessions screen shows "No actions in this view" in its top-bar menu.
- So the page shows two answers for where plan's Sessions puts Refresh and Download CSV.
- **[Feedback Needed]** Should a table own a view-level ⋯ menu, or register its actions in the top bar's Actions menu?
  - Recommended: register them in the top bar's menu, and keep only the row menus in the table.
  - If a screen can hold two tables, T0369's guide should define a per-view menu instead.

### Y6: Two tooltips at once (Low)
- Observed: with one Started time focused, hovering another opens a second tooltip.
- T0369's drawing closes the first, "one tooltip at a time".
- Proposed: show one tooltip at a time.

### Y7: Small time targets (Low)
- Observed: each Started time is a tab stop 20 px tall in the table and 24 px tall in cards.
- A tap at 390 px focuses it and shows the tooltip; a tap elsewhere closes it.
- The human's 44 px rule now applies, since the time is a target.
- Proposed: give the time a transparent 44 px hit area in cards, without changing the row height.

### Y8: Identifier breaks (Low)
- Observed: at 320 and 390 px with 200% text, every session name breaks at its hyphen, such as "iris-/comet".
  `data-cards-below` and `--table-sticky-offset` break at hyphens in the intro.
- The worker chose hyphen breaks on purpose; the human rule says no mid-word breaks.
- **[Feedback Needed]** Does a break at a hyphen inside an identifier count as a mid-word break?

### Y9: Menu outlives its button (Low)
- Observed: after scrolling the open last-row menu's button to 910–954 px in an 844 px viewport, the menu stays clamped at 729–836 px.
- Proposed: close the menu when its button leaves the viewport, or let it leave with the button.

### Y10: Review page comparison (Low)
- Observed: `review.html` sets the round 2 gallery captures beside the live round 4 screen.
- The UI guidelines ask for the old wireframe screen beside the new one for a wireframe change.
- Proposed: add the round 3 screen, live, beside round 4.

### Y11: Pager reasons (Info)
- First and Previous are natively disabled on page 1 without a reason. The state is self-evident; no change needed.

### Y12: Chip combo scroll (Info)
- At 320 px with 200% text the page scrolls 17 px sideways.
- The cause is `#wf-chip-combo`'s chip remove buttons, which reach 337 px on `main` too. T0367 does not cause it.
- Proposed: queue a separate fix for the chip combo screen on `main`.

## Worker Question Q6
Q6 asks whether each Started time should stay a tab stop, so keyboard users can open its UTC tooltip.

### What it means
- The UTC time lives only in a tooltip, by the human's rule.
- WCAG 2.1.1 and 1.4.13 require content shown on hover to be reachable by keyboard too.
- A non-focusable time would expose UTC to screen readers through `aria-describedby`, but not to sighted keyboard users.
- The cost: one more tab stop per row. A 12-row table now has 36 stops: link, time and ⋯ per row.

### Recommendation
- **Accept "Keep"**, with three conditions:
  - Use one shared pattern with T0369, which also makes every time a tab stop: `<time datetime>` plus the library's `attachTooltip`.
  - Show one tooltip at a time (Y6), and wrap its text (Y2).
  - Give the time a 44 px hit area on touch layouts (Y7).
- Rejected alternative: hover only. It hides UTC from sighted keyboard users.
- Rejected alternative for now: roving focus across cells. It removes the extra stops, but it is a grid pattern this task does not need.

## Checks Without Findings
- Sort order matches every column by header click, Enter and Sort by; Log size sorts largest first; the hash keeps `sort=-size`.
- A non-default column goes first, other, then default: Session ascending, descending, then Started descending.
- Sort announcements read "Sorted by Log size, largest first."
- Menus open by click, Enter and ArrowDown, focusing the first item; ArrowDown, ArrowUp, Home and End move; Escape returns focus; Tab closes.
- The destructive row item sits last, after a separator, at 5.96:1 light and 7.89:1 dark.
- Menu items are 44 px tall; every other control is at least 44 by 44 px, except the times (Y7).
- No overlap, clipped text, mid-word break or page scroll at 1280, 390, 360 and 320 px in either theme, outside the 200% cases above.
- WCAG text spacing at 390 and 320 px: no overlap, no clipped text, no break.
- Contrast: count 7.24:1 light and 7.87:1 dark; tooltip text 20.17:1 and 17.06:1; badges at least 5.96:1.
- Empty, loading, error and read-only start states render without page scroll or breaks.
- `review.html` loads its live frame and every linked screenshot, with no errors.
