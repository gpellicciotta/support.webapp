---
task: T0367
round: 6
verdict: rejected
reviewer: '@gpellicciotta'
---
# T0367 Wireframe Review, Round 6 (Agent)
**TL;DR: Reject.** Z1 to Z15 hold except Z5, but three Medium findings remain: Retry focus, a clipped select, and the Actions menu rule.

Agent review of the `#wf-table` wireframe at `88486a6`, before the human sees it.

## Verdict
- **Reject** the wireframe at `88486a6`.
- 137 sweep renders pass the repo's `midWordBreaks` and `escapingText` probes, with zero page scroll and zero console errors.
- Three Medium findings remain:
  - Retry in the error state drops keyboard focus to `body` (R6-01).
  - The Z5 fix stops page scroll, but now clips the "Cards below" select's chosen text (R6-02).
  - The visible filters and Clear filters skip the Actions menu rule without a stated reason (R6-03).
- Nine Low findings follow; none blocks on its own.

## Scope and Method
- `git diff main...HEAD` touches `CHANGELOG.md`, `docs/design/ui-wireframes.html` and `tests/e2e/ui-wireframes-table.spec.js`. Nothing under `src/` changed.
- The branch sits on `main` at `7b84626` (see R6-08).
- The task folder has no `technical-spec.md`; this review read the task file, `validation-proof.md`, `review.html` and every earlier findings file.
- Playwright Chromium, zone `America/New_York`, so local and UTC times differ.
  - The wireframe page loads from `file://`, as `scripts/serve.mjs` serves only `src/`.
  - The gallery loaded from `node scripts/serve.mjs --port 53795` (PID 762287, HTTP 200), stopped with `processes kill 762287 --yes`.
- Sweep: 1280, 390 and 320 px, light and dark, all five start states, at 100%, 200%, and 200% text plus WCAG 1.4.12 spacing.
  - That is 90 renders, plus client and server paging at three widths and modes (18).
  - Plus "Cards below" 40, 48 and 64rem at 640 to 1440 px (27), and 1440 px at 200% text with 40rem (2).
  - Each render ran `midWordBreaks`, `escapingText`, overlap, clipping, viewport, page-scroll and target-size probes.
- Overlays: top-bar Actions, account menu, first and last row menus, hover and focus tooltips, Status and Sort by pickers.
  They ran at every width, theme and text mode (18 contexts).
- Extras: label tooltips, Download CSV toasts in all-rows and server paging, the sticky header, and Retry, at 1280, 390 and 320 px.
- Keyboard: a full Tab walk at 1280 and 390 px, header sort by Enter and Space, Sort by, menu keys, Clear filters.
- Scripts, JSON results and screenshots: [review-wireframe-r6-agent/](review-wireframe-r6-agent/), scripts in [scripts/](review-wireframe-r6-agent/scripts/).

## Required Spec Run
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --output /tmp/claude-t0367-r6-pw`
Exit code: 0.

```text
  ✓  72 [mobile-dark] › tests/e2e/ui-wireframes.spec.js:194:1 › reloads into the chosen start state and keeps the screen anchor (518ms)
  ✓  73 [mobile-dark] › tests/e2e/ui-wireframes.spec.js:210:1 › scopes the shared screen helpers to one section (186ms)
  ✓  71 [mobile-dark] › tests/e2e/ui-wireframes.spec.js:132:5 › wraps every screen's text only between words at 320 px with 200% text and text spacing (790ms)
  ✓  74 [mobile-dark] › tests/e2e/ui-wireframes.spec.js:252:1 › draws the Actions menu more icon as vertical dots matching icon-more (203ms)
  ✓  75 [mobile-dark] › tests/e2e/ui-wireframes.spec.js:151:9 › keeps every screen's text inside its boxes at 390 px with 200% text (766ms)
  ✓  76 [mobile-dark] › tests/e2e/ui-wireframes.spec.js:276:1 › offers no Refresh item in any Actions menu on the page (8.0s)

  76 passed (49.2s)
