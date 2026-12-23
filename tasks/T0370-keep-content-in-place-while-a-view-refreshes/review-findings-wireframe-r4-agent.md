---
task: T0370
round: 4
verdict: rejected
reviewer: "@gpellicciotta"
---
# T0370 Wireframe Review, Round 4

**TL;DR:** **Rejected.** Round 4 fixes the core round 3 failures on the default screen, but fails on 52 px horizontal overflow in empty sign-in at 320 px with 200% text and spacing, stale wrong UTC accessible descriptions across all `<time>` elements, empty Actions menus on error/loading/sign-in, detached tooltips on list scroll, focus loss on notice dismiss, non-stacking overview checkboxes, and four visible gallery/style-guide deviations.

## Verification Scope and Browser Runs
- Branch `task/T0370-keep-content-in-place-while-a-view-refreshes` at `0c7f8c6`; `git diff main...HEAD` changes only [CHANGELOG.md](../../work/T0370-keep-content-in-place-while-a-view-refreshes/CHANGELOG.md) (+1) and [ui-wireframes.html](../../work/T0370-keep-content-in-place-while-a-view-refreshes/docs/design/ui-wireframes.html) (+1123/-3).
- Served `src/` via `node scripts/serve.mjs --port 4187` (HTTP 200 verified on gallery) and stopped it cleanly with `processes kill`.
- Audited `#wf-steady-refresh` in Playwright Chromium (`America/New_York`) across 252 matrix runs: widths 1280, 390, and 320 px; light and dark themes; all 5 page start states (`filled`, `empty`, `loading`, `error`, `readonly`) plus 9 dynamic states (`overview`, `readonly-overview`, `agent-logs`, `refresh-failed`, `agent-logs-failed`, `signed-out`, `add-log-401-error`, `sign-in-empty`, `sign-in-invalid`); at 100% text, 200% text, and 200% text plus WCAG 1.4.12 text spacing.
- Audited every menu, tooltip, keyboard interaction, Tab order, Chromium Accessibility Tree (`Accessibility.getFullAXTree`), touch tap, contrast ratio, [review.html](review.html), and side-by-side comparison against [visual-style-gallery.html](../../work/T0370-keep-content-in-place-while-a-view-refreshes/src/demo/visual-style-gallery.html).
- Zero console errors, page errors, or failed HTTP requests across all runs.
- Screenshots are stored in [review-wireframe-r4-agent/](review-wireframe-r4-agent/).

### Wireframe Playwright Suite
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line` (exit code 0).

```text
  56 passed (37.9s)
