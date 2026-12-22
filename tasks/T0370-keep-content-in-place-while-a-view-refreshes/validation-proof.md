## Walkthrough & Validation
Phase 1 adds the refreshing-view wireframe for design approval; the library is unchanged.
Review it in [review.html](review.html).

### Before
Command: `node {{companion-dir}}/before.cjs`, run from the task worktree.
It loads `src/demo/shell-admin-console.html` through a routed origin and fails one Server status reload.
The demo targets desktop widths, so it runs at 1280 px only.

```text
1280 light samples after a failing reload: error banner, content gone
1280 dark samples after a failing reload: error banner, content gone
exit code: 0
```

Screenshots: [loaded, light](before-loaded-1280-light.png), [failed reload, light](before-refresh-failed-1280-light.png),
[loaded, dark](before-loaded-1280-dark.png), [failed reload, dark](before-refresh-failed-1280-dark.png).

### Wireframe preview
Command: `node {{companion-dir}}/preview.cjs`, run from the task worktree.
At 1280 and 390 px in light and dark, it samples the view every 100 ms through each refresh outcome.
It asserts these points:
- The loading line shows on the first load only.
- Content stays through same, failed, 401 and changed refreshes.
- Unchanged data keeps the same nodes, focus, checked row and scroll position.
- The warning banner sits above the content with `role="status"`; a success clears it.
- A failed first load shows the danger banner with `role="alert"`.
- There are no console errors, failed requests or horizontal page scrolling.
The screen has no menus, popovers or tooltips to open.

```text
1280 light passed
1280 dark passed
390 light passed
390 dark passed
exit code: 0
```

Screenshots: `wireframe-{loading,loaded,refresh-failed,refresh-401,first-failed}-{1280,390}-{light,dark}.png`.
Examples: [refresh failed, 1280 light](wireframe-refresh-failed-1280-light.png), [refresh 401, 390 dark](wireframe-refresh-401-390-dark.png).

### Lint
Command: `.venv/bin/python scripts/devops.py lint`

```text
All 29 markdown files passed linting.
All checks passed!
9 files already formatted
> @gpellicciotta/support.webapp@0.5.2-pre lint
> eslint .
exit code: 0
```

### Fast tests
Command: `.venv/bin/python scripts/devops.py tests`

```text
============================== 66 passed in 0.57s ==============================
 Test Files  64 passed (64)
      Tests  2691 passed (2691)
exit code: 0
```
