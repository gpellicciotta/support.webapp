---
task: T0367
round: 5
verdict: rejected
reviewer: '@gpellicciotta'
---
# T0367 Wireframe Review, Round 5 (Agent)
**TL;DR: Reject.** Y1 to Y9 are fixed at the default settings, but the pager and the 40rem table clip text at 200% text.

Agent review of the `#wf-table` wireframe at `7283c7c`, before the human sees it.

## Verdict
- **Reject** the wireframe at `7283c7c`.
- Round 4's Y1 to Y9 hold in every default start state at 1280, 390 and 320 px.
- Two High findings remain:
  - Client and server paging clip the pager's Previous button at 200% text (Z1).
  - The page's own "Cards below 40rem" option clips the Actions column at 700 px (Z2).
- Download CSV skips T0369's merged download toasts (Z3).
- Refresh breaks the style guide's no-manual-Refresh rule (Z4).

## Scope and Method
- `git diff main...HEAD` touches `CHANGELOG.md`, `docs/design/ui-wireframes.html` and `tests/e2e/ui-wireframes-table.spec.js`. Nothing under `src/` changed.
- The branch sits on `aca9e92`; `main` is one commit ahead at `e50b2f2` (see Z7).
- The task folder has no `technical-spec.md`; this review read the task file, `validation-proof.md`, `review.html` and every earlier findings file.
- Playwright 1.65 Chromium, zone `America/New_York`, so local and UTC times differ.
  - The wireframe page loads from `file://`. `scripts/serve.mjs` serves only `src/`, so the page's `../../src` links would not resolve over it.
  - The gallery loaded from `node scripts/serve.mjs --port 34223` (PID 3949746, HTTP 200), stopped with `processes kill 3949746 --yes`.
- Sweep: 1280, 390 and 320 px, light and dark, all five start states, 100%, 200%, and 200% text plus WCAG 1.4.12 spacing; that is 90 renders.
  - Plus client and server paging at all three widths and text modes, and "Cards below" 40, 48 and 64rem at 640 to 1440 px.
  - Each render ran the repo's `midWordBreaks` and `escapingText`, plus overlap, clipping, viewport and page-scroll probes.
- Overlays: the top-bar Actions menu, the account menu, the first and last row menus, hover and focus tooltips, and the Status and Sort by pickers, at every width, theme and text mode.
- Keyboard: a full Tab walk at 1280 and 390 px, header sort by Enter and Space, and the menu keys.
- No console errors, page errors or failed requests in any run.
- Scripts, JSON results and screenshots: [review-wireframe-r5-agent/](review-wireframe-r5-agent/).

## Required Spec Run
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --output /tmp/claude-t0367-r5-pw`
Exit code: 0.

```text
  ✓  72 [mobile-dark] › tests/e2e/ui-wireframes.spec.js:232:1 › draws the Actions menu more icon as vertical dots matching icon-more (261ms)
  ✓  70 [mobile-dark] › tests/e2e/ui-wireframes.spec.js:112:5 › wraps every screen's text only between words at 320 px with 200% text and text spacing (890ms)

  72 passed (34.8s)
