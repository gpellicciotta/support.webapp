## Walkthrough & Validation
The round 4 wireframe is verified at commit `ed0b998`, in screen `#wf-list-map` of T0376's shared page.
Implementation waits for approval of [review.html](review.html), entries P1 to P11, L1, and M1.

### Wireframe check, round 4
Command, run from the task worktree: `node {{companion-dir}}/preview.cjs`.
It runs at 1280, 390, and 320 px, in light and dark, and checks:
- empty, read-only, and filled starts, with no page overflow and no editor spill, also in nowrap table cells;
- no overlapping parts in table rows, cards, and editor rows; it fails on the round 4 card height bug;
- phone table cards: no sideways frame scroll and every control inside the frame below 600 px;
- divided narrow map rows, with each remove ending above the next row;
- key select and value text fit, except label-column inputs at 320 px, the known limit L1 that T0375 covers;
- read-only insets, label alignment, `aria-describedby`, help toggles, scoped screen scripts, and inset focus glow;
- one change per edit, no change from add-input typing or Escape, and `get()` without `error` when valid;
- aliases in default models, model suggestions, unknown keys, plan's grammar on twelve specs, and key order;
- server row errors, the banner for errors without a row, Save focus, `FormData`, and re-addable stored choices.

Exit code: 0.

```text
1280 light passed
1280 dark passed
390 light passed
390 dark passed
320 light passed
320 dark passed
```

Screenshots, each at 1280, 390, and 320 px in light and dark:
- Filled after edits: [1280 light](wireframe-filled-1280-light.png), [390 dark](wireframe-filled-390-dark.png), [320 light](wireframe-filled-320-light.png).
- Read-only: [1280 dark](wireframe-readonly-1280-dark.png), [390 light](wireframe-readonly-390-light.png), [320 dark](wireframe-readonly-320-dark.png).
- Empty: [1280 light](wireframe-empty-1280-light.png), [390 dark](wireframe-empty-390-dark.png), [320 light](wireframe-empty-320-light.png).
- [Review page](review-page.png), comparing round 3 with round 4.

### Shared page checks
Command: `npx vitest run tests/unit/ui-wireframes.test.js`.
Exit code: 0.

```text
 Test Files  1 passed (1)
      Tests  14 passed (14)
```

Command: `npx playwright test tests/e2e/ui-wireframes.spec.js`.
Exit code: 0.

```text
  32 passed (9.2s)
```

The `loading` and `error` starts show the filled screen with no page errors:

```text
loading 8 form server-project-roots: {"value":[...],"edited":false}
error 8 form server-project-roots: {"value":[...],"edited":false}
errors []
```

### Full check
Command: `.venv/bin/python scripts/devops.py check`.
Exit code: 1, from a failure that predates this branch.

```text
============================== 66 passed in 0.74s ==============================
 Test Files  66 passed (66)
      Tests  2759 passed (2759)
  8 failed
  1236 passed (5.0m)
```

All 8 failures are `tests/e2e/button-alignment.spec.js` lines 142 and 179.
They fail with `locator('#form .form') resolved to 2 elements` and `Expected: 6, Received: 7`.
The branch changes only `CHANGELOG.md` and `docs/design/ui-wireframes.html` against `main`, so `main` fails the same way.
Backlog task T0377 tracks the fix.

### Lint
Command: `.venv/bin/python scripts/devops.py lint`.
Exit code: 0.

```text
All 29 markdown files passed linting.
All checks passed!
9 files already formatted
> @gpellicciotta/support.webapp@0.5.2-pre lint
> eslint .
```

### Markdown links
Command: `.venv/bin/python -m pytest -q tests/test_markdown_links.py`.
Exit code: 0.

```text
3 passed in 0.77s
```
