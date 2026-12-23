---
task: T0370
round: 5
verdict: rejected
reviewer: '@gpellicciotta'
---
# T0370 Wireframe Review, Round 5

**TL;DR:** **Rejected.** R4-01 to R4-12 are fixed, the refresh design (W1 to W12) holds, and layout passes all 306 runs.
Four Medium findings remain: focus drops to `<body>`, the Actions menu breaks main's new rule, submits are disabled, and the loading status mounts with its text.

## Scope and Method
- Branch at `e6b2b07`; `git diff main...HEAD` changes only `CHANGELOG.md` (+1) and `docs/design/ui-wireframes.html` (+1365/-3).
- The branch sits 4 commits behind `main` (`aca9e92`).
  A scratch merge conflicts only in `CHANGELOG.md`.
- Playwright Chromium opened the page as a file, in `America/New_York`.
- The gallery was served by `node scripts/serve.mjs --port 4391`, then stopped with `processes kill`.
- The worktree stayed clean; no source file changed.
- Probe scripts, logs, and screenshots are in [review-wireframe-r5-agent/](review-wireframe-r5-agent/).
  Run them with `WT={{worktree}} node {{script}}`.

### Layout matrix
[matrix.mjs](review-wireframe-r5-agent/matrix.mjs) rendered 17 states.
It covered widths 1280, 390 and 320 px, both themes, and three text modes: 100%, 200%, and 200% plus WCAG 1.4.12 spacing.
- Start states: `filled`, `empty`, `loading`, `error`, `readonly`.
- Tabs: Overview, read-only Overview, Agent Logs, and empty Agent Logs.
- Refresh failure: the outer warning, a nested Agent Logs first-load failure, and a nested Execution Log warning.
- Sign-in states: signed out, Add log 401, step save 401, the sign-in page, and Invalid token.

Each run checked page scroll, the app box against the viewport, and T0382's `midWordBreaks` (default and strict).
It also checked `escapingText` and pairwise overlap of controls, badges, headings, and text, clipped to scroll containers.

```text
306 runs, 0 with problems; strict-only breaks in 0
```

Examples:
- [Refresh failed, 320 px, 200% + spacing, light](review-wireframe-r5-agent/matrix-refresh-failed-320-200sp-light.png)
- [Nested log warning, 320 px, 200% + spacing, light](review-wireframe-r5-agent/matrix-log-nested-failed-320-200sp-light.png)
- [Step save 401, 320 px, 200% + spacing, dark](review-wireframe-r5-agent/matrix-step-401-320-200sp-dark.png)
- [Sign-in Invalid token, 390 px, 200%, dark](review-wireframe-r5-agent/matrix-sign-in-invalid-390-200-dark.png)
- [Filled, 1280 px, light](review-wireframe-r5-agent/matrix-filled-1280-100-light.png) and [dark](review-wireframe-r5-agent/matrix-filled-1280-100-dark.png)

### Overlays
[overlays.mjs](review-wireframe-r5-agent/overlays.mjs) opened the project, Actions, and Account menus, the UTC tooltip, and three label tooltips.
It ran at 1280, 390 and 320 px with 100%, 200%, and 200% plus spacing text.
- All 63 overlays sit 4 px from their control and at least 4 px inside the viewport.
- Projects aligns start; Account aligns end.
  Actions aligns end, except at 390 and 320 px with 200% text.
  There the 358 px menu cannot fit, so it clamps to 4 px from the left edge, which is correct.
- Touch: a tap opens the UTC tooltip on a 44×44 px time, and a tap elsewhere closes it.
  Icon buttons show no label tooltip on touch.
- Toasts: the screen has no `.toast-region`, and no action raises a toast; see R5-09.
- Screenshots: [Actions, 320 px, 200% + spacing](review-wireframe-r5-agent/overlay-menu-actions-320-200sp.png), [UTC tooltip, 320 px, 200% + spacing](review-wireframe-r5-agent/overlay-utc-tooltip-320-200sp.png), [Dismiss label](review-wireframe-r5-agent/overlay-label-dismiss-320-200sp.png).

### Keyboard
- Tab order at 1280 and 320 px follows the screen:
  - the simulation controls;
  - `rate-limiter`, Actions, and Account;
  - the five tabs, the log list, and its three times;
  - the note input.
