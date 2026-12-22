# Project Planning
An overview of all tasks and their planning, possibly split by milestone.

## Next Milestone
- [x] T0376 Add a shared ui-wireframes.html skeleton with scoped screen scripts and one theme control, so T0367 to T0370 merge cleanly.
- [x] T0364 Show a field's help text as a tooltip when hovering its help button on desktop, keeping the click toggle.
- [x] T0363 Offer the Todos app settings icon as a standard support.webapp icon for all apps.
- [x] T0317 Add a public glyph inset token and edge modifier so icon buttons align by glyph outside the shell.
- [x] T0316 Add a label-column form layout whose labels align with the first text line of their controls.
- [x] T0315 Ship the geometry alignment assertions as a reusable Playwright helper for consuming apps.
- [x] T0314 Expose the field text inset as a public token so message lines outside a field wrapper align with control text.
- [x] T0318 Let the admin console frame show the app icon before its title
- [x] T0319 Draw the help icon of the bright look with its circle, as the other looks do
- [x] T0320 Add a version filter and text search to the admin Changelog screen
- [~] T0367 [owner: @claude] Add a sortable and filterable table to the design system, promoted from modernize.server.
- [!] T0368 [reason: needs review: Approve round 4 of the list and map wireframe, now in the shared page's #wf-list-map screen, via review.html entries P1 to P11, L1, and M1.] [owner: @claude] Add list and map editor fields to the design system, promoted from the modernize.server profile view.
- [!] T0369 [reason: needs review: approve round 3 wireframe entries W1 to W12 in review.html, including label casing and the action bar follow-up, before changing the library] [owner: @claude] Anchor every Actions menu under its button and add Download actions, promoted from modernize.server.
- [ ] T0370 [owner: @claude] Keep content in place while a view refreshes, replacing it only after the refresh succeeds.
- [x] T0371 Make the side navigation and side panels resizable, remembering each width per browser.
- [ ] T0372 [needs: T0367, T0368, T0369, T0370] Release support.webapp with the promoted table, editors, anchored menus, steady refresh and resizable panels.

## Backlog
- [ ] T0375 Stack label-column form labels above their controls below a container width, so labels never break mid-word.
- [ ] T0374 Stop form labels breaking mid-word at 320 px in the label-column layout.
- [ ] T0373 Fix the button alignment browser tests that the second gallery form from commit 97810f0 broke.
- [ ] T0366 Give the field help preview a gap, drop its describedby while expanded, document the mouse-only exception, and test placement.
- [ ] T0365 Attach the gallery Column form fields so their help hover preview and click toggle work.
- [ ] T0377 Fix the button-alignment gallery checks, which fail on main since the gallery's #form section holds two forms.
