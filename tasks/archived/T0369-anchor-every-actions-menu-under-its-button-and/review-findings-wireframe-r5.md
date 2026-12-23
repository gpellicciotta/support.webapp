# T0369 Wireframe Review, Round 5
Agent review of the `#wf-actions-menu` wireframe at `751d4cf`, before the human sees it.

## Verdict
- **Reject** the wireframe at `751d4cf`.
- Round 5 fixes every round 4 rejection point: menus and toasts fit at 320 px with 200% text.
- The task tab no longer breaks words, the action bar is drawn, and the fallback is gone.
- The drawn bar takes Publish out of the Actions menu, against a recorded human decision.
- Four Medium items remain: Delete placement, phone bar alignment, date breaks and the clipped Sort by select.

Reviewer comment (30 words max):
> Keep Publish in the Actions menu too, per the human rule. Put Delete task last, right-align bar buttons on phones, and fix dates and Sort by at 320 px.

## Scope and Method
- Branch at `751d4cf`; the base is `main` at `eeb3137`.
- `git diff main...751d4cf` touches `CHANGELOG.md`, `ui-wireframes.html`, `visual-style-guide.md` and `ui-wireframes.test.js`.
- No library code changed: nothing under `src/`.
- Reviewed `review.html` entries W1 to W14, `technical-spec.md`, the guide diff and the section's code.
- Playwright Chromium opened the page from `file://` in the `America/New_York` zone.
  - 1280, 390, 360 and 320 px, light and dark, in five places: Sessions, log, task tab, Portal and Notes.
  - 200% text at 1280, 390 and 320 px, plus dark at 320 px; text spacing at 390 and 320 px.
- Each run opened every Actions menu, row menu, switcher, account menu, time tooltip and Live tooltip.
- Keys: ArrowDown, End, Home, ArrowUp, type-ahead, Escape, and Enter and Space on disabled items.
- Downloads ran fast, slow with Save, and failing with Try again, also at 320 px with 200% text.
- No console errors, page errors or failed requests.
  The only warning is the designed `sample-view.calendar` one.
- `review.html` loads 14 entries, both live panes and 155 images, none broken, with no errors.
- Scripts, reports and 225 screenshots: [review-wireframe-r5-agent/](review-wireframe-r5-agent/).

## Shared Page and Merges
- The screen stays inside `<section id="wf-actions-menu">` and its scoped `<style>` block.
- `git merge-tree` results:
  - `main`: clean.
  - T0367, T0368 and T0370: only `CHANGELOG.md` conflicts; `ui-wireframes.html` merges cleanly.

## Round 4 Rejection Points
- Menus inside the viewport at 320 px, 200% text: **fixed.** Every menu spans 4 to 316 px.
- Toasts inside the viewport: **fixed.** The failure toast spans 32 to 288 px, with no overflow.
- Mid-word breaks: **fixed** on the task tab. Dates still split at a hyphen; see R5-03.
- Draw the action bar: **fixed**, with findings R5-01 and R5-04.
- Drop the show-every-action fallback: **fixed** in W5 and the spec.

## Round 4 Findings
- R4-01: **fixed.** At 390 px with 200% text the menu spans 4 to 386 px.
- R4-02: **fixed.** A Low leftover is R5-06.
- R4-03: **fixed.** No break or overlap; Add log moves under its field.
- R4-04: **fixed**; see R5-01 and R5-04.
- R4-05: **fixed.**
- R4-06: **fixed.** At 320 px with 200% text the name is 60 px and the switcher 140 px wide.
- R4-07: **fixed.** A focused time's tooltip moved 120 px with a 120 px scroll; the pointer can rest on it.
- R4-08: **fixed.** Session sorts A to Z, Z to A, then back to the default; the select marks "(default)".
- R4-09: **fixed.** Raw is described by its reason and its tooltip.
- R4-10: **open** as W10; see the recommendation below.
- R4-11: **fixed.**
- R4-12: **fixed** for `s-0042` and read-only; dates now split, see R5-03.
- R4-13: **closed** by the human's Q6; Sessions has 12 time tab stops.
- R3-10, the Why line: **open** as W12.

