---
task: T0385
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-23T13:39:43Z
reviewed_commit: "37018c8"
base_commit: "65af129"
branch: task/T0385-keep-form-field-field-group-segmented-control-and
session: claude-20261223-a09cd1
session_agent: claude-code
session_created_at: 2026-12-23T13:30:48Z
---
# Review Findings: Task T0385 (Round 1)

## Summary
Approved: the five sections keep their text inside at 390 and 320 px with 200% text and text spacing.
The task removed the T0385 exclusions and moved `segmented` off T0388's list.
It recorded the red run and fixed the stylesheets.
It added an e2e regression test for text, help toggles, and switch-error alignment, plus a unit contract.
I re-ran these checks on `37018c8`, and all passed:
- `npm run lint`: exit 0.
- `npx vitest run`: 70 files, 2831 tests passed.
- `npx playwright test tests/e2e/word-wrap.spec.js tests/e2e/ui-wireframes.spec.js`: 152 passed.
- `npx playwright test`: 1466 passed, 62 skipped.
- `lint-markdown check --offline`: 29 files passed.
- `plan tasks validate T0385 --completion`: passed.

The after screenshots show stacked column-form labels and full-width controls.
Help toggles stay inside their fields, and checkboxes, radios, and switches stack without breaking words.
`page.css` now gives `body` a `container-type: inline-size` on every page, so I probed it in Chromium.
Fixed and absolute descendants still position against the viewport and the initial containing block.
That body container therefore leaves overlays where they were.

## Defects
None.

## Process Gaps
- The segmented before and after screenshots are byte-identical (same MD5) in both themes.
  The section already fit at 320 px with 200% text.
  So the pair does not show the `segmented.css` change.
  A 390 px text-spacing capture of a flagged spot would have shown it.
- The log does not show the per-spot screenshot triage that the requirements ask for before any fix.
  That triage would rule out probe false positives.
- `.field` with a hint and a counter, `.form--columns`, and `.field-group` now carry inline-size containment.
  Each of these collapses to zero intrinsic width inside a shrink-to-fit parent, such as an inline-block or a `fit-content` popover.
  No gallery or library context does this today, but consumer apps could.
  A guide note would warn them.
- The unit assertion `page.css` matches `overflow-wrap: break-word` anywhere in the file, so it does not pin the heading rule.
- The style guide documents the form, field, field-group, and switch stacking rules.
  It leaves out the segmented legend and option wrapping change.

## Required Rework
None.