```

Also run: `npx playwright test tests/e2e/ui-wireframes-table.spec.js --project desktop-light --reporter=line`.
Exit code: 0, 40 passed (9.1s). No spec covers focus after Retry (R6-01).

## Human Decisions
- Q1, one Sort by select in words: **kept.** At 320 px with 200% text and spacing, the chosen option wraps to 226 px tall.
- Q2, cards below 48rem, overridable: **kept**, and now also on overflow (Z2).
- Q3, header sticky to the page: **kept.** The header sticks at 0 px with an opaque ground.
- Q4, two-state default column: **kept.** Log size by Enter, Space, Enter: largest, smallest, then Started newest first.
- Q5, dates newest first: **kept.**
- Q6, each time one tab stop: **kept.** 48 Tab stops at 1280 px, 44 at 390 px; link, time, then ⋯ per row.
- Z4, no manual Refresh: **applied.** The menu holds Download CSV only.
- Y8, hyphen wraps only: **applied.** `midWordBreaks` finds none in 137 renders.

## Round 5 Findings and Review Entries
| ID  | Status  | Measurement                                                                                                   |
| :-- | :------ | :------------------------------------------------------------------------------------------------------------ |
| Z1  | Fixed   | Pagers wrap inside 254 px at 320 px with 200% text and spacing, in client and server paging.                  |
| Z2  | Fixed   | 700 px at 40rem and 1440 px at 200% text, spacing and 40rem switch to cards; frame scroll equals client.      |
| Z3  | Done    | "Preparing sessions.csv, page 2 of 3…", busy item "Preparing the file…", then "Downloaded sessions.csv.".     |
| Z4  | Done    | No Refresh item; main's "offers no Refresh item" check passes.                                                |
| Z5  | Partly  | Page scroll is 0 in every render, but the select now clips its text (R6-02).                                  |
| Z6  | Fixed   | The server log line wraps inside its box at 320 px with 200% text and spacing.                                |
| Z7  | Partly  | The branch sits on `7b84626`; the review page and proof still say `9097fab` (R6-08).                          |
| Z8  | Fixed   | The frozen page equals `7283c7c`'s except its CSS path; `src/` CSS is unchanged since `7283c7c`.              |
| Z9  | Done    | Library `.table thead` already paints `--color-surface-sunken`, so the sticky cells match the gallery.        |
| Z10 | Fixed   | The UTC tooltip computes `white-space: normal` inside `td.table__nowrap`.                                     |
| Z11 | Fixed   | Status at 1280 px computes `appearance: none`, as the gallery; `base-select` applies only in card mode.       |
| Z12 | Fixed   | "Sessions" stays whole at 320 px with 200% text and spacing.                                                  |
| Z13 | Done    | No native `title`; label tooltips show on hover and focus, but deviate from the library (R6-04).              |
| Z14 | Fixed   | No placeholder; the label "Filter sessions" names the field.                                                  |
| Z15 | Done    | The bar reads "Example app"; the intro calls the rows generic example data.                                   |

Z3 copies T0369's `toast()`, `download()` and `downloadItem()`; `place()` and `downloadItem()` are verbatim.
The failure toast "Could not download…" with Try again is code only: the screen has no Fail control, unlike T0369's.

## New Findings
| ID    | Severity | Finding                                                                 |
| :---- | :------- | :---------------------------------------------------------------------- |
| R6-01 | Medium   | Retry drops keyboard focus to `body`                                    |
| R6-02 | Medium   | The "Cards below" select clips its chosen text at 320 px                |
| R6-03 | Medium   | Filters and Clear filters skip the Actions menu rule                    |
| R6-04 | Low      | Label tooltips end-align instead of centering, unlike `placeLabel`      |
| R6-05 | Low      | Started sits 12 px below the row's text at 641 to 768 px in table mode  |
| R6-06 | Low      | Table mode squeezes Session narrower than its names                     |
| R6-07 | Low      | The toast region is named "Table notifications"                         |
| R6-08 | Low      | Review page, proof and task log name the wrong base and commit          |
| R6-09 | Low      | `CHANGELOG.md` gains four lines for one screen                          |
| R6-10 | Low      | The pager status breaks "1–5" at its dash                               |
| R6-11 | Low      | The filter's matching rule is invisible on the screen                   |

### R6-01: Retry drops focus (Medium)
- Observed with start state "error" at 390 px: focus Retry, press Enter.
  - The toolbar and 12 rows return, and Retry hides.
  - `document.activeElement` is `body`, so the next Tab starts from the page top.
- Retry also jumps straight to the rows, skipping the "Loading sessions…" status.
- Rules:
  - The style guide's Loading section says "Preserve focus".
  - The Actions menu rule moves focus to `#main` when ⋯ hides, never to `body`.
  - WCAG 2.4.3 Focus Order.
