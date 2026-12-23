### Declared Files
- src/css/components/help-page.css
- src/css/components/card.css
- tests/e2e/word-wrap.spec.js

### Tests
- Unit: none (a layout change measurable only in a browser)
- Integration: `tests/e2e/word-wrap.spec.js` runs `midWordBreaks` on the help page at 320 px with 200% text and text spacing.

Completion check: npx playwright test tests/e2e/word-wrap.spec.js -g "help page"
