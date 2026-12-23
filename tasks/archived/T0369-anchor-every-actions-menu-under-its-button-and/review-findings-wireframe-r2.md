# T0369 wireframe review, round 2

## Verdict
Reject the wireframe.
Rule text contradicts visible View/Follow/pager and the library's action bar; wireframe plan's real log places; trigger rule breaks todos status menu; disabled reasons unreachable by keyboard.

## Scope
- Branch `task/T0369-anchor-every-actions-menu-under-its-button-and` at `73071b5`.
- Reviewed `review.html` entries W1 to W10, `technical-spec.md`, `validation-proof.md`, and the `#actions-menu` wireframe.
- Reviewed the style-guide diff, the new `#### Actions menu` subsection.
- Read the library on the branch: `menu.js`, `popover.js`, `anchor.js`, `file-download.js`, `toast.js`, `action-registry.js`, `screen-action-bar.js`.
- Checked consumers: plan `index.html`, `app.js`, `log-viewer.js`, `api.js` and `views/sessions.js` at `434cd2ac`.
- Checked todos.webapp `attachMenu` callers at `ed1a43f0`, and modernize.server's `align: 'end'` call.
- No library code landed: the branch changes only `CHANGELOG.md`, `docs/design/ui-wireframes.html`, `docs/index.md` and `docs/specs/visual-style-guide.md`.
- Nothing under `src/` or `tests/` changed.
- The worktree was left clean; no server was started.

## Method
- Playwright opened the wireframe from `file://` at 1280, 390 and 320 px, light and dark, 700 px tall.
- It opened the project switcher by click, the Actions menu by Enter, and session 1's row menu at the page bottom.
- It recorded each menu's box on the first animation frame and after settling.
- It drove Arrow keys, Home, End, type-ahead, Tab and Escape inside the Actions menu.
- It ran fast, slow and failing downloads, a second download while one was pending, and Try again.
- It switched to the reader realm and walked the menu by keyboard.
- It set `dir="rtl"` and reopened the switcher and the Actions menu.
- It opened the Actions menu in windows 150 and 260 px tall.
- A second probe drove `review.html`: panes, `j` and `k`, decisions after reload, and export.
- No console errors, page errors or failed requests at any width or theme.
- Screenshots, [probe.cjs](review-wireframe-r2/probe.cjs) and its [output](review-wireframe-r2/probe-output.txt) are in [review-wireframe-r2/](review-wireframe-r2/).

## Measurements
- Switcher: 4 px below its button, start edges equal, at every width and theme.
- Actions menu: 4 px below, end edges equal, inside the viewport.
- Session 1 at the bottom: flips above with a 4 px gap, end edges equal.
- First frame equals the settled box for every menu, in every run.
- RTL: the switcher aligns right edges; the Actions menu aligns left edges.
- 150 px window: the menu spans 56 to 146 px and scrolls; 260 px: it fits below.
- A second click on an open trigger closes its menu.
- No horizontal page scroll at 1280, 390 or 320 px.

## Round 1 items
- **F1:** fixed in text, open in substance.
  - The style guide gains the rule, W1 asks to confirm the inferred Why line, and the file is declared.
  - The text contradicts the wireframe and the library's own action bar; see N1 and N2.
- **F2:** partly open.
  - The wireframe maps plan's log toolbar, but onto a screen plan does not have; see N3.
- **F3:** fixed for plan, open for todos.
  - Plan's switcher start-aligns and its View actions end-align.
  - The trigger rule end-aligns todos' row-start status menu; see N4.
  - `attachMenus` skips owned triggers in one call order only; see N6.
- **F4:** fixed in states, open in access.
  - Disabled, pending, success and failure states all show.
  - Keyboard users never reach a disabled item or its reason; see N5.
  - Try again still wraps, and focus drops to `BODY` after it; see N7 and N8.