```

These probes open only the default start state with all rows; Z1, Z5 and Z6 live in states they never open.

## Human Decisions Q1 to Q6
- Q1, one Sort by select in words: **kept.** Ten options; the chosen option wraps to four lines (226 px tall) at 320 px with 200% text.
- Q2, cards below 48rem, overridable: **kept** at the default; the override breaks at 40rem (Z2).
- Q3, header sticky to the page: **kept.**
- Q4, two-state default column: **kept.** Log size by Enter, Space, Enter: largest first, smallest first, then Started newest first (default).
- Q5, dates newest first: **kept.**
- Q6, each time one tab stop: **kept.** The Tab walk visits link, time, then ⋯ per row; 47 stops at 1280 px, 43 at 390 px.

## Round 4 Findings and Review Entries
| ID    | Status        | Measurement                                                                                     |
| :---- | :------------ | :---------------------------------------------------------------------------------------------- |
| Y1    | Fixed         | Row menu spans 4–292 px at 320 px and 4–362 px at 390 px with 200% text.                        |
| Y2    | Fixed in cards | Tooltip spans 28–316 px at 320 px with 200% text and wraps; still `nowrap` in table mode (Z10). |
| Y3    | Fixed         | Zero overlapping boxes in all 90 sweep renders.                                                 |
| Y4    | Fixed         | `place()` and `attach()` diff equal to T0369's, except T0369's own project-radio branch.         |
| Y5    | Fixed         | ⋯ at 1115–1159 px before the account button at 1167–1211 px; its items raise Z3 and Z4.         |
| Y6    | Fixed         | With one time focused and another hovered, one tooltip is open; Escape closes it, focus stays.  |
| Y7    | Fixed         | No target below 44 px at 390 and 320 px; table-mode times stay 20 px tall, as Q6 allows.         |
| Y8    | Open          | "birch-/lantern" still breaks at its hyphen; the round 4 question is unanswered.                |
| Y9    | Fixed         | A 120 px scroll moved the open last-row menu from 681 to 801 px with its button.                |
| Y10   | Partly        | The "live round 4" frame no longer shows round 4 (Z8).                                          |
| R5-05 | Applied       | Sort by wraps its chosen option; the picker stays inside the viewport; see Z11.                 |
| T0382 | Passes        | All four probes pass, but they skip paging modes and page scroll (Z1, Z5, Z6).                  |

Every menu opened 4 px from its button, or flipped 4 px above it, and stayed inside the viewport.
The screen has no toast; see Z3.

## New Findings
| ID  | Severity | Finding                                                                      |
| :-- | :------- | :--------------------------------------------------------------------------- |
| Z1  | High     | Paged tables clip the pager's Previous button at 200% text                   |
| Z2  | High     | "Cards below 40rem" clips the table's Actions column                         |
| Z3  | Medium   | Download CSV skips T0369's download toasts                                   |
| Z4  | Medium   | The Actions menu offers Refresh, which the style guide forbids               |
| Z5  | Medium   | The screen's "Cards below" control scrolls the page at 320 px                |
| Z6  | Medium   | The server-paging log line escapes its box at 320 px                         |
| Z7  | Low      | `main` moved to `e50b2f2`; the review page and proof name `aca9e92`          |
| Z8  | Low      | The review page's "live round 4" frame renders on round 5's library CSS      |
| Z9  | Low      | The sticky header row has a sunken ground the gallery table lacks            |
| Z10 | Low      | The UTC tooltip still inherits `nowrap` in table mode                        |
| Z11 | Low      | `appearance: base-select` restyles the toolbar selects on desktop too        |
| Z12 | Low      | "Sessions" breaks as "Session/s" at 320 px with text spacing                 |
| Z13 | Low      | Icon-only buttons use native `title` or no name tooltip                      |
| Z14 | Low      | The filter placeholder is clipped at 390 px with 200% text                   |
| Z15 | Low      | The page draws plan's Sessions twice, with different row menus               |

### Z1: Pager clipped at 200% text (High)
- Observed with Client pages at 320 px and 200% text:
  - "Previous" overflows `nav.pager` by 16 px.
  - `.wf-table-frame` clips it: scroll width 278 px, client width 254 px.
  - The button reads "Previou" ([pager-client-320-200.png](review-wireframe-r5-agent/pager-client-320-200.png)).
- At 390 px with 200% text and spacing it overflows by 11 px.
- With Server pages at 320 px, 200% text and spacing, it overflows by 66 px; the buttons reach 361 px and the page scrolls 7 px.
  See [pager-server-320-200s.png](review-wireframe-r5-agent/pager-server-320-200s.png).
- Cause: each `.wf-table-pager-pair` is a non-wrapping flex row, so "First Previous" cannot fit 254 px.
- Rules: text never escapes a clipping ancestor (style guide, Text wrapping); WCAG 1.4.4 and 1.4.10.
- Proposed:
  - Let each pair wrap (`flex-wrap: wrap`), or drop the pairs and use the library pager's own wrap.
  - Run the T0382 escape probe in client and server paging too.

### Z2: "Cards below 40rem" clips the table (High)
- Observed at 700 px with "Cards below 40rem": the table is 678 px wide in a 666 px frame.
  - The Actions header reads "Actio", and each ⋯ is cut by 29 px ([cards40-700-100.png](review-wireframe-r5-agent/cards40-700-100.png)).
  - Session links break at their hyphens in a 76 px column.
- At 1440 px with 200% text, spacing and 40rem: table 1504 px in 1374 px; 163 px are hidden.
  See [sweep-filled-1440-light-200s-cards40rem.png](review-wireframe-r5-agent/sweep-filled-1440-light-200s-cards40rem.png).
- Cause: Q3 made `.table__frame` `overflow: visible`, and `.wf-table-frame` uses `overflow: clip`. A table wider than its view is cut off silently.
- Q2 makes the threshold overridable per table, so apps will hit this.
- Rules: the table rule says the wrapper contains horizontal overflow; text never escapes a clipping ancestor; WCAG 1.4.10.
- Proposed:
  - Switch to cards when `table.scrollWidth > view.clientWidth`, as well as below `data-cards-below`.
  - Test 641 to 730 px at 40rem, and 1440 px with 200% text.
  - Rejected alternative: a scroll frame only while the table overflows; it would drop the sticky header Q3 chose.

### Z3: Download CSV skips the download toasts (Medium)
- Observed: Download CSV saves at once and writes only to the wireframe log. The screen has no `.toast-region`.
- `main` (`f5465d9`) defines downloads through `downloadAction`.
  - Toasts read "Preparing {file}…", then "Downloaded {file}." or "Could not download {file}: {reason}." with Try again.
  - A running download disables its item with "Preparing the file…".
- T0369's own Sessions place draws the same Download CSV with those toasts.
- Server paging makes this matter: a CSV "across pages" must fetch every page, the progress case `downloadAction` exists for.
- Proposed: copy T0369's `downloadItem()` and `toast()` verbatim, as Y4 did for menus.
  Add a `.toast-region` to the sample frame, and show page progress in server paging.

### Z4: Refresh in the Actions menu (Medium)
- Observed: the top-bar menu holds Refresh, "Reloads the sessions in place."
- The style guide's Refresh pattern says "Do not add a manual Refresh button; screens refresh themselves".
  ADR-0003 says "screens have no manual Refresh button".
- T0369's Sessions place on `main` repeats Refresh, citing "As in the table screen"; it copies this unapproved wireframe.
- **[Feedback Needed]** Should a screen's Actions menu offer Refresh?
  - Recommended: drop it. `auto-refresh.js` reloads on return, and the error state keeps its Retry button.
  - Otherwise, amend ADR-0003 and the Refresh pattern to allow a menu item.

### Z5: "Cards below" scrolls the page (Medium)
- Observed at 320 px with 200% text and spacing: the `#wf-table-cards` select spans 57–327 px.
  The page scrolls 7 px sideways, in every start state ([controls-320-200s.png](review-wireframe-r5-agent/controls-320-200s.png)).