- Every stop shows the focus glow.
- Add log is skipped while disabled; see R5-03.
- Tabs switch on Enter, and View log opens its own turn.
- Actions menu keys walk Copy link, Download formatted, and back to Actions:
  Enter, ArrowDown, End, Home, ArrowUp, type-ahead `d`, and Escape.
- Account ArrowUp opens on Sign out; Enter signs out and focuses the token field.
- Focus is lost in three places; see R5-02.

### Wireframe suite
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line` (exit code 0).

```text
  56 passed (23.5s)
```

The same command on a scratch merge with `main` (`aca9e92`) ran `main`'s newer spec:

```text
  72 passed (40.7s)
```

## Round 4 Findings
- **R4-01: fixed.** The sign-in page has 0 px page scroll in all 18 width, theme, and text runs, Invalid token included.
  Empty submit is now prevented by disabling Sign in; see R5-03.
- **R4-02: fixed.** In the accessibility tree, no time has a description before focus.
  While time 0 has focus, only time 0 reads `2026-12-23 16:27 UTC`.
  After Escape, the tooltip text is empty, focus stays on the time, and only time 0 keeps `aria-describedby`.
  The tooltip has closed, so that description is empty.
  A New log entry refresh while time 1 has focus keeps focus there and restores its description and open tooltip.
- **R4-03: fixed as proposed, but now against main's rule.** The Actions menu no longer opens empty.
  It is disabled in `start=error`, in `start=loading`, and after a first-load 401.
  The sign-in page hides it, the project switcher, and Account, and its title reads "Sign in".
  `main` now hides ⋯ instead; see R5-01.
- **R4-04: fixed.** A focused time scrolled out of the list closes its tooltip and drops `aria-describedby`.
- **R4-05: fixed.** `icon-more` draws vertical dots, with circle geometry identical to `src/looks/neutral/icons.svg`.
- **R4-06: fixed.** Account is a round 44×44 px `.account-menu__button` (`border-radius: 50%`).
  It holds `.avatar.avatar--sm.avatar--initials` "AN" signed in, and `icon-user` signed out.
  Computed styles match the gallery in both themes; see R5-05 on `title`.
- **R4-07: fixed.** Actions, Account, and Dismiss carry no `title`.
  Each shows a `.tooltip--label` on mouse hover and `:focus-visible`, 4 px below, inside the viewport.
- **R4-08: fixed for Add log.** A 401 sets `aria-invalid="true"`, keeps the draft, and draws the danger border (`rgb(178, 59, 11)`).
  The error starts with `icon-alert`, and typing clears both.
  The step save error does not mark its checkbox; see R5-07.
- **R4-09: fixed in effect.** Overview has 0 mid-word breaks at 320 px with 200% text and spacing.
  The checkboxes do not stack, though; see R5-08.
- **R4-10: fixed.** Keyboard Dismiss moves focus to `h3#wf-steady-refresh-task`.
  After a first-load 401, with no heading, it focuses Account, whose label tooltip reads "Not signed in".
- **R4-11: fixed.** The empty state is `div.empty-state` with `.icon--lg`, an `h4.empty-state__title`, and `.empty-state__text`.
  The page has 0 `.button--primary`, and the `icon-user` path matches the sprite.
- **R4-12: fixed.** The W1 to W20 titles in `technical-spec.md` and `review.html` match one for one.

## Review Entries
- **W1: done, sound.** A New log entry and a Turn advances refresh keep these:
  - the header, list, and input nodes;
  - the draft `user draft text`, its focus, and its selection `[5, 10]`.
- **W2: done, sound.** After Turn advances, each of the four View log buttons opens its own turn, 4 to 1.
- **W3: done, sound.** Tabs switch at once; each nested loader warns only in its own card.
- **W4: done, sound.** A 401 removes the warning and Retry, and shows the notice.
  Requests stay at 11 through 5 s of polling.
  The footer reads "stream: paused until sign-in".
- **W5: not re-verified.** The spec is unchanged since round 4; we did not re-read plan's source this round.
- **W6: done, sound.** Actions stays open through Turn advances.
  The same focused node updates from "Open turn 4 agent log" to "Open turn 5 agent log".
- **W7: done.** Tabs, Dismiss, and Invalid token work; the empty-token change is R5-03.
- **W8: done, sound.** A list scrolled to its end stays at its end after new entries.
- **W9: done, sound.** The warning reads two lines with a `<time>` age.
  A repeat failure keeps the same node, and the live region carries the text.
