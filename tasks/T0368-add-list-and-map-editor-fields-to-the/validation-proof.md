## Walkthrough & Validation
The round 4 wireframe is verified at commit `eb23a1b`.
Implementation waits for approval of [review.html](review.html), entries P1 to P11 and L1.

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
- [Review page](review-page.png), comparing round 1 with round 2.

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
