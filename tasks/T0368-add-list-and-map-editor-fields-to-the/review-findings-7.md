---
task: T0368
round: 7
verdict: approved
blocking: 0
reviewer: "@gemini"
reviewed_at: 2026-12-24T03:20:21Z
reviewed_commit: "f954f4a5"
base_commit: "cf08728"
branch: task/T0368-add-list-and-map-editor-fields-to-the
session: antigravity-20261224-fadbed
session_agent: antigravity
session_created_at: 2026-12-24T03:07:27Z
---
# Review Findings: Task T0368 (Round 7)

## Summary
Approved at commit `f954f4a5` with 0 blocking defects. All three blocking defects from Round 6 are resolved and verified against code, automated tests, and 22 side-by-side wireframe-vs-app screenshots at 1280 px and 390 px in light and dark themes (including overlays and states):
- **AJ7 (`Copybook libraries` reorderable):** Enabled `reorderable: true` in `docs/design/ui-wireframes.html` (`MODERNIZE_SETTINGS`) and `src/demo/gallery.js` (`listSpecimens.libraries`), updated `src/demo/visual-style-gallery.html` copy and `technical-spec.md`, and verified Move up/down controls and reordering in both wireframe and gallery while `Embed origins` remains unordered.
- **390 px stacked `.field__help` alignment:** Removed the stale `#wf-list-map .field__help` override in `docs/design/ui-wireframes.html` (preserving the table-cell rule) and tightened Playwright alignment assertions in `tests/e2e/ui-wireframes.spec.js` and `tests/e2e/list-field.spec.js`. Measured 0.00 px delta between wireframe and app at both 1280 px (label start) and 390 px (hint/control-text start, 13 px inset per T0397).
- **`attachHelpToggle` scrollIntoView:** Added `help.scrollIntoView?.({ block: 'nearest' })` on expand in `src/js/field.js`, updated `docs/specs/components.md` and `CHANGELOG.md`, and added a bottom-edge Playwright regression test in `tests/e2e/list-field.spec.js`. Verified opened help stays within a 640 px viewport at both 390 px (`bottom: 639.7`) and 1280 px (`bottom: 640.4`).
- **Additional rework:** Added the `createMapField` `destroy()` unit test in `tests/unit/map-field.test.js`.
- **Verification run:** `python scripts/devops.py lint` exit 0 (29 markdown files, ruff, eslint); `python scripts/devops.py tests` exit 0 (68 pytest + 3018 Vitest passed); `PW_WORKERS=6 npx playwright test tests/e2e/list-field.spec.js tests/e2e/ui-wireframes.spec.js tests/e2e/field.spec.js tests/e2e/form.spec.js --reporter=line` exit 0 (672 passed, 4 skipped, 0 failed); zero console errors, page errors, or HTTP >= 400 responses during visual capture.

### Side-by-Side UI Pairs (Wireframe Left, App Right)

![UI pair: list-field 1280 light](round-7-list-field-1280-light.png)

![UI pair: list-field 1280 dark](round-7-list-field-1280-dark.png)

![UI pair: list-field 390 light](round-7-list-field-390-light.png)

![UI pair: list-field 390 dark](round-7-list-field-390-dark.png)

![UI pair: Copybook libraries 1280 light](round-7-copybook-1280-light.png)

![UI pair: Copybook libraries 1280 dark](round-7-copybook-1280-dark.png)

![UI pair: Copybook libraries 390 light](round-7-copybook-390-light.png)

![UI pair: Copybook libraries 390 dark](round-7-copybook-390-dark.png)

![UI pair: map-field 1280 light](round-7-map-field-1280-light.png)

![UI pair: map-field 1280 dark](round-7-map-field-1280-dark.png)

![UI pair: map-field 390 light](round-7-map-field-390-light.png)

![UI pair: map-field 390 dark](round-7-map-field-390-dark.png)

![UI pair: help tooltip 1280 light](round-7-help-tooltip-1280-light.png)

![UI pair: help tooltip 390 light](round-7-help-tooltip-390-light.png)

![UI pair: help open 1280 light](round-7-help-open-1280-light.png)

![UI pair: help open 1280 dark](round-7-help-open-1280-dark.png)

![UI pair: help open 390 light](round-7-help-open-390-light.png)

![UI pair: help open 390 dark](round-7-help-open-390-dark.png)

![UI pair: map server error 1280 light](round-7-map-error-1280-light.png)

![UI pair: map server error 390 light](round-7-map-error-390-light.png)

![UI pair: settings table 1280 light](round-7-table-1280-light.png)

![UI pair: settings table 1280 dark](round-7-table-1280-dark.png)

## Defects
None.

## Process Gaps
- **[Non-blocking] Duplicate component styles in `docs/design/ui-wireframes.html`:** The screen still retains `#wf-list-map .list-field*` and `#wf-list-map .map-field*` rules now superseded by `src/css/components/list-field.css` and `src/css/components/map-field.css` (acknowledged in `validation-proof.md` as deferred to avoid a wider wireframe refactor; currently matches the library visually with zero deviation).

## Required Rework
None.