- Proposed:
  - After Retry, focus the view title with `tabindex="-1"`, or the Filter sessions field.
  - Show the loading state between Retry and the rows, as an app would.
  - Assert the focused element after Retry in `ui-wireframes-table.spec.js`.

### R6-02: "Cards below" clips its text (Medium)
- Observed at 320 px with 200% text and spacing: the select reads "48rem (defaul", with the arrow over "t".
  - Its chosen text needs 248 px; its box leaves 249 px inside, before the native arrow takes about 20 px.
  - At 390 px the same text has 268 px, so it fits only just.
- The Z5 fix capped the select at its label's width, which stopped page scroll but squeezed the text.
- The round 6 evidence for Z5 shows the clip: [text-200s-320-title-light.png](review-wireframe-r6/text-200s-320-title-light.png).
- Ours: [z5-controls-320-200s.png](review-wireframe-r6-agent/z5-controls-320-200s.png).
- The repo probes miss it: they measure text against element boxes, not a native select's chosen text.
- Rules: text never escapes its box; truncate only with a visible ellipsis (style guide, Text wrapping); WCAG 1.4.4.
  Round 5 rated the same scaffolding Medium (Z5).
- Proposed:
  - Shorten the options to "40rem", "48rem", "64rem", and name the default in the label: "Cards below (default 48rem)".
  - Or let the scaffolding selects wrap with `base-select`, as the card-mode selects do.
  - Assert chosen text width plus arrow within the select's inner width at 320 px.

### R6-03: Filters skip the Actions menu rule (Medium)
- The style guide's Actions menu rule, merged in `f5465d9`:
  - "Put every action and view option of the screen in its Actions menu by default."
  - "Keep a control visible only where it adds a lot of value, and state that reason in the screen's spec."
  - "A visible action stays in the Actions menu too, so the menu always lists every action."
- Observed:
  - Filter sessions and Status are view options; both show only in the toolbar, with no stated reason.
  - Clear filters is an action; it shows in the toolbar and empty state, but never in the Actions menu.
  - The menu lists Download CSV only, in every start state and filter state.
- The rule's own exception covers sortable headers and the Sort by select only.
- T0369's screen states its stance in its intro: "Every action stays in its Actions menu".
  The table intro says nothing about its filters.
- Proposed:
  - State in the intro why the filters stay visible: they narrow the rows beside them, as sorting does.
  - Add that exception to the guide's Actions menu rule in phase 2, next to the sortable-headers line.
  - Add Clear filters to the Actions menu while a filter is active.
- **[Feedback Needed]** Should the Status filter also appear in the Actions menu, as `menuitemradio` items?
  - Recommended: no; the stated exception covers it, and a second copy of one filter adds noise.

### R6-04: Label tooltips end-align (Low)
- Library `placeLabel` centers the tooltip under its control ([tooltip.js](../../work/T0367-add-a-sortable-and-filterable-table-to-the/src/js/tooltip.js), line 217).
  The wireframe calls `place()` with end alignment instead.