```

## Round 3 Findings Status (S1–S10)
- **S1 (High, zone-less times):** **Partially fixed.** Local `<time datetime>` renders `09:29` (today), `2026-12-22 09:25` (yesterday), and `10:05` (warning age) with UTC tooltips (`2026-12-23 14:29 UTC`) on hover, focus, and phone tap (`44×44 px` at 100%, `88×88 px` at 200%). Still fails accessibility accuracy and scroll clipping; see R4-02 and R4-04.
- **S2 (High, mid-word breaks at 200% text):** **Partially fixed.** The default filled screen, nested Agent Logs failure banner, and Retry button keep whole words at 390 and 320 px (`0` `midWordBreaks` with `allowWideWords: true`, `0` `escapingText`). However, `sign-in-empty` overflows by 52 px at 320 px with 200% text plus spacing (R4-01), and Overview step checkboxes fail to stack and break `middleware` and `integration` mid-word (R4-09).
- **S3 (Medium, Actions menu off screen at 320 px 200%):** **Fixed.** At 320 px with 200% text and with 200% plus text spacing, `projects` spans `12–300 px`, `actions` spans `4–292 px`, and `account` spans `20–308 px`, all at least 4 px inside the viewport with `0` mid-word breaks and `0` escaping text.
- **S4 (Low, menu keys & alignment):** **Fixed.** `ArrowDown`, `ArrowUp`, `Home`, `End`, type-ahead (`o` -> `Open turn 3 agent log`, `d` -> `Download formatted`), `Enter`, `Space`, `Escape` (returns focus to trigger), and `Tab` (closes menu, moves focus to next control) all work. Project switcher aligns start (`69–261 px` on `69–201 px` button at 1280 px); Actions (`965–1159 px` on `1115–1159 px`) and Account (`1019–1211 px` on `1167–1211 px`) align end.
- **S5 (Low, read-only reasons):** **Fixed.** `start=readonly` keeps controls in place, disabled, with `"Read-only access: you cannot add log entries."` on Execution Log, `"Read-only access: you cannot check steps."` on Overview, and disabled `Add a note` described by `"Read-only access"` in Actions (stays focusable and inert on `Enter`).
- **S6 (Low, Diff tab target):** **Fixed.** All five tab links measure at least `44×44 px` (`smallTargets: []` across all 252 matrix runs).
- **S7 (Low, menu naming):** **Fixed.** Top-bar overflow menu is labeled `"Actions"` with `"Download formatted"`. Its icon glyph still violates the style guide; see R4-05.
- **S8 (Low, size note):** **Fixed.** Task frontmatter and `technical-spec.md` state 13 files and 1700 lines, and `@gpellicciotta` approved that size.
- **S9 (Low, review page wording):** **Fixed.** [review.html](review.html) states `"on this task's branch"`, loads both live iframes (`old-wireframe-r3.html` and the branch worktree) and lists 100 screenshots with zero errors.
- **S10 (Info, prose breaks):** **Fixed.** Token path uses `<wbr>` after slashes and prose uses non-breaking hyphens in `sign‑in`.

## Review Entries Assessment (W1–W17)
- **W1 (`patchChildren` keeps user changes):** **Done and sound.** Probe verified dirty input value (`"user-typed"`), focus, and selection (`[2, 6]`) survive patch while clean input updates (`"server-new"`) and `[data-patch-keep]` stays untouched.
- **W2 (`listen()` replaces `h()`-only swap):** **Done and sound.** Probe confirmed `listen()` handler moved to `"v2"` on reused button while hand-added listener stayed `"hand-v1"`. After `Turn advances` on Agent Logs, row 2's `View log` clicked turn 4 cleanly.
- **W3 (Mount once, switch tabs at once):** **Done and sound.** Header, tabs, and one panel node mount once; tab switch is immediate and nested loaders warn only in their own slot.
- **W4 (401 stops refreshes, Retry, silent write losses):** **Done and mostly sound.** Verified 401 drops the refresh warning (`0` warnings), stops polling (`17` -> `17` requests over 4.5 s), and keeps drafts with `"Not saved: you are not signed in."`. Keyboard Dismiss drops focus to `BODY` (R4-10), and the Add log error misses invalid field styling (R4-08).
- **W5 (plan adoption task spec):** **Sound.** Accurately matches plan's `openStream`, `task-detail.js`, and `log-viewer.js` structure.
- **W6 (Shell menus stay open through refresh):** **Done and sound.** Verified Actions menu stayed open during `Turn advances` and updated focused item in place from `"Open turn 3 agent log"` to `"Open turn 4 agent log"`.
- **W7 (plan shape: link tabs, Dismiss, Invalid token):** **Done, with gaps.** Link tabs (`aria-current="page"`), Dismiss button, and `"Invalid token."` form error work. Empty token submit overflows 320 px (R4-01) and Dismiss loses focus (R4-10).
- **W8 (Follow list end):** **Done and sound.** Code checks `scrollTop + clientHeight >= scrollHeight - 2` before patch and pins to `scrollHeight` after patch.
- **W9 (Warning age and wording):** **Done and sound.** Two-line warning uses `<time datetime>` age, keeps the banner node on repeated failure (`warn2SameNode: true`), and announces via polite live region (`18.41:1` light, `15.55:1` dark contrast).
- **W10 (Polls timed from settling):** **Done and sound.** `poll()` schedules `setTimeout` after `await refresh()` settles; nested loader runs only after outer loader succeeds.
- **W11 (Out of scope: T0381, live panes, shared page):** **Done and sound.** Screen stays scoped inside `#wf-steady-refresh` and passes all 14 unit checks and 56 browser checks.
- **W12 (Kept from rounds 1 and 2):** **Done and sound.** Slow first load shows `0` loading lines at 150 ms and `1` at 500 ms; 100 ms sampling during refresh saw `0` loading lines; successful Retry moved focus to `h3#wf-steady-refresh-task`.
- **W13 (Local times with UTC tooltip):** **Partially done; accessibility implementation is flawed.** Local format, 44 px phone targets, wrapping between date and time, hover/focus/tap open, and Escape close all work, but shared `aria-describedby` exposes the wrong UTC instant on every other `<time>` (R4-02) and scrolling clips `<time>` while leaving its tooltip floating over the header (R4-04).
- **W14 (Whole words at 390 and 320 px, 200% text):** **Not fully done.** Passes default and tested states, but fails `sign-in-empty` with 52 px page scroll (R4-01) and Overview step checkboxes with avoidable mid-word breaks (R4-09).
- **W15 (Menus as T0369 draws them):** **Partially done.** Positioning, viewport clamping, alignment, radio checks, and keyboard navigation work, but Actions opens as an empty box before task load or on sign-in (R4-03), `icon-more` uses horizontal dots (R4-05), Account does not use `.account-menu` (R4-06), and icon buttons lack `.tooltip--label` (R4-07).
- **W16 (Read-only reasons and tab targets):** **Done and sound.** Verified read-only messaging and `>= 44 px` tab targets.
- **W17 (Size and review page wording):** **Done, with minor spec drift.** Task size approved and `review.html` wording fixed, but `technical-spec.md` W-numbers diverge from `review.html` (R4-12).

