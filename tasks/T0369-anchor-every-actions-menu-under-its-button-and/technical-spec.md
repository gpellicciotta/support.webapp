## Technical Specifications
Phase 1 adds a wireframe for design approval.
Phase 2 changes the library only after the human approves the [review page](review.html) entries W1 to W6.

### Source
- modernize.server commit `4bf44532` attaches its Actions menu with `attachMenu(..., { align: 'end' })`.
- The plan web UI opens its View actions menu with `popovertarget` only, so the browser centers it.
- The plan log viewer builds its `Download raw` link by hand.

### Proposed Behavior
- `attachMenu` defaults to `align: 'end'`; `attachPopover` keeps `start` (W1).
- `anchorPanel` places the panel 4 px below its trigger when it fits (W2).
- It places the panel above when only that side fits.
- Otherwise it caps the panel's `max-block-size` on the roomier side and lets it scroll.
- The panel stays at least 4 px inside every viewport edge.
- `attachMenus(root, options)` attaches each `[aria-haspopup="menu"][popovertarget]` button once (W3).
- `downloadAction({ id, title, filename, source, type })` returns an action registry descriptor (W4).
- Its `run()` resolves `source`, which may be a function or a promise, and saves the file.
- Strings save as `text/plain`, Blobs as they are, and other values as formatted JSON.

### Declared Files
- docs/design/ui-wireframes.html (added, phase 1)
- src/js/anchor.js
- src/js/menu.js
- src/js/file-download.js
- src/demo/gallery.js
- tests/unit/menu.test.js
- tests/unit/file-download.test.js
- tests/e2e/menu.spec.js
- docs/specs/components.md
- docs/index.md

Size estimate: 9 files, 380 lines

### Tests
- Unit: `anchorPanel` places below, flips above, scrolls on the roomier side, and clamps at 320 px; `downloadAction` saves strings, Blobs, JSON, and async sources.
- Integration: a Playwright test measures the menu position next to its ⋯ button at 1280, 390 and 320 px, top and bottom of the page.

Completion check: `python scripts/devops.py check`
