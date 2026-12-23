# T0369 wireframe review, round 3

## Verdict
Reject the wireframe.
Comment for the worker (30 words max):
Keep phones' Sort by select and sortable headers, per the human rule and T0367. Fix Try again overflow. Show local times with UTC tooltips. Do the action bar here.

## Scope
- Branch `task/T0369-anchor-every-actions-menu-under-its-button-and` at `16fef6f`, based on `main` `2b80327` (T0376 skeleton).
- Reviewed `review.html` entries W1 to W12, `technical-spec.md`, the style-guide diff, and the `#wf-actions-menu` section.
- The branch changes only `CHANGELOG.md`, `docs/design/ui-wireframes.html` and `docs/specs/visual-style-guide.md`.
- Nothing under `src/` or `tests/` changed.
- The worktree is clean after this review; no server was started.

## Shared Page
- The screen lives only in its own `<section id="wf-actions-menu">` and `<style data-screen="wf-actions-menu">` block.
- Every style selector starts with `#wf-actions-menu`; every added id starts with `wf-actions-menu-`.
- The script is one arrow function in its own scope, uses `wireframe.screen()` and `wireframe.element()`, and makes no `document` query.
- The section has no theme control of its own; `?theme=dark` and the shared select drive it, menus included.
- `git merge-tree`: clean with `main`; the wireframe merges cleanly with T0367 and T0368.
- `CHANGELOG.md` conflicts with T0367, T0368 and T0370, all appending to Unreleased.
- T0370 still has an add/add conflict on `ui-wireframes.html`, since it is not rebased onto the skeleton.

## Method
- Playwright opened the page from `file://` at 1280, 390, 360 and 320 px, light and dark.
- It opened the switcher, the account menu, the Actions menu in every place and realm, and a row menu at mid page and at the page bottom.
- It walked each Actions menu with Enter, ArrowDown, End, Home and Escape.
- It ran slow and failing downloads, Try again, Live on and off, and the reader realm.
- It ran WCAG 1.4.12 text spacing at 1280, 390 and 320 px, and a 180 px tall window.
- It loaded `review.html`: both live panes and 48 screenshots, with no errors.
- No console errors, page errors or failed requests at any width or theme.

## Round 2 items
- **N1:** fixed in text. The guide defines actions and view options, and visible controls need a reason.
  The phone `Sort by` select now breaks a standing human rule; see R3-01.
- **N2:** open. W3 defers the screen action bar to a follow-up; see the recommendation below.
- **N3:** fixed. Sessions, the log page and the task Execution Log tab follow plan#T0934.
- **N4:** fixed. `start` stays the default; every ⋯ trigger sets `data-menu-align="end"`.
- **N5:** fixed in menus. ArrowDown reaches "Load more" and "Download raw"; each has `aria-describedby` on its hint.
  The hint is hard to read, and the Raw mode reason is not tied to Raw; see R3-05 and R3-07.
- **N6:** fixed as proposed. The account menu is a real button; Escape returns focus to it.
- **N7:** open in a new form. Try again no longer wraps, but its text now overflows; see R3-02.
- **N8:** fixed. Focus returns to the row's ⋯ button after Try again.
- **N9:** fixed. Running state and names are keyed by source, such as `session-s-0042-raw.log`.
- **N10:** mostly fixed. The page reserves the toasts' height at its end.
  At 390 and 360 px a toast still covers the ⋯ buttons of two rows while it shows, as an overlay may.
- **N11:** fixed as proposed: a Save button after the activation window, and `disabled-reason`.
- **N12:** fixed. The gallery, `naming.md`, ADR-0003 and `CHANGELOG.md` are declared.
- **N13:** fixed. The switcher is 44 px tall; Raw states its reason; the failure is one sentence.
- **N14:** fixed. The review page shows round 2 beside round 3, both live.

## New findings
- **R3-01, major:** sorting leaves the phones' `Sort by` select and the table headers.
  - Observed: W2 moves the sort order "from the phones' Sort by select into the Actions menu at every width".
  - Observed: the human rule says phones get cards with a `Sort by` select.
  - Observed: T0367's wireframe, in the same page, gives cards a `Sort by` select and the table sortable headers.
  - Observed: the Sessions `Started` header carries `aria-sort` but is not a button.
  - Observed: W2 presents this as settled, not as a question for the human.
  - Proposed: keep T0367's sortable headers and phone `Sort by` select on Sessions.
  - Proposed: name both in the guide as standing visible view options, with their reason.
- **R3-02, medium:** Try again overflows its button and the toast.
  - Observed: `white-space: nowrap` keeps the label on one line, but the button still shrinks.
  - Observed: the label is 70 px wide in a 51 to 64 px button.
  - Observed: its text ends 2 px from the toast border at 1280, on it at 390, and 4 px past it at 320.
  - Observed: at 320 the toast's `scrollWidth` exceeds its `clientWidth`; see `failed-light-390.png`.
  - Proposed: keep the button from shrinking, and let the message wrap beside it or above it.
