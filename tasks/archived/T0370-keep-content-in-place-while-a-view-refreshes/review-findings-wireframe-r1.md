# T0370 wireframe review, round 1

## Verdict
**Reject the wireframe.**
Rejected: changed data still re-renders everything, losing focus and checks; 401 keeps polling; no plan adoption path for sign-in and Execution Log flicker; show plan-shaped screens.

## Scope
- Branch `task/T0370-keep-content-in-place-while-a-view-refreshes` at `6076ff7`.
- Reviewed `review.html` entries W1 to W6 and the `#refreshing-view` wireframe.
- Checked consumers: plan `events.js`, `app.js`, `views/task-detail.js` and `views/sign-in.js`; modernize.server `app.js`.
- No library code landed: the branch changes only `CHANGELOG.md`, `docs/design/ui-wireframes.html` and `docs/index.md`.
- The worktree was left clean.

## Method
- Playwright opened the wireframe at 1280, 390 and 320 px, light and dark.
- It captured first load, loaded, refresh failed, refresh 401 and first-load 401 states.
- At 1280 px it checked a row, focused it, and ran same-data and changed-data refreshes.
- It polled every 2 s with 401 and sampled the view every 100 ms for 6 s.
- It ran Retry and checked the disabled state and focus afterward.
- No console errors, failed requests or horizontal page scroll at any width or theme.
- Screenshots are in [review-wireframe-r1/](review-wireframe-r1/).

## Findings
- **F1, major: changed data still re-renders the whole view.**
  - Observed: after a changed-data refresh, the checked row was unchecked and focus fell to `BODY`.
  - The requirement says focus, scroll and selection survive a refresh.
  - The modernize source restores focus, selection and scroll after re-rendering; the W-entries drop that.
  - An Execution Log gains entries on every refresh, so W3's unchanged-data skip rarely applies.
  - Proposed: restore focus, selection and scroll after a changed render, or patch keyed rows.
- **F2, major: plan has no adoption path.**
  - Observed: plan uses neither `data-loader.js` nor `auto-refresh.js`.
  - Plan refreshes through Server-Sent Events in `events.js` and its own render code in `task-detail.js`.
  - `task-detail.js` hides the content and shows its error block on any failed reload.
  - The declared files change only this package, so neither flicker the human saw gets fixed.
  - Proposed: offer a helper plan can call from event handlers, and queue the plan adoption as a plan task.
- **F3, major: the screens are not consumer-shaped.**
  - Observed: the wireframe shows an admin "Server status" list.
  - The human's complaints are plan's sign-in page and Execution Log.
  - Nested loaders are not covered: plan rebuilds an inner log panel that has its own loading state.
  - This repeats the T0367 rejection reason.
  - Proposed: wireframe an Execution Log tab refreshing in place, and plan's sign-in page.
- **F4, major: a 401 keeps polling every 2 s.**
  - Observed: with 401 and polling on, the log reached load 7 while the banner stayed.
  - The banner node stayed stable, so nothing flickered, but requests continue unauthenticated.
  - The human saw a sign-in message flicker every 2 s.
  - We could not find "You need a valid sign-in token" in plan, modernize.server or this repo's current source.
  - Proposed: pause polling after a 401 until sign-in, and never poll on a sign-in page.
- **F5, minor: focus is lost when a successful Retry removes the banner.**
  - Observed: after Retry succeeded, focus fell to `BODY`.
  - Proposed: move focus to the view heading or the first content element.
- **F6, minor: banner sentences share one line.**
  - Observed: "…could not be refreshed: Service temporarily unavailable. Showing the last loaded data." is one line.
  - The UI rule asks to start each sentence of a message box on its own line.
  - Proposed: put each sentence on its own line.
- **F7, minor: the warning banner may not be announced.**
  - Observed: the banner is created with `role="status"` and its text in one step.
  - Screen readers often skip a live region that appears with its content.
  - Proposed: announce through the shared `live-region.js`.
- **F8, minor: kept content gives no age.**
  - Observed: after a failed refresh, nothing says how old the shown data is.
  - Proposed: add the last successful load time, such as "Showing data from 13:52."
- **F9, nit: the loading line flashes on fast first loads.**
  - Proposed: show the loading line only after a short delay, such as 300 ms.

## Checks that passed
- The loading line shows on the first load only; refreshes keep content under `aria-busy`.
- Same-data refreshes keep the checked row and focus.
- A repeated identical failure keeps the same banner node, sampled every 100 ms for 6 s.
- Content stayed visible through every 401 poll.
- Retry is disabled while it runs; a success removes the banner.
- A failed first load shows the danger banner with Sign in after a 401.
- `review.html` loads, saves decisions, steps with `j` and `k`, and exports Markdown.

## Answers to worker questions
- The add/add conflict on `docs/design/ui-wireframes.html` affects T0367, T0368, T0369 and T0370.
  - All four add the file as new.
  - We suggest landing one page skeleton first, then adding each screen as its own section.