## Findings Summary
| ID    | Severity | Summary                                                                               |
| :---- | :------- | :------------------------------------------------------------------------------------ |
| R4-01 | High     | Empty sign-in submit causes 52 px horizontal page scroll at 320 px with 200%+spacing  |
| R4-02 | High     | Shared `aria-describedby` gives every `<time>` the last-focused time's wrong UTC text |
| R4-03 | Medium   | Actions menu opens as an empty 192×10 px box on error, loading, and sign-in states    |
| R4-04 | Medium   | UTC tooltip stays open and floats over header badges when `<time>` scrolls out        |
| R4-05 | Medium   | Actions `icon-more` draws horizontal dots instead of the style guide's vertical dots  |
| R4-06 | Medium   | Account button uses square `.icon-button` instead of `.account-menu__button` + avatar |
| R4-07 | Medium   | Icon-only buttons use native `title` with no `.tooltip--label` on desktop hover/focus |
| R4-08 | Medium   | Field errors omit `aria-invalid="true"` and `icon-alert` required by style guide      |
| R4-09 | Medium   | Overview checkboxes lack a size container, breaking `middleware` and `integration`    |
| R4-10 | Medium   | Dismissing the sign-in notice by keyboard drops focus to `<body>`                     |
| R4-11 | Low      | Bare `<p class="empty-state">`, nonexistent `button--primary`, and drifted `icon-user` |
| R4-12 | Low      | `technical-spec.md` W6–W14 numbers disagree with `review.html` W1–W17                 |

---

