## Technical Specifications
Phase 1 adds a wireframe for design approval.
Phase 2 changes the library only after the human approves the [review page](review.html) entries W1 to W10.
Round 2 answers the round 1 findings in [review-findings-wireframe-r1.md](review-findings-wireframe-r1.md).

### Source
- modernize.server commit `4bf44532` attaches its Actions menu with `attachMenu(..., { align: 'end' })`.
- The plan web UI opens its View actions menu with `popovertarget` only, so the browser centers it.
- The plan log viewer shows `Download raw` as a visible button and builds its Blob link by hand.

### Proposed Behavior
- The visual style guide states the Actions-menu rule from the Human Decision of 2026-12-22 (W1).
- Plan's log viewer maps to the menu; View, Follow and the pager stay visible (W2).
- With no `align`, `.icon-button` triggers align end edges and other triggers align start edges (W3).
- `data-menu-align="start|end"` overrides the trigger rule.
- `attachMenus(root, { onSelect })` attaches each `[aria-haspopup="menu"][popovertarget]` trigger once (W4).
- It skips triggers that `attachMenu` or `attachAccountMenu` already own.
- A disabled menu item shows a muted `.menu__hint` line with its reason (W5).
- A running download disables its item, and a toast reports progress, success, or failure with Try again.
- Toast buttons do not wrap.
- `downloadAction({ id, title, filename, source, type, disabledReason, onProgress })` returns an action registry descriptor (W6).
- `filename` and `source` may be functions; `source` may return a promise.
- Strings save as `text/plain`, Blobs as they are, and other values as formatted JSON.
- `anchorPanel` places the panel below when it fits, above when only that fits, else scrolling on the roomier side (W8).
- The panel stays at least 4 px inside every viewport edge.

### Declared Files
- docs/design/ui-wireframes.html (added, phase 1)
- docs/specs/visual-style-guide.md
- docs/index.md
- src/js/anchor.js
- src/js/menu.js
- src/js/file-download.js
- src/css/components/menu.css
- src/css/components/toast.css
- tests/unit/menu.test.js
- tests/unit/file-download.test.js
- tests/e2e/menu.spec.js

Size estimate: 10 files, 480 lines

Size note: The task crosses the typical line because the download states render inside the anchored menus.

Combined task: The human created one task for menu anchoring and download actions, which share the menu item states.

### Tests
- Unit: `anchorPanel` places below, flips above, scrolls on the roomier side, and clamps at 320 px.
- Unit: the trigger rule and `data-menu-align` pick the alignment; `attachMenus` skips attached triggers.
- Unit: `downloadAction` saves strings, Blobs, JSON, and async sources, names files at run time, and reports failures.
- Integration: a Playwright test measures each menu next to its button at 1280, 390 and 320 px, top and bottom of the page.
- Integration: the same test asserts the first animation frame already shows the settled position.

Completion check: `python scripts/devops.py check`
