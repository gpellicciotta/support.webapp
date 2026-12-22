# T0370 wireframe review, round 2

## Verdict
Reject the wireframe.
Rejected: W2 cannot patch plan's hand-added listeners; plan's stream pause and log viewer remount lack a path; Retry and writes bypass the 401 pause.

## Scope
- Branch `task/T0370-keep-content-in-place-while-a-view-refreshes` at `224af22`.
- Reviewed `review.html` entries W1 to W9, `technical-spec.md`, and the `#refresh-execution-log` wireframe.
- Checked plan at `434cd2ac`: `events.js`, `api.js`, `app.js`, `dom.js`, `index.html`, `log-viewer.js`, `views/task-detail.js`, `views/sign-in.js`.
- The spec's plan commit `434cd2ac` exists and is plan's current `HEAD`.
- Checked modernize.server `b680f4f2` `app.js`: `show({ refresh: true })` restores focus, checks, selection and scroll.
- Read the library's `data-loader.js`, `auto-refresh.js`, `live-region.js` and `dom-builders.js` in the worktree.
- No library code landed: the branch changes only `CHANGELOG.md`, `docs/design/ui-wireframes.html` and `docs/index.md`.
- The branch base is `b532389`, one commit behind `main` at `42b2f75`.
- The worktree was left clean; no server or background process was started.

## Method
- Playwright opened the wireframe from `file://` at 1280, 390 and 320 px, light and dark.
- Each pass captured the log, refresh-failed, signed-out, sign-in and overview states.
- Probes measured page scroll and spill past the viewport, banner layout, and target sizes.
- At 1280 px, probes drove drafts, selection, checks, log scroll, 401 polling, Retry and keyboard tabs.
- A slow-server pass sampled the first load and a tab switch every 100 ms.
- One probe called the page's own `patchChildren` and `element` on isolated nodes.
- It tested dirty drafts, keyed reorder, hand-added listeners, selects and positional shifts.
- A `MutationObserver` recorded live-region text through fail, succeed and fail again.
- `review.html` was loaded, stepped with `j`, decided with `1`, reloaded, and exported.
- No console errors, page errors or failed requests in any run.
- Scripts, output and screenshots are in [review-wireframe-r2/](review-wireframe-r2/).

## Round 1 items
- **F1:** fixed in the wireframe, open for plan.
  - A new entry and a turn change keep the header and input nodes, the draft, focus and selection 5–10.
  - A step checked before its save stays checked and focused through a changed refresh.
  - Plan's listeners are added by hand, so W2 does not reach them; see N1.
- **F2:** partly open.
  - W5 names a path, but plan's stream, log viewer and listeners do not fit it; see N1 and N2.
  - The plan Backlog task is deferred until approval, which is acceptable.
- **F3, mostly fixed.** The task detail, Execution Log, Not signed in notice and sign-in page are plan-shaped.
  - Deviations remain: see N6 and N7.
- **F4:** fixed for polls, open for other requests.
  - With polling on after a 401, requests stayed at 21 for 6.5 s; the sign-in page sent none.
  - Retry and Add log still send requests while paused; see N3.
- **F5, fixed.** After a successful Retry, focus moves to `H1#wf-task-title`.
- **F6, fixed.** The warning shows two lines.
- **F7, fixed.** The banner has no role; the pre-mounted live region announces it, also on a second failure episode.
- **F8, fixed, with a nit.** The banner says `Showing data from 05:22 PM.`; see N10.
- **F9, fixed.** On a slow server the view stays blank for 300 ms, then shows the loading line.

## New findings
- **N1, major:** W2's listener swap cannot work for plan, the main consumer.
  - Observed: plan builds nodes with its own `dom.js` `el()`, which throws on any `on*` attribute.
  - Plan views attach 104 listeners with `addEventListener`; plan never imports `dom-builders.js`.
  - The page's `patchChildren` kept the old hand-added listener: a click reported `old data`.
  - Plan's Agent Logs rows have no `data-key`, so a new row at the top reuses row 1 by position.
  - Its `View log` button would then open the previous row's log.
  - W2's fallback, "read state at event time", means rewriting plan's views, which W5 does not say.
  - Proposed: state that patched views must key rows and bind state through `data-*`, or delegate events.
  - Or add a listener registry plan's `el()` can use; show one plan view adapted in the wireframe.
- **N2, major:** W4 and W5 do not fit plan's stream or log viewer.
  - Observed: plan uses neither `attachAutoRefresh` nor `data-loader.js`; `openStream` has no pause.
  - On a 401, `EventSource` fails for good, and `openStream` polls every 5 s forever.
  - Each poll's 401 unhides the shell notice, even after the user dismissed it.
  - The library's `pause()` and `onUnauthorized` therefore change nothing in plan.
  - `logPanel` calls `mountLogViewer` during each render, which fetches into a fresh host.
  - With `[data-patch-keep]`, every event would mount and fetch an orphaned viewer.
  - Proposed: spell out the plan task: pause and resume `openStream`, and mount the viewer once outside render.
  - Say who calls `resume()` after sign-in in both the library and plan.