- At 1280 px: the top-bar ⋯ centers at 1137 px, its tooltip at 1122 px.
  The row ⋯ centers at 1097 px, "Actions for iris-comet" at 1036 px.
  See [label-row-1280-100.png](review-wireframe-r6-agent/label-row-1280-100.png).
- The wireframe tooltip lacks the library's `role="tooltip"`.
- The account button gets a label tooltip, but `attachLabelTooltips` names only `.icon-button` by default.
  `attachAccountMenu` sets `title` to the name ([account-menu.js](../../work/T0367-add-a-sortable-and-filterable-table-to-the/src/js/account-menu.js), line 64).
  The guide's Account menu section says "The button's `title` and accessible name carry the user name".
- Proposed: center the label tooltip as `placeLabel` does, add `role="tooltip"`.
  Name in the intro how the app reaches the account button: a `selector` option, or the account menu's `title`.

### R6-05: Started sits low in table mode (Low)
- Observed at 767 px with "Cards below 40rem": the table stays in table mode.
  The first row's text lines end at 1103 px, but its Started time ends at 1115 px.
  See [started-offset-767-cards40.png](review-wireframe-r6-agent/started-offset-767-cards40.png).
- Cause: `@media (max-width: 48rem)` makes every time a 44 px `inline-flex` box with `vertical-align: middle`.
  It applies by viewport, even in table mode.
- Q6 asks for 44 px times on phones; card mode already has its own rule.
- Proposed: reach 44 px through padding and a negative margin, as the row links do, so the text keeps the row's line.

### R6-06: Session squeezed in table mode (Low)
- Observed at 767 px with 40rem, and at 1440 px with 200% text and 40rem: the table fits its frame.
  So it stays in table mode, but Session wraps every name at its hyphen, as "granite-/owl".
  Each name is wider than its column, while Started keeps spare room.
  See [z2-cards40-767-100.png](review-wireframe-r6-agent/z2-cards40-767-100.png) and [z2-cards40-1440-200.png](review-wireframe-r6-agent/z2-cards40-1440-200.png).
- Y8 accepts hyphen wraps, so this is no rule break.
  The guide still says a layout gives each text box room for its words.
- Proposed: give the row header `min-inline-size: max-content` for identifier columns.
  The overflow check then switches to cards before names wrap.

### R6-07: Toast region name (Low)
- The guide: place one `.toast-region` with `aria-label="Notifications"`. T0369's region uses that name.
- The table's region reads "Table notifications".
- At 320 px with 200% text and spacing, a toast spans 32 to 301 px in a region of 32 to 288 px.
  The whole file name "sessions.csv." cannot wrap; T0369's toasts share this library behavior.
  See [toast-server-320-200s.png](review-wireframe-r6-agent/toast-server-320-200s.png).
- Proposed: name the region "Notifications"; leave the width to the library.

### R6-08: Base and commit drift (Low)
- `review.html` and `validation-proof.md` say the branch is rebased onto `main` (`9097fab`).
  It sits on `7b84626`, today's `main`.
- The task log and its suspension note ask to approve commit `a4a16196`.
  `git branch -a --contains a4a16196` returns nothing; the branch head is `88486a6`.
- `a4a16196` and `88486a6` differ only by `7b84626`'s changes, so `#wf-table` is the same.
- `7b84626` changed no `src/` file, so the gallery captures "at `9097fab`" still match.
- The task log claims 2,963 fast tests; the proof's pasted output says 2895.
- Proposed: name `7b84626` and `88486a6` in the review page, proof and task log, and fix the test count.

### R6-09: Four changelog lines (Low)
- The branch adds four "Docs: Added a sortable and filterable table screen…" lines to v0.7.0-pre, one per round.
- Proposed: keep one line that describes the round 6 screen.