- **W10: done, sound.** Polls start from the settled refresh.
- **W11: done.** T0381 landed on `main` as `65af129`; the screen stays scoped.
- **W12: done, with gaps.** A slow first load shows no loading line at 150 ms and one at 500 ms.
  Refreshes sampled every 100 ms never showed it.
  Retry focus fails on failure (R5-02), and the status mounts with its text (R5-04).
- **W13: done.** Its wiring differs from T0369 on `main`; see R5-06.
- **W14: done.** 306 runs found 0 problems; the stacking claim is inaccurate (R5-08).
- **W15: not sound after main's rule.** See R5-01.
- **W16: done.** Reasons show and tabs are at least 44 px; the disabled menu item's markup is part of R5-01.
- **W17: done.**
- **W18: done.** The missing `title` is R5-05.
- **W19: done for Add log**; the step error is R5-07.
- **W20: Dismiss focus done; disabled submits not sound.** See R5-03.

## Findings Summary
| ID    | Severity | Summary                                                                          |
| :---- | :------- | :------------------------------------------------------------------------------- |
| R5-01 | Medium   | Actions menu breaks main's approved Actions menu rule                            |
| R5-02 | Medium   | Focus drops to `<body>` on Retry and after keyboard sign-in                      |
| R5-03 | Medium   | Add log and Sign in stay natively disabled, against the form pattern             |
| R5-04 | Medium   | Loading and verifying status lines mount with their text, against the Loading rule |
| R5-05 | Low      | Account and Actions drop `title`, unlike the style guide and T0369               |
| R5-06 | Low      | UTC tooltip wiring differs from T0369's on the same page                         |
| R5-07 | Low      | Step save error does not mark or describe its checkbox                           |
| R5-08 | Low      | Overview checkboxes never stack, so W14's claim is inaccurate                    |
| R5-09 | Low      | First-load 401 layout repeats the message; Download raises no toast              |

### R5-01 · Actions menu breaks main's Actions menu rule (Medium)
- **Rule:** the visual style guide's Actions menu section on `main` (`f5465d9`, `[Decided]` 2026-12-23).
  It landed after this round's tip, but the screen merges into that page.
- **Observed:**
  - ⋯ is natively `disabled`, not hidden, while the view has no actions.
    This happens in `start=error`, `start=loading`, and after a first-load 401 ([screenshot](review-wireframe-r5-agent/first-load-401-1280-light.png)).
    The rule says: "The ⋯ hides while the screen has no actions; if it had focus, focus moves to `#main`."
  - With focus on Actions, Open the view again empties the menu and focus falls to `BODY`.
  - "Download formatted" sits in one group with "Add a note"; the rule puts downloads after a separator.
  - The read-only "Add a note" uses `.wf-steady-refresh-hint`, not `.menu__label` and `.menu__hint` with `aria-labelledby`.
    Its accessible name is "Add a note Read-only access", and its description repeats "Read-only access" ([screenshot](review-wireframe-r5-agent/actions-menu-readonly-1280.png)).
- **Proposed change:** rebase on `main`.
  Hide ⋯ while the view has no actions, and move focus to the view heading when ⋯ had it.
  Put Download formatted after its own separator.
  Draw disabled items with the gallery's `.menu__label` and `.menu__hint` markup.

### R5-02 · Focus drops to `<body>` on Retry and after sign-in (Medium)
- **Rule:** WCAG 2.2 AA 2.4.3, Focus Order, rated as R4-10 was.
- **Observed:**
  - Retry on the refresh warning, run by Enter while the next refresh fails again:
    `activeElement` is `BODY` 60 ms in and after the run, though Retry is enabled again.
    Disabling the focused button drops its focus.
  - Retry on a first-load failure: `load()` empties the host at once, removing the banner and its focused Retry.
    Focus is `BODY` during and after a second failure; the banner is gone for 300 ms.
  - Keyboard sign-in with a valid token: the form is replaced, and focus is `BODY`.
- **Proposed change:** mark Retry `aria-disabled="true"` while it runs, so it keeps focus.
  The style guide's Buttons and `attachForm` already use that.
  Keep the danger banner in place until a first-load Retry settles.
  After sign-in, focus the task heading once it loads.

### R5-03 · Add log and Sign in stay disabled until text is typed (Medium)
- **Rule:** the Fields and forms section: a `form` is "validated on blur and on submit".
  `attachForm` sets only `aria-disabled` while sending.
  The Buttons section uses `aria-disabled` to keep a disabled button focusable and explain why.