### R4-01 · Empty sign-in submit causes 52 px horizontal page scroll (High)
- **Rule broken:** WCAG 2.2 AA 1.4.10 (Reflow at 320 px), WCAG 1.4.12 (Text Spacing), and Visual Style Guide Text wrapping.
- **Observed:** On `?route=sign-in`, clicking `Sign in` with an empty token renders `<p class="empty-state">No token entered yet.<br>Run <code>plan project ui</code> to sign in automatically.</p>`. At `320 px` with `200%` text plus WCAG 1.4.12 text spacing (both light and dark), `document.documentElement.scrollWidth` reaches `372 px` (`52 px` horizontal page scroll). `form.card.wf-steady-refresh-narrow` widens to `360 px` (`left: 12`, `right: 372`), pushing the `Bearer token` input and card border off-screen. Cause: `.empty-state` applies `display: grid` and `padding: var(--space-8) var(--space-4)` (`64 px` inline total at 200% text) without `min-inline-size: 0` or narrow-viewport inline padding caps, and `.wf-steady-refresh-narrow` lacks `inline-size: 100%` / `max-inline-size: min(100%, var(--width-narrow))`.
- **Evidence:** [matrix-320-light-sign-in-empty-200-spacing.png](review-wireframe-r4-agent/matrix-320-light-sign-in-empty-200-spacing.png).
- **Proposed change:** Use catalog empty-state markup (or inline `.field__error` for an empty required token), cap `.empty-state` inline padding on phones (e.g., `min(var(--space-4), 5vw)` and `min-inline-size: 0`), and constrain `.wf-steady-refresh-narrow` to `max-inline-size: min(100%, var(--width-narrow))`.

### R4-02 · Shared tooltip `aria-describedby` exposes wrong UTC instants to assistive tech (High)
- **Rule broken:** WCAG 2.2 AA 1.3.1 (Info and Relationships) and 4.1.2 (Name, Role, Value); Visual Style Guide Tooltip rule.
- **Observed:** Every `<time>` is authored with `aria-describedby="wf-steady-refresh-utc"` pointing to one shared `<span id="wf-steady-refresh-utc">`, and `hideTip()` never clears `tip.textContent`. Measured in Chromium's Accessibility Tree (`Accessibility.getFullAXTree`) on Execution Log (`09:32`, `09:36`, `09:39`):
  - Before focus: all three `<time>` nodes have `description: ""`.
  - While `<time>` #0 (`09:32`) is focused: `<time>` #0, #1, and #2 all expose `description: "2026-12-23 14:32 UTC"`.
  - After `Escape` closes the tooltip: all three `<time>` nodes still expose `description: "2026-12-23 14:32 UTC"`.
  - While `<time>` #1 (`09:36`) is focused: all three `<time>` nodes expose `description: "2026-12-23 14:36 UTC"`.
