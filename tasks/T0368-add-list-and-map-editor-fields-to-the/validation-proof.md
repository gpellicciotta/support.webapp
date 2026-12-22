## Walkthrough & Validation
The round 3 wireframe is verified at commit `195e035`.
Implementation waits for approval of [review.html](review.html), entries N1 to N15 and L1.

### Wireframe check, round 3
Command, run from the task worktree: `node {{companion-dir}}/preview.cjs`.
It runs at 1280, 390, and 320 px, in light and dark, and checks:
- empty, read-only, and filled starts, with no page overflow and no editor spill, also in nowrap table cells;
- key select and value text fit, except label-column inputs at 320 px, the known limit L1 that T0375 covers;
- read-only row end insets, label alignment at 1280 px, `aria-describedby`, and help toggles;
- remove hover grounds, one change per edit, and no change from typing in an add input;
- `get()` without `error` when valid, duplicates by `keyOf`, origin validation, and Escape after an add;
- agent aliases and case variants, unknown keys, plan's limit grammar on ten specs, and stored key order;
- server row errors, Save focusing the first invalid row, `FormData` hidden inputs, and the modernize form.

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
3 passed in 0.39s
```
