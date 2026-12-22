## Technical Specifications

### Declared Files
- src/js/pane-resizer.js (added)
- src/css/shell.css
- src/css/base.css
- src/contract.json
- src/demo/shell-demo.js
- src/demo/visual-style-gallery.html
- src/demo/gallery.css
- docs/specs/components.md
- docs/specs/visual-style-guide.md
- docs/adrs/ADR-0004-app-shell.md
- tests/unit/pane-resizer.test.js (added)
- tests/e2e/pane-resizer.spec.js (added)

Size estimate: 9 files, 170 lines
Size note: four new width tokens must register in base.css, contract.json, and the gallery, alongside the shell and docs.
Combined task: none; tokens, shell CSS, module, and docs form one shell feature that cannot merge apart.

### Design
- `attachPaneResizer(pane, { appName, label, step, mainMin, limits, getStorage, onChange })` in `src/js/pane-resizer.js`.
- It inserts a `div.app__resizer` with `role="separator"`, `aria-orientation="vertical"`, `tabindex="0"`, `aria-controls`, and value attributes.
- The handle sits after the sidebar, or before the side panel, as a grid sibling in the `sidebar` or `panel` area.
- Pointer drag with pointer capture; arrow keys in 16 px steps; Home and End jump to the limits; double-click resets.
- Width limits come from `--width-sidebar-min/max` (12rem, 24rem) and `--width-side-panel-min/max` (20rem, 40rem).
- A resize also leaves the main column at least 20rem wide.
- Storage keys: `{{app-name}}.sidebar-width` and `{{app-name}}.side-panel-width`; reset removes the key.
- shell.css clamps `--_app-sidebar-width` and `--_app-side-panel-width` between the tokens and hides handles below 64rem.

### Tests
- Unit: `tests/unit/pane-resizer.test.js` covers `clampWidth`, stored width reads and writes, blocked storage, attach-time widths, drag in both directions and RTL, keyboard steps, Home and End, double-click reset, the main-column cap, and destroy.
- Integration: `tests/e2e/pane-resizer.spec.js` drags the list editor demo's sidebar, reloads and keeps the width, resizes by keyboard, drags the side panel, hides the handle in the rail, and keeps the phone layout without handles.

Completion check: `npx playwright test tests/e2e/pane-resizer.spec.js` and `python scripts/devops.py check`.