- **N3, minor:** Retry and writes bypass the 401 pause.
  - Observed: after a failure then a 401, both warning banners stay stacked.
  - Retry on the old warning sent a request while paused: 4 to 5.
  - Add log while paused sent a request, cleared the draft, and the wireframe server stored the entry.
  - See [signed-out-390-dark.png](review-wireframe-r2/signed-out-390-dark.png).
  - Proposed: remove refresh warnings on a 401; disable Retry while paused.
  - Model a write's 401 as a failure that keeps the draft.
- **N4, minor:** a server change silently overwrites a focused draft.
  - Observed: an input focused with `user draft` became `server B` when the rendered `value` changed.
  - modernize's source marks such controls as diverged and dispatches events; W1 drops that.
  - Proposed: keep the live value of a focused, dirty control, or flag it; state the rule in W1.
- **N5, minor:** the patch never corrects a live value the app did not revert.
  - Observed: a step unchecked by script, with its `checked` attribute unchanged, stayed unchecked through two refreshes.
  - Plan reverts failed step saves by hand today; other apps may not.
  - Proposed: document that apps must revert failed optimistic edits, since a refresh will not.
- **N6, minor:** the wireframe shows no Actions menu, so the human's rule is unverified.
  - Observed: plan's task detail has a View actions ⋯ menu, a project switcher and an account menu.
  - The wireframe's top bar shows a title only; the screen has 0 menus.
  - Whether an open menu and its focused item survive a refresh is not shown.
  - Proposed: add plan's top bar with View actions, and keep it open through a refresh in the preview.
- **N7, minor:** plan-shape deviations.
  - Plan's tabs are wrapping `nav` links; the wireframe uses a scrolling `tablist`.
  - At 390 and 320 px, three or four tabs sit past the viewport edge, with no scroll cue.
  - Non-selected tabs have `tabindex="-1"` and arrows do nothing, so keyboard users cannot switch tabs.
  - Plan's notice has a dismiss button; the wireframe drops it without an entry.
  - The sign-in page lacks plan's `Invalid token.` state, the likeliest 401 there.
  - Proposed: use plan's link tabs, keep or explicitly drop dismiss, and add the invalid-token state.
- **N8, minor:** a tab switch waits for the server.
  - Observed: on the slow server, the selected tab changed 1.5 s after the click, with no feedback.
  - Plan navigates tabs as routes and re-mounts the view.
  - Proposed: switch tabs at once and load the panel, or show it as navigation, not a refresh.
- **N9, minor:** following the log is lost.
  - Observed: with the list scrolled to its end, a new entry landed below the fold.
  - Plan's log viewer has a Follow checkbox; the wireframe has no follow rule.
  - Proposed: keep a list scrolled to its end at the end after a patch, or show Follow.
- **N10, nit:** data age and wording.
  - `hour: '2-digit'` gives `05:22 PM` in en-US; data from an earlier day shows no date.
  - A different second error keeps the first error's text, since the banner node is kept.
  - Proposed: use `hour: 'numeric'`, add the date when not today, and update the text in place.
- **N11, nit:** spec and wireframe disagree.
  - W9 times the next poll after the previous settles; the spec's test skips polls while one is pending.
  - `attachAutoRefresh` uses `setInterval` and ignores `onPoll`'s result today; neither W-entry says which changes.
  - W3 says only the outer loader warns, yet the nested loader has its own warning code.
- **N12, nit:** banner icon centered on multi-line text.
  - At 320 px the alert icon sits beside the second line of a three-line text.
  - The library's `.banner` uses `align-items: center`; the layout rules forbid centering across multi-line text.
  - See [failed-320-light.png](review-wireframe-r2/failed-320-light.png). This is library-wide, so a separate task fits.
- **N13, nit:** the review page.
  - At 320 px the round 1 pane shows the 390 px screenshot.
  - The round 1 pane is a static screenshot, not the old wireframe live.

## Checks that passed
- No page scrolling at 1280, 390 or 320 px in any state or theme.
- Retry, Sign in and Add log are 44 px tall.
- Unchanged data renders nothing; a repeated identical failure keeps the same banner node.
- Polls after a 401 send no request; the sign-in page sends none.
- Retry is disabled while it runs.
- No tables are wireframed, so the phone card and Sort by rule does not apply here.
- `review.html` loads the live wireframe at its anchor, keeps decisions after reload, and exports Markdown.

## Merge conflicts
- T0367, T0368, T0369 and T0370 each add `docs/design/ui-wireframes.html` as a new file: add/add conflicts.
- A text merge is not enough: T0368, T0369 and T0370 each declare top-level `const params` and `const theme`.
- In one page, classic scripts then fail with a redeclaration error.
- T0368, T0369 and T0370 reuse `id="wireframe-theme"`; T0369 and T0370 both use `id="wf-log"`, `.wf-bar` and `.wf-log`.
- `CHANGELOG.md` conflicts with each sibling branch and with `main`, since this branch predates `42b2f75`.
- `docs/index.md` merges cleanly.
- Proposed: land one page skeleton first; give each screen a prefix and its own script scope.

## Comment for the worker
Plan adds listeners by hand, so W2 leaves stale handlers; specify plan's openStream pause and one-time log viewer mount; stop Retry and writes while paused.
