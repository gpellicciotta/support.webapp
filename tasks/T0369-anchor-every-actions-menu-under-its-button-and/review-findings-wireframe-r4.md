# T0369 Wireframe Review, Round 4
Agent review of the `#wf-actions-menu` wireframe at `55353c5`, before the human sees it.

## Verdict
- **Reject** the wireframe at `55353c5`.
- Round 4 fixes R3-01, R3-03, R3-05 to R3-08 and R3-10 at 100% text.
- At 320 px with 200% text the Actions menu and the failure toast leave the viewport.
- At 390 and 320 px with 200% text the task log tab breaks words mid-word and overlaps its field.
- The action bar design, W3, is not drawn, and its fallback contradicts the default-to-menu rule.

Reviewer comment (30 words max):
> At 320 px with 200% text, keep menus and toasts inside the viewport, and stop mid-word breaks. Draw the action bar, and drop the fallback that shows every action.

## Scope and Method
- Branch at `55353c5`; the wireframe commit is `8c26533`; the base is `main` at `eeb3137`.
- `git diff main...55353c5` touches `CHANGELOG.md`, `docs/design/ui-wireframes.html`, `docs/specs/visual-style-guide.md` and `tests/unit/ui-wireframes.test.js`.
- No library code changed: nothing under `src/`.
- Reviewed `review.html` entries W1 to W12, `technical-spec.md`, the guide diff and the section's code.
- Playwright Chromium opened the page from `file://` in the `America/New_York` zone.
  - Widths 1280, 390, 360 and 320 px, light and dark, each place: Sessions, log page and task log tab.
  - 200% text at 1280, 390 and 320 px; WCAG 1.4.12 text spacing at 390 and 320 px.
- It opened the switcher, the Actions menu in each place and realm, the account menu and the bottom row's menu.
- It walked menus with ArrowDown, End, Home, ArrowUp, Enter on a disabled item, and Escape.
- It opened time, Mode and Live tooltips by hover and focus, and scrolled with them open.
- It ran slow and failing downloads, Try again, and the reader realm.
- No console errors, page errors or failed requests in any run.
- Scripts, `report.json` and screenshots: [review-wireframe-r4-agent/](review-wireframe-r4-agent/).

## Shared Page
- The screen lives only in `<section id="wf-actions-menu">` and `<style data-screen="wf-actions-menu">`.
  - All 57 selectors start with `#wf-actions-menu`; every id in the section starts with `wf-actions-menu`.
  - The script is one arrow function, makes no `document` query, and declares no top-level name.
- The shared Theme control drives the screen and its menus; the section has no theme control.
- `git merge-tree` results:
  - `main`: clean.
  - T0367, T0368 and T0370: only `CHANGELOG.md` conflicts; `ui-wireframes.html` merges cleanly.
- A four-way merge onto `main` has no duplicate ids, no console errors and no page scroll at 1280, 390 and 320 px.

## Round 3 Rejection Points
- Phones keep Sort by and sortable headers: **fixed.** Headers are sort buttons with `aria-sort`; cards get a Sort by select. See R4-08 for deviations from T0367.
- Try again overflow: **fixed at 100% text**, **open at 200% text**; see R4-02.
- Local times with UTC tooltips: **fixed in substance.** See R4-07.
- The action bar in this task: **specified, not drawn**; see R4-04 and R4-05.

## Round 3 Findings
- R3-01: **fixed**; see R4-08.
- R3-02: **fixed** at 1280, 390 and 320 px and with text spacing: the toast's `scrollWidth` equals its `clientWidth`, and Try again is 96 px wide. **Open** at 320 px with 200% text; see R4-02.
- R3-03: **fixed.** Times are `<time datetime>` in the reader's zone; `2026-12-22 05:30` shows `2026-12-22 10:30 UTC`. Escape closes the tooltip. See R4-07.
- R3-04: **open.** W3 now changes `screen-action-bar.js` in this task; see R4-04 and R4-05.
- R3-05: **fixed.** Hints measure 7.58:1 light and 6.96:1 dark.
- R3-06: **fixed.** Readers get Add to queue and Delete task disabled with "Read-only access", and a disabled Add log with a hint. Enter on a disabled item does nothing.
- R3-07: **fixed** with a nit. ArrowRight onto Raw focuses it for readers and leaves Formatted checked; Live shows a design-system tooltip on focus. See R4-09.
- R3-08: **fixed** at 100% text: sessions start 30 minutes apart, newest first; entries show time, bold tag and text. See R4-03 for 200% text.
- R3-09: **fixed** at 100% text: the file name is one line. It now causes R4-02.
- R3-10: **fixed.** The guide says "before the account menu". The Why line still awaits the human.

