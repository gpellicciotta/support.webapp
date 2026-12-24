## Technical Specifications
Phase 1 adds a wireframe for design approval.
Phase 2 changes the library only after the human approves the [review page](review.html) entries.
Round 3 answers [round 1](review-findings-wireframe-r1.md) and [round 2](review-findings-wireframe-r2.md) findings.
Round 4 answers [round 3](review-findings-wireframe-r3.md) findings S1 to S10.
Round 5 answers [round 4](review-findings-wireframe-r4-agent.md) findings R4-01 to R4-12 and keeps error banner text whole at 320 px with 200% text and WCAG text spacing.
Round 6 rebased on `main` (`aca9e92`) and answered [round 5](review-findings-wireframe-r5-agent.md) findings R5-01 to R5-09, applying the Human Decision on R5-03.
Round 7 rebased on `main` (`9097fab`), committed at `c18c11e`, and answered [round 6](review-findings-wireframe-r6-agent.md) findings R6-01 to R6-09.
Round 8 rebases on `main` (`22462dd`), commits at `f855f27`, and answers [round 7](review-findings-wireframe-r7-agent.md) findings R7-01 and R7-02.
Round 9 stays on `main` (`22462dd`), commits at `d60b079`, and answers [round 8](review-findings-wireframe-r8-agent.md) finding R8-02 (R8-01 and R8-03 moved to `plan#T0981` by the round 8 Human Decision).
The screen is `#wf-steady-refresh` of the shared `docs/design/ui-wireframes.html` page on `main`.

### Source
- modernize.server commit `b680f4f2` refreshes a live view with `show({ refresh: true })` in `webapp/app.js`.
- plan at commit `434cd2ac` reloads from Server-Sent Events in `web/static/events.js`.
  - `openStream` has no pause; after a `401` it polls every 5 s forever.
  - `api.js` re-shows the Not signed in notice on each `401`, even after a dismissal.
  - `views/task-detail.js` rebuilds the header, tabs and panel on every event.
  - Its `logPanel` calls `mountLogViewer` inside each render, which fetches into a fresh host.
  - plan builds nodes with `dom.js` `el()` and adds 104 listeners with `addEventListener`.

### Proposed Behavior
- W1: `dom-patch.js` exports `patchChildren(container, nodes)`.
  - It reuses nodes matched by `data-key`, else by position and tag, and copies attributes and text.
  - The browser's dirty-value rules keep a value, check or selection the user changed.
  - An untouched control follows the server.
  - Apps revert their own failed optimistic edits; a refresh does not.
  - A `[data-patch-keep]` subtree is left alone.
- W2: `dom-patch.js` exports `listen(node, type, handler)`, which records the listener.
  - `patchChildren` moves recorded listeners onto the reused node; `dom-builders.js` `h()` uses `listen()`.
  - A listener added with `addEventListener` stays with the old node.
  - Patched views add handlers with `listen()`, or delegate them from a node that is never replaced.
  - Rows carry unique `data-key` values (runs keep growing turns and unique run ids so keys and UTC tooltip ids never collide; the turn badge reads `Turn {{n}}` without a maximum across all turns, matching plan without `max-turns`).
- W3: a view mounts its persistent parts once: header, tabs and one node per tab panel.
  - A tab switches at once; its panel shows kept content, or runs its own first load.
  - A nested loader is created once per panel, never inside a render.
  - It refreshes after the outer loader succeeds, and warns only about its own failure.
  - Unmounting a view calls `destroy()`, cancelling its outer and nested loaders so late results never write into a replaced view.
- W4: a `401` pauses refreshes until sign-in.
  - `data-loader.js` calls `onUnauthorized(error)` and keeps the content.
  - `attachAutoRefresh` gains `pause()` and `resume()`; a paused poll sends nothing.
  - Pausing removes every refresh warning and its Retry.
  - A write still sends; its `401` keeps the draft, or reverts the check, with a reason.
  - The app's sign-in success calls `resume()` before it opens the destination.
  - The sign-in page never polls; its own `401` is the Invalid token form error.
  - The notice shows once per pause; Dismiss hides it until the next sign-in.
