### Declared Files
- src/contract.json
- src/looks/neutral/look.css
- src/looks/warm/look.css
- src/looks/bright/look.css
- src/looks/_template/look.css
- src/css/components/field.css
- src/css/components/form.css
- src/js/field.js
- src/demo/visual-style-gallery.html
- src/demo/gallery.css
- docs/specs/visual-style-guide.md
- docs/specs/components.md
- tests/unit/contract.js
- tests/unit/field.test.js
- tests/e2e/field.spec.js
- tests/e2e/field-polish.spec.js
- tests/e2e/form.spec.js

### Tests
- Unit: Verify `--color-text-help` is a required look token in `src/contract.json`, maps to `var(--color-text-muted)` in every look, passes WCAG 2.2 AA contrast on every ground, appears in the gallery, `.field__help` uses `var(--color-text-help)` without a background or border radius, and `attachField` opens the help preview tooltip on both mouse hover and keyboard focus.
- Integration: Verify in Playwright across `form.spec.js`, `field.spec.js`, `field-polish.spec.js`, `word-wrap.spec.js`, `verify-ui.spec.js`, and `ui-wireframes.spec.js` that help buttons sit directly beside their label in stacked and column forms, hovering or focusing opens the tooltip first, clicking toggles inline help without a background in `--color-text-help`, and opened help aligns with control text.

Completion check: `npx playwright test tests/e2e/form.spec.js tests/e2e/ui-wireframes.spec.js` and the CSS contract unit tests.
Size estimate: 17 files, 200 lines
Size note: Adding one required look token (`--color-text-help`) and unifying field help placement and focus preview must update `src/contract.json`, all four look stylesheets, field/form CSS and JS, gallery specimens, docs, and tests together because `tokens.test.js` and `gallery.test.js` enforce cross-file parity on every commit.

### Help placement (human decision, 2026-12-23)
- Opened help always appears right under its label, starting at the label's text start.
- In a side label column (`form--columns`), it wraps inside that column, never beside the field.
- Integration check: at 1280 px in a column form, the opened help's top is below the label row and its left edge matches the label's text start.
- Layout: open help leaves the control column, so the control's hint, counter, and error stay right under the control.
  A label taller than its control still pushes those messages below it while help is open.
- Integration: `form.spec.js` "column form opens help right under its label" checks the Title, a long help, Project roots, and a textarea at 390, 800, and 1440 px.
- Integration: `field-polish.spec.js` keeps the control-text alignment check for stacked help only.
