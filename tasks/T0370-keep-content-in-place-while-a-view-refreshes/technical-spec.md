## Technical Specifications
Phase 1 adds a wireframe for design approval.
Phase 2 changes the library only after the human approves the [review page](review.html) entries.
Round 1 was rejected; round 2 answers findings F1 to F9 of [review-findings-wireframe-r1.md](review-findings-wireframe-r1.md).

### Source
- modernize.server commit `b680f4f2` refreshes a live view with `show({ refresh: true })` in `webapp/app.js`.
  It keeps the view under `aria-busy` until data arrives, then restores focus, selection and scroll.
- plan at commit `434cd2ac` reloads from Server-Sent Events in `web/static/events.js`.
  `views/task-detail.js` rebuilds the header, tabs and the Execution Log viewer on every event.
  A failed reload hides the content behind an error block.
  `api.js` re-shows the shell's Not signed in notice on every `401`, and the stream's fallback polls every 5 s.
- Today `data-loader.js` keeps content only for `quiet` loads, and every success replaces all children.

### Proposed Behavior
- W1: a new `dom-patch.js` exports `patchChildren(container, nodes)`.
  - It reuses nodes matched by `data-key`, else by position and tag, and updates attributes and text.
  - A control keeps its live value or check unless the rendered `value` or `checked` attribute changed.
  - `data-loader.js` patches every refresh of loaded content.
- W2: `dom-builders.js` `h()` records the `on*` listeners it adds; `patchChildren` swaps them onto reused nodes.
- W3: the outer patch leaves a `[data-patch-keep]` subtree alone; a nested loader refreshes itself.
- W4: a `401` calls `onUnauthorized(error)`, keeps the content, and shows no inline banner when the option is set.
  `attachAutoRefresh` gains `pause()` and `resume()`; no request goes out until sign-in.
- W5: plan calls `attachDataLoader(host, options).reload({ quiet: true })` from its stream handlers.
  Views with their own render code call `patchChildren`.
  After approval, a plan Backlog task adopts this for task detail, the Execution Log and the sign-in pause.
- W6: a failed refresh prepends a `.banner--warning` without a live role, above the kept content.
  - Line 1: `{{what}} could not be refreshed: {{detail}}.`; line 2: `Showing data from {{time}}.`
  - The time uses `Intl.DateTimeFormat` with hours and minutes.
  - `live-region.js` announces the text once; a repeated identical failure keeps the banner node.
- W7: Retry is disabled while it runs; after a successful Retry, focus moves to the view heading or the container.
- W8: the loading line shows only when a first load takes longer than 300 ms.
- W9: unchanged refresh data touches nothing; polls never overlap; a failed first load keeps the danger banner.

### Declared Files
- docs/design/ui-wireframes.html (added, phase 1)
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
- docs/index.md

Size estimate: 10 files, 520 lines

Size note: the counted change crosses the typical line because patching, pausing and the loader states land together.
Splitting them would ship a loader that still loses focus or keeps polling after a 401.

### Tests
- Unit: `patchChildren` reuses keyed and positional nodes, keeps focus, drafts and checks, and swaps `h()` listeners.
- Unit: `patchChildren` leaves `[data-patch-keep]` subtrees alone and applies server-side `checked` and `value` changes.
- Unit: `data-loader` delays the loading line 300 ms, patches refreshes, and skips unchanged data.
- Unit: a refresh failure prepends the two-line warning with the data age and announces it once.
- Unit: a `401` calls `onUnauthorized`; a successful Retry focuses the heading.
- Unit: `auto-refresh` skips polls while a returned promise is pending, and while paused.
- Integration: a Playwright test samples the admin console status view every 100 ms through refreshes.
  It never sees the loading line after the first load; content, focus and checks survive changed data.

Completion check: `python scripts/devops.py check`