- W5: the plan adoption task, queued in plan's Backlog after approval:
  - `openStream` returns `{ close, pause, resume }`.
    `pause()` closes the `EventSource` and stops polling; `resume()` reopens it.
  - `app.js` pauses the shell stream and every view stream once, in `onSignedOut`.
    `context.onSignedIn` resumes them.
  - `task-detail.js` mounts the header, tabs and panels once, patches the header and steps, and cancels loaders on unmount via `destroy()`.
  - It mounts the log viewer once per mount, outside any render.
  - `log-viewer.js` returns `{ refresh, close }`; stream events call `refresh()`.
  - Agent Logs rows get unique `data-key` and add their View log handler with `listen()`.
  - A failed reload keeps the content under the refresh warning.
- W6: open shell menus stay open through a refresh.
  - Patching the Actions menu items in place keeps the open menu and its focused item.
- W7: the screen follows plan's shape: wrapping link tabs with `aria-current`, a Dismiss button on the sign-in notice, and an `Invalid token` form error on the sign-in page.
- W8: a scroll container at its end before a patch stays at its end after it.
- W9: the refresh warning reads `{{what}} could not be refreshed: {{detail}}.`, then `Showing data from {{age}}.`
  - The age is a `<time datetime>` element, as W13 describes; data from an earlier day adds the date.
  - A different failure updates the kept banner in place.
  - Each new failure episode is announced through the live region.
- W10: `attachAutoRefresh` replaces `setInterval` with a timer started when the previous `onPoll` promise settles.
  - Nested loaders run only after the outer loader succeeds, so warnings never stack.
- W11: out of this task: T0381 aligned the banner icon; T0369 (`#wf-actions-menu` / `downloadAction`) owns download progress and completion toasts; the screen stays scoped in the shared wireframe page.
- W12: kept from rounds 1 and 2, with loading live-region and focus fixes:
  - Content stays during every reload; unchanged data touches nothing.
  - An empty polite `.loading__status` with `aria-atomic="true"` mounts once per loader (and on sign-in) before requests, sets its text after 300 ms, and clears without replacing the live region.
  - A failed first load keeps its danger banner in place while a retry runs.
  - Retry uses `aria-disabled="true"` while running so focus stays on Retry if it fails again; after a successful outer Retry, focus moves to the view heading; after a successful nested Retry, focus moves to that panel's list or card.
  - After keyboard sign-in, focus moves to the view and then to the task heading once it loads.
- W13: every time is a `<time datetime>` element in the reader's zone, with its UTC instant in its own per-time tooltip (matching T0369 and `attachTooltip`).
  - Local times read `HH:mm`; an earlier day reads `YYYY-MM-DD HH:mm`, wrapping only between date and time.
  - Each time is one tab stop with a permanent unique `aria-describedby` pointing at its own tooltip, so screen readers read its UTC instant in browse mode too.
  - One delegated controller opens one tooltip at a time on hover, focus, or tap, closes it on Escape or when its `<time>` scrolls out of view, and re-places it after a patch.
  - On phones a time is a 44 px target. T0367, T0369, and T0370 share this pattern.
- W14: on phones, nested insets shrink so 200% text with WCAG 1.4.12 text spacing keeps every word whole at 390 and 320 px with zero horizontal scroll.
  - The sample app fills the phone width; bars, notices, views, cards, empty states, and list rows use `min(..., 2.5vw)` inline padding so error banners keep `unavailable.` whole.
  - A banner inside a panel card spans the card's full width.
  - The sign-in card constrains itself to `min(100%, var(--width-narrow))`.
  - The Overview step list keeps `container-type: inline-size` as defensive styling below `9em`; at 320 px with 200% text and spacing, the reduced phone insets leave `288 px` (`9em`), so labels stay whole beside their checkboxes.
- W15: menus and top-bar state follow T0369 and the visual style guide's Actions menu rule on `main`.
  - `data-menu-align` picks the aligned edge, 4 px inside every viewport edge; keys support arrows, Home, End, type-ahead, Escape, and Tab.
  - The view menu is "Actions" with vertical-dot `icon-more` matching `src/looks/neutral/icons.svg`, plain actions first, then a separator and "Download formatted" (whose toasts T0369 owns).
  - Disabled menu items use `.menu__label` and `.menu__hint` with `aria-labelledby` and `aria-describedby`.
  - Actions hides while the view has no actions (loading, first-load error, first-load 401, sign-in), checking focus before clearing the menu so focus on the button or inside the open menu moves to the view and then to the task heading.
  - On sign-in, the top bar shows `Sign in` without signed-in project or account controls.
