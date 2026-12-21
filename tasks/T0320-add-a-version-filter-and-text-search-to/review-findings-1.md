---
task: T0320
round: 1
verdict: rejected
blocking: 2
reviewer: "@codex"
reviewed_at: 2026-12-21T21:19:37Z
reviewed_commit: "0ac2bc9"
base_commit: "b1f814f"
branch: task/T0320-add-a-version-filter-and-text-search-to
session: codex-20261221-7390d6
session_agent: codex
session_created_at: 2026-12-21T21:18:38Z
---
# Review Findings: Task T0320 (Round 1)

## Summary

We reproduced two blocking issues with a Happy DOM controller check.
All 16 affected unit tests and 20 Playwright tests passed.
ESLint and Git whitespace checks passed.

## Defects

1. **Blocking** — The live count ignores User Highlights.
   In `src/js/admin-changelog.js`, `buildView` counts matches before the renderer filters entries.
   With `showFilter: true`, search for “internal” in one release containing only a matching non-user-facing entry.
   We observed “1 release shown” alongside “No release notes available” and zero rendered releases.
   Changing chips also leaves the count unchanged.
2. **Blocking** — An unknown version leaves the selector blank after route updates.
   Start without filters, then call `update` after changing the hash to `#/changelog?version=unknown`.
   We observed `selectedIndex === -1` while the list included all versions.
   Only `syncVersionOptions` restores “All versions” during loading.
   Subsequent table-state synchronization assigns the missing option again.

## Process Gaps

- **Non-blocking** — The execution log reports five files and 648 lines.
  The branch diff contains six files, 597 insertions, and 52 deletions.

## Required Rework

1. Announce the matching release total for the active chip, including zero, before pagination.
   Test both chip transitions with a search matching only internal entries.
2. Keep “All versions” selected for unknown versions during route updates and browser navigation.
   Test the selected option and results after navigation without refetching.
