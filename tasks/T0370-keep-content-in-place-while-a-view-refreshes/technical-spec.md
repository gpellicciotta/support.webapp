## Technical Specifications
Phase 1 adds a wireframe for design approval.
Phase 2 changes the library only after the human approves the [review page](review.html) entries.
Round 3 answers [round 1](review-findings-wireframe-r1.md) and [round 2](review-findings-wireframe-r2.md) findings.
Round 4 answers [round 3](review-findings-wireframe-r3.md) findings S1 to S10.
Round 5 answers [round 4](review-findings-wireframe-r4-agent.md) findings R4-01 to R4-12 and keeps error banner text whole at 320 px with 200% text and WCAG text spacing.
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
  - Rows carry `data-key`.
- W3: a view mounts its persistent parts once: header, tabs and one node per tab panel.
  - A tab switches at once; its panel shows kept content, or runs its own first load.
  - A nested loader is created once per panel, never inside a render.
  - It refreshes after the outer loader succeeds, and warns only about its own failure.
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
  - `task-detail.js` mounts the header, tabs and panels once and patches the header and steps.
  - It mounts the log viewer once per mount, outside any render.
  - `log-viewer.js` returns `{ refresh, close }`; stream events call `refresh()`.
  - Agent Logs rows get `data-key` and add their View log handler with `listen()`.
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
- W11: out of this task: T0381 aligns the banner icon; the screen stays scoped in the shared wireframe page.
- W12: kept from rounds 1 and 2:
  - Content stays during every reload; unchanged data touches nothing.
  - The loading line shows only when a first load takes longer than 300 ms.
  - A failed first load keeps the danger banner.
  - Retry is disabled while it runs or while refreshes are paused; after a successful Retry, focus moves to the view heading.
- W13: every time is a `<time datetime>` element in the reader's zone, with its UTC instant in a tooltip.
  - Local times read `HH:mm`; an earlier day reads `YYYY-MM-DD HH:mm`, wrapping only between date and time.
  - Each time is one tab stop; hover, focus or tap opens the tooltip, and Escape closes it.
  - One tooltip shows at a time, delegated from a node a refresh never replaces.
  - Only the active `<time>` carries `aria-describedby`; closing clears the attribute and tooltip text, and patching restores it on the active `<time>`.
  - The tooltip closes automatically when its `<time>` scrolls out of its container or viewport.
  - On phones a time is a 44 px target. T0367 and T0369 draw the same pattern.
- W14: on phones, nested insets shrink so 200% text with WCAG 1.4.12 text spacing keeps every word whole at 390 and 320 px with zero horizontal scroll.
  - The sample app fills the phone width; bars, notices, views, cards, empty states, and list rows use `min(..., 2.5vw)` inline padding so error banners keep `unavailable.` whole.
  - A banner inside a panel card spans the card's full width.
  - The sign-in card constrains itself to `min(100%, var(--width-narrow))`.
  - The Overview step list establishes `container-type: inline-size` so `.checkbox` stacks below `9em`.
- W15: menus and top-bar state follow T0369 and the visual style guide.
  - `data-menu-align` picks the aligned edge, 4 px inside every viewport edge; keys support arrows, Home, End, type-ahead, Escape, and Tab.
  - The view menu is "Actions" with vertical-dot `icon-more` matching `src/looks/neutral/icons.svg`, and "Download formatted".
  - Actions stays disabled when the view has no items (loading, first-load error) and hides on sign-in.
  - On sign-in, the top bar shows `Sign in` without signed-in project or account controls.
- W16: read-only access keeps controls in place, disabled, with one reason per panel, and all tab links stay at least 44 px wide.
- W17: task size (13 files, 1700 lines), W1–W20 spec alignment with `review.html`, and branch wording match across all task docs.
- W18: the top-bar account trigger uses the gallery's `.account-menu`, round `.account-menu__button`, `.avatar.avatar--sm` (initials when signed in, `icon-user` when signed out), and `.account-menu__panel` with `.account-menu__name`.
  - Icon-only controls carry no native `title` and show a delegated `.tooltip.tooltip--label` on mouse hover and `:focus-visible`.
- W19: field errors set `aria-invalid="true"` on the control, prepend `icon-alert`, and clear on input.
  - Empty states use catalog `<div class="empty-state">` with `.icon--lg`, `.empty-state__title`, and `.empty-state__text`.
  - Primary buttons use bare `.button`, and inline glyphs match `src/looks/neutral/icons.svg`.
- W20: empty `Add log` and `Sign in` submit buttons stay disabled until non-whitespace text is entered.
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
- Unit: `data-loader` delays the loading line 300 ms, patches refreshes, skips unchanged data, and follows a list end.
- Unit: a refresh failure prepends the two-line warning with the age; a new failure episode is announced.
- Unit: a `401` calls `onUnauthorized`, removes warnings, and disables Retry.
- Unit: a successful Retry focuses the heading.
- Unit: `auto-refresh` times the next poll from the settled `onPoll` promise, and sends nothing while paused.
- Unit: the refresh warning's age is a `<time datetime>` element in the reader's zone.
- Integration: a Playwright test samples the admin console status view every 100 ms through refreshes.
  It never sees the loading line after the first load; content, focus and checks survive changed data.

Completion check: `python scripts/devops.py check`
