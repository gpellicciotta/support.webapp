# T0369 wireframe review, round 1

## Verdict
**Reject the wireframe.**
Placement is right, but the wireframe omits the human's Actions-menu-only rule, plan's log toolbar mapping, download progress and failure states, and attachMenus would end-align text pickers.

## Scope
- Branch `task/T0369-anchor-every-actions-menu-under-its-button-and` at `eda96b3`.
- Reviewed `review.html` entries W1 to W6, the `#actions-menu` wireframe, and the Human Decision of 2026-12-22.
- Checked consumers: plan `index.html`, `app.js` and `log-viewer.js`; modernize.server `app.js` at `4bf44532`.
- Searched sibling repos for `attachMenu(` calls.
- No library code landed: the branch changes only `CHANGELOG.md`, `docs/design/ui-wireframes.html` and `docs/index.md`.
- The worktree was left clean.

## Method
- Playwright opened the wireframe at 1280, 390 and 320 px, light and dark, 700 px tall.
- It opened the top-bar menu by keyboard and the run 1, run 2 and run 6 row menus by click.
- It measured gap, end edge and viewport clearance after the menu settled.
- It also sampled the first animation frame after opening, and windows 150 and 260 px tall.
- No console errors or failed requests.
- Screenshots are in [review-wireframe-r1/](review-wireframe-r1/).

## Measurements
- Top-bar menu: 4.0 px below its button, end edges equal, inside the viewport, at every width and theme.
- Run 1 and run 2 near the bottom: flipped above, 4.0 px gap, end edges equal, inside the viewport.
- Run 6 mid-page: 4.0 px below, end edges equal.
- 150 px window: the menu opens below, capped at 45.6 px, scrolls, and ends 4 px above the bottom.
- No horizontal page scroll at 320, 390 or 1280 px.
- Keyboard: Enter opens and focuses the first item, arrows wrap, Escape closes and returns focus to the button.

## Findings
- **F1, major: the human's Actions-menu rule is missing.**
  - Observed: no W-entry, wireframe note or declared file covers the rule.
  - The rule: every action goes in the Actions menu; a visible button only where it adds a lot of value.
  - `docs/specs/visual-style-guide.md` is not in Declared Files, though the decision requires it.
  - Proposed: add a W-entry and the style-guide text, and declare the file.
- **F2, major: the wireframe does not show a real consumer toolbar under the rule.**
  - Observed: plan's log viewer shows visible `Formatted`, `Entries`, `Raw`, `Follow`, `Download raw`, `Load earlier` and `Load more` controls.
  - modernize.server `4bf44532` keeps "its main action visible", which conflicts with "never by default".
  - The wireframe only shows a bare top bar with a ⋯ button.
  - Proposed: wireframe plan's log viewer, and say which controls stay visible and why.
- **F3, major: `attachMenus` would mis-anchor existing plan menus.**
  - Observed: plan's `#project-switcher` is a text trigger with `aria-haspopup="menu"` and `popovertarget`.
  - With the new end default, `attachMenus(document)` would end-align it; modernize passes `align: 'start'` for such pickers.
  - Plan's account button matches too, so it could be attached twice.
  - Plan rebuilds View actions items and calls `hidePopover` itself, which may double-handle selection.
  - Proposed: read alignment from a data attribute, skip attached triggers, and show the project switcher in the wireframe.
- **F4, major: download actions have no busy, disabled or failure state.**
  - Observed: plan's `Download raw` pages through every log entry first, which can take seconds.
  - Plan disables it for non-operators and while busy, and shows fetch errors in a status line.
  - The wireframe saves at once and only says "Downloaded run-12.log.".
  - Proposed: show a disabled item with its reason, a pending toast or status, and a failure message.
- **F5, minor: changing the `attachMenu` default touches more consumers than W1 lists.**
  - Observed: todos.webapp calls `attachMenu` without `align` in `all-tasks.js`, `notes.js`, `lists.js`, `list.js` and `task-list.js`.
  - These menus will move on upgrade.
  - Proposed: list them in W1 and record the change under Changed in the changelog.
- **F6, minor: the first frame can paint the menu at the browser's center.**
  - Observed: in 1 of 6 runs, the first animation frame showed the menu at top 253, left 544.
  - It sat over the page center before the async `toggle` handler placed it.
  - Proposed: place the panel in `beforetoggle`, and make the browser test assert the first frame.
- **F7, nit: `downloadAction` takes a fixed `filename`.**
  - Observed: plan saves `output.log` today; real names depend on the task and run.
  - Proposed: accept a function for `filename`, resolved at run time.
- **F8, nit: the wireframe menu lacks Home, End and type-ahead.**
  - The library menu already has them, so this only affects the wireframe demo.

## Answers to worker questions
- The add/add conflict on `docs/design/ui-wireframes.html` affects T0367, T0368, T0369 and T0370.
  - All four add the file as new.
  - We suggest landing one page skeleton first, then adding each screen as its own section.
- The eight `button-alignment.spec.js` failures predate this task; tracking them as T0373 is right.
