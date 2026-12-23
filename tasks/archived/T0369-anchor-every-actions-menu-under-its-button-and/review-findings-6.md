---
task: T0369
round: 6
verdict: rejected
blocking: 3
reviewer: "@gemini"
reviewed_at: 2026-12-23T14:41:06Z
reviewed_commit: "43ca2eb"
base_commit: "cde3ce8"
branch: task/T0369-anchor-every-actions-menu-under-its-button-and
session: antigravity-20261223-e3bcc0
session_agent: antigravity
session_created_at: 2026-12-23T14:36:15Z
---
# Review Findings: Task T0369 (Round 6)

## Summary
**Rejected as finished task work (3 blocking defects).** The branch at `43ca2eb` contains only Phase 1 (the `#wf-actions-menu` wireframe, visual style guide rule, changelog notes, and one unit-test selector update); none of the Phase 2 library, demo, or test implementations required by T0369's goals, requirements, or verification exist yet, and five open design questions in `review.html` still await human decisions.

**Round 6 wireframe assessment (passes):** All Round 5 rejection items (R5-01 through R5-08) are fixed cleanly in `docs/design/ui-wireframes.html` and `docs/specs/visual-style-guide.md`:
- `Publish` remains in the Portal Actions menu alongside its end-aligned bar button (R5-01, R5-04).
- `Delete task` sits last in its own `Danger` section after a separator (R5-02).
- Session card dates stay whole on a full-width meta row below the title/⋯ row at 320 px with 200% text (R5-03).
- Phone `Sort by` wraps its chosen option via `@supports (appearance: base-select)` and R5-05 is recorded in T0367's Execution Log (R5-05).
- Failure toast punctuation stays attached to the file name's last segment, both remaining download items use `downloadItem` (CSV in shown order), and the selected task tab scrolls into view (R5-06–R5-08).
- Verified at `43ca2eb`: `npm run lint` (0 errors), `lint-markdown` (29 files passed), `ruff check` (passed), `pytest` (68 passed), `npm test` (70 files / 2845 tests passed), `npx playwright test tests/e2e/ui-wireframes.spec.js` (56/56 passed, including T0382 escape probes at 390 and 320 px with 200% text and text spacing), and `review.html` loads 12 entries and 159/159 images with zero console or page errors.

### Side-by-side wireframe vs. running app captures
Wireframe `#wf-actions-menu` (Portal place, Actions menu open, left) vs. running `src/demo/shell-portal.html` (Sample view loaded on attempt 2, right) at 1280, 390, and 320 px in light and dark themes (zero console, page, or HTTP errors on all captures):

![UI pair: portal 1280 light](round-6-portal-1280-light.png)

![UI pair: portal 1280 dark](round-6-portal-1280-dark.png)

![UI pair: portal 390 light](round-6-portal-390-light.png)

![UI pair: portal 390 dark](round-6-portal-390-dark.png)

![UI pair: portal 320 light](round-6-portal-320-light.png)

![UI pair: portal 320 dark](round-6-portal-320-dark.png)

## Defects
1. **[Blocking] Phase 2 library, demo, documentation, and verification implementations are missing.**
   - `git diff main...HEAD` modifies only `CHANGELOG.md`, `docs/design/ui-wireframes.html`, `docs/specs/visual-style-guide.md`, and `tests/unit/ui-wireframes.test.js`.
   - None of T0369's deliverable code or tests exist: `src/js/anchor.js` lacks the roomier-side scrolling fallback; `src/js/menu.js` lacks `data-menu-align`, trigger ownership registry, and focusable disabled items with hints; `src/js/file-download.js` has no `downloadAction` helper; `src/js/screen-action-bar.js` does not route actions to the Actions menu or enforce `visible-reason`; `src/css/components/menu.css`, `src/css/components/toast.css`, `src/demo/shell-portal.html`, `src/demo/shell-demo.js`, `src/demo/visual-style-gallery.html`, and the declared spec/ADR updates are untouched; and the required Playwright test measuring menu placement at 1280, 390, and 320 px (top and bottom of the page) does not exist.

2. **[Blocking] Running app structurally and visually diverges from the wireframe in all six side-by-side pairs.**
   - Across `1280`, `390`, and `320` px in both `light` and `dark` themes (`round-6-portal-*.png`), the running `src/demo/shell-portal.html` lacks the top-bar `⋯` Actions menu button, drops its authored footer (`Placeholder footer of a sample portal.`), and renders all three actions (`Export`, `Publish`, `Calendar`) as start-aligned buttons in `.app__action-bar` instead of listing every action in an anchored end-aligned Actions menu with only reasoned visible actions end-aligned beside the footer.

3. **[Blocking] Unapproved wireframe and open human design decisions block Phase 2.**
   - T0369 requires getting the wireframe approved before changing the app. Five decisions in `review.html` remain open and require a human decision before Phase 2 implementation can proceed:
     - **W5 (Sort by select):** Accept `@supports (appearance: base-select)` wrapping (which still clips in browsers without `base-select`), or ask T0367 to replace it with a Sort menu button?
     - **W6 (Log page Actions menu twins):** Keep the `Live` checkbox item twin in the Actions menu, and should `Mode` also have radio-item twins in the menu?
     - **W9 (Toast position):** Keep toasts in the shell's single bottom `.toast-region` per ADR-0004, or anchor download toasts next to their `⋯` button?
     - **W10 (Empty Actions menu):** Hide the `⋯` button via `hidden` when a route registers no actions (moving focus to `#main` if focused on route change), or keep it visible with a disabled placeholder item?
     - **W11 (Guide `**[Why]**` line):** Confirm or replace `"Each screen keeps its actions in one predictable place, as modernize.server#T0089 set out."` in `docs/specs/visual-style-guide.md`.

## Process Gaps
- **Task execution steps prematurely checked off (non-blocking):** In `T0369`, `[x] Implement`, `[x] Verify`, and `[x] Doc` were marked done and `mode: agent` completion review was requested while only Phase 1 (wireframe) had been completed and human wireframe approval had not yet occurred.
- **Stale commit hash in evidence notes (non-blocking):** `validation-proof.md` and `T0369`'s Execution Log cite pre-rebase commit `cabb626` (base `6f3b062`) instead of the rebased `HEAD` `43ca2eb` (base `cde3ce8`); re-running lint, unit, pytest, and wireframe Playwright checks at `43ca2eb` confirmed everything still passes.

## Required Rework
1. **Human design approval:** Obtain human approval of Round 6 `review.html` and explicit decisions on **W5, W6, W9, W10, and W11** (no further Round 6 wireframe defects were found).
2. **Implement Phase 2 (TDD):** Once approved, implement the declared library, CSS, demo, and documentation/ADR changes (`anchor.js`, `menu.js`, `file-download.js`, `screen-action-bar.js`, `menu.css`, `toast.css`, `shell-portal.html`, `shell-demo.js`, `visual-style-gallery.html`, `components.md`, `naming.md`, `ADR-0003`, `ADR-0004`).
3. **Add automated verification:** Author failing-first unit tests (`menu.test.js`, `file-download.test.js`, `screen-action-bar.test.js`) and Playwright tests (`menu.spec.js`, `screen-action-bar.spec.js`) measuring menu positions at 1280, 390, and 320 px (top and bottom of the page, plus 200% text), and verify `python scripts/devops.py check` passes.
4. **Re-verify side-by-side parity:** Confirm the updated running app matches the approved wireframe across 1280, 390, and 320 px in both light and dark themes with every menu, popover, and tooltip opened before requesting completion review.
