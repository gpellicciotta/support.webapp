---
task: T0386
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-23T13:30:47Z
reviewed_commit: "0b38cce"
base_commit: "65af129"
branch: task/T0386-keep-menu-popover-tooltip-toast-account-menu-and
session: claude-20261223-43105e
session_agent: claude-code
session_created_at: 2026-12-23T13:12:48Z
---
# Review Findings: Task T0386 (Round 1)

## Summary
Approved. The six T0386 sections left `KNOWN_ESCAPES`, and the page-wide escaping-text checks now pass for them.
A new open-overlay spec covers menu, popover, tooltip, toast, account menu, and detail panel at 320 and 390 px.
It runs with 200% text, with and without text spacing.
The red-phase run is recorded, and all 24 before and after screenshots exist.
I inspected the menu, popover, toast, tooltip, account menu, and detail panel shots at 320 px.
Text wraps between words, with no clipping or overlap.
The detail panel title now wraps instead of clipping, and quiet toast buttons wrap to their own row.

My own full check passed on `0b38cce`: `devops.py check`, run with the support.python venv, exited 0.
- Markdown lint, Ruff, and ESLint passed.
- pytest: 68 passed; Vitest: 2831 passed; integration: 7 passed.
- Playwright: 1466 passed, 62 skipped, none failed; `npm pack --dry-run` passed.
- `plan tasks validate --completion T0386` passed.

## Defects
None.

## Process Gaps
Non-blocking:
1. `.tooltip--label` now truncates overlong labels with an ellipsis, as `src/css/components/tooltip.css` shows.
   The red phase flagged a tooltip-section paragraph, not a label tooltip, so this truncation goes beyond the flagged spots.
   The visible tooltip is the only on-screen copy of the name, so a truncated label shows its full text only as the trigger's accessible name.
   **[Feedback Needed]** Decide whether label tooltips may truncate, or should wrap onto a second line instead.
2. Shared `.button` rules changed for every button, not just these sections: `flex-shrink: 0`, `max-inline-size: 100%`, and `inline-block` for bare-text buttons.
   `checkbox.css`, `selection.css`, and `inline-confirm.css` changed too; `inline-confirm` is still a T0388 known escape.
   The full suite passes, but the CHANGELOG entry names none of these shared changes.
3. The evidence lists separate commands and a 12-file Playwright subset, not the full `devops.py check` that the Verify step names.
   My full run above fills that gap.
4. The evidence relies on a scratch capture script outside the repository, under the implementer's agent profile, and it records absolute local paths.
   Nobody else can rerun the screenshot capture.
5. Both runs, the implementer's and mine, used the sibling support.python venv at `4.0.1rc0`, not the pinned `v3.1.0`.
   The default `python` lacks `support_python`, so `devops.py check` fails there with `ModuleNotFoundError`.
6. The new unit test matches CSS source text with regexes. Its behavioral cover comes from the e2e spec.
7. The Verify log says "Files touched: 14", but `git diff main...HEAD` shows 15 files.

## Required Rework
None.
