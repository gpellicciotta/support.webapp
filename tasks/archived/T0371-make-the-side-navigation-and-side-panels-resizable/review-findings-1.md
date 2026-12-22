---
task: T0371
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-22T14:06:09Z
reviewed_commit: "f638f34"
base_commit: "b532389"
branch: task/T0371-make-the-side-navigation-and-side-panels-resizable
session: claude-20261222-8cb7fe
session_agent: claude-code
session_created_at: 2026-12-22T14:03:04Z
---
# Review Findings: Task T0371 (Round 1)

## Summary
Approved: the work meets every requirement and verification item, and no blocking defect remains.

- Drag handles sit on the inner edges, with token-bound limits and double-click reset.
- Each handle is a focusable `separator`, named, with arrow, Home, and End keys.
- Widths persist per app as `{{app-name}}.sidebar-width` and `{{app-name}}.side-panel-width`.
- Below 64rem the handles hide, so phones keep the drawer and the sheet.
- RTL, blocked storage, the icon rail, and hidden panes are handled.
- Docs, ADR-0004, the components spec, the style guide, tokens, the gallery, and CHANGELOG.md are updated.

Reviewer reruns at f638f34, all passing:
- `npx vitest run tests/unit/pane-resizer.test.js`: 22 passed.
- `npx playwright test tests/e2e/pane-resizer.spec.js tests/e2e/shell.spec.js tests/e2e/shell-additions.spec.js`: 186 passed, 34 skipped, exit 0.
- `npx eslint` on the four changed JS files: clean.
- `lint-markdown check --offline`: 29 files passed.
- `plan tasks validate T0371 --completion`: passed.

The reviewer did not rerun the full `devops.py check`.
The proof shows the `button-alignment.spec.js` failures on base b532389, and this diff touches no form styles.

Wireframe decision: confirmed.
This repository holds no app wireframe; `wireframe` appears only in `docs/plans/auth-redesign.md`.
plan T0931 already requires its own wireframe update, approval, and side-by-side comparison for resizable panels.
The list editor demo is the right specimen here.

## Defects
None.

## Process Gaps
1. Non-blocking: the sidebar handle covers part of the sidebar's vertical scrollbar.
   - The sidebar uses `overflow: hidden auto`, so its scrollbar sits on the inline-end edge.
   - The 8 px handle sits on that same edge, above the sidebar (`z-index: var(--layer-sticky)`).
   - With classic scrollbars, such as on Windows or Linux Chromium, a long nav loses half of its scrollbar grab area.
   - The `[Decided]` note says the sidebar padding leaves room, but padding sits inside the scroll container, not beside the scrollbar.
   - Consider `scrollbar-gutter`, extra end padding, or moving the handle outward in a follow-up.
2. Non-blocking: stored widths ignore the 20rem main-column cap at load and on window resize.
   - Only drags and key presses apply `currentLimits()`; at load, shell.css clamps to the token limits only.
   - Example: a 384 px sidebar and a 640 px panel, stored at 1920 px, leave a 256 px main column at 1280 px.
   - The docs say "Dragging also leaves the main column at least 20rem wide", so they match the behavior; the edge case is cosmetic.
3. Non-blocking: the visual check did not open every menu, popover, and tooltip.
   - The screenshots skip the account menu.
   - This task leaves that menu unchanged, and the full comparison moves to plan T0931.

## Required Rework
None.
