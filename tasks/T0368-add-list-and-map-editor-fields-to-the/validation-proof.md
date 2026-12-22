## Walkthrough & Validation
The wireframe phase is verified; implementation waits for approval of [review.html](review.html).

### Wireframe check
Command, run from the task worktree: `node {{companion-dir}}/preview.cjs`.
It checks empty and filled starts, add, Enter, duplicate refusal, remove focus, map keys, Add disabling, and the emitted JSON.
It also checks horizontal overflow and console errors, at 390 and 1280 px in light and dark.
Exit code: 0.

```text
390 light passed
390 dark passed
1280 light passed
1280 dark passed
```

Screenshots:
- [Filled, 390, light](wireframe-filled-390-light.png) and [dark](wireframe-filled-390-dark.png)
- [Filled, 1280, light](wireframe-filled-1280-light.png) and [dark](wireframe-filled-1280-dark.png)
- [Empty, 390, light](wireframe-empty-390-light.png) and [dark](wireframe-empty-390-dark.png)
- [Empty, 1280, light](wireframe-empty-1280-light.png) and [dark](wireframe-empty-1280-dark.png)
- [Review page](review-page.png)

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
3 passed in 0.91s
```
