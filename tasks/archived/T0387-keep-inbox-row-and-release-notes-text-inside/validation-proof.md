## Walkthrough & Validation

### Summary of Changes
- Constrained `.inbox` and `.inbox__main` grids to `minmax(0, 1fr)`, added `min-inline-size: 0` on `.inbox__title`, stacked `.inbox__main` below `.inbox__select` below `14em`, and used shrinkable `inline-grid` tracks on `.inbox__meta` chips.
- Constrained `.release-notes` grid containers to `minmax(0, 1fr)`, shrank toggle and filter-chip inline padding on narrow viewports, used shrinkable `inline-grid` tracks on `[data-release-notes-status]`, and stacked the status chip icon above its words below `9em`.
- Added `overflow-wrap: break-word` to page headings in `src/css/page.css` so long heading words stay inside 320 px boxes under WCAG 1.4.12 text spacing.
- Removed `inbox` and `'release-notes'` from `KNOWN_ESCAPES` in `tests/e2e/word-wrap.spec.js`, added gallery and portal inbox regression specs, added unit tests in `tests/unit/word-wrap.test.js`, and updated `docs/specs/visual-style-guide.md` and `CHANGELOG.md`.

### Before and After Screenshots (320 px, 200% text)
- Before inbox (light): [before-inbox-320-200-light.png](before-inbox-320-200-light.png)
- Before inbox (dark): [before-inbox-320-200-dark.png](before-inbox-320-200-dark.png)
- After inbox (light): [after-inbox-320-200-light.png](after-inbox-320-200-light.png)
- After inbox (dark): [after-inbox-320-200-dark.png](after-inbox-320-200-dark.png)
- Before release notes (light): [before-release-notes-320-200-light.png](before-release-notes-320-200-light.png)
- Before release notes (dark): [before-release-notes-320-200-dark.png](before-release-notes-320-200-dark.png)
- After release notes (light): [after-release-notes-320-200-light.png](after-release-notes-320-200-light.png)
- After release notes (dark): [after-release-notes-320-200-dark.png](after-release-notes-320-200-dark.png)

### Red Phase (Before Fix)

Command: `npx playwright test tests/e2e/word-wrap.spec.js --project=mobile-light`
Exit code: `1`

```text
Running 20 tests using 6 workers
[... 19 lines omitted ...]
  1) [mobile-light] › tests/e2e/word-wrap.spec.js:23:9 › gallery text stays inside its boxes at 390 px with 200% text and text spacing 
    Error: expect(received).toEqual(expected) // deep equality
    - Array []
    + Array [
    +   Object {
    +     "element": "p.inbox__message",
    +     "escapes": "span.row__main.inbox__main",
    +     "overflow": "8 px",
    +     "section": "inbox",
    +     "text": "Placeholder archive storage reached 80% capacity.",
    +   },
[... 102 lines omitted ...]
  3) [mobile-light] › tests/e2e/word-wrap.spec.js:23:9 › gallery text stays inside its boxes at 320 px with 200% text and text spacing 
    +   Object {
    +     "element": "span.chip.chip--status",
    +     "escapes": "div.release-notes",
    +     "overflow": "24 px",
    +     "section": "release-notes",
    +     "text": "In development",
    +   },
[... 109 lines omitted ...]
  3 failed
    [mobile-light] › tests/e2e/word-wrap.spec.js:23:9 › gallery text stays inside its boxes at 390 px with 200% text and text spacing 
    [mobile-light] › tests/e2e/word-wrap.spec.js:23:9 › gallery text stays inside its boxes at 320 px with 200% text 
    [mobile-light] › tests/e2e/word-wrap.spec.js:23:9 › gallery text stays inside its boxes at 320 px with 200% text and text spacing 
  17 passed (5.1s)
```

Command: `npx vitest run tests/unit/word-wrap.test.js`
Exit code: `1`

