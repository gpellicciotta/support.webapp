---
task: T0388
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-23T13:01:20Z
reviewed_commit: "180a3d1"
base_commit: "cb32ec0"
branch: task/T0388-keep-banner-summary-table-gallery-heading-token-sample
session: claude-20261223-beba59
session_agent: claude-code
session_created_at: 2026-12-23T12:50:28Z
---
# Review Findings: Task T0388 (Round 1)

## Summary
Approved: the work meets every goal, and all checks pass with every T0388 exclusion removed.

- All eight gallery sections are gone from `KNOWN_ESCAPES` in `tests/e2e/word-wrap.spec.js`.
- The help page test drops its known escapes and its 320 px mid-word skip.
- `tests/e2e/ui-wireframes.spec.js` now probes `wf-chip-combo`.
- The red phase in `validation-proof.md` records 8 failing tests after the exclusions were removed.
- The fixes use `overflow-wrap: break-word`, never `anywhere`, so plain words break only when wider than their line.
  This matches the guide's existing **[Decided]** rule.
- No truncation was added.
- Desktop layout is unchanged:
  - The top bar padding (4 + 4 px) plus the 44 px target still fits the 56 px bar.
  - The `min(…, vw)` paddings only shrink at narrow widths.
  - I measured the top bar at 56 px high at 1280 px with 100% text.
- At 320 px with 200% text, the top bar wraps Gallery onto a second row inside the bar.
  The inline code `?topic=faq&q=backup` wraps inside its paragraph.
- The dense summary table now sits in a `.table__scroll` region with a unique `summary-caption` ID.
  The guide's table rule now covers compact summary tables.
- The commit message follows the project rules.
- `plan tasks validate T0388 --completion` passes.

My runs on `180a3d1`:

- `npx playwright test tests/e2e/word-wrap.spec.js tests/e2e/ui-wireframes.spec.js`: 136 passed.
- `/mnt/dev-volume/Dev-Projects/support.python/.venv/bin/python scripts/devops.py check`: exit 0.
  - Markdown lint: 29 files passed.
  - Ruff check and format passed; ESLint passed.
  - pytest: 68 passed.
  - Vitest: 2832 passed.
  - Slow Playwright: 1450 passed, 62 skipped.
  - Integration: 7 passed.
  - `npm pack --dry-run` succeeded.

### UI pairs
The approved wireframe this task touches is `wf-chip-combo` in `docs/design/ui-wireframes.html`.
Its app counterpart is the gallery's `#chip-combo` section.
The wireframe sets no widths, so I captured these:

- 320 px and 390 px with 200% text and WCAG 1.4.12 text spacing, which is this task's target state.
- 1280 px with 100% text, as a regression check.

Every width has a light and a dark capture, with the wireframe on the left and the gallery on the right.
Both sides render the same library chip-combo styles: input, chips, move and remove buttons, popup, active option, and "And N more" line.
In both themes, the screen heading "Chip combo box" wraps between words and stays inside its box.
The two pages show different example uses on purpose: the wireframe has plan and modernize.server uses, while the gallery has a states grid.
This content difference predates T0388, and T0388 adds no structural or styling deviation.

![UI pair: chip-combo 320 light](round-1-chip-combo-320-light.png)

![UI pair: chip-combo 320 dark](round-1-chip-combo-320-dark.png)

![UI pair: chip-combo 390 light](round-1-chip-combo-390-light.png)

![UI pair: chip-combo 390 dark](round-1-chip-combo-390-dark.png)

![UI pair: chip-combo 1280 light](round-1-chip-combo-1280-light.png)

![UI pair: chip-combo 1280 dark](round-1-chip-combo-1280-dark.png)

## Defects
None.

## Process Gaps
All of these are non-blocking.

1. The table before and after screenshots are byte-identical: both PNGs have the same MD5 hash.
   - The files are `before-gallery-table-320-*.png` and `after-gallery-table-320-*.png`.
   - The element screenshot crops at the section edge.
     So the new scroll frame, which has no border, looks the same as the old overflow.
   - These screenshots therefore don't show the fix; the passing probe is the real evidence.
2. The Execution Log doesn't record the per-spot screenshot triage the requirements ask for.
   - The triage decides whether each flagged spot is a real escape or a probe false positive.
   - Collapsible, inline-confirm, segmented, and theme-switch get no fix of their own.
     They are presumably fixed by the base heading and inline `code` wrap rules.
   - The red-phase output omits 415 lines, so the per-section failures aren't visible.
   - Mapping each flagged section to its cause and fix would make the evidence auditable.
3. `.help-page` now declares `container: help-page / inline-size`, which applies inline-size containment.
   - A consumer that places `.help-page` in a shrink-to-fit context would see it collapse.
     Examples are an auto-width flex item, an `auto` grid track, or an inline-block.
   - The visual style guide doesn't mention this new layout requirement.
     A sentence there, or a wrapper that holds the container, would prevent surprises.
4. The new unit tests in `tests/unit/word-wrap.test.js` don't cover two changes:
   - the `src/demo/gallery.css` token-sample changes;
   - the banner's viewport-capped padding.
   The e2e probes cover both.
5. A problem outside this task's scope: at 320 px with 200% text, the help page demo's Look and Accent selects reach past the right edge of their settings card.
   The cause is the field and form styles, which T0385 owns, not this change.

## Required Rework
None.
