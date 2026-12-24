---
task: T0368
round: 6
verdict: rejected
blocking: 3
reviewer: "@gemini"
reviewed_at: 2026-12-24T02:21:40Z
reviewed_commit: "e2e91943"
base_commit: "cf08728"
branch: task/T0368-add-list-and-map-editor-fields-to-the
session: antigravity-20261224-a64635
session_agent: antigravity
session_created_at: 2026-12-24T02:14:18Z
---
# Review Findings: Task T0368 (Round 6)

## Summary
Rejected with 3 blocking defects found across implementation, wireframe alignment, and side-by-side visual verification at 1280 px and 390 px in light and dark themes. Automated checks pass (`python scripts/devops.py lint` exit 0, `python scripts/devops.py tests` 68 pytest + 3017 Vitest passed, Playwright `list-field.spec.js` and `ui-wireframes.spec.js` 556 passed, 4 skipped, 0 failed) and core component behavior (add, remove, duplicate/alias handling, JSON value shapes, reorderable Project roots, tooltips, server errors, and dark/light tokens) matches the wireframe. However, human-approved decision AJ7 (reorderable `Copybook libraries`) was not applied, stacked opened `.field__help` at 390 px deviates by 13 px between the wireframe and the running app, and `attachHelpToggle` in `src/js/field.js` does not scroll newly opened help into view.

### Side-by-Side UI Pairs (Wireframe Left, App Right)

![UI pair: list-field 1280 light](round-6-list-field-1280-light.png)

![UI pair: list-field 1280 dark](round-6-list-field-1280-dark.png)

![UI pair: list-field 390 light](round-6-list-field-390-light.png)

![UI pair: list-field 390 dark](round-6-list-field-390-dark.png)

![UI pair: map-field 1280 light](round-6-map-field-1280-light.png)

![UI pair: map-field 1280 dark](round-6-map-field-1280-dark.png)

![UI pair: map-field 390 light](round-6-map-field-390-light.png)

![UI pair: map-field 390 dark](round-6-map-field-390-dark.png)

![UI pair: help tooltip 1280 light](round-6-help-tooltip-1280-light.png)

![UI pair: help open 1280 light](round-6-help-open-1280-light.png)

![UI pair: help open 390 light](round-6-help-open-390-light.png)

![UI pair: help open 390 dark](round-6-help-open-390-dark.png)

![UI pair: map server error 390 light](round-6-map-error-390-light.png)

![UI pair: settings table 1280 light](round-6-table-1280-light.png)

![UI pair: settings table 1280 dark](round-6-table-1280-dark.png)

![UI pair: Copybook libraries 1280 light](round-6-copybook-1280-light.png)

## Defects
1. **[Blocking] Unmet approved decision AJ7: `Copybook libraries` is not reorderable.**
   - The task file records the human's approved decision under Round 12/13: *"AJ7: Copybook libraries is reorderable too. [Why] Its libraries are searched in order, so order changes the result."*
   - `docs/design/ui-wireframes.html` (`MODERNIZE_SETTINGS`, line 3030) and `src/demo/gallery.js` (`listSpecimens.libraries`, line 213) omit `reorderable: true` on `Copybook libraries`, so its rows render only a remove button (see `round-6-copybook-1280-light.png`, `round-6-list-field-1280-light.png`, and `round-6-list-field-390-light.png`).
   - `tests/e2e/ui-wireframes.spec.js` (line 1141) still asserts `#wf-list-map-modernize-form .list-field` has 0 Move buttons, and `src/demo/visual-style-gallery.html` (line 824) does not mention that `Copybook libraries` is reorderable.