```text
 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0387-keep-inbox-row-and-release-notes-text-inside

 ❯ tests/unit/word-wrap.test.js (6 tests | 4 failed) 15ms
   × constrains inbox grids and stacks the notification body below the checkbox in narrow lists 5ms
   × constrains release-notes grid containers to a single shrinkable column 1ms
   × lets chip text tracks shrink inside max-inline-size without shrinking icons or remove buttons 1ms
   × wraps page headings with break-word so long heading words stay inside narrow boxes 1ms
[... 96 lines omitted ...]
 Test Files  1 failed (1)
      Tests  4 failed | 2 passed (6)
   Start at  11:56:43
   Duration  205ms (transform 42%, tests 28%, import 23%, worker 6%)
```

### Green Phase (After Fix)

Command: `npm run lint && lint-markdown check --offline && npm test && npx playwright test tests/e2e/word-wrap.spec.js tests/e2e/ui-wireframes.spec.js`
Exit code: `0`

```text
> @gpellicciotta/support.webapp@0.5.2-pre lint
> eslint .

All 29 markdown files passed linting.

> @gpellicciotta/support.webapp@0.5.2-pre test
> vitest run

 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0387-keep-inbox-row-and-release-notes-text-inside

 Test Files  70 passed (70)
      Tests  2834 passed (2834)
   Start at  12:02:14
   Duration  10.76s (environment 34%, tests 30%, import 20%, transform 16%, worker 1%)
[... 174 lines omitted ...]
  ✓  169 …the portal inbox keeps its text inside at 320 px with 200% text (1.2s)
  ✓  171 …keeps its text inside at 320 px with 200% text and text spacing (1.1s)
  ✓  170 …eep their text inside at 320 px with 200% text and text spacing (2.0s)
  ✓  172 …pec.js:220:1 › hidden inbox and release-notes chips stay hidden (1.2s)
  172 passed (47.5s)
```

Command: `python scripts/devops.py check`
Exit code: `1` (1 unrelated resize-race flake in `tests/e2e/button-alignment.spec.js` under 6-worker load; passes 36/36 standalone below)

```text
All 29 markdown files passed linting.
All checks passed!
10 files already formatted
> @gpellicciotta/support.webapp@0.5.2-pre lint
> eslint .
============================== 68 passed in 0.79s ==============================
 Test Files  70 passed (70)
      Tests  2834 passed (2834)
Running 1548 tests using 6 workers
[... 1538 lines omitted ...]
  1) [mobile-light] › tests/e2e/button-alignment.spec.js:76:1 › banner icons align with the first text line across widths, looks, text zoom, and spacing 
    Error: Expected warm 390px: You can view this list only. Its owner can give you edit access. icon vs first text line within 2px, got 41750.19px vs 41701.89px (delta 48.3px).
  1 failed
    [mobile-light] › tests/e2e/button-alignment.spec.js:76:1 › banner icons align with the first text line across widths, looks, text zoom, and spacing 
  62 skipped
  1485 passed (5.0m)
**[ERROR]** Finished devops check in 307.3s with status: failed
```

Command: `npx playwright test tests/e2e/button-alignment.spec.js`
Exit code: `0`

```text
Running 36 tests using 6 workers
[... 36 lines omitted ...]
  ✓  28 …the first text line across widths, looks, text zoom, and spacing (3.8s)
  36 passed (13.9s)
```

Command: `SUPPORT_WEBAPP_PYTHON="$PWD/.venv/bin/python" npm run test:integration && npm pack --dry-run`
Exit code: `0`

```text
> @gpellicciotta/support.webapp@0.5.2-pre test:integration
> vitest run --config vitest.integration.config.js

 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0387-keep-inbox-row-and-release-notes-text-inside

 Test Files  3 passed (3)
      Tests  7 passed (7)
   Start at  12:15:53
   Duration  21.66s (tests 99%)
[... 146 lines omitted ...]
npm notice total files: 146
npm notice
gpellicciotta-support.webapp-0.5.2-pre.tgz
```