### R6-10: "1–/5" in the pager (Low)
- At 320 px with 200% text and spacing, client paging reads "Page 1 of 3 · 1–" then "5 of 12 sessions".
  See [z1-pager-client-320-200s.png](review-wireframe-r6-agent/z1-pager-client-320-200s.png).
- The range fits its line whole; the browser breaks after the en dash.
- Proposed: keep each range whole with a `white-space: nowrap` span.

### R6-11: Hidden filter rule (Low)
- Only the intro says the filter matches Session, Status and Task, and that every word must match.
- On the screen, nothing tells a reader that "T0012" or "fail" works.
- T0390's field help toggle on `main` fits this: a short hint or a help toggle on "Filter sessions".
- Proposed: add a field hint, such as "Matches session, status, or task".

## Checks Without Findings
- No mid-word break, escaping text, overlap, clipped box or page scroll in 137 renders, apart from R6-02 and R6-06.
- Menus open 4 px below their button, or flip 4 px above, inside the viewport at every width, theme and text mode.
  At 320 px with 200% text they clamp to 4–292 px.
- Tooltips open 4 px below their time; one shows at a time; Escape closes it and focus stays.
- With a menu open, a 120 px scroll moves it with its button, as T0369 does, even when that takes it off screen.
- Every menu opens on its first item by click, Enter or Space, and on its last by ArrowUp.
  End, type-ahead, Escape and Tab work; Escape returns focus to ⋯.
- A disabled Download CSV reads "No matching sessions"; Enter keeps the menu open.
- Clear filters shows only while a filter matches rows, and returns focus to the filter.
- Every Tab stop shows the focus glow; menu items use the inset glow, destructive items in danger red.
- Toolbar, fields, buttons, badges, icon buttons, account button, empty state, pager and menus match the gallery's computed styles.
  The differences are the documented sticky ground and card-mode `base-select`. Results: `compare.json`.
- The Status filter takes one value, so a select is right; the chip combo is for several values.
- `review.html` loads both live rounds and the gallery captures, with no errors; every evidence link resolves.
- Contrast was not re-measured; round 6 changed no colors.

## Screenshots
- Findings: [z5-controls-320-200s.png](review-wireframe-r6-agent/z5-controls-320-200s.png), [started-offset-767-cards40.png](review-wireframe-r6-agent/started-offset-767-cards40.png), [label-screen-1280-100.png](review-wireframe-r6-agent/label-screen-1280-100.png), [toast-server-320-200s.png](review-wireframe-r6-agent/toast-server-320-200s.png).
- Round 5 fixes: [z1-pager-server-320-200s.png](review-wireframe-r6-agent/z1-pager-server-320-200s.png), [z2-cards40-700-100.png](review-wireframe-r6-agent/z2-cards40-700-100.png), [z2-cards40-1440-200s.png](review-wireframe-r6-agent/z2-cards40-1440-200s.png), [z6-log-server-320-200s.png](review-wireframe-r6-agent/z6-log-server-320-200s.png), [z12-title-320-200s.png](review-wireframe-r6-agent/z12-title-320-200s.png), [z14-toolbar-390-200.png](review-wireframe-r6-agent/z14-toolbar-390-200.png).
- Screen: [table-1280-light-100.png](review-wireframe-r6-agent/table-1280-light-100.png), [table-1280-dark-100.png](review-wireframe-r6-agent/table-1280-dark-100.png), [cards-390-light-100.png](review-wireframe-r6-agent/cards-390-light-100.png), [cards-320-dark-200s.png](review-wireframe-r6-agent/cards-320-dark-200s.png), [sticky-menu-1280-light.png](review-wireframe-r6-agent/sticky-menu-1280-light.png).
- Overlays per width, theme and text mode: `ov-screen-menu-*`, `ov-account-menu-*`, `ov-row-menu-first-*`, `ov-row-menu-last-*`, `ov-tooltip-*`, `ov-picker-*`.
- Sweep per start state, width, theme and text mode: `sweep-*`. Toasts: `toast-*`. Label tooltips: `label-*`.