- **Proposed change:** Set `aria-describedby="wf-steady-refresh-utc"` only on the active `<time>` inside `showTip()`, and remove `aria-describedby` and clear `tip.textContent` inside `hideTip()` (or provide per-`<time>` descriptions so screen-reader browse mode never reads another row's UTC instant).

### R4-03 · Actions menu opens as an empty box on error, loading, and sign-in states (Medium)
- **Rule broken:** Overlay integrity and keyboard/interactive menu contract (a `role="menu"` must not open with zero items).
- **Observed:** `#wf-steady-refresh-actions` starts empty in HTML and is populated only inside `outer.onData`. In `start=error`, `start=loading`, and `route=sign-in`, clicking the visible `Actions` button opens an empty `192 × 10 px` popover (`itemCount: 0`, `x: 64..256`). On `route=sign-in`, the top bar also retains the signed-in `rate-limiter` project switcher, `Task detail` title, and an `Account` menu offering `Settings` and `Sign out`.
- **Evidence:** [special-actions-start-error.png](review-wireframe-r4-agent/special-actions-start-error.png).
- **Proposed change:** Disable or hide the `Actions` button when the current view has no actions (loading, first-load error, sign-in), or populate view-independent actions before data loads. Update the top bar state on `route=sign-in` so signed-out users do not see signed-in project and `Sign out` controls.

### R4-04 · UTC tooltip floats over header content when its `<time>` scrolls out of view (Medium)
- **Rule broken:** Overlay placement requirement (every tooltip must sit next to its control).
- **Observed:** At `1280 × 900`, after focusing Entry #1's `<time>` (`09:30`, `y: 562`) inside `.wf-steady-refresh-entries` (`top: 550`, `height: 192`) and scrolling the list to its end, `<time>` moves to `y: 375` (`175 px` above the list's clipped top edge). `placeTip()` keeps the tooltip open and moves it to `y: 399`, directly covering the task header card's `active` and `Turn 3/8` badges.
- **Evidence:** [special-tooltip-scrolled-out.png](review-wireframe-r4-agent/special-tooltip-scrolled-out.png).
- **Proposed change:** Inside `placeTip()`, check whether `tipFor`'s bounding box is clipped outside its scroll container (`.wf-steady-refresh-entries`) or viewport, and call `hideTip()` when the trigger scrolls out of view.

### R4-05 · Actions `icon-more` draws horizontal dots instead of vertical dots (Medium)
- **Rule broken:** Visual Style Guide Shell rule ("Put an overflow menu's `icon-more` button, drawn as vertical dots, at the end of the top bar") and gallery component parity.
- **Observed:** [icons.svg](../../work/T0370-keep-content-in-place-while-a-view-refreshes/src/looks/neutral/icons.svg) defines `#icon-more` as three vertical dots (`cx="12" cy="5/12/19" r="1"`). `#wf-steady-refresh-icon-more` draws three horizontal dots (`cx="5/12/19" cy="12" r="1.5"`).
- **Evidence:** [matrix-1280-light-start-filled-100.png](review-wireframe-r4-agent/matrix-1280-light-start-filled-100.png).
- **Proposed change:** Copy the exact vertical-dot `<symbol id="icon-more">` geometry from `src/looks/neutral/icons.svg`.

### R4-06 · Account menu deviates from the gallery's `.account-menu` component (Medium)
- **Rule broken:** Visual Style Guide Account menu section and gallery component parity ([visual-style-gallery.html#account-menu](../../work/T0370-keep-content-in-place-while-a-view-refreshes/src/demo/visual-style-gallery.html#account-menu)).
- **Observed:** The gallery draws a round (`border-radius: 50%`) `.account-menu__button` holding an `.avatar.avatar--sm` face (initials when signed in, round avatar with `icon-user` when signed out) and an `.account-menu__panel` headed by `.account-menu__name`. `#wf-steady-refresh` draws a square (`border-radius: 8px`) `.icon-button` with a bare `icon-user` even when signed in, and omits `.account-menu__panel` and `.account-menu__name`.
- **Evidence:** Compare [matrix-1280-light-start-filled-100.png](review-wireframe-r4-agent/matrix-1280-light-start-filled-100.png) with [gallery-account-menu-1280-light.png](review-wireframe-r4-agent/gallery-account-menu-1280-light.png).
- **Proposed change:** Compose the top-bar account trigger and panel with `.account-menu`, `.account-menu__button`, `.avatar.avatar--sm` (initials when signed in, icon fallback when signed out), and `.account-menu__panel` with `.account-menu__name`.

### R4-07 · Icon-only buttons use native `title` instead of `.tooltip--label` (Medium)
- **Rule broken:** Approved decision in Visual Style Guide (`[Decided]` 2026-11-24: "icon-only controls always show their name as a tooltip on desktop. Native `title` attributes: rejected").
- **Observed:** `Actions`, `Account`, and `Dismiss sign-in notice` use native `title` attributes (`title="Actions"`, `title="Account"`, `title="Dismiss until next sign-in"`) and render `0` `.tooltip--label` elements on hover or keyboard focus.
- **Proposed change:** Attach a delegated `.tooltip.tooltip--label` handler (matching `attachLabelTooltips`) for the screen's icon-only buttons on desktop hover and `:focus-visible`, and remove native `title` attributes while open.

### R4-08 · Field validation errors omit `aria-invalid="true"` and `icon-alert` (Medium)
- **Rule broken:** Visual Style Guide Fields and forms section ("Invalid: `aria-invalid` on the control, a danger border, and an error line with the alert icon") and gallery component parity ([visual-style-gallery.html#field](../../work/T0370-keep-content-in-place-while-a-view-refreshes/src/demo/visual-style-gallery.html#field)).
- **Observed:** Submitting an empty note or failing with 401 in `Add log` reveals `#wf-steady-refresh-note-error` without `icon-alert` (`hasIcon: false`) and leaves `aria-invalid` unset (`null`) on `#wf-steady-refresh-note`, so the input lacks the danger border. Overview's step-save `.field__error` also omits `icon-alert`.
- **Evidence:** Compare [matrix-320-light-add-log-401-error-200-spacing.png](review-wireframe-r4-agent/matrix-320-light-add-log-401-error-200-spacing.png) with [gallery-field-1280-light.png](review-wireframe-r4-agent/gallery-field-1280-light.png).
- **Proposed change:** Set `aria-invalid="true"` on `#wf-steady-refresh-note` while an error is shown (clearing it on input/success) and prepend `glyph('alert')` to `.field__error` lines.

### R4-09 · Overview checkboxes do not stack below 9em, causing avoidable mid-word breaks (Medium)
- **Rule broken:** Visual Style Guide Text wrapping rule ("`.checkbox` and `.radio` stack below 9em" so columns stay wide enough for whole words).
- **Observed:** `checkbox.css` implements stacking via `@container (inline-size < 9em)`. Neither `.wf-steady-refresh-steps` nor the Overview `.card` establishes an inline-size container, so the query never matches. At `320 px` with `200%` text plus WCAG 1.4.12 text spacing, the checkbox label track narrows to `188 px` inside a `248 px` card, breaking `middleware` (`198 px` -> `middlewar/e`) and `integration` (`191 px` -> `integratio/n`) mid-word even though both words fit whole inside `248 px`.
- **Evidence:** [matrix-320-light-readonly-overview-200-spacing.png](review-wireframe-r4-agent/matrix-320-light-readonly-overview-200-spacing.png).
- **Proposed change:** Add `container-type: inline-size` to `#wf-steady-refresh .wf-steady-refresh-steps` so the library's `@container (inline-size < 9em)` stacking rule activates and keeps step words whole.

### R4-10 · Dismissing the sign-in notice by keyboard drops focus to `<body>` (Medium)
- **Rule broken:** WCAG 2.2 AA 2.4.3 (Focus Order) and parity with the approved Retry focus rule (F5 / W7).
- **Observed:** Focusing `Dismiss sign-in notice` and pressing `Enter` runs `notices.replaceChildren()`, destroying the focused button and dropping `document.activeElement` to `BODY`.
- **Proposed change:** Move focus to `view.querySelector('h3[tabindex]') || screen.$('[data-wf-steady-refresh-menu-button]')` immediately after removing the dismissed notice.

### R4-11 · Empty state markup, nonexistent `button--primary`, and `icon-user` drift (Low)
- **Observed:** Empty states render bare `<p class="empty-state">` instead of catalog `<div class="empty-state">` with `.empty-state__title` and `.empty-state__text` ([matrix-320-light-start-empty-200-spacing.png](review-wireframe-r4-agent/matrix-320-light-start-empty-200-spacing.png) vs [gallery-empty-state-1280-light.png](review-wireframe-r4-agent/gallery-empty-state-1280-light.png)). `Add log` and `Sign in` carry the nonexistent class `button--primary` (library primary buttons use bare `.button`). `#wf-steady-refresh-icon-user` draws `<path d="M4 21a8 8 0 0 1 16 0"/>` instead of `neutral/icons.svg`'s `<path d="M4.5 20c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5"/>`.
- **Proposed change:** Match the catalog `.empty-state` skeleton, drop `button--primary`, and copy the exact `icon-user` path from `src/looks/neutral/icons.svg`.

### R4-12 · W-entry numbering mismatch between `technical-spec.md` and `review.html` (Low)
- **Observed:** [review.html](review.html) and the task file list 17 entries (`W1`–`W17`, where `W13` is local times with UTC tooltips and `W15` is menus). [technical-spec.md](technical-spec.md) stops at `W14` and assigns different numbers to `W6`–`W14` (`W12` = times, `W13` = phone insets, `W14` = menus).
- **Proposed change:** Align the `W1`–`W17` numbering in `technical-spec.md` with `review.html` before asking for human approval.

## Keyboard, Contrast, and Toast Notes
- **Tab order (`filled`):** Walks logically through simulation controls (`#wf-steady-refresh-slow`, 5 outcome buttons, `Refresh now`, `Open the view again`, `#wf-steady-refresh-poll`), top bar (`rate-limiter`, `Actions`, `Account`), 5 tab links, `.wf-steady-refresh-entries[tabindex="0"]`, 3 `<time>` elements, `#wf-steady-refresh-note`, and `Add log`. Every stop shows `:focus-visible` glow and 2 px transparent forced-colors outline.
- **Toasts:** `#wf-steady-refresh` mounts no `.toast-region` and triggers no toasts; menu actions such as `Download formatted` write only to `.wireframe-log`. (Acceptable if download toasts stay owned by T0369, noted for completeness.)
- **Contrast (verified light / dark):** Warning text `18.41:1` / `15.55:1`, entry `<time>` `7.58:1` / `6.96:1`, inactive tabs `7.24:1` / `7.87:1`, active tab `19.28:1` / `19.28:1`, read-only reason `7.58:1` / `6.96:1`, disabled menu hint `7.58:1` / `6.96:1`, footer `7.24:1` / `7.87:1`, `active` badge `5.02:1` / `11.58:1`. All pass WCAG 2.2 AA.
- **Screenshots linked:** [matrix-1280-light-start-filled-100.png](review-wireframe-r4-agent/matrix-1280-light-start-filled-100.png), [matrix-1280-dark-start-filled-100.png](review-wireframe-r4-agent/matrix-1280-dark-start-filled-100.png), [matrix-320-light-start-filled-200-spacing.png](review-wireframe-r4-agent/matrix-320-light-start-filled-200-spacing.png), [matrix-320-dark-start-filled-200-spacing.png](review-wireframe-r4-agent/matrix-320-dark-start-filled-200-spacing.png), [matrix-320-light-sign-in-empty-200-spacing.png](review-wireframe-r4-agent/matrix-320-light-sign-in-empty-200-spacing.png), [matrix-320-light-readonly-overview-200-spacing.png](review-wireframe-r4-agent/matrix-320-light-readonly-overview-200-spacing.png), [matrix-320-light-add-log-401-error-200-spacing.png](review-wireframe-r4-agent/matrix-320-light-add-log-401-error-200-spacing.png), [matrix-320-light-refresh-failed-200-spacing.png](review-wireframe-r4-agent/matrix-320-light-refresh-failed-200-spacing.png), [matrix-320-light-signed-out-200-spacing.png](review-wireframe-r4-agent/matrix-320-light-signed-out-200-spacing.png), [special-actions-start-error.png](review-wireframe-r4-agent/special-actions-start-error.png), [special-tooltip-scrolled-out.png](review-wireframe-r4-agent/special-tooltip-scrolled-out.png), [overlay-menu-actions-1280-100.png](review-wireframe-r4-agent/overlay-menu-actions-1280-100.png), [overlay-tooltip-log-320-200-spacing.png](review-wireframe-r4-agent/overlay-tooltip-log-320-200-spacing.png), [gallery-account-menu-1280-light.png](review-wireframe-r4-agent/gallery-account-menu-1280-light.png), [gallery-field-1280-light.png](review-wireframe-r4-agent/gallery-field-1280-light.png), [gallery-empty-state-1280-light.png](review-wireframe-r4-agent/gallery-empty-state-1280-light.png).
