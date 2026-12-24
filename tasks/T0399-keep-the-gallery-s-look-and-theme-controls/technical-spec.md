### Declared Files
- src/demo/gallery.css
- tests/e2e/word-wrap.spec.js

### Tests
- Unit: none (a CSS-only layout change to the gallery page, covered by the browser check below).
- Integration: a `word-wrap.spec.js` test opens the gallery at 320 by 900 px with `html { font-size: 200% !important; }`, and with WCAG 1.4.12 text spacing, and asserts `document.documentElement.scrollWidth <= innerWidth` and that every `.gallery-controls` descendant ends inside the viewport. It fails on main 054978e8 (scrollWidth 400).

Completion check: `npx playwright test tests/e2e/word-wrap.spec.js tests/e2e/verify-ui.spec.js`.

### Exact change
- `.gallery-controls__look` and its selects in `gallery.css`: let the label and select wrap, with `min-inline-size: 0` and a select `max-inline-size: 100%`, so they stack at narrow widths.
- Keep the desktop layout unchanged at 1280 px.
- The data table's own overflow sits inside its labeled scroll region and is out of scope.
