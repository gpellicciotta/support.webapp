### Declared Files
- `src/css/components/banner.css`
- `docs/specs/visual-style-guide.md`
- `tests/e2e/button-alignment.spec.js`

### Tests
- Unit: Verify `src/css/components/banner.css` sets `align-items: flex-start` on `.banner`, offsets `.banner > .icon` to the first text line with `1lh` and `--icon-md`, and centers single-line text on inline actions without cross-component class selectors (`tests/unit/banner.test.js`).
- Integration: Verify in Playwright (`tests/e2e/button-alignment.spec.js`) across `neutral`, `warm`, and `bright` looks at 320 px, 390 px, and 1440 px, at 100% text, 200% text, and WCAG 1.4.12 text spacing, that `.banner > .icon` centers vertically on the first line of `.banner__text` for both single-line and multi-line banners, and that single-line banners with inline actions share one center line across icon, text, and button.

Completion check: `/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/.bin/vitest run tests/unit/banner.test.js && /mnt/dev-volume/Dev-Projects/support.webapp/node_modules/.bin/playwright test tests/e2e/button-alignment.spec.js`
Size estimate: 3 files, 80 lines
