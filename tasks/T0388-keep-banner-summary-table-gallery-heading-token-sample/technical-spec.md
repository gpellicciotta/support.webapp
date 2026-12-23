## Technical Specifications

### Declared Files
- `src/css/page.css`
- `src/css/components/banner.css`
- `src/css/components/help-page.css`
- `src/css/shell.css`
- `src/demo/gallery.css`
- `src/demo/visual-style-gallery.html`
- `tests/e2e/word-wrap.spec.js`
- `tests/e2e/ui-wireframes.spec.js`
- `tests/unit/word-wrap.test.js`
- `docs/specs/visual-style-guide.md`

### Tests
- Unit: Verify `page.css`, `banner.css`, `shell.css`, and `help-page.css` wrap headings, inline code, banner text, top bars, and narrow help steps without breaking words anywhere (`tests/unit/word-wrap.test.js`).
- Integration: Verify `tests/e2e/word-wrap.spec.js` and `tests/e2e/ui-wireframes.spec.js` pass with all T0388 exclusions removed at 390 px and 320 px with 200% text and WCAG 1.4.12 text spacing, plus full `scripts/devops.py check`.

Completion check: `/mnt/dev-volume/Dev-Projects/support.python/.venv/bin/python scripts/devops.py check`
Size estimate: 10 files, 102 lines
Size note: Touches 10 counted files because the task bundles gallery sections, banner, summary table, help page, top bar, and wireframe heading fixes with their specs and guide updates in one cohesive change.
