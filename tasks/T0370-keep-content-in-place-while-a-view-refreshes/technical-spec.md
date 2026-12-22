## Technical Specifications
Phase 1 adds a wireframe for design approval.
Phase 2 changes the library only after the human approves the [review page](review.html) entries W1 to W6.

### Source
- modernize.server commit `b680f4f2` refreshes a live view with `show({ refresh: true })` in `webapp/app.js`.
  It keeps the view under `aria-busy` until data arrives, then restores focus, selection and scroll after re-rendering.
- The plan web UI should reuse that behavior through this package.
- Today `data-loader.js` keeps content only for `quiet` loads.
  A failed quiet load, a Retry, and every non-quiet load still drop the content; see `before-*.png`.

### Proposed Behavior
- W1: once a container shows loaded content, every later load keeps it under `aria-busy` until new data arrives.
  The loading line shows only while a container has no loaded content.
  `cancel()` or a new `reset: true` option returns a container to its first-load state.
- W2: a failed load on loaded content prepends a `.banner--warning` with `role="status"`, keeping the content.
  Text: `{{what}} could not be refreshed: {{detail}}. Showing the last loaded data.`, with Retry.
  A 401 says `Sign in again.` and offers Sign in.
  A repeated identical failure leaves the banner node alone, so it is announced once.
  The next successful load removes the banner.
- W3: a refresh (`quiet: true`) whose data equals the shown data changes nothing in the DOM.
  Equality compares `JSON.stringify` output by default; an `isEqual(previous, next)` option overrides it.
  A non-quiet load always renders, because its render may depend on filters or paging outside the data.
- W4: `attachAutoRefresh` waits for a promise returned by `onPoll` before timing the next poll.
  Polls therefore never overlap, so newest-wins aborts never starve a slow refresh.
- W5: a Retry button is disabled while its load runs.
- W6: the first-load failure keeps today's `.banner--danger` with `role="alert"`.

### Declared Files
- docs/design/ui-wireframes.html (added, phase 1)
- src/js/data-loader.js
- src/js/auto-refresh.js
- src/js/admin-overview.js
- tests/unit/data-loader.test.js
- tests/unit/auto-refresh.test.js
- tests/e2e/data-loader.spec.js
- docs/specs/components.md
- docs/adrs/ADR-0003-components-and-patterns.md
- docs/index.md

Size estimate: 8 files, 360 lines

### Tests
- Unit: `data-loader` first load shows the loading line; a refresh success replaces content without it.
- Unit: a refresh failure prepends the warning banner and keeps content; a 401 offers Sign in.
- Unit: unchanged data keeps the same nodes and the focused element; `isEqual` overrides equality.
- Unit: `auto-refresh` skips polls while a returned promise is pending and resumes after it settles.
- Integration: a Playwright test samples the admin console status view every 100 ms through refreshes.
  It never sees the loading line after the first load, and the content stays through a failure.

Completion check: `python scripts/devops.py check`