## New Findings
| ID    | Severity | Finding                                                                  |
| :---- | :------- | :----------------------------------------------------------------------- |
| R5-01 | High     | A reasoned bar button leaves the Actions menu                            |
| R5-02 | Medium   | Delete task sits mid-menu, not in a last Danger section                  |
| R5-03 | Medium   | Session dates split at a hyphen at 320 px with 200% text                 |
| R5-04 | Medium   | The bar button aligns to the start on phones                             |
| R5-05 | Medium   | The Sort by select clips its label, and T0367 has no record of it        |
| R5-06 | Low      | The failure toast starts a line with a colon at 200% text                |
| R5-07 | Low      | Two download items skip the shared download behavior                     |
| R5-08 | Low      | The selected tab scrolls out of view at 320 px                           |
| R5-09 | Low      | Toasts open at the viewport's bottom, away from their control            |
| R5-10 | Info     | Tooltip edge cases                                                       |
| R5-11 | Info     | Page scroll at 320 px with 200% text comes from main's chip combo        |
| R5-12 | Info     | Long action ids and project names break at their separators, as designed |

### R5-01: Bar button leaves the menu (High)
- Observed: Publish shows as a bar button, and the Actions menu lists only Calendar, Download summary and Archive.
- The code filters reasoned actions out of the menu: `menu: actions.filter(action => !reasoned(action))`.
- The human's rule, recorded in modernize.server#T0093 on 2026-12-22, says otherwise.
  "A visible button only where it adds a lot of value; never by default, and the action stays in the menu too."
- This task's own Human Decision omits the last clause, so the guide and W4 miss it too.
- Phase 2 would build the omission into `screen-action-bar.js` for every app.
- Proposed:
  - Keep every registered action in the Actions menu, and add a bar button only for reasoned ones.
  - Say so in the guide's Actions menu rule and in W4.
  - Record the full rule in this task's Human Decision.
  - Ask the human whether the log page's Live toggle needs a menu twin too.

### R5-02: Delete placement (Medium)
- Observed: the task menu reads Add to queue, Delete task, then the Execution log group.
- The destructive item sits second, between benign items ([text200-actions-task-320-light.png](review-wireframe-r5-agent/text200-actions-task-320-light.png)).
- The design system puts a view's destructive actions in one Danger zone, always last.
- Proposed: move Delete task to a last section after a separator, and keep its reader reason.

### R5-03: Dates split (Medium)
- Observed: at 320 px with 200% text, all 12 Sessions cards show "2026-12-" over "22 05:30".
  See [text200-sessions-320-light.png](review-wireframe-r5-agent/text200-sessions-320-light.png).
- The card's 88 px ⋯ button leaves its text 131 px; the date needs 149 px.
- W7 promises a break between date and time only.
- The human rejected round 4 for breaks at exactly this width and text size.
- Proposed: let the card's meta line span the card's full width under the ⋯ row, giving 254 px.
  Alternatively keep each date whole and let the line wrap before it.

### R5-04: Bar button on phones (Medium)
- Observed: at 390, 360 and 320 px Publish wraps under the footer and sits at the start edge (33 px).
- At 1280 px it sits at the end edge, so the bar changes alignment with width.
- See [portal-390-light.png](review-wireframe-r5-agent/portal-390-light.png).
- The design system aligns buttons and action groups to the end.
- Proposed: keep the bar's buttons in an end-aligned group that wraps as a whole.

### R5-05: Sort by select clips (Medium)
- Observed: at 320 px with 200% text the select shows "Started, n".
  See [text200-sort-select-320-light.png](review-wireframe-r5-agent/text200-sort-select-320-light.png).
- W13 hands it to T0367, but no T0367 file mentions it.
- Clipped text fails the layout rules, and this screen draws the control.
- Proposed: record it in T0367 now, and link that entry from W13.
  A shorter default label, such as "Newest first (default)", would fit.

### R5-06: Toast colon (Low)
- Observed: at 320 px with 200% text the failure toast reads "raw.log" over ": the server".
  See [text200-failed-320-light.png](review-wireframe-r5-agent/text200-failed-320-light.png).
- The file name is an inline block, so a break opens before the colon.
- Proposed: keep trailing punctuation with the name's last part.