- **R3-03, medium:** times are UTC clock text without a tooltip.
  - Observed: sessions show "started 10:00"; the log shows "10:00" from `2026-12-22T10:00:00Z`.
  - Observed: the Execution Log shows "[10:02]"; no `<time>` element exists in the section.
  - Observed: the human rule asks for local times with the UTC instant in a tooltip.
  - Proposed: render local times in `<time>` elements titled with the UTC instant.
- **R3-04, medium:** the screen action bar still breaks the rule.
  - Observed: W3 defers the bar change, and the spec does not declare `screen-action-bar.js` or ADR-0004.
  - Observed: `downloadAction` returns registry descriptors, which the bar renders as visible buttons.
  - Proposed: see the W3 recommendation below.
- **R3-05, minor:** disabled reasons are faint.
  - Observed: "This is the last page" and "Operators and humans only" measure 2.56:1 light and 2.36:1 dark.
  - Observed: WCAG exempts inactive controls, but the reason is the text the item exists to give.
  - Proposed: show the hint in `--color-text-muted`, and mark the label disabled by weight or an icon.
- **R3-06, minor:** the reader realm leaves task changes enabled.
  - Observed: readers still get enabled "Add to queue", "Delete task" and the `Add log` form.
  - Observed: Download raw is disabled for them with a reason, so the realm is half applied.
  - Proposed: disable the mutating items with a reason, or state that readers never see this tab.
- **R3-07, minor:** the Raw mode reason is not tied to Raw.
  - Observed: Raw is a native disabled radio, so keyboard users never reach it.
  - Observed: "Raw: operators and humans only." shows below, without `aria-describedby`.
  - Observed: Mode and Live explain themselves only in native `title` tooltips, out of keyboard and touch reach.
  - Proposed: describe the Raw option by its hint, and use the design system tooltip or visible help.
- **R3-08, minor:** example data contradicts itself.
  - Observed: "newest first" lists s-0042 at 10:00 before s-0041 at 10:30.
  - Observed: the Execution Log shows raw Markdown, `**[Implement]**`; with text spacing it breaks mid-word at 320 px.
  - Proposed: order the start times, and render entries as plan does.
- **R3-09, minor:** a file name splits across lines.
  - Observed: at 390 px the toast reads "session-s-" over "0042-raw.log".
  - Proposed: keep file names on one line, wrapping before them.
- **R3-10, nit:** the guide says the ⋯ button sits "at the end of the top bar".
  - Observed: it sits before the account menu, which ADR-0004 places at the end.
  - Observed: the `[Why]` line is still the worker's inference.
  - Proposed: say "before the account menu"; ask the human for the reason.

## Recommendations on the worker's questions
- **W11, label casing:** use sentence case, "Download formatted" and "Download raw".
  - The design system's menu items are sentence case, as are plan's: "Check quotas now", "Add to queue", "Archive finished".
  - Ask plan#T0934 to follow; its Title Case would be the only exception.
- **W3, action bar:** change `screen-action-bar.js` in this task, not in a follow-up.
  - No app calls `attachScreenActionBar`: only support.webapp's demo and tests do.
  - meteo uses the static `.app__action-bar` area only; counters and family-portal use neither.
  - So the change touches the library, `shell-demo.js`, the bar's tests and ADR-0004.
  - Without it, the first `downloadAction` registered in a shell shows as a visible button.
  - Default to the menu; render a button only for `visible: true` with a `visible-reason`.
  - Declare the four files and re-estimate the size.

## Checks that passed
- The switcher opens 4 px below its button with start edges equal; the account and Actions menus align end edges.
- The Actions menu opens 4 px below its button, inside the viewport, in every place and realm, at every width and theme.
- The last row's menu flips above its button with a 4 px gap; in a 180 px window it scrolls.
- Enter opens at the first item; ArrowDown wraps; End and Home reach the last and first item.
- Escape closes the menu and returns focus to its trigger; `aria-expanded` follows.
- Live on disables Load earlier and Load more with "Turn off Live to page".
- A running download disables its own item, with "Preparing the file…"; other rows were not probed.
- Menu items, row ⋯ buttons, the switcher, Mode options and Try again are at least 44 px tall.
- No horizontal page scroll, overlap or clipped text at any width, also with WCAG 1.4.12 spacing.
- No mid-word break outside R3-08's Markdown token.

## Screenshots
Stored in `review-wireframe-r3/`:
- `sessions-`, `switcher-`, `log-`, `log-reader-`, `log-live-menu-`, `task-`: each place, `{light,dark}-{1280,390,360,320}`.
- `actions-{sessions,log,task}-{operator,reader}-*.png`: the opened Actions menu.
- `bottom-row-*.png` and `short-180-light-390.png`: the flipped and scrolling row menu.
- `pending-*.png` and `failed-*.png`: download states and the failure toast.
- `spacing-*.png`: WCAG 1.4.12 text spacing.
- `review-page-1440.png` and `report.json`: the review page and raw check output.
