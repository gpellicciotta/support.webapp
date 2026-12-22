---
id: T0317
owner: "@claude"
session: claude-20261221-f3b743
needs: []
branch: task/T0317-add-a-public-glyph-inset-token-and-edge
worktree: .plan/work/T0317-add-a-public-glyph-inset-token-and-edge
status: completed
started_at: "2026-12-21T20:20:53Z"
ended_at: "2026-12-21T20:29:16Z"
review: different-agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 427.6, input: 52, output: 8546, cache_read: 1372923, cache_write: 52430}
  review: {turns: 1, duration_s: 69.9, input: 24967, output: 834, cache_read: 232864, cache_write: 0}
review_status: approved
review_round: 1
review_requested_at: "2026-12-21T20:28:04Z"
reviewed_by: "@codex"
review_session: codex-20261221-e052eb
completion-commit: 5e57a8b3ba496f90b300496f225a6fae0f1f0a39
---
# T0317: Add a public glyph inset token and edge modifier so icon buttons align by glyph outside the shell

## Goals
Add a public contract token for the gap between an icon button's touch target and its glyph.
Add an `.icon-button` edge modifier that pulls a start or end button outward by that gap, as the shell does for top bar buttons.
Make shell.css use the public token.
See [technical-spec.md](T0317-add-a-public-glyph-inset-token-and-edge/technical-spec.md).

## Task Execution Steps
- [x] **[Read]**      Read shell.css glyph inset rules, icon-button.css, contract.json, and naming.md.
- [x] **[Implement]** Write failing browser tests for edge-aligned icon button glyphs at 390 and 1440 px.
- [x] **[Verify]**    Run the new tests and record their failure output.
- [x] **[Implement]** Add the token and the modifier, and switch shell.css to the token.
- [x] **[Verify]**    Run lint, unit tests, and the icon button and shell browser tests until all pass.
- [x] **[Doc]**       Update the gallery, the visual style guide, and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-12] **[Doc]**
  Specified at the owner's request from an audit of the todos.webapp layout and alignment rules.

- [2026-12-21] **[Verify]**
  Added --target-glyph-inset (base.css, contract.json, gallery token list), edge modifiers in icon-button.css, shell.css uses the token, gallery card, style guide, CHANGELOG. Added gallery.css rules for specimen and swatch. devops.py check not runnable (support_python missing); lint, unit, full Playwright pass.

- [2026-12-21] **[Read]**
  Read shell.css glyph inset rules, icon-button.css, contract.json, base.css, naming.md; token named --target-glyph-inset (group target, owner base).

- [2026-12-21] **[Implement]**
  Wrote two failing icon-button.spec.js tests (edge-end glyph alignment, RTL edge-start); the 390 and 1440 px projects cover both widths.

- [2026-12-21] **[Verify]**
  Failing run recorded in validation-proof.md: 4 failed, 10 passed on desktop-light and mobile-light.

- [2026-12-21] **[Implement]**
  Added the token and edge modifiers; shell.css derives --_app-glyph-inset from the token.

- [2026-12-21] **[Doc]**
  Added gallery edge card and token swatch, style guide rule, and CHANGELOG bullets.

- [2026-12-21] **[Review]**
  Round 1 requested (mode: different-agent).

- [2026-12-21] **[Review]**
  Round 1 approved by @codex: The public token matches the specified formula and supplies both logical edge modifiers and the shell.
  - Findings: [review-findings-1.md](T0317-add-a-public-glyph-inset-token-and-edge/review-findings-1.md).

- [2026-12-21] **[Complete]**
  Task completed successfully.

