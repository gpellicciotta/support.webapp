# T0370 Wireframe Review, Round 3
Agent review of the `#wf-steady-refresh` wireframe at `15c5a56`, before the human sees it.

## Verdict
- **Reject** the wireframe at `15c5a56`.
- Round 3 fixes the add/add conflict: the screen now lives in its own section of the shared page.
- It answers N1 to N13 in substance; the patch, listener, pause and follow behaviors work as specified.
- Times are still zone-less, against the human's rule.
- At 390 and 320 px with 200% text, words break mid-word across the screen, Retry included.

Reviewer comment (30 words max):
> Show local times in time elements with UTC tooltips. At 390 and 320 px with 200% text, stop mid-word breaks, and keep the View actions menu inside the viewport.

## Scope and Method
- Branch at `15c5a56`, on `main` at `eeb3137`; the worktree was left clean.
- `git diff main...15c5a56` touches only `CHANGELOG.md` and `docs/design/ui-wireframes.html`.
- No library code changed: nothing under `src/` or `tests/`.
- Reviewed `review.html` entries W1 to W12, `technical-spec.md` and the section's code.
- Playwright Chromium opened the page from `file://` in the `America/New_York` zone.
  - Widths 1280, 390, 360 and 320 px, light and dark: Execution Log, failed refresh, Agent Logs, Overview, signed out and invalid token.
  - 200% text and WCAG 1.4.12 text spacing at 390 and 320 px.
  - Empty, loading, error and read-only start states at 390 px.
- It opened the project, View actions and Account menus, walked them by keyboard, and refreshed with a menu open.
- It probed a focused draft with a selection, a list scrolled to its end, Turn advances on Agent Logs, Add log after a 401, and polling after a 401.
- No console errors, page errors or failed requests in any run.
- Scripts, `report.json` and screenshots: [review-wireframe-r3-agent/](review-wireframe-r3-agent/).

## Shared Page
- The round 2 add/add conflict is gone: the branch is rebased onto `eeb3137`.
- The screen lives only in `<section id="wf-steady-refresh">` and `<style data-screen="wf-steady-refresh">`.
  - All 26 selectors start with `#wf-steady-refresh`; every id in the section starts with `wf-steady-refresh`.
  - The script is one arrow function and declares no top-level name; it reads only `document.hidden` from `document`.
  - It reaches its markup through `wireframe.screen()`.
- The shared Theme control drives the screen; the section has no theme control.
- `git merge-tree` results:
  - `main`: clean.
  - T0367, T0368 and T0369: only `CHANGELOG.md` conflicts; `ui-wireframes.html` merges cleanly.
- A four-way merge onto `main` has no duplicate ids, no console errors and no page scroll at 1280, 390 and 320 px.

## Round 2 Findings
- N1: **fixed.** `listen()` records handlers and `patchChildren` moves them. After Turn advances, row 2's View log opened turn 3, its own.
- N2: **fixed in the spec.** W3 mounts header, tabs and panels once; W5 spells out plan's `openStream` pause and one-time log viewer mount.
- N3: **fixed.** A 401 removed every warning and Retry. Add log then kept its draft and said "Not saved: you are not signed in." Polling sent no request in 5 s.
- N4: **fixed.** A focused draft with a selection survived a changed refresh: value, focus and selection 2–5.
- N5: **fixed** by statement: apps revert their own failed optimistic edits.
- N6: **fixed.** The top bar has project, View actions and Account menus.
  With View actions open on its second item, a Turn advances refresh kept it open and focused, now "Open turn 4 agent log". See S3 and S4.
- N7: **fixed.** Tabs are wrapping links with `aria-current`; the notice has Dismiss; "Invalid token." shows as a form error. See S6.
- N8: **fixed** in code: `showTab` switches at once and loads the panel after.
- N9: **fixed.** A list scrolled to its end stayed at its end after a new entry.
- N10: **fixed.** The age reads "2:18 AM" with `hour: 'numeric'`; a different failure updates the banner in place. See S1.
- N11: **fixed.** Polls time from the settled refresh, as W10 says.
- N12: **moved.** T0381 is in Backlog.
- N13: **fixed.** Both review panes are live: round 2 from `old-wireframe-r2.html`, round 3 from the worktree.
- Merge conflicts: **fixed**, see Shared Page.

## New Findings
| ID  | Severity | Finding                                                                       |
| :-- | :------- | :---------------------------------------------------------------------------- |
| S1  | High     | Times are zone-less text with no UTC tooltip                                  |
| S2  | High     | Words break mid-word at 390 and 320 px with 200% text                         |
| S3  | Medium   | The View actions menu leaves the viewport at 320 px with 200% text            |
| S4  | Low      | Menus lack Home and End, and copy menu code instead of T0369's                |
| S5  | Low      | Read-only gives no reasons, and differs from T0369's read-only task tab       |
| S6  | Low      | The Diff tab is 26 px wide                                                    |
| S7  | Low      | Menu name and item casing differ from T0369                                   |
| S8  | Low      | The size note leaves out files and the wireframe lines                        |
| S9  | Low      | The review page calls the branch "main"                                       |
| S10 | Info     | A token path and intro prose break inside words at 320 px                     |