- A whole-page probe lists `#wf-table` as the only cause; no other screen leaves the viewport.
- This is review scaffolding, but the page-scroll rule and WCAG 1.4.10 cover the whole page.
- Proposed: give the scaffolding selects `inline-size: 100%` and `min-inline-size: 0`.
  Assert `scrollWidth <= width` in the 320 px probes, as `e50b2f2` does for the chip combo.

### Z6: Log line escapes its box (Medium)
- Observed with Server pages at 320 px, 200% text and spacing: the `GET /api/sessions?…` log line escapes its box by 16 px.
- `main` fixed the same defect for `#wf-chip-combo` in `e50b2f2` with `.wireframe-log { overflow-wrap: break-word; }`.
- Proposed: add that rule to `#wf-table` after rebasing on `e50b2f2`.

### Z7: Rebase drift (Low)
- `main` is at `e50b2f2`; the branch sits on `aca9e92`. `git merge-tree` conflicts only in `CHANGELOG.md`.
- `review.html` and `validation-proof.md` state "rebased onto `main` (`aca9e92`)"; that is no longer `main`.
- `e50b2f2` closes round 4's Y12: the chip combo no longer scrolls the page at 320 px.
- Proposed: rebase on `e50b2f2`, resolve the changelog line, rerun the probes, and update both claims.

### Z8: The round 4 frame is not round 4 (Low)
- `review-wireframe-r4/ui-wireframes-r4.html` loads `src/looks/neutral/index.css` from the current worktree.
  It shows round 4's markup with round 5's library CSS, which already caps menu width.
- Its row menu now spans 8–296 px at 320 px with 200% text. Round 4 measured 8–392 px, the Y1 defect.
  See [r4-copy-row-menu-320-200.png](review-wireframe-r5-agent/r4-copy-row-menu-320-200.png).
- "Current gallery reference" shows round 2 captures from 2026-12-22, before T0369 changed `menu.css`.
- Proposed: render round 4 from a worktree at `a7003b6`, or use its captures; recapture the gallery.

### Z9: Sunken header ground (Low)
- The gallery `.table` header cells are transparent.
- The wireframe's sticky `thead th` use `--color-surface-sunken`: `rgb(241, 245, 249)` light, `rgb(23, 32, 51)` dark.
- A sticky header needs an opaque ground, so the change may be right, but neither the review page nor the guide names it.
- Proposed: list it as part of the proposed `.table-view` rules, or use `--color-surface` to match the gallery.