## New Findings
| ID    | Severity | Finding                                                                 |
| :---- | :------- | :---------------------------------------------------------------------- |
| R4-01 | High     | The Actions menu leaves the viewport at 320 px with 200% text           |
| R4-02 | High     | The failure toast and Try again leave the viewport at 320 px, 200% text |
| R4-03 | High     | The task log tab breaks mid-word and overlaps its field at 200% text    |
| R4-04 | High     | The action bar design, W3, is not drawn                                 |
| R4-05 | Medium   | W3's fallback shows every action as a button                            |
| R4-06 | Medium   | The switcher's project name vanishes at 200% text                       |
| R4-07 | Medium   | Time tooltips neither follow scroll nor stay under the pointer          |
| R4-08 | Low      | Sorting and Sessions differ from T0367's screen                         |
| R4-09 | Low      | Raw's reason describes the group, not the option                        |
| R4-10 | Low      | Sessions shows a ⋯ whose only item is disabled                          |
| R4-11 | Low      | The guide still calls the action bar the screen's main actions          |
| R4-12 | Low      | Identifiers break at hyphens at 200% text                               |
| R4-13 | Info     | Every time is a tab stop, as T0367's Q6 asks                            |

### R4-01: Actions menu off screen (High)
- Observed: at 320 px with 200% text the top-bar Actions menu is 384 px wide and spans 4 to 388 px.
  Its right part is cut off in every place ([text200-actions-log-320.png](review-wireframe-r4-agent/text200-actions-log-320.png)).
- At 390 px it spans 4 to 388 px, 2 px from the edge instead of 4 px.
- Cause: the library `.menu` sets `min-inline-size: var(--width-menu)` (12rem), which beats `max-inline-size`.
- `place()` clamps the left edge, but cannot shrink the menu.
- This is the task's core contract: the menu stays 4 px inside every viewport edge.
- Proposed: cap `.menu` at `min(var(--width-menu), 100vw - 2 * gap)` in `menu.css`, wrap item text between words, and test it at 320 px with 200% text.

### R4-02: Toast off screen (High)
- Observed: at 320 px with 200% text the failure toast spans 32 to 420 px in a 320 px viewport.
  Try again and the message's end are off screen ([failed-toast-text200-320-light.png](review-wireframe-r4-agent/failed-toast-text200-320-light.png)).
- Cause: `session-s-0042-raw.log` keeps one line at 338 px and widens the toast past its region.
- Proposed: let a file name wider than the toast wrap at its own breaks, after `-` and `.`, or keep it whole only while it fits.

### R4-03: Task log tab at 200% text (High)
- Observed at 390 px: "Impl/ement" and "Verif/y" break mid-word; the Add log input overlaps its button by 12 px.
- Observed at 320 px: "Imple/ment", "Anchor/ed", "Action/s" and "Place/ment" break.
  The "Log entry" label stacks one letter per line; the input overlaps the button by 34 px ([text200-task-320.png](review-wireframe-r4-agent/text200-task-320.png)).
- The human rule: no mid-word breaks. The layout rules forbid overlap.
- Proposed: give the entries list and the add form a column layout below a width, and wrap only between words.

### R4-04: Action bar not drawn (High)
- Observed: W3 asks the human to approve the bar's design, but the wireframe has no `.app__action-bar` and no visible screen action.
- The project rule: a wireframe before every UI change. The bar changes what every shell renders.
- Proposed: draw one screen with:
  - one action marked `visible: true` with a `visible-reason`, shown as a bar button, with its reason stated;
  - one `visible: true` action without a reason, landing in the menu;
  - the remaining actions in the Actions menu, with a disabled reason;
  - the footer-only bar of the shell portal.

### R4-05: Fallback shows every action (Medium)
- Observed: W3 says "a shell without an Actions menu keeps today's bar", which renders every registered action as a button.
- That breaks the rule to default registered actions to the menu.
- No app calls `attachScreenActionBar`: only support.webapp's `shell-demo.js` and tests do.
  plan, modernize.server, auth.server, tutorials and modernize-export carry vendored copies but never call it.
- So nothing needs the fallback.
- Proposed: drop it. Without a menu, render only reasoned visible actions, and warn in the console about the rest.
  Also warn when `visible: true` comes without a `visible-reason`.

### R4-06: Switcher name vanishes (Medium)
- Observed: at 390 and 320 px with 200% text the project name "plan" shrinks to 0 px; only the chevron shows.
- At 320 px the switcher button is 32 px wide, under 44 px ([topbar-text200-320.png](review-wireframe-r4-agent/topbar-text200-320.png)).
- Proposed: give the name a minimum width or let the bar wrap, and keep the button at least 44 px wide.

