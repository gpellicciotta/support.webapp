## Technical Specifications

### Declared Files
- docs/design/ui-wireframes.html (new)
- docs/index.md
- CHANGELOG.md
- tests/unit/ui-wireframes.test.js (new)
- tests/e2e/ui-wireframes.spec.js (new)

### Page Contract
- One header with the `#wireframe-theme` (light, dark) and `#wireframe-start` (filled, empty, loading, error, readonly) controls.
- A `nav.wireframe-index` listing `#wf-table`, `#wf-list-map`, `#wf-actions-menu`, and `#wf-steady-refresh`.
- Each screen is a `section.wireframe-screen` with an `h2#{{id}}-title`, a `.wireframe-log` status line, and one script.
- Each screen has one `<style data-screen="{{id}}">` block in the head, with selectors starting `#{{id}}`.
- The page script defines the frozen `window.wireframe` helpers: `theme`, `start`, `params`, `onTheme`, `screen`, `element`.
- A theme change applies in place and is kept in the `theme` query parameter.
- A start change reloads the page with the `start` query parameter and keeps the screen anchor.
- Without a `theme` parameter the page follows `prefers-color-scheme`.

### Tests
- Unit: tests/unit/ui-wireframes.test.js parses the page with happy-dom and asserts the controls, index, and sections.
- Unit: it asserts unique ids, section-prefixed ids and `wf-` classes, scoped style selectors, and inline classic scripts.
- Unit: it collects each script's global-scope declarations through the ESLint scope manager and asserts none repeat.
- Unit: it asserts screen scripts declare no top-level name and use no document queries.
- Integration: tests/e2e/ui-wireframes.spec.js opens the page over `file://` and over http from the repository root.
- Integration: it checks both themes in all four projects for visible sections, no console errors, and no horizontal scroll.
- Integration: it checks theme switching, system theme, start-state reload, and the scoped screen helpers.

Completion check: `npx vitest run tests/unit/ui-wireframes.test.js` and `npx playwright test tests/e2e/ui-wireframes.spec.js`.
