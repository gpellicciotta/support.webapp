## Technical Specifications

### Scope
Add a `hiscores` app icon representing a podium (three stepped tiers centered inside the standard hexagon on the 100 x 100 grid, legible down to 16 px) to `scripts/generate-app-icons.py`.
Generate all four styles (`white-flat`, `white-dimensional`, `blue-flat`, `blue-dimensional`) and add `hiscores` to `src/demo/app-icon-gallery.html`.

### Declared Files
- `CHANGELOG.md`
- `scripts/generate-app-icons.py`
- `src/demo/app-icon-gallery.html`
- `tests/e2e/app-icon-gallery.spec.js`
- `tests/test_generate_app_icons.py`
- `src/img/app-icons/blue-dimensional/hiscores-apple-touch-icon.png`
- `src/img/app-icons/blue-dimensional/hiscores-icon-128.png`
- `src/img/app-icons/blue-dimensional/hiscores-icon-16.png`
- `src/img/app-icons/blue-dimensional/hiscores-icon-192.png`
- `src/img/app-icons/blue-dimensional/hiscores-icon-256.png`
- `src/img/app-icons/blue-dimensional/hiscores-icon-32.png`
- `src/img/app-icons/blue-dimensional/hiscores-icon-48.png`
- `src/img/app-icons/blue-dimensional/hiscores-icon-512.png`
- `src/img/app-icons/blue-dimensional/hiscores-icon-64.png`
- `src/img/app-icons/blue-dimensional/hiscores-icon-96.png`
- `src/img/app-icons/blue-dimensional/hiscores-icon-maskable-192.png`
- `src/img/app-icons/blue-dimensional/hiscores-icon-maskable-512.png`
- `src/img/app-icons/blue-dimensional/hiscores-icon.ico`
- `src/img/app-icons/blue-dimensional/hiscores-icon.svg`
- `src/img/app-icons/blue-flat/hiscores-apple-touch-icon.png`
- `src/img/app-icons/blue-flat/hiscores-icon-128.png`
- `src/img/app-icons/blue-flat/hiscores-icon-16.png`
- `src/img/app-icons/blue-flat/hiscores-icon-192.png`
- `src/img/app-icons/blue-flat/hiscores-icon-256.png`
- `src/img/app-icons/blue-flat/hiscores-icon-32.png`
- `src/img/app-icons/blue-flat/hiscores-icon-48.png`
- `src/img/app-icons/blue-flat/hiscores-icon-512.png`
- `src/img/app-icons/blue-flat/hiscores-icon-64.png`
- `src/img/app-icons/blue-flat/hiscores-icon-96.png`
- `src/img/app-icons/blue-flat/hiscores-icon-maskable-192.png`
- `src/img/app-icons/blue-flat/hiscores-icon-maskable-512.png`
- `src/img/app-icons/blue-flat/hiscores-icon.ico`
- `src/img/app-icons/blue-flat/hiscores-icon.svg`
- `src/img/app-icons/white-dimensional/hiscores-apple-touch-icon.png`
- `src/img/app-icons/white-dimensional/hiscores-icon-128.png`
- `src/img/app-icons/white-dimensional/hiscores-icon-16.png`
- `src/img/app-icons/white-dimensional/hiscores-icon-192.png`
- `src/img/app-icons/white-dimensional/hiscores-icon-256.png`
- `src/img/app-icons/white-dimensional/hiscores-icon-32.png`
- `src/img/app-icons/white-dimensional/hiscores-icon-48.png`
- `src/img/app-icons/white-dimensional/hiscores-icon-512.png`
- `src/img/app-icons/white-dimensional/hiscores-icon-64.png`
- `src/img/app-icons/white-dimensional/hiscores-icon-96.png`
- `src/img/app-icons/white-dimensional/hiscores-icon-maskable-192.png`
- `src/img/app-icons/white-dimensional/hiscores-icon-maskable-512.png`
- `src/img/app-icons/white-dimensional/hiscores-icon.ico`
- `src/img/app-icons/white-dimensional/hiscores-icon.svg`
- `src/img/app-icons/white-flat/hiscores-apple-touch-icon.png`
- `src/img/app-icons/white-flat/hiscores-icon-128.png`
- `src/img/app-icons/white-flat/hiscores-icon-16.png`
- `src/img/app-icons/white-flat/hiscores-icon-192.png`
- `src/img/app-icons/white-flat/hiscores-icon-256.png`
- `src/img/app-icons/white-flat/hiscores-icon-32.png`
- `src/img/app-icons/white-flat/hiscores-icon-48.png`
- `src/img/app-icons/white-flat/hiscores-icon-512.png`
- `src/img/app-icons/white-flat/hiscores-icon-64.png`
- `src/img/app-icons/white-flat/hiscores-icon-96.png`
- `src/img/app-icons/white-flat/hiscores-icon-maskable-192.png`
- `src/img/app-icons/white-flat/hiscores-icon-maskable-512.png`
- `src/img/app-icons/white-flat/hiscores-icon.ico`
- `src/img/app-icons/white-flat/hiscores-icon.svg`

Mechanical command: `python scripts/generate-app-icons.py`
Mechanical files: `src/img/app-icons/*/hiscores-*`

### Tests
- Unit: `tests/test_generate_app_icons.py` verifies `hiscores` SVG, ICO, PNG, touch, and maskable renditions across all four styles.
- Integration: `tests/e2e/app-icon-gallery.spec.js` verifies all 13 app icons render without broken images or console errors.

Completion check: `python scripts/devops.py check`
Size estimate: 5 files, 60 lines
