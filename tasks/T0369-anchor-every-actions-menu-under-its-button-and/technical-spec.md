## Technical Specifications
Phase 1 adds a wireframe for design approval.
Phase 2 changes the library after the human approved the round 6 [review page](review.html) on 2026-12-23.
Round 6 answers the round 5 findings in [review-findings-wireframe-r5.md](review-findings-wireframe-r5.md) and [review-findings-5.md](review-findings-5.md).

### Source
- modernize.server commit `4bf44532` attaches its Actions menu with `attachMenu(..., { align: 'end' })`.
- plan#T0934, approved by the human, opens logs as a full page.
  It keeps one mode switch and a Live toggle visible and moves downloads into the Actions menu.
- T0367, approved by the human, gives tables sortable headers and phone cards a Sort by select.
  T0367 owns the Sessions table; this screen follows its sorting and its Refresh and Download CSV actions.
- The human decided T0367's Q6 for T0367, T0369 and T0370: each time is one tab stop.
  It is a `<time datetime>` with the library tooltip, one open at a time, wrapping, and a 44 px target on phones.
- The plan web UI opens its View actions menu with `popovertarget` only, so the browser centers it.

### Proposed Behavior
- The visual style guide defines actions and view options and requires a stated reason for each visible control (W1).
- It names sortable headers and the phone Sort by select as standing visible view options (W1, W2).
- The wireframe shows plan's Sessions page, log page, and task Execution Log tab (W2).
- `attachScreenActionBar(root, { app, menu })` puts every screen action in the top bar's Actions menu (W1).
  - `menu` defaults to `[data-screen-actions-menu]` under `root`.
  - An action with `visible: true` and a non-empty `visible-reason` also renders as a button in `.app__action-bar`.
  - `visible: true` without a reason shows only in the menu, and the bar warns in the console.
  - The bar keeps its authored footer and adds reasoned buttons in one group at its end edge (W4).
  - The group wraps as a whole under the footer; with no reasoned action, only the footer shows.
  - Without an Actions menu, only reasoned visible actions render, and the bar warns about the rest.
  - While a route has no actions, the ⋯ is `hidden`; if it had focus, focus moves to `#main` (W10).
- Toasts follow T0386's `toast.css`: the button never shrinks, and the message wraps beside or above it.
  - A file name moves to the next line whole while it fits; when wider, it wraps only between its parts.
  - Punctuation right after a file name stays on the line of its last part (W8).
- Times show in the viewer's zone in `<time>`, with the UTC instant in an `attachTooltip` tooltip (W5).
  - The tooltip follows scroll and resize, and stays while the pointer is over it.
  - On phones each time is at least a 44 px target and wraps between its date and its time, each kept whole (W3).
  - A phone card's meta line spans the card under its title and ⋯ row, so the date and time share one line.
- T0386's `menu.css` keeps menus inside the viewport and makes items a grid with a check mark column.
- A destructive action, such as Delete task, sits last in a Danger section after a separator (W2).
- The log page's Actions menu lists Mode as three radio items and Live as a checkbox item, twins of the visible switches (W6).
- The phone Sort by select wraps its chosen option where the browser supports `appearance: base-select` (W5).
  - T0367 owns the select; the proposal is recorded in its Execution Log.
- `.menu__hint` uses `--color-text-muted`, wraps at `min(14rem, 100%)`, and sits past the check mark column.
- Identifiers and hyphenated words, such as `s-0042` and read-only, stay on one line (R4-12).
- Disabled items stay focusable and inert; a label names the item and its hint describes it (W6, W11).
- `attachMenu` keeps `align: 'start'` as its default; `data-menu-align="end"` on a trigger opts in (W11).
- One owner registry in `menu.js` keeps one controller per trigger (W11).
  - `attachMenu` replaces a controller of `attachMenus`; `attachMenus` skips triggers `attachMenu` owns.
  - **[Decided]** An explicit `attachMenu` always wins, rather than the later call.
    **[Why]** A later `attachMenus` would otherwise drop the account menu's own `onSelect`, as round 1's F3 found.