- **Observed:** both submits start natively `disabled` and stay so for whitespace.
  They drop out of the Tab order and give no reason ([screenshot](review-wireframe-r5-agent/sign-in-empty-320-200sp-light.png)).
  The code comment says the style guide asks for this; it does not.
  R4-01 proposed a field error instead.
- **Proposed change:** keep the submits enabled.
  On an empty submit, show a field error such as "Enter a token.", with `aria-invalid` and `icon-alert`.
  The layout fix of R4-01 already keeps that error inside 320 px.

### R5-04 · Status lines mount with their text (Medium)
- **Rule:** the Loading section: "Mount an empty status before a request, then update its localized text without replacing the live region."
- **Observed:** a `MutationObserver` saw `p.loading__status[role=status]` inserted already holding "Loading task…".
  "Verifying token with server…" mounts the same way.
  Screen readers often skip such a region; round 1's F7 fixed the same pattern for warnings.
  The library's `data-loader.js` does this today, and phase 2 changes that file.
- **Proposed change:** mount an empty polite status per loader once, beside the content host.
  Set its text after 300 ms, and clear it when data arrives.

### R5-05 · Account and Actions drop `title` (Low)
- **Observed:** the style guide's Account menu says "The button's `title` and accessible name carry the user name".
  The gallery and T0369's screen on `main` keep `title="Alex North"` and `title="Actions"`.
  This screen has no `title`.
  Label tooltips work either way, since a `title` steps aside while one shows.
- **Proposed change:** keep the `title` attributes, as T0369 does on the same page.

### R5-06 · UTC tooltip wiring differs from T0369 (Low)
- **Observed:** T0369 on `main` gives each time its own tooltip and a permanent `aria-describedby`.
  This screen shares one tooltip and describes only the active time.
  In screen reader browse mode, T0369's times read their UTC instant and these do not.
  The human's Q6 decision asked for one shared pattern.
- **Proposed change:** pick one wiring for both screens before phase 2.
  T0369's per-time descriptions match `attachTooltip`'s "unique IDs on descriptions".

### R5-07 · Step save error does not mark its checkbox (Low)
- **Observed:** after a step save 401, the checkbox reverts and keeps focus.
  It has no `aria-invalid` and no `aria-describedby` to "Step 3 not saved: you are not signed in."
- **Proposed change:** describe the checkbox by the error while it shows, and mark it invalid, as W19 states.

### R5-08 · Overview checkboxes never stack (Low)
- **Observed:** at 320 px with 200% text and spacing, the step list is 288 px, exactly 9em.
  The query `inline-size < 9em` never matches, so no checkbox stacks.
  Words stay whole only because labels get 228 px.
- **Proposed change:** drop the stacking claim from W14, or show a width where stacking applies.

### R5-09 · First-load 401 layout and Download feedback (Low)
- **Observed:** after a first-load 401, the "Not signed in" empty state fills the header slot above the tabs.
  The notice repeats the message, and the panel below the tabs is empty ([screenshot](review-wireframe-r5-agent/first-load-401-1280-light.png)).
  Download formatted only writes the wireframe log.
  T0369 on `main` shows `downloadAction` toasts in a `.toast-region`.
- **Proposed change:** show the empty state in the panel area, under the tabs.
  Either wire Download formatted to T0369's toasts or note that T0369 owns its feedback.

## Gallery Comparison
[gallery.mjs](review-wireframe-r5-agent/gallery.mjs) compared computed styles with gallery specimens in both themes.
It checked the account button, icon button, warning banner, banner text and icon, field error, invalid input, badges, and primary button.
- These match: account button, icon button, banner icon, field error, invalid input, and both badges.
- Banner text padding reads 10 px against the gallery's 8 px.
  `banner.css` sets that for banners with an action, so it is library behavior, not a deviation.
- The Sign in link button reads 0 px block padding against 1 px on `button.button`, a user-agent difference.
- Visible deviations: the disabled menu item (R5-01), and the missing `title` attributes (R5-05).
- Screenshots: [gallery account menu](review-wireframe-r5-agent/gallery-account-menu-light.png), [gallery banner](review-wireframe-r5-agent/gallery-banner-light.png), [screen with notice and field error](review-wireframe-r5-agent/wireframe-signed-out-add-log-error-1280-light.png).

## Review Page
[review.html](review.html) loads 20 entries and 176 screenshots, with none broken and no console errors.
Both iframes render `#wf-steady-refresh` live and follow the 320 px width control.