### S1: Zone-less times (High)
- Observed: Execution Log entries show "08:05", Agent Logs rows "08:11"; the `<time>` elements have no `datetime` and no tooltip.
- The warning says "Showing data from 2:18 AM." with no UTC.
- The human's rule: local times, with UTC in a tooltip. T0367 and T0369 were rejected for the same gap.
- Proposed: store example times in UTC, render `<time datetime>` in the reader's zone, and add the UTC tooltip of T0367 and T0369.
  Give the warning's age the same treatment.

### S2: Mid-word breaks at 200% text (High)
- Observed at 390 px: the heading breaks as "Impleme/nt"; entries as "[Implem/ent]", "middlew/are;" and "integrati/on".
- The nested Agent Logs failure banner breaks every word, and Retry reads "R/e/t/r/y" ([text200-agent-logs-first-load-failed-390.png](review-wireframe-r3-agent/text200-agent-logs-first-load-failed-390.png)).
- Observed at 320 px: the heading, badge, owner, times ("08:/05") and every entry break inside words.
- The banner text column is 64 px wide inside the panel card.
- Cause: the library `.card` sets `overflow-wrap: anywhere`, and the screen sets it on the bar title.
- The human rule: no mid-word breaks.
- Proposed: stack the banner's icon, text and Retry below a width, and drop the card padding around nested banners.
  Override `overflow-wrap` to `break-word` in this screen, and name the library `.card` rule in a follow-up task.

### S3: View actions off screen (Medium)
- Observed: at 320 px with 200% text the View actions menu is 384 px wide and spans 4 to 388 px.
- At 390 px it spans 4 to 390 px, touching the edge.
- Cause: the library `.menu` minimum width, as in T0369 R4-01.
- Proposed: adopt T0369's capped menu width once it lands, and show it here.

### S4: Menu keys (Low)
- Observed: End and Home do not move focus in any of the three menus; ArrowDown, ArrowUp and Escape work.
- The screen draws a third local menu, after T0367's and T0369's.
- The project switcher aligns end edges (menu 9–201 px for a 69–201 px button); T0369 aligns the switcher's start edges.
- Proposed: copy T0369's menu behavior, with Home, End, type-ahead and its alignment rule.

### S5: Read-only (Low)
- Observed: read-only disables the three step checkboxes without a reason, and hides the Add log form.
- T0369's task log tab disables Add log with "Read-only access: you cannot add log entries."
- Proposed: state the reason once for the panel, and use one read-only pattern for both drawings of plan's task log tab.

### S6: Diff tab target (Low)
- Observed: the Diff tab link is 26 by 44 px, 34 px wide with text spacing.
- Proposed: give tab links a 44 px minimum width.

### S7: Names (Low)
- Observed: the menu is "View actions"; T0369's rule and drawing name it "Actions".
- Its item reads "Download Execution Log"; T0369 W10 proposes sentence case, "Download formatted".
- Proposed: follow T0369 once the human decides W10.

### S8: Size note (Low)
- Observed: the spec says "10 files, 560 lines" but declares 12 files besides the wireframe.
- The log says the 900 wireframe lines count, yet the estimate leaves them out.
- Proposed: restate the estimate as declared: 13 files, about 1460 lines.

### S9: Review page wording (Low)
- Observed: `review.html` calls the right pane "the shared wireframe page on main"; it loads the task worktree.
- Proposed: say "on this task's branch".

### S10: Prose breaks (Info)
- At 320 px, `~/.local/state/plan/server/server.token` breaks as "ser/ver.token"; the intro breaks "sign-/in,".
- A long path may break; a break after a `/` reads better.

## Worker Questions
The worker asks for approval of W1 to W12; W5 also authorizes queuing plan's adoption task.
- W1, `patchChildren` keeps user changes: **Accept.** Verified with a focused draft and a selection.
- W2, `listen()`: **Accept.** Verified with Turn advances and View log.
  Plan must then add handlers through `listen()` or delegation; W5 says so.
- W3, mount once and switch tabs at once: **Accept.**
- W4, a 401 pauses refreshes and keeps drafts: **Accept.** Verified.
- W5, plan's adoption task: **Accept**, and queue it once S1 and S2 are fixed, so plan gets the final design.
- W6, menus stay open through a refresh: **Accept**, with S3 and S4.
- W7, link tabs, Dismiss and Invalid token: **Accept**, with S6.
- W8, follow a list end: **Accept.** Verified.
- W9, age and wording: **Change.** Add the UTC tooltip of S1.
- W10, polls timed from settling: **Accept.**
- W11, out of scope items: **Accept.** T0381 exists.
- W12, kept behaviors: **Accept.**

## Checks Without Findings
- No page scroll, overlap or clipped text at 1280, 390, 360 and 320 px in either theme at 100% text.
- WCAG text spacing at 390 and 320 px: no breaks and no overlap.
  A probe flagged an entry time over the note field; that time sits in the scrolled-out part of the entries list, so it is hidden.
- Retry, Sign in, Add log, View log and all top bar buttons are at least 44 by 44 px; menu items are 44 px tall.
- Menus open 4 px under their button, inside the viewport at 100% text; the code follows scroll and resize.
- Escape closes each menu, returns focus to its button and resets `aria-expanded`.
- Warning text measures 18.41:1 light and 15.55:1 dark.
- The empty, loading, error and read-only start states render without page scroll.
- `review.html` loads both live panes and all 48 screenshots, with no errors.