- Download state, file names, and toasts are kept per source (W11).
- `downloadAction({ id, title, filename, source, type, 'disabled-reason', onProgress })` returns a registry descriptor (W11).
- When its work outlasts the click's user activation, its toast offers Save through `toast.js` (W11).
- `anchorPanel` places below, above when only that fits, else scrolling on the roomier side, 4 px inside every edge (W11).
- The menu sorts plain actions first, then downloads after a separator, then `danger: true` actions after another.
  **[Decided]** The wireframe's Portal menu now follows this order, so Archive comes before Download summary.
  **[Why]** Round 1's approved W6 puts downloads after a separator, and every other place already did.
- `createToast().show(message, { file })` renders the file name; the dismiss function's `update` rewrites progress text.

### Undeclared Files
- `src/js/toast.js`: the `file` setting and `update` for download toasts.
- `src/js/popover.js`: clears the scroll cap on destroy.
- `src/js/tooltip.js`: hides label tooltips while a trigger has `aria-expanded="true"`.
- `src/css/shell.css`: the `.app__action-group` at the bar's end.
- `src/demo/gallery.js`: wires the gallery's download action.
- `tests/unit/action-registry.test.js`, `tests/unit/view-router.test.js`: render through an Actions menu.
- `tests/unit/tooltip.test.js`: checks label tooltips stay hidden while their control is expanded.
- `tests/e2e/action-registry.spec.js`, `tests/e2e/view-router.spec.js`: find portal actions in the Actions menu.

### Declared Files
- docs/design/ui-wireframes.html
- docs/specs/visual-style-guide.md
- docs/specs/naming.md
- docs/specs/components.md
- docs/adrs/ADR-0003-components-and-patterns.md
- docs/adrs/ADR-0004-app-shell.md
- CHANGELOG.md
- src/demo/visual-style-gallery.html
- src/demo/shell-demo.js
- src/demo/shell-portal.html
- src/js/anchor.js
- src/js/menu.js
- src/js/file-download.js
- src/js/screen-action-bar.js
- src/css/components/menu.css
- src/css/components/toast.css
- tests/unit/ui-wireframes.test.js
- tests/unit/menu.test.js
- tests/unit/file-download.test.js
- tests/unit/screen-action-bar.test.js
- tests/e2e/menu.spec.js
- tests/e2e/screen-action-bar.spec.js

Size estimate: 21 files, 2000 lines

**[Estimation]** Phase 1 has 815 measured lines, 798 of them in the wireframe.
Phase 2 adds about 1185 lines: 460 in library code and CSS, 580 in tests, and 145 in docs and demos.

Size note: The task crosses the large line because the wireframe page and the screen action bar join the menu and download changes.

Combined task: The human created one task for menu anchoring and download actions, which share the menu item states.
The human asked for the screen action bar in this task, since `downloadAction` descriptors would otherwise render as visible buttons.

### Tests
- Unit: `anchorPanel` places below, flips above, scrolls on the roomier side, and clamps at 320 px.
- Unit: `data-menu-align` and the option pick the edge; `attachMenus` and `attachMenu` own a trigger once in either order.
- Unit: disabled items take focus, are described by their hint, and never select.
- Unit: `downloadAction` saves strings, Blobs, JSON, and async sources, names files at run time, and reports failures.
- Unit: the bar puts every action in the menu and also shows reasoned `visible` actions as end-aligned buttons.
- Unit: the bar warns on `visible: true` without a reason, and without a menu renders only reasoned actions.
- Integration: a Playwright test measures each menu next to its button at 1280, 390 and 320 px, top and bottom of the page.
- Integration: the same test repeats at 320 px with 200% text, asserting menus inside the viewport and no mid-word breaks.
- Integration: the same test asserts the first animation frame already shows the settled position.
- Integration: the shell portal shows routed view actions in its Actions menu and its footer in the bar.

Completion check: `python scripts/devops.py check`
