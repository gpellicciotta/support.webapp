## Walkthrough & Validation
Phase 1 adds the refreshing-view wireframe for design approval; the library is unchanged.
Round 1 was rejected; round 2 reworks the wireframe into plan-shaped screens.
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

Screenshots: [failed reload, light](before-refresh-failed-1280-light.png), [failed reload, dark](before-refresh-failed-1280-dark.png).

### Round 2 wireframe preview
Command: `node {{companion-dir}}/preview.cjs`, run from the task worktree.
At 1280, 390 and 320 px in light and dark, it samples the view every 100 ms through each outcome.
It asserts these points, by finding:
- F9: a fast first load never shows the loading line; a slow one shows it only after 300 ms.
- F1: a new entry and a turn change keep these intact:
  - the header, list and input nodes;
  - the typed draft, its focus and text selection;
  - the log scroll position.
- F1: a checked step survives a changed-data refresh that arrives before its save, and keeps focus.
- F6, F8: a failed refresh shows a two-line warning above the content with `Showing data from {{time}}.`
- F7: the live region announces the warning; a repeated failure keeps the same banner node.
- F5: a successful Retry removes the banner and focuses the task heading.
- F4: after a `401`, the notice node stays for 6 s of 2 s polling, and the request count does not grow.
- F4: the sign-in page sends no request; signing in removes the notice.
- Every run has no console errors, failed requests or horizontal page scrolling.
The screen has no menus, popovers or tooltips to open.

```text
1280 light passed
1280 dark passed
390 light passed
390 dark passed
320 light passed
320 dark passed
exit code: 0
```

Screenshots: `round-2/{first-load-slow,log-patched,overview-patched,refresh-failed,signed-out,sign-in}-{1280,390,320}-{light,dark}.png`.
Examples: [refresh failed, 1280 light](round-2/refresh-failed-1280-light.png), [signed out, 390 dark](round-2/signed-out-390-dark.png), [sign-in, 320 light](round-2/sign-in-320-light.png).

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
============================== 66 passed in 0.61s ==============================
 Test Files  64 passed (64)
      Tests  2691 passed (2691)
exit code: 0
```