- **F5, partly open.** W3 lists five todos menus but misses the status menu; see N4.
- **F6, fixed.** The first frame matched the settled box for the switcher, Actions and bottom row menus.
- **F7, fixed in the spec.** The wireframe's row menus still save the screen's file name; see N9.
- **F8:** mostly fixed.
  - Home, End and type-ahead work, skipping disabled items.
  - Tab moves between items and leaves the menu open; `menu.js` closes on Tab and keeps items out of Tab order.

## New findings
- **N1, major:** the style-guide rule contradicts the wireframe.
  - Observed: the guide says "A visible action still appears in the Actions menu."
  - The wireframe shows Load earlier and Load more visibly, and neither is in the menu.
  - View and Follow are visible too, also absent from the menu.
  - W2 exempts a whole category, "state and paging controls", which is a default by category.
  - The human asked for a per-control judgment: visible only where it adds a lot of value.
  - The guide never says whether view modes and switches count as actions.
  - The guide names only the top-bar ⋯ button, though the wireframe also shows row menus.
  - Proposed: define actions versus view controls in the guide, and justify each visible control.
  - Proposed: list visible actions in the menu too, or drop that sentence; cover row menus.
- **N2, major:** the library's screen action bar breaks the new rule by default.
  - Observed: `screen-action-bar.js` renders every registry action as a visible secondary button.
  - ADR-0004 places that bar in the shell of counters, meteo and family-portal.
  - W6's `downloadAction` returns a registry descriptor, so the bar would show downloads as buttons.
  - Neither the spec nor W1 changes the bar, the ADR, or queues a follow-up.
  - Proposed: state how the action bar meets the rule, such as menu by default with a visible opt-in.
- **N3, major:** plan's log viewer is mapped onto a screen plan does not have.
  - Observed: plan mounts the viewer inside other screens, not as a screen of its own.
  - Sessions: a table row's visible `View log` button opens a side panel with an `Open task` link.
  - Task detail: the Execution Log is a tab; the route menu already holds Add to queue and Delete.
  - Settings, work loop and work logs embed it as a section.
  - Side panels and tabs have no Actions menu, so the downloads have no home there.
  - The wireframe's "Other sessions" is a plain list, not plan's sessions table or its phone cards with "Sort by".
  - Proposed: wireframe the task-detail tab and the session side panel, and say where their downloads go.
  - Proposed: show the sessions table with row menus, and as cards with a "Sort by" select on phones.
- **N4, major:** the trigger rule mis-anchors todos' status menu.
  - Observed: todos `task-list.js` attaches its status menu to `icon-button status-button` at the row start.
  - It passes no `align`, so W3 would end-align it to that row-start button.
  - The menu then hangs left of the button: over the sidebar on desktop, clamped to the edge on phones.
  - W3 says the five todos ⋯ menus end-align, and misses this sixth trigger.
  - Proposed: keep `start` as the default and set `end` explicitly on ⋯ triggers, or name the status menu.
- **N5, major:** a disabled item and its reason are unreachable by keyboard.
  - Observed: in the reader realm, ArrowDown runs Copy link, Open task, Download formatted, then wraps.
  - Download raw and "Operators and humans only" are never focused, so screen readers never announce them.
  - `menu.js` skips `aria-disabled` items the same way.
  - The hint joins the name without a space: "Download rawOperators and humans only".
  - It has no `aria-describedby`.
  - Proposed: keep disabled items focusable but inert, as the ARIA menu pattern allows, and describe them by the hint.
- **N6, minor:** `attachMenus` double-attach depends on call order.
  - Observed: plan's account button matches `[aria-haspopup="menu"][popovertarget]`.
  - The spec skips triggers `attachAccountMenu` already owns, but not the reverse.
  - If `attachMenus` runs first, `attachAccountMenu` attaches a second controller.
  - The wireframe shows no account menu; its avatar is a `span`.
  - Proposed: mark ownership both ways, or exclude account triggers; test both orders.
- **N7, minor:** Try again still wraps.
  - Observed: W5 says toast buttons stop wrapping, yet the wireframe shows "Try / again".
  - The button is 62 px wide at 1280, 57 at 390 and 50 at 320.
  - See [failed-bottom-1280-dark.png](review-wireframe-r2/failed-bottom-1280-dark.png) and [failed-bottom-320-light.png](review-wireframe-r2/failed-bottom-320-light.png).
  - Proposed: show the nowrap button in the wireframe.