### R5-07: Download items (Low)
- The task menu's Download formatted calls `download` directly, so it never shows "Preparing the file…".
- Download CSV writes the default order, though its comment says the shown order.
- Proposed: build both through `downloadItem`, and write the rows in the shown order.

### R5-08: Selected tab hidden (Low)
- Observed: at 320 px the tablist scrolls, and Execution Log, the selected tab, starts at 188 px.
- With 200% text only a clipped "Overview & Ste" shows; the selected tab is out of view.
- Proposed: scroll the selected tab into view on load and on selection.

### R5-09: Toast position (Low)
- Observed: toasts sit in the library's bottom region, 16 px from the viewport's edges.
- At 1280 px the failure toast appears about 300 px from the ⋯ button that started the download.
- At 1280 px with 200% text it covers 9 px of the ⋯ button's edge.
- The brief lists a human rule: menus and toasts open next to their control.
  No task, guide or ADR records the toast part; ADR-0004 places one toast region in the overlay layer.
- **[Feedback Needed]** Should toasts move next to their control, or stay in the shell's region?

### R5-10: Tooltip edge cases (Info)
- Hovering a second time closes the focused time's tooltip, which does not reopen when the pointer leaves.
- At 320 px Raw's hover tooltip, in the top layer, stays over a later failure toast until the pointer moves.

### R5-11: Page scroll from main (Info)
- At 320 px with 200% text the page scrolls 17 px sideways in every place.
- The cause is `.chip__remove` in `#wf-chip-combo`, at 337 px; `main` shows the same 17 px.

### R5-12: Separator breaks (Info)
- At 320 px with 200% text, action ids such as `sample-view.publish` break after the hyphen.
  Each id is wider than its line, as the section's CSS allows.
- The switcher breaks `support.` / `webapp` after the dot, as W1 states.

## Worker Questions
### W10: the empty Actions menu
- The case: a view that registers no actions would show a ⋯ whose only item is a disabled "No actions in this view".
- Hiding the button avoids that dead end and a useless tab stop.
- The account button stays at the end edge, so hiding the ⋯ moves nothing else.
- Keeping it gives a steady top bar, but costs a click that never does anything.
- Recommend **Accept** hiding, with two conditions:
  - Hide it with `hidden` when the route's action list is empty, and show it again on the next route.
  - If the ⋯ had focus during the route change, move focus to `#main`.

### W12: the Why line
- The line reads: "One menu gives every screen the same predictable place for its actions."
- T0369 records the human's decision but no reason for it.
- modernize.server#T0093 records the decision's full text, also without a reason.
- The closest recorded source is modernize.server#T0089, which the human approved.
  Its goal says: "We want each view's actions in one predictable place."
- T0093 later replaced T0089's visible primary button, but not that goal.
- The line therefore restates a recorded project goal; the human never stated it as this rule's reason.
- Recommend **Change**: cite the source, and ask the human to confirm.
  "**[Why]** Each screen keeps its actions in one predictable place, as modernize.server#T0089 set out."

## Checks Without Findings
- Actions, account and row menus open 4 px under their buttons, end edges aligned at 1280 and 100% text.
- The switcher's start edges match; the bottom row's menu flips above and follows a 150 px scroll.
- ArrowDown, End, Home, ArrowUp and type-ahead move through items, disabled ones included.
- Escape closes a menu, returns focus to its button and resets `aria-expanded`; clicking ⋯ again closes it.
- Enter and Space on a disabled item do nothing; each is described by its reason.
- Readers see disabled Add to queue, Delete task and Download raw, each with its reason.
- A slow download disables its item with "Preparing the file…", then offers Save.
  Save downloaded `session-s-0042-formatted.txt` and returned focus to the Actions button.
- Time tooltips show `2026-12-22 10:00 UTC`, wrap, close on Escape, and show one at a time.
  Contrast is 20.17:1 light and 17.06:1 dark.
- On phones every time is at least 44 by 44 px, and every menu item is at least 44 px tall.
- Menu hints measure 7.58:1 light and 6.96:1 dark.
- No overlap, clipped text or section overflow in any run, apart from the findings above.
