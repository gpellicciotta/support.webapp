---
task: T0366
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-22T22:28:01Z
reviewed_commit: "c152844"
base_commit: "f4d09ff"
branch: task/T0366-give-the-field-help-preview-a-gap-drop
session: claude-20261222-082373
session_agent: claude-code
session_created_at: 2026-12-22T22:26:35Z
---
# Review Findings: Task T0366 (Round 1)

## Summary
Approved. The work closes findings PM2 to PM5 of the T0364 post-merge review.
- PM2: `attachTooltip` and `createTooltip` take a `gap` option, 0 by default; the field help preview passes 4.
- PM3: `describeToggle` drops the preview id from the button's `aria-describedby` while expanded.
  It keeps authored ids, and runs on attach and on every toggle.
  Tooltip `destroy()` still restores the authored attribute.
- PM4: the guide's Tooltip section records the mouse-only exception with `**[Decided]**` and `**[Why]**`.
  `components.md` documents the gap, the description rule, and the `gap` option.
- PM5: new browser tests cover all three gallery specimens.
  They assert a 3.5 to 4.5 px gap, viewport fit, start alignment, and the description across toggles.
  They also assert that touch taps toggle inline help without a preview.

Reviewer runs on `c152844`:
- `npx vitest run tests/unit/field.test.js tests/unit/tooltip.test.js tests/unit/form.test.js`: 50 passed.
- `npx playwright test tests/e2e/field.spec.js tests/e2e/form.spec.js tests/e2e/tooltip.spec.js`: 112 passed.
- `.venv/bin/python scripts/devops.py lint`: exit 0.
- `.venv/bin/python scripts/devops.py tests`: 2763 passed.
- `plan tasks validate T0366 --completion`: passed.
- I did not rerun the full `devops.py check`; validation-proof.md records it with exit code 0.

The after screenshot (`after-desktop-dark.png`) shows a visible gap between the button and the preview.

## Defects
None.

## Process Gaps
- `field.js` hardcodes `gap: 4` and its comment names the `--space-1` token.
  If that token changes, the two drift apart silently. Non-blocking: the docs and tests pin 4 px.
- `anchorPanel` also uses `gap` as the horizontal viewport margin, so the help preview now keeps 4 px from the viewport edges.
  This is harmless, but the new `gap` docs in `components.md` and `tooltip.js` don't mention it.
- The Execution Log's `[Visual]` entry links 4 of the 8 captured screenshots.
  validation-proof.md shows all 8.
- The `[Verify]` outcome entry reports 7 touched files, but the diff touches 8, counting CHANGELOG.md.

## Required Rework
None.
