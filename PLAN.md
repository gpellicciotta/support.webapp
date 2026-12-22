# Project Planning
An overview of all tasks and their planning, possibly split by milestone.

## Next Milestone
- [ ] T0377 Fix the button-alignment gallery checks, which fail on main since the gallery's #form section holds two forms.
- [ ] T0365 Attach the gallery Column form fields so their help hover preview and click toggle work.
- [ ] T0366 Give the field help preview a gap, drop its describedby while expanded, document the mouse-only exception, and test placement.
- [ ] T0374 Stop form labels breaking mid-word at 320 px in the label-column layout.
- [ ] T0379 [needs: T0367] Add a sticky total row, header help or link beside sort buttons, and Load more paging to the sortable table.
- [ ] T0378 Add a chip multi-select combo box with type-ahead over labeled, async choices, promoted from modernize.server's profile view.
- [!] T0367 [reason: needs review: wireframe round 3 in review.html applies Q1-Q5 and N-01 to N-15; approve before app work] [owner: @claude] Add a sortable and filterable table to the design system, promoted from modernize.server.
- [ ] T0368 [needs: T0378] [owner: @claude] Add list and map editor fields to the design system, promoted from the modernize.server profile view.
- [!] T0369 [reason: needs review: approve round 3 wireframe entries W1 to W12 in review.html, including label casing and the action bar follow-up, before changing the library] [owner: @claude] Anchor every Actions menu under its button and add Download actions, promoted from modernize.server.
- [ ] T0370 [owner: @claude] Keep content in place while a view refreshes, replacing it only after the refresh succeeds.
- [ ] T0372 [needs: T0367, T0368, T0369, T0370, T0378] Release support.webapp with the promoted table, editors, anchored menus, steady refresh and resizable panels.

## Backlog
- [-] T0375 [reason: Duplicate of T0374, whose requirements already stack a label above its control when a word does not fit.] Stack label-column form labels above their controls below a container width, so labels never break mid-word.
- [-] T0373 [reason: Duplicate of T0377, which names the cause: the gallery #form section now holds two forms.] Fix the button alignment browser tests that the second gallery form from commit 97810f0 broke.