### R4-07: Time tooltips detach (Medium)
- Observed: with a time focused, a 120 px scroll moved the time from 591 to 471 px; its tooltip stayed at 615 px.
- Moving the pointer from a time onto its tooltip closes the tooltip, so WCAG 1.4.13 "hoverable" fails.
- T0367's screen does both, and the human rejected T0367 round 3 for menus that did not follow scroll.
- W5 says apps use the library's `attachTooltip`, which repositions on scroll; the drawing should match it.
- Proposed: follow scroll and resize, and keep the tooltip while the pointer is over it.

### R4-08: Differences from T0367 (Low)
- Every header toggles between two states; T0367 goes first, other, then default for non-default columns.
- The Sort by select has no "(default)" option; T0367 marks it.
- Cards start at `max-width: 48rem`, inclusive; T0367 switches below 48rem, measured on the table view.
- T0367 and T0369 draw two Sessions screens for plan, with different columns, cards and row menus.
- Proposed: say in W2 that T0367 owns the table, and reduce this screen's table to T0367's behavior or a placeholder.

### R4-09: Raw's reason (Low)
- Observed: Raw is focusable, but its own `aria-describedby` holds only its tooltip, "The lines exactly as received".
- "Raw: operators and humans only." describes the Mode fieldset; W8 says it describes the option.
- Proposed: add the hint's id to Raw's `aria-describedby`.

### R4-10: Empty Actions menu (Low)
- Observed: Sessions shows the ⋯ button; its menu holds one disabled item, "No actions in this view".
- T0367's Sessions puts Refresh and Download CSV in a screen menu; see T0367 Y5.
- **[Feedback Needed]** Should an empty Actions menu stay, for a stable top bar, or hide?

### R4-11: Guide wording (Low)
- Observed: the branch's style guide still lists `app__action-bar` as "the screen's main actions or a footer".
- Proposed: update it with W3: reasoned high-value actions only, or a footer.

### R4-12: Hyphen breaks (Low)
- Observed: at 320 px with 200% text, "s-/0042" and "read-/only" break at hyphens.
- See T0367 Y8 for the question to the human.

### R4-13: Time tab stops (Info)
- Twelve times are tab stops on Sessions, as in T0367. Decide T0367's Q6 once for both screens.

## Worker Questions
### W3: the action bar design
- **[Feedback Needed]** Recommend **Change**:
  - The default is right: registered actions go to the menu; a button needs `visible: true` and a non-empty `visible-reason`.
  - Drop the no-menu fallback (R4-05), warn on a missing reason, and draw the bar first (R4-04).

### W12: size of 21 files and 2000 lines
- Recommend **approving the size**, without splitting.
- The human moved the action bar into this task in round 3, so a split would undo that decision.
- About 815 of the 2000 lines are the wireframe, already written.
  Phase 2 adds about 1185 lines: 460 of library code and CSS, 580 of tests and 145 of docs.
- Menu anchoring, disabled hints, `downloadAction` and the bar share the menu item states.
- The worker's split argument is weak: a split that lands the bar first would not leak buttons.
  The human's direction, not that argument, carries the decision.
- Conditions:
  - Land phase 2 as three tested commits: anchoring and menu items, `downloadAction` and toasts, the bar.
  - Request size again if phase 2 passes about 1300 lines.
- If the human prefers a split, the separable part is `downloadAction` with the toast Save flow, as a task that needs this one.

### The Why line
- "One menu gives every screen the same predictable place for its actions" is the worker's inference.
- **[Feedback Needed]** Recommend the human confirm or replace it; the reviewer cannot.

### W10: label casing
- Recommend **Accept**: "Download formatted" and "Download raw", matching the design system's sentence case.

## Checks Without Findings
- The switcher opens 4 px below its button with start edges equal; Actions and account menus align end edges, 4 px below.
- The bottom row's menu flips above its button at 1280 px (button 794–838, menu 595–790) and follows a scroll.
- Clicking ⋯ again closes its menu.
- ArrowDown, End, Home and ArrowUp move through items, disabled ones included; Escape returns focus and resets `aria-expanded`.
- A running download disables its item with "Preparing the file…"; Try again returns focus to the Actions button.
- Live's tooltip opens on focus under its control; Mode tooltips were read in code, not probed.
- No overlap, clipped text, mid-word break or page scroll at 1280, 390, 360 and 320 px in either theme at 100% text.
- WCAG text spacing at 390 and 320 px: no overlap, break or clipping; the tablist scrolls inside itself.
- `review.html` loads both live panes and all 72 screenshots, with no errors.