- W16: read-only access keeps controls in place, disabled, with one reason per panel, and all tab links stay at least 44 px wide.
- W17: task size (13 files, 1700 lines), W1–W20 spec alignment with `review.html`, and post-rebase branch hashes (`main` `22462dd`, round 9 `d60b079`) match across all task docs.
- W18: the top-bar account trigger uses the gallery's `.account-menu`, round `.account-menu__button`, `.avatar.avatar--sm` (initials when signed in, `icon-user` when signed out), and `.account-menu__panel` with `.account-menu__name`.
  - Icon-only controls keep their native `title` attribute (matching the style guide and T0369), remove it while their delegated `.tooltip.tooltip--label` is open on hover or `:focus-visible`, and restore it on close.
- W19: field errors — Add log, Overview step saves, and Sign in Invalid token — announce through the shared polite live region (no late `role="alert"`), set `aria-invalid="true"` and `aria-describedby` on the control, prepend `icon-alert`, and clear on input or retry.
  - Overview step errors render as `.field__error` directly after their own checkbox inside the step item so `field.css` aligns them with the checkbox label.
  - Empty states use catalog `<div class="empty-state">` with `.icon--lg`, `.empty-state__title`, and `.empty-state__text`; a first-load 401 renders its empty state in the panel area under the tabs reading "Sign in from the account menu to resume updates." so it stays accurate after Dismiss.
  - Primary buttons use bare `.button`, and inline glyphs match `src/looks/neutral/icons.svg`.
- W20: per the round 5 Human Decision, `Add log` and `Sign in` stay disabled until their field has non-whitespace text, using `aria-disabled="true"` and a visible stated reason linked by `aria-describedby`.
  - `Add log` uses T0369's row layout (`flex: 1 1 12rem` field, `flex: none` button on the end edge, wrapping to the end edge below `12rem`) and renders its reason as a `.field__hint` inside the note's `.field`, so `field.css` aligns it with the input text at all widths.
  - `Sign in` puts its button in a `.form__actions` row on the end edge and renders its reason as a second `.field__hint` inside the token `.field` after the existing hint, aligned with the input text by `field.css`.
  - Dismissing the sign-in notice by keyboard moves focus to the view heading (or account button).

### Declared Files
- docs/design/ui-wireframes.html (phase 1)
- src/js/dom-patch.js (added)
- src/js/dom-builders.js
- src/js/data-loader.js
- src/js/auto-refresh.js
- src/contract.json
- tests/unit/dom-patch.test.js (added)
- tests/unit/data-loader.test.js
- tests/unit/auto-refresh.test.js
- tests/e2e/data-loader.spec.js
- docs/specs/components.md
- docs/adrs/ADR-0003-components-and-patterns.md
- docs/specs/naming.md

Size estimate: 13 files, 1700 lines

Size note: patching, listeners, pausing and the loader states land together.
Without all of them, a loader still loses focus, keeps stale handlers, or polls after a 401.
The wireframe counts: `ui-wireframes.html` is a modified file of about 1130 changed lines.
The library part stays about 12 files and 560 lines, so the task crosses the large line.

### Tests
- Unit: `patchChildren` reuses keyed and positional nodes and keeps focus, drafts, checks and scroll.
- Unit: `patchChildren` moves `listen()` handlers, and leaves `[data-patch-keep]` subtrees alone.
- Unit: untouched controls follow new `value` and `checked` attributes.
- Unit: `data-loader` delays the loading line 300 ms, patches refreshes, skips unchanged data, follows a list end, and ignores late results after `destroy()`.
- Unit: a refresh failure prepends the two-line warning with the age; a new failure episode is announced.
- Unit: a `401` calls `onUnauthorized`, removes warnings, and disables Retry.
- Unit: a successful outer Retry focuses the heading; a successful nested Retry focuses its panel list or card.
- Unit: `auto-refresh` times the next poll from the settled `onPoll` promise, and sends nothing while paused.
- Unit: the refresh warning's age is a `<time datetime>` element in the reader's zone.
- Integration: a Playwright test samples the admin console status view every 100 ms through refreshes.
  It never sees the loading line after the first load; content, focus and checks survive changed data.

Completion check: `python scripts/devops.py check`