- **N8, minor:** focus drops to `BODY` after Try again.
  - Observed: at every width and theme, pressing Enter on Try again leaves focus on `BODY`.
  - Proposed: return focus to the menu's trigger, or to the new toast.
- **N9, minor:** downloads share state across menus and toasts.
  - Observed: a pending raw download in the top menu disables Download raw in every session row.
  - A second download replaces the first's pending toast, so its progress vanishes.
  - Session 3's row saves `session-T0123-raw.log`, the screen's name.
  - Proposed: key running state and file names by source, and keep one toast per running download.
- **N10, minor:** toasts cover controls on phones.
  - Observed: at 390 and 320, the failure toast covers the ⋯ buttons of sessions 1 and 2.
  - The page has no end space to scroll them clear, and the pending toast never expires.
  - At 390 the pending toast covers the View control.
  - See [failed-bottom-390-light.png](review-wireframe-r2/failed-bottom-390-light.png) and [pending-menu-390-dark.png](review-wireframe-r2/pending-menu-390-dark.png).
  - Proposed: reserve the toast's block size at the page end while a toast shows.
- **N11, minor:** `downloadAction` ignores the existing toast download action.
  - Observed: `toast.js` already offers download toasts with `createFileDownload`.
  - W6 saves with a script click after seconds of async work, outside user activation.
  - Browsers may block that save or ask to allow multiple downloads.
  - W6 names `disabledReason`, but registry descriptors use `disabled-reason`.
  - Proposed: fall back to a toast download button when activation has lapsed, and reuse the registry key.
- **N12, minor:** declared files miss the gallery and API docs.
  - Observed: the menu hint and toast progress are new states, but `visual-style-gallery.html` is not declared.
  - `attachMenus`, `downloadAction` and `data-menu-align` need `naming.md` and ADR-0003 entries.
  - `CHANGELOG.md` changes but is not declared.
  - Proposed: declare them.
- **N13, nit:** smaller wireframe gaps.
  - The project switcher is 168 by 32 px, under the 44 px touch target.
  - The Raw view option is disabled for readers with no reason, unlike the menu items.
  - In light theme the disabled label is lighter than its hint, so the reason outweighs the action.
  - The failure toast puts two sentences on one line.
- **N14, nit:** the review page compares against the library demo, not round 1.
  - The left pane is a `before.cjs` capture; the UI rule asks for the old wireframe beside the new.
  - 320 px reuses the 390 px capture.

## Checks that passed
- Menus sit 4 px from their buttons, edges aligned, inside the viewport, at every width and theme.
- Bottom menus flip above; short windows scroll; RTL mirrors both alignments.
- Enter opens at the first item; ArrowUp opens at the last; Escape returns focus to the trigger.
- Selecting an item closes the menu and refocuses its trigger.
- Fast downloads save `session-T0123-formatted.txt` and say so in a toast.
- Pending items show "Preparing the file…"; failures name the file and the reason.
- Menu items, the Follow switch label and Try again are at least 44 px tall.
- `review.html` loads both panes and 36 screenshots, steps with `j` and `k`, keeps decisions, and exports Markdown.

## Merge conflicts
- `docs/design/ui-wireframes.html`: add/add conflict with T0367, T0368 and T0370.
- `CHANGELOG.md`: content conflict with T0367, T0368 and T0370, all appending to Unreleased.
- `docs/index.md`: conflict with T0367 and T0368, which insert at the same line; T0370 merges cleanly.
- `docs/specs/visual-style-guide.md`: only T0369 changes it, so no conflict.
- Checked with `git merge-tree`; we still suggest landing one page skeleton first.

## Comment for the worker
Rule text contradicts visible View/Follow/pager and the library's action bar; wireframe plan's real log places; trigger rule breaks todos status menu; disabled reasons unreachable by keyboard.
