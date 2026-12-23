## Walkthrough & Validation
Phase 1 adds the refreshing-view wireframe for design approval; the library is unchanged.
Rounds 1 and 2 were rejected; round 3 draws screen `#wf-steady-refresh` in the shared wireframe page on `main`.
Review it in [review.html](review.html), which shows the round 2 wireframe and the round 3 screen side by side, both live.

### Round 3 screen preview
Command: `node {{companion-dir}}/preview.cjs`, run from the task worktree.
At 1280, 390 and 320 px in light and dark, it samples the screen every 100 ms through each outcome.
It asserts these points, by finding:
- F9: a fast first load shows no loading line; a slow one shows it only after 300 ms.
- F1, N9: a new entry keeps these, and a list scrolled to its end follows the new entry:
  - the header, list and input nodes;
  - the draft, its focus and its selection.
- N6: the project, View actions and Account menus open 4 px from their buttons, inside the viewport.
  View actions stays open through a changed refresh, keeping its focused item, whose text updates.
- N7, N8: tabs wrap inside the app and switch at once.
- N1: a new Agent Logs row at the top leaves every View log button bound to its own turn.
- F1: a step checked before its save stays checked and focused through a changed refresh.
- N1, N4, N5 probe of `patchChildren` on isolated nodes:
  - A `listen()` handler follows the reused node; a hand-added one stays, as W2 documents.
  - A dirty draft stays; a clean input follows the server; an unreverted scripted check stays.
- F6, F7, F8: a failed refresh warns above the header on two lines with the age, and is announced.
  A repeated failure keeps the node.
- F5: a successful Retry focuses the task heading.
- F4, N3: after a failure, a 401 removes the warning and Retry and shows the notice.
  For 6 s of polling, the notice node stays and the request count does not grow.
- N3: Add log while paused keeps the draft and says "Not saved: you are not signed in."
- N7: the sign-in page sends no request while polling.
  The token `wrong` shows Invalid token without the shell notice; a valid token resumes the view.
- At 1280 px light, a dismissed notice stays hidden through 4.5 s of paused polling.
- Every run has no console errors, failed requests or horizontal page scrolling.

```text
1280 light passed
1280 dark passed
390 light passed
390 dark passed
320 light passed
320 dark passed
probe {"reusedRowCalls":"row B","handAdded":"hand old","sameNode":true,"dirty":"user draft","clean":"server B","unrevertedCheck":false}
exit code: 0
```

Screenshots: `round-3/{first-load-slow,log-patched,actions-menu-open,agent-logs,overview,refresh-failed,signed-out,sign-in-invalid}-{1280,390,320}-{light,dark}.png`.
Examples:
- [Refresh failed, 1280 light](round-3/refresh-failed-1280-light.png)
- [Menu open, 320 dark](round-3/actions-menu-open-320-dark.png)
- [Signed out, 390 light](round-3/signed-out-390-light.png)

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
The first run failed on the shared page's rule of two `select` controls; the screen's Server select became a checkbox.

```text
============================== 66 passed in 0.68s ==============================
 Test Files  67 passed (67)
      Tests  2814 passed (2814)
exit code: 0
```

### Before
Command: `node {{companion-dir}}/before.cjs` captured the admin console demo at 1280 px in round 1.

```text
1280 light samples after a failing reload: error banner, content gone
1280 dark samples after a failing reload: error banner, content gone
exit code: 0
```
