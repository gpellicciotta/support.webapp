## Technical Specifications
Phase 1 adds a wireframe for design approval.
Phase 2 changes the library only after the human approves the [review page](review.html) entries W1 to W12.
Round 3 answers the round 2 findings in [review-findings-wireframe-r2.md](review-findings-wireframe-r2.md).

### Source
- modernize.server commit `4bf44532` attaches its Actions menu with `attachMenu(..., { align: 'end' })`.
- plan#T0934, approved by the human, opens logs as a full page.
  It keeps one mode switch and a Live toggle visible and moves downloads into the Actions menu.
- The plan web UI opens its View actions menu with `popovertarget` only, so the browser centers it.

### Proposed Behavior
- The visual style guide defines actions and view options and requires a stated reason for each visible control (W1).
- The wireframe shows plan's Sessions page, log page, and task Execution Log tab (W2).
- The screen action bar change is a suggested follow-up task (W3).
- `attachMenu` keeps `align: 'start'` as its default (W4).
- `data-menu-align="start|end"` on the trigger sets the alignment when no option is given.
- `attachMenus(root, { onSelect })` attaches each `[aria-haspopup="menu"][popovertarget]` trigger (W5).
- One owner registry in `menu.js` lets the later of `attachMenus` and `attachMenu` own a trigger, in either order.
- Disabled items stay focusable and inert (W6).
- A disabled item's label names it through `aria-labelledby`, and its `.menu__hint` describes it through `aria-describedby`.
- Download state, file names, and toasts are kept per source (W7).
- While toasts show, the page reserves their height at its end, and toast buttons do not wrap.
- `downloadAction({ id, title, filename, source, type, 'disabled-reason', onProgress })` returns an action registry descriptor (W8).
- When its work outlasts the click's user activation, its toast offers Save through `toast.js` download support.
- `anchorPanel` places below, above when only that fits, else scrolling on the roomier side, 4 px inside every edge (W9).

### Declared Files
- docs/design/ui-wireframes.html
- docs/specs/visual-style-guide.md
- docs/specs/naming.md
- docs/adrs/ADR-0003-components-and-patterns.md
- CHANGELOG.md
- src/demo/visual-style-gallery.html
- src/js/anchor.js
- src/js/menu.js
- src/js/file-download.js
- src/css/components/menu.css
- src/css/components/toast.css
- tests/unit/menu.test.js
- tests/unit/file-download.test.js
- tests/e2e/menu.spec.js

Size estimate: 13 files, 650 lines

Size note: The task crosses the typical line because download states render inside the anchored menus.

Combined task: The human created one task for menu anchoring and download actions, which share the menu item states.

### Tests
- Unit: `anchorPanel` places below, flips above, scrolls on the roomier side, and clamps at 320 px.
- Unit: `data-menu-align` and the option pick the edge; `attachMenus` and `attachMenu` own a trigger once in either order.
- Unit: disabled items take focus, are described by their hint, and never select.
- Unit: `downloadAction` saves strings, Blobs, JSON, and async sources, names files at run time, and reports failures.
- Integration: a Playwright test measures each menu next to its button at 1280, 390 and 320 px, top and bottom of the page.
- Integration: the same test asserts the first animation frame already shows the settled position.

Completion check: `python scripts/devops.py check`
