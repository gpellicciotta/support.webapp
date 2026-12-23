### Declared Files
- src/js/chip-combo.js
- src/demo/visual-style-gallery.html
- docs/specs/components.md
- docs/specs/visual-style-guide.md
- tests/unit/chip-combo.test.js
- tests/e2e/chip-combo.spec.js

### Tests
- Unit: clicking the input opens the full option list without activating an option, keeps already-open lists steady, ignores disabled/read-only/destroyed states, reopens after Escape or picking an option, keeps focus-only Tab and keyboard/ARIA/stray-text validation unchanged, and triggers async lookup on click.
- Integration: Playwright browser test at 390 px with touch enabled verifies tapping the Agents input opens the listbox with every remaining option, tapping an option adds it, and typing still filters the list.

Completion check: `/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/.bin/vitest run && /mnt/dev-volume/Dev-Projects/support.webapp/node_modules/.bin/playwright test tests/e2e/chip-combo.spec.js`

Size estimate: 6 files, 120 lines
