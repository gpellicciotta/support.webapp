---
task: T0369
round: 7
verdict: rejected
blocking: 1
reviewer: "@gemini"
reviewed_at: 2026-12-23T16:25:40Z
reviewed_commit: "752f735"
base_commit: "030269d"
branch: task/T0369-anchor-every-actions-menu-under-its-button-and
session: antigravity-20261223-b864b0
session_agent: antigravity
session_created_at: 2026-12-23T16:14:46Z
---
# Review Findings: Task T0369 (Round 7)

## Summary
**Rejected (1 blocking defect).** Phase 2 cleanly delivers menu anchoring (`anchor.js`, `menu.js`, `attachMenus`, `data-menu-align`), `downloadAction` (`file-download.js`, `toast.js`), the Actions-menu `screen-action-bar.js`, docs/ADRs, and unit/E2E coverage, and all automated checks pass at `752f735`:
- `python scripts/devops.py lint`: 29 Markdown files, `ruff check`, `ruff format --check`, and `eslint .` passed (exit 0).
- `python scripts/devops.py tests`: 68 `pytest` and 70 files / 2891 `vitest` tests passed (exit 0).
- `npm run test:integration`: 3 files / 7 tests passed (exit 0).
- Affected Playwright suite (`menu.spec.js`, `screen-action-bar.spec.js`, `action-registry.spec.js`, `view-router.spec.js`, `file-download.spec.js`, `popover.spec.js`, `toast.spec.js`, `ui-wireframes.spec.js`, `verify-ui.spec.js`, `button-alignment.spec.js`): 310 passed, 10 skipped, 0 failed (exit 0).

However, visual side-by-side inspection of the running `shell-portal.html` against the approved `#wf-actions-menu` wireframe (Portal place) across all six width/theme pairs — and of the new `#file-download-actions` menu in `visual-style-gallery.html` — reveals a blocking overlay collision: clicking the Actions icon button opens the menu directly on top of its still-open label tooltip, which visibly protrudes past the right edge of the menu.

### Side-by-side wireframe vs. running app captures
Wireframe `#wf-actions-menu` (Portal place, Actions menu open, left) vs. running `src/demo/shell-portal.html` (Sample view loaded on attempt 2, Actions menu open, right) at 1280, 390, and 320 px in light and dark themes (zero console errors, page errors, or HTTP >= 400 responses on all captures; menu items and 4 px end-aligned placement match structurally, while the stuck `"Actions"` label tooltip protrudes behind the top-right corner of the running app's open menu in every pair):

![UI pair: portal 1280 light](round-7-portal-1280-light.png)

![UI pair: portal 1280 dark](round-7-portal-1280-dark.png)

![UI pair: portal 390 light](round-7-portal-390-light.png)

![UI pair: portal 390 dark](round-7-portal-390-dark.png)

![UI pair: portal 320 light](round-7-portal-320-light.png)

![UI pair: portal 320 dark](round-7-portal-320-dark.png)

## Defects
1. **[Blocking] Label tooltip stays open behind and protrudes past the open Actions menu.**
   - **Observed deviation:** Across all six side-by-side pairs (`round-7-portal-1280-light.png`, `round-7-portal-1280-dark.png`, `round-7-portal-390-light.png`, `round-7-portal-390-dark.png`, `round-7-portal-320-light.png`, `round-7-portal-320-dark.png`), clicking `[popovertarget="screen-actions"]` with a pointer opens `#screen-actions` (`top: 53.5, right: 1212` at 1280 px) while leaving the `.tooltip--label` popover (`"Actions"`, `top: 53.5, left: 1153, right: 1227`) open directly behind it, protruding 15 px past the menu's right border (the rounded tooltip surface and trailing `"s"` are visible behind the menu's top-right corner). No tooltip appears behind the open menu in the approved wireframe.
   - **Reproduces on other Actions menus too:** In `src/demo/visual-style-gallery.html` (`#file-download`), clicking `[popovertarget="file-download-actions"]` leaves the `"Actions for the sample l..."` label tooltip sticking far out to the right of `#file-download-actions`; in `src/demo/shell-toolbar.html`, clicking `[data-demo-menu-button]` leaves `"More actions"` (`right: 1276`) protruding 16 px past `[data-demo-menu]` (`right: 1260`).
   - **Root cause:** `attachLabelTooltips` in `src/js/tooltip.js` keeps its manual-popover tooltip open while the pointer remains over `.icon-button`, and never checks or observes `aria-expanded="true"` (neither in `open()`, `refresh()`, nor its `MutationObserver` attribute filter). Opening a menu or popover from an `.icon-button` sets `aria-expanded="true"` via `popover.js`, but the tooltip stays open behind the panel and also reopens if the trigger is hovered while the menu is open.

## Process Gaps
- **Duplicate `title` on the gallery download Actions button (non-blocking):** Commit `65fc3e6` removed the duplicate `title="Actions"` from `src/demo/shell-portal.html`, but `src/demo/visual-style-gallery.html` line 1618 still carries `title="Actions for the sample log"` alongside `aria-label="Actions for the sample log"` on `[popovertarget="file-download-actions"]`.
- **Stale commit hash in verification logs (non-blocking):** `validation-proof.md` and `T0369`'s Execution Log cite pre-rebase commit `cc2c536` (`c61e046..cc2c536`, 2872 Vitest tests) instead of the current branch HEAD `752f735` (`41fb21d..752f735`, 2891 Vitest tests). Independent verification at `752f735` confirmed all automated checks pass.

## Required Rework
1. **Close and suppress label tooltips while a trigger's menu or popover is open:** Update `attachLabelTooltips` in `src/js/tooltip.js` so that a control with `aria-expanded="true"` closes any open label tooltip immediately (observe `aria-expanded` in the `MutationObserver` and check it in `open()` and `refresh()`) and does not reopen a label tooltip on hover/focus while its menu or popover remains open.
2. **Add regression tests (TDD):** Add unit coverage in `tests/unit/tooltip.test.js` and browser coverage (e.g., in `tests/e2e/menu.spec.js` or `tests/e2e/tooltip.spec.js`) verifying that clicking a hovered `.icon-button` menu trigger opens the menu with the `.tooltip--label` hidden (and that hovering the trigger while the menu is open keeps the tooltip hidden).
3. **Clean up gallery button `title` and refresh evidence:** Remove the duplicate `title="Actions for the sample log"` from `[popovertarget="file-download-actions"]` in `src/demo/visual-style-gallery.html`, re-capture the side-by-side portal pairs confirming no tooltip peeks behind the menu at 1280, 390, and 320 px (light and dark), and record fresh verification evidence at the final commit in `validation-proof.md`.