2. **[Blocking] Styling deviation at 390 px: opened `.field__help` in stacked phone-heading forms is indented 13 px in the app vs 0 px in the wireframe.**
   - Side-by-side inspection (`round-6-help-open-390-light.png` and `round-6-help-open-390-dark.png`) and computed-style measurement confirm `padding-inline-start: 0px` in `#wf-list-map` (flush with the heading label) vs `padding-inline-start: 13px` (`--field-text-inset`) in the gallery app.
   - `docs/design/ui-wireframes.html` (lines 552–561) still keeps a stale pre-T0397 `#wf-list-map .field__help { padding-inline: 0; ... }` rule, whereas `main`'s T0397 (`cf08728d`) intentionally styled stacked `.field__help` with `padding-inline: var(--_field-text-inset)` in `src/css/components/field.css` (and locked that in `docs/specs/components.md` and `tests/unit/field.test.js`).
   - `tests/e2e/list-field.spec.js` (lines 284–286) masked this divergence by accepting either label start or hint start.
   - Decision note: Commit `e2e91943` already aligned `#wf-list-map` with T0397's `form.css` rules; removing `#wf-list-map .field__help` aligns the wireframe with T0397's `field.css`. If the human instead wants stacked `.field__help` flush with the label (`padding-inline: 0`) rather than aligned with control text as T0397 specified, a human decision is needed to update `field.css`, `components.md`, and `tests/unit/field.test.js`.
3. **[Blocking] `attachHelpToggle` does not scroll opened help into view when triggered near the bottom of the viewport.**
   - `technical-spec.md` (line 82) and the approved wireframe (`docs/design/ui-wireframes.html`, line 3121) require `help.scrollIntoView({ block: 'nearest' })` when opening help so toggles near the bottom edge never open help off-screen.
   - `src/js/field.js` (`attachHelpToggle`, lines 131–137) toggles `help.hidden` without calling `help.scrollIntoView?.({ block: 'nearest' })`.
   - Verified in Chromium at 390×640 on `src/demo/visual-style-gallery.html`: scrolling `#list-field .field__help-toggle` to the bottom edge and clicking it opens `.field__help` completely below the viewport (`y: 643.7`, `height: 42`, `viewportHeight: 640`).

## Process Gaps
- **[Non-blocking] Duplicate component styles in `docs/design/ui-wireframes.html`:** Lines 570–759 retain ~180 lines of `#wf-list-map .list-field*` and `#wf-list-map .map-field*` rules now superseded by `src/css/components/list-field.css` and `map-field.css` (including rotating `chevron-down` 180° instead of using `#wf-list-map-icon-chevron-up`). Dropping redundant rules avoids drift like Defect 2.
- **[Non-blocking] Missing `destroy()` unit test for `createMapField`:** `tests/unit/list-field.test.js` covers `destroy()`, while `tests/unit/map-field.test.js` does not yet assert post-destroy behavior.
- **[Non-blocking] Stale sentence in `technical-spec.md`:** Line 39 still reads *"Project roots is reorderable; Embed origins and Copybook libraries are not."*, predating the approved AJ7 decision.

## Required Rework
1. **Apply AJ7 (`reorderable: true` on `Copybook libraries`):**
   - Set `reorderable: true` on `Copybook libraries` in `docs/design/ui-wireframes.html` (`MODERNIZE_SETTINGS`) and `src/demo/gallery.js` (`listSpecimens.libraries`).
   - Update `src/demo/visual-style-gallery.html` copy, `tests/e2e/ui-wireframes.spec.js` (assert `Copybook libraries` has Move up/down buttons while `Embed origins` stays unordered), and `tests/e2e/list-field.spec.js` to verify reordering on `Copybook libraries`.
2. **Eliminate the 390 px stacked `.field__help` alignment deviation between wireframe and app:**
   - Remove the stale `#wf-list-map .field__help` override in `docs/design/ui-wireframes.html` (keeping table-cell `padding-inline: 0` on line 485) so wireframe and app both inherit T0397's `field.css` + `form.css` rules identically, and tighten `tests/e2e/ui-wireframes.spec.js` and `tests/e2e/list-field.spec.js` to assert exact alignment (label start in column forms, control-text start in stacked forms) — or obtain a human decision to change T0397's stacked `.field__help` rule in `field.css`.
3. **Scroll opened help into view in `attachHelpToggle`:**
   - Call `help.scrollIntoView?.({ block: 'nearest' })` when expanding help in `src/js/field.js` (`attachHelpToggle`), and add a Playwright regression test in `tests/e2e/list-field.spec.js` (failing first, then passing) verifying a bottom-edge help toggle opens `.field__help` inside the viewport.
4. **Re-verify:**
   - Run `python scripts/devops.py lint`, `python scripts/devops.py tests`, and affected Playwright specs (`list-field.spec.js`, `ui-wireframes.spec.js`, `field.spec.js`, `form.spec.js`), and re-capture after screenshots in `validation-proof.md`.
