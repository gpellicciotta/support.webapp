---
task: T0387
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-23T13:12:47Z
reviewed_commit: "11608ce"
base_commit: "65af129"
branch: task/T0387-keep-inbox-row-and-release-notes-text-inside
session: claude-20261223-d6a2cf
session_agent: claude-code
session_created_at: 2026-12-23T13:01:23Z
---
# Review Findings: Task T0387 (Round 1)

## Summary
Approved: inbox and release-notes text now stays inside its boxes at 320 and 390 px with 200% text.
The text-spacing runs pass too, and every check I reran is green.

- The `inbox` and `release-notes` entries left `KNOWN_ESCAPES` in `tests/e2e/word-wrap.spec.js`.
  The validation proof records the failing red runs, both Playwright and Vitest.
  No T0387 exclusion remains in `tests/e2e/ui-wireframes.spec.js`.
- The fixes are scoped CSS changes:
  - `minmax(0, 1fr)` grid tracks and `min-inline-size: 0`.
  - A 14em `row-list` container query that stacks the inbox body below the checkbox.
  - Shrinkable `inline-grid` tracks for meta and status chips.
  - A 9em `release-notes` container query.
  - `overflow-wrap: break-word` on page headings.
- No truncation was added, and no `anywhere` or `break-all` rule was introduced.
- The new e2e tests cover the expanded gallery release notes, the gallery inbox, and the portal inbox.
  Each runs at 320 and 390 px, with and without text spacing.
  They assert no escaping text and no mid-word breaks, and hidden chips stay hidden.
- I checked the before and after screenshots, inbox and release notes, light and dark, at 320 px with 200% text.
  The overflow is gone: "Placeholder", "Export ready", the time chip, and "In development" now fit.
- I checked every producer of these chips: `src/js/inbox.js`, `src/js/admin-broadcasts.js`, and `src/js/release-notes.js`.
  The new `.inbox__meta > :not([hidden])` rule only reaches chips there, so nothing unintended changes.
- `.release-notes` now sets inline-size containment.
  Its uses in the gallery and in `help-page.html` are block-level, so nothing collapses.
- Commands I reran in the worktree, all exit 0:
  - `npx vitest run`: 2834 passed.
  - `npm run lint` and `lint-markdown check --offline`: passed.
  - `npx playwright test` over word-wrap, ui-wireframes, inbox, release-notes, chip, chip-combo, help-page, and row: 330 passed, 2 skipped.
  - `python scripts/devops.py check`: 1486 passed, 62 skipped, integration 7/7, pack OK.
  - `plan tasks validate T0387 --completion`: passed.

## Defects
None.

## Process Gaps
- Non-blocking, visual: below 9em, every status chip with an icon puts the icon above the label.
  That includes short labels like "Released", which fit beside the icon in the before screenshot.
  At 320 px with 200% text, the v1.2.0 chip becomes two lines without needing to.
  A later polish could stack only when the label does not fit, for example with flex-wrap on the chip.
- Non-blocking, scope: the `overflow-wrap: break-word` heading rule in `src/css/page.css` applies to every page heading, not just these two sections.
  It matches the project's break-word decision and is listed in CHANGELOG.md and the style guide, so it needs no rework.
- Non-blocking, evidence: the worker's full `devops check` exited 1 on a `button-alignment.spec.js` flake.
  The worker then passed that spec on its own.
  My full check run exited 0, so the gap is closed.

## Required Rework
None.
