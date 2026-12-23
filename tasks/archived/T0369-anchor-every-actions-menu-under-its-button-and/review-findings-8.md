---
task: T0369
round: 8
verdict: approved
blocking: 0
reviewer: "@gemini"
reviewed_at: 2026-12-23T16:40:03Z
reviewed_commit: "af0f8cf"
base_commit: "20a62f0"
branch: task/T0369-anchor-every-actions-menu-under-its-button-and
session: antigravity-20261223-d852b8
session_agent: antigravity
session_created_at: 2026-12-23T16:35:57Z
---
# Review Findings: Task T0369 (Round 8)

## Summary
**Approved (0 blocking defects).** Commit `af0f8cf` resolves every item from Round 7's Required Rework cleanly with no regressions:

- **Label tooltip suppression (`src/js/tooltip.js`):** `attachLabelTooltips` now checks `hasOpenPopup(control)` (covering both `aria-haspopup` + `aria-expanded="true"` and `:popover-open` on the target popover) inside `open()` and `refresh()`, and observes `aria-expanded` in its `MutationObserver`, closing any open label tooltip immediately when a menu or popover opens and keeping it hidden while expanded, while preserving tooltips on inline non-popup disclosures.
- **Regression tests (TDD):** Failing-first proof is recorded in `validation-proof.md`, and new regression tests in `tests/unit/tooltip.test.js` and `tests/e2e/menu.spec.js` cover open-menu tooltip suppression, re-hover suppression, and inline disclosure preservation.
- **Gallery cleanup:** Removed the duplicate `title="Actions for the sample log"` attribute from `[popovertarget="file-download-actions"]` in `src/demo/visual-style-gallery.html`.
- **Independent verification at `af0f8cf`:**
  - `python scripts/devops.py lint`: 29 Markdown files, `ruff check`, `ruff format --check`, and `eslint .` passed (exit 0).
  - `python scripts/devops.py tests`: 68 `pytest` and 70 files / 2892 `vitest` tests passed (exit 0).
  - `npm run test:integration`: 3 files / 7 tests passed (exit 0).
  - Affected Playwright suite (`menu.spec.js`, `tooltip.spec.js`, `screen-action-bar.spec.js`, `file-download.spec.js`, `popover.spec.js`, `ui-wireframes.spec.js`): 176 passed, 0 failed (exit 0).
  - Independent browser spot-checks at 1280 and 390 px confirmed label tooltips show on hover, hide immediately on menu open, and stay hidden on re-hover in `shell-portal.html`, `visual-style-gallery.html` (`#file-download-actions`), and `shell-toolbar.html` (`[data-demo-menu-button]`) with zero console errors, page errors, or HTTP >= 400 responses.

### Side-by-side wireframe vs. running app captures
Wireframe `#wf-actions-menu` (Portal place, Actions menu open, left) vs. running `src/demo/shell-portal.html` (Sample view loaded on attempt 2, Actions menu hovered and clicked open, right) at 1280, 390, and 320 px in light and dark themes. Visual inspection confirms zero protruding label tooltips, exact 4 px end-aligned menu placement inside the viewport, matching menu items and order (`Publish`, `Calendar`, disabled `Archive` with `Publish before archiving` hint, separator, `Download summary`), and matching action bar footer with end-aligned `Publish` button across all six pairs:

![UI pair: portal 1280 light](round-8-portal-1280-light.png)

![UI pair: portal 1280 dark](round-8-portal-1280-dark.png)

![UI pair: portal 390 light](round-8-portal-390-light.png)

![UI pair: portal 390 dark](round-8-portal-390-dark.png)

![UI pair: portal 320 light](round-8-portal-320-light.png)

![UI pair: portal 320 dark](round-8-portal-320-dark.png)

## Defects
None.

## Process Gaps
- **Pre-rebase commit hash in evidence logs (non-blocking):** `validation-proof.md` and `T0369`'s Execution Log cite pre-rebase commit `e2f9dd5` rather than rebased HEAD `af0f8cf` (rebased onto `main` `20a62f0`). Independent verification at `af0f8cf` confirmed all lint, unit, integration, browser, and visual checks pass.

## Required Rework
None.
