## Technical Specifications

### Source
`../todos.webapp/tests/e2e/geometry.js` holds pure box assertions and Playwright wrappers:
- Pure: `assertTopAligned`, `assertCenterAligned`, `assertLeftAligned`, `assertRightAligned`, `assertHorizontallyCentered`, `assertStackedBelow`, `assertCloserThan`.
- Wrappers: `expectTopAligned`, `expectCenterAligned`, `expectLeftAligned`, `expectRightAligned`, `expectHorizontallyCentered`, `expectStackedBelow`, `expectCloserThan`.
todos.webapp requires these checks at 390 and 1280 px on every UI change, and other apps should too.
todos.webapp task T0453 adds a text-start check there; port it if it has landed, otherwise write it here.

### Module
- Path: a test-support folder under `src/` that `package.json` `files` ships, such as `src/testing/geometry.js`.
  Exclude it from the service worker precache and from app bundles if the repo has such lists.
- Plain ES module with no imports: wrappers take objects with `boundingBox()` and `evaluate()`, so Playwright stays a consumer dependency.
- Keep every existing name and default tolerance, so todos.webapp can switch by changing its import only.
- Add text starts:
  - `assertTextStartAligned(messageStart, controlStart, { tolerance = 1, label })`.
  - `expectTextStartAligned(message, control, options)`: the message start comes from a DOM `Range` over its text.
    The control start is its left edge plus left border plus left padding.
- Each failure message names both values and the delta, such as "Expected top edges within 2px, got 120 vs 125 (delta 5px)".

### Declared Files
- src/testing/geometry.js
- tests/unit/geometry.test.js
- tests/e2e/button-alignment.spec.js
- docs/specs/visual-style-guide.md

The first two are added files and not counted; the guide's Verification section documents the import path.

### Tests
- Unit: each pure assertion passes inside its tolerance and throws a message with both values outside it.
- Integration: `tests/e2e/button-alignment.spec.js` imports the shipped module and passes at its widths.

Completion check: `npm run lint`, `npm test`, and `npx playwright test tests/e2e/button-alignment.spec.js` pass.

Size estimate: 2 files, 40 lines