### Z10: Tooltip `nowrap` in table mode (Low)
- The tooltip sits inside `td.table__nowrap`, so it computes `white-space: nowrap` at 1280 px.
  Y2's resolution says `nowrap` was dropped.
- No clipping today, since "2026-12-22 09:05 UTC" is short.
- Proposed: set `white-space: normal` on `#wf-table .tooltip`, or place it outside the cell.

### Z11: `base-select` on desktop (Low)
- Status and Sort by use `appearance: base-select` at every width.
  The open picker shows a check mark and a focus outline, unlike the gallery's native select ([ov-picker-status-1280-light-100.png](review-wireframe-r5-agent/ov-picker-status-1280-light-100.png)).
- R5-05 is a T0369 proposal; the guide and gallery have no `base-select` rule yet.
- **[Feedback Needed]** Should toolbar selects use `base-select` everywhere, or only in card mode where options wrap?
  - Recommended: only in card mode, until the library adopts it.

### Z12: "Session/s" (Low)
- At 320 px with 200% text and spacing, the view title breaks as "Session/s".
  The word needs 263 px; its line is 235 px ([title-320-200s.png](review-wireframe-r5-agent/title-320-200s.png)).
- The guide allows a word wider than its line to break, and the repo probe passes it.
- The round 3 rejection named this title at 200% text, which now holds.
- The wireframe page's nesting leaves 235 of 320 px; an app with a 5% gutter would leave 288 px.
- Intro code paths also break inside names, such as "webapp/css/app/.css"; paths may break by the guide.
- Proposed: ease the frame and `.table-view` inline padding below 12em, or accept it as the guide's exception.

### Z13: Icon-button name tooltips (Low)
- The top-bar ⋯ and account button carry native `title`; row ⋯ buttons have no visible name on hover.
- The guide's 2026-11-24 decision: icon-only controls show their name as a `tooltip--label`; native `title` was rejected.
- T0369's screen on `main` draws the same markup.
- Proposed: name `attachLabelTooltips` in the intro, or draw the label tooltip on ⋯ hover.

### Z14: Clipped placeholder (Low)
- At 390 px with 200% text, the filter placeholder "Session, status, or task" shows as "Session, status,".
- The label "Filter sessions" stays whole, so no content is lost.
- Proposed: shorten the placeholder, or drop it.

### Z15: Two Sessions drawings (Low)
- T0369's Sessions place shows row menus with Open log, Open task, and two downloads, and puts Started first.
- T0367's shows Open log, then Stop or Delete session, and puts Session first.
- Both claim plan's Sessions screen, so the page gives two answers.
- Proposed: align the example columns and row actions, or label T0367's rows as generic example data.

## Checks Without Findings
- At 100% and 200% text, no mid-word break, overlap, escaping text or page scroll in any start state at 1280, 390 or 320 px.
  The exceptions are Z1, Z2, Z5, Z6 and Z12.
- Every menu opens on its first item by click, Enter or Space, and on its last item by ArrowUp.
  End, type-ahead, Escape and Tab work; Escape returns focus to ⋯.
- A disabled Download CSV says "No matching sessions"; Enter on it keeps the menu open.
- Clear filters shows only while a filter matches rows, and returns focus to the filter.
- Every Tab stop shows the focus glow; menu items use the inset glow, and destructive items glow in danger red.
- In card mode Chromium keeps table, row, rowheader and cell roles; cells read their label, such as "Status Running".
- The toolbar, fields, buttons, badges, icon buttons, account button, empty state, pager and menus match the gallery's computed styles.
  Results: `compare.json` in [review-wireframe-r5-agent/](review-wireframe-r5-agent/).
- Contrast was not re-measured this round; round 4 measured all pairs at 5.96:1 or more.

## Screenshots
- Overlays per width, theme and text mode: `ov-screen-menu-*`, `ov-account-menu-*`, `ov-row-menu-first-*`, `ov-row-menu-last-*`, `ov-tooltip-hover-*`, `ov-tooltip-focus-*`, `ov-picker-*`.
- Sweep per start state, width, theme and text mode: `sweep-*`.
- Example: [ov-row-menu-last-320-light-200s.png](review-wireframe-r5-agent/ov-row-menu-last-320-light-200s.png), [ov-tooltip-hover-320-dark-200.png](review-wireframe-r5-agent/ov-tooltip-hover-320-dark-200.png), [sweep-filled-1280-dark-100.png](review-wireframe-r5-agent/sweep-filled-1280-dark-100.png).
