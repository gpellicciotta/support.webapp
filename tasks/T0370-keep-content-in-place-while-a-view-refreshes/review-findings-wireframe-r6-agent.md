---
task: T0370
round: 6
verdict: rejected
reviewer: '@gpellicciotta'
---
# T0370 Wireframe Review, Round 6

**TL;DR:** **Rejected.** R5-01 to R5-09 are fixed, and layout, overlays, keyboard, and gallery styles all pass.
Two Medium findings remain: the Add log error is never announced, and the new message lines miss the control-text alignment rule.

## Scope and Method
- The branch tip is `4181691`, and its merge base with `main` is `e50b2f2`.
- `git diff main...HEAD` changes only `CHANGELOG.md` (+1) and `docs/design/ui-wireframes.html` (+1559/-3).
- Playwright Chromium opened the page as a file, in `America/New_York`.
- `node scripts/serve.mjs --port 53325` served the gallery; `processes kill` stopped it afterwards.
- No source file changed, and the worktree stayed clean.
- Probe scripts, logs, and screenshots are in [review-wireframe-r6-agent/](review-wireframe-r6-agent/).
  Run each with `WT={{worktree}} node {{script}}`; [gallery.mjs](review-wireframe-r6-agent/gallery.mjs) and [align.mjs](review-wireframe-r6-agent/align.mjs) also need `GALLERY={{origin}}`.

### Wireframe suite
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line` (exit code 0; [log](review-wireframe-r6-agent/wireframe-suite.log)).

```text
  72 passed (39.0s)
```

### Layout matrix
[matrix.mjs](review-wireframe-r6-agent/matrix.mjs) rendered 21 states from [states.mjs](review-wireframe-r6-agent/states.mjs).
Each ran at 1280, 390, and 320 px, in both themes, at 100%, 200%, and 200% plus WCAG 1.4.12 spacing.
- Start states: `filled`, `empty`, `loading`, `error`, `readonly`, and `route=sign-in`.
- Tabs: Overview, read-only Overview, empty Overview, Agent Logs, empty Agent Logs, and Diff.
- Dynamic states:
  - refresh failed;
  - nested Agent Logs first-load failure;
  - nested Execution Log warning;
  - first-load 401;
  - signed out;
  - Add log 401;
  - step save 401;
  - Invalid token;
  - verifying token.

Each run checked page scroll, the app box, and T0382's `midWordBreaks`, both default and strict.
It also checked `escapingText`, pairwise overlap, clipped `overflow: hidden` boxes, and console errors.

```text
378 runs, 8 with problems; strict-only breaks in 0
```

All 8 flags are the typed draft "Checked the limiter under load." scrolling inside its own `input` at 390 and 320 px with 200% text.
That is native text-input behavior, so the matrix has no real problem.
- [Refresh failed, 320 px, 200% + spacing, light](review-wireframe-r6-agent/matrix-refresh-failed-320-200sp-light.png)
- [Nested log warning, 320 px, 200% + spacing, dark](review-wireframe-r6-agent/matrix-log-nested-failed-320-200sp-dark.png)
- [Step save 401, 390 px, 200%, dark](review-wireframe-r6-agent/matrix-step-401-390-200-dark.png)
- [Invalid token, 390 px, 200%, dark](review-wireframe-r6-agent/matrix-sign-in-invalid-390-200-dark.png)
- [Verifying token, 320 px, 200% + spacing, light](review-wireframe-r6-agent/matrix-sign-in-verifying-320-200sp-light.png)
- [First-load 401, 1280 px, light](review-wireframe-r6-agent/matrix-first-load-401-1280-100-light.png) and [filled, 1280 px, dark](review-wireframe-r6-agent/matrix-filled-1280-100-dark.png)

### Overlays
[overlays.mjs](review-wireframe-r6-agent/overlays.mjs) opened 66 overlays at 1280, 390, and 320 px, with 100%, 200%, and 200% plus spacing text.
They are the Projects, Actions, and Account menus, a UTC tooltip, and the Actions, Account, and Dismiss labels.

```text
66 overlays, 0 outside the 4 px rules
```

- Every overlay sits 4 px from its control and at least 4 px inside the viewport.
- Projects aligns its start edge, and Account its end edge.
- Actions aligns its end edge, except at 390 and 320 px with 200% text.
  There the 358 px and 288 px menus clamp to 4 px from the left edge, which is correct.
- Touch at 390 px:
  - a tap on a 44×44 px time opens its tooltip;
  - a tap elsewhere closes it;
  - a tap on Actions shows no label.
- Toasts: the screen raises none, since W11 leaves download toasts to T0369.
- At 320 px with 200% text and spacing, the label reads "Dismiss sign-in…".
  That is the library's documented `.tooltip--label` ellipsis, so it is not a finding here.
- [Actions, 320 px, 200% + spacing](review-wireframe-r6-agent/overlay-actions-320-200sp-light.png), [UTC tooltip](review-wireframe-r6-agent/overlay-utc-320-200sp-light.png), [Dismiss label](review-wireframe-r6-agent/overlay-label-dismiss-320-200sp-light.png)

### Keyboard
[keyboard.mjs](review-wireframe-r6-agent/keyboard.mjs) walked Tab through six states at 1280 and 320 px ([log](review-wireframe-r6-agent/keyboard.log)).
- Filled: the steps below are in order.
  1. Project, Actions, and Account.
  2. The five tab links.
  3. The log list and its three times.
  4. The note input, then Add log, which stays focusable with `aria-disabled`.
- Signed out: Sign in and Dismiss come after Account. Error: Retry follows Account, since Actions is hidden.
- Sign-in page: the token field, then Sign in with `aria-disabled`.
- Every stop shows the focus glow.
  Each time is one stop that opens its UTC tooltip; icon buttons show their label.
- Tab links switch on Enter, View log runs on Space, and a step saves on Space.
- The log list scrolls with arrow keys, from 145 to 65 px.
- Menu keys work: ArrowDown opens at the first item, and type-ahead `b` reaches billing-exports.
  Enter picks and returns focus, and Space picks too.
  In Account, ArrowUp opens on Sign out, and Tab closes the menu and moves on to Overview & Steps.

### Gallery comparison
[gallery.mjs](review-wireframe-r6-agent/gallery.mjs) compared 17 computed style sets with gallery specimens, in both themes ([log](review-wireframe-r6-agent/gallery.log)).
- Compared parts:
  - the `aria-disabled` button, and the disabled menu item with its label and hint;
  - the account button and avatar, and the icon button;
  - warning and danger banners, the field error, and the invalid checkbox;
  - the tooltip and the label tooltip;
  - the empty state and its title, the loading status, and the success badge.
- Color, background, border, radius, font, padding, opacity, cursor, and shadow all match.
- The only differences are `min-height: auto` against `0px`, which reflect flex context and are not visible.
- Visible deviations are the message-line insets of R6-02.

## Round 5 Findings
- **R5-01: fixed, with one path missed.** ⋯ has `hidden` and `display: none` in `error`, `loading`, first-load 401, and sign-in.
  It shows in `filled`, `readonly`, and signed out.
  - From a focused ⋯, Open the view again moves focus to the view, then to the heading.
  - Download formatted follows a separator.
  - Add a note reads name "Add a note" and description "Read-only access".
    It is `aria-disabled` and focusable, and Enter on it keeps the menu open ([screenshot](review-wireframe-r6-agent/actions-readonly-1280-light.png)).
  - Focus inside the open menu still drops to `<body>`; see R6-03.
- **R5-02: fixed.** Each Retry runs by Enter while the next load fails again.
  - Refresh warning: focus stays on Retry, with `aria-disabled="true"` at 60 ms, and it is re-enabled after.
  - First load: the danger banner keeps the same node, and focus stays on Retry.
  - A successful Retry focuses `h3#wf-steady-refresh-task`.
  - Keyboard sign-in moves focus from the token field to the view, then to the heading.
  - Retry during a 401 also ends on the heading.
- **R5-03: done as decided.** Add log and Sign in are focusable buttons with `aria-disabled`.
  - Their visible reasons are their descriptions:
    - "Enter a log entry to enable Add log.";
    - "Enter a token to sign in.".
  - Enter and Space send no request, and whitespace keeps them disabled.
  - Typing enables them and hides the reason.
  - Their styles match the gallery's `aria-disabled` button.
  - The reason lines' placement is R6-02.
- **R5-04: fixed.** A `MutationObserver` saw each `.loading__status` inserted empty, with text 300 ms later.
  - Each was cleared in place: task at 640 and 940 ms, log entries at 1620 and 1920 ms, agent logs at 2644 and 2944 ms.
  - The sign-in status mounts with the form and gets "Verifying token with server…" in place.
  - The `aria-atomic` gap is R6-08.
- **R5-05: fixed.** Actions has `title="Actions"`, and Account has `title="Alex North"`.
  Hover removes the title while the label shows and restores it on leave.
  After a 401, the title reads "Not signed in".
- **R5-06: fixed.** Each time has its own `.tooltip` and a permanent `aria-describedby`.
  - The accessible description of `13:53` is `2026-12-23 18:53 UTC`.
  - T0369 on the same page uses the same wiring.
  - A New log entry refresh keeps focus on the time, and its tooltip stays open 4 px below.
  - Only one tooltip is open, and Escape closes it while keeping focus.
  - The duplicate ids after a turn wrap are R6-05.
- **R5-07: fixed.** After a step save 401, step 3 reverts and keeps focus.
  It reads `invalid: true`, with description "Step 3 not saved: you are not signed in.", and draws the danger glow.
  A later failure moves the mark to the new step ([screenshot](review-wireframe-r6-agent/step-401-1280-light.png)).
- **R5-08: fixed.** The step list is 288 px wide, and 9em is 288 px, so no checkbox stacks; W14 now says so.
- **R5-09: fixed.** The first-load 401 empty state sits under the tabs.
  It reads "Sign in to view this task" and does not repeat the notice; its wording is R6-06.
  Download formatted logs that T0369 owns its toasts.

## Review Entries
- **W1: done, sound.** Four New log entry refreshes and one Turn advances refresh keep these:
  - the header, list, and input nodes;
  - the draft `user draft text`, its focus, and its selection `[5, 10]`;
  - the list's end position.
  Loading text never appeared in 100 ms samples.
- **W2: done, sound.** After six Turn advances refreshes, each of the nine View log buttons opens its own turn.
- **W3: done, sound.** Overview and the kept log both show at 30 ms after a tab switch on a slow server.
  The stale-load gap is R6-04.
- **W4: done, sound.** A 401 removes the warning and Retry and shows one notice.
  - Requests stay at 17 through 5 s of polling.
  - The footer reads "stream: paused until sign-in".
  - Keyboard Dismiss focuses the heading, and the notice stays hidden through 4.5 s of polling.
- **W5: sound.** The premises still hold at plan `bef09388`.
  `openStream` returns only `{ close }`, and `task-detail.js` adds listeners with `addEventListener`.
  R6-04 asks W5 to add unmount cancellation.
- **W6: done, sound.** With focus on "Open turn 3 agent log", a Turn advances refresh keeps the menu open.
  The same node keeps focus, and it now reads "Open turn 4 agent log".
- **W7: done, sound.** The tab links carry `aria-current="page"`, the notice has Dismiss, and `wrong` shows Invalid token.
- **W8: done, sound.** See W1.
- **W9: done, sound.** The warning reads "Task could not be refreshed: Service temporarily unavailable." and "Showing data from 14:24.", with a `<time>`.
  It sits above the header, and a repeat failure keeps the same node.
  The live region carries the text.
- **W10: done, sound.** With a 1.5 s server, requests arrived at 5728, 7228, and 10729 ms, so they never overlap.
  The outer and panel requests run in turn, and the next poll starts 2 s after they settle.
- **W11: sound.** The scope is unchanged.
- **W12: done, sound.** A slow first load shows no text at 150 ms and "Loading task…" at 500 ms; see R5-02 and R5-04.
- **W13: done, sound.** See R5-06; phone times are 44×44 px.
- **W14: done, sound.** See the layout matrix and R5-08.
- **W15: done, with one gap.** See R5-01 and R6-03.
- **W16: done, sound.** Read-only reasons show.
  At 320 px with 200% text and spacing, the tab links measure at least 88×88 px; Diff is 88 px wide.
- **W17: not accurate.** The docs still cite `aca9e92` and `f16e4d4`; see R6-09.
- **W18: done, sound.** See R5-05 and the gallery comparison.
- **W19: done, with gaps.** The Add log 401 meets all of these:
  - `aria-invalid="true"` and `aria-describedby`;
  - the `icon-alert` glyph and the `rgb(178, 59, 11)` border;
  - the draft kept, and focus kept.
  The missing announcement is R6-01, and the line alignment is R6-02.
- **W20: done, with gaps.** See R5-03 and R6-02.
  Dismiss after a first-load 401 focuses Account, since no heading exists.

## Findings Summary
| ID    | Severity | Summary                                                                  |
| :---- | :------- | :----------------------------------------------------------------------- |
| R6-01 | Medium   | Add log errors are never announced; the Invalid token alert is set late  |
| R6-02 | Medium   | Reason and step error lines miss the control-text alignment rule         |
| R6-03 | Low      | Focus drops to `<body>` when the view reopens from inside Actions        |
| R6-04 | Low      | A replaced view's late first load writes into the new view               |
| R6-05 | Low      | A turn wrap duplicates time ids, so one time reads another's UTC         |
| R6-06 | Low      | The empty state still says "Sign in above" after Dismiss                 |
| R6-07 | Low      | A nested log Retry moves focus to the task heading, far from the log     |
| R6-08 | Low      | Status lines lack `aria-atomic="true"` from the loading contract         |
| R6-09 | Low      | Task docs cite the pre-rebase base and commit                            |

### R6-01 · Add log errors are never announced (Medium)
- **Rule:** WCAG 2.2 4.1.3, Status Messages.
  The style guide's Fields and forms section says "Field messages reach screen readers through one shared polite live region per document."
- **Observed:**
  - While paused, Enter in the note field sends Add log, and its 401 shows "Not saved: you are not signed in. Sign in, then add the entry again."
  - Focus stays on the input, and `#wf-steady-refresh-note-error` has no `role` and no `aria-live`.
  - Observers on every `role=status`, `role=alert`, and `aria-live` node in the page saw 0 changes.
  - The text is reachable only as the input's description, which a screen reader does not re-read without a focus change.
  - The Invalid token error gets its text first and `role="alert"` afterwards.
    Before the first failure, the role is `null`.
    Assistive technology often skips an alert that already holds its text, the pattern F7 and R5-04 fixed.
- **Proposed change:** announce each field error through the shared polite region, as `createLiveRegion` and `attachForm` do.
  On the sign-in page, mount the error container with its role before any text, or announce through the same region.

### R6-02 · Reason and step error lines miss the control-text alignment rule (Medium)
- **Rule:** the Fields and forms section says "Hint, counter, status, and error lines align their text start with the text inside their control."
  It applies to buttons and checkboxes; `field.css` aligns `.button + .field__hint` and `.checkbox + .field__error`.
  The gallery's invalid checkbox puts its error text at 108 px, the same as its label.
- **Observed:** measured by [align.mjs](review-wireframe-r6-agent/align.mjs) at 1280 px, then 320 px.
  - Sign in reason "Enter a token to sign in.": its text starts at 224 px against the button text at 241 px.
    At 320 px, it is 16 px against 33 px.
    The field hint above it aligns at 237 px ([screenshot](review-wireframe-r6-agent/sign-in-empty-1280-light.png)).
  - Add log reason "Enter a log entry to enable Add log.": it sits under the input, not the button.
    It starts at 93 px against the input text at 106 px and the Add log text at 1110 px.
  - Step error: the text starts at 117 px against the checkbox label at 129 px.
    Its icon starts at 93 px, left of the 97 px checkbox ([screenshot](review-wireframe-r6-agent/step-401-1280-light.png)).
  - The custom `.wf-steady-refresh-reason` class bypasses the library's button message insets.
- **Proposed change:** render each submit reason as a `.field__hint` right after its button.
  Show the step error under its own checkbox, as the gallery does, so `field.css` sets the insets.

### R6-03 · Focus drops to `<body>` when the view reopens from inside Actions (Low)
- **Observed:** focus sat on "Copy link" in the open Actions menu, and a scripted Open the view again ran.
  `activeElement` was `BODY` at 20 ms and at 800 ms.
  `openTask()` empties the menu before `drawShell()` runs, so `hadFocus` is already false.
  A user cannot reach this path in the drawing, since a click outside closes the menu first.
  An app route change while the menu is open would reach it.
- **Proposed change:** read `hadFocus` before `actionsMenu.replaceChildren()`, or let `drawShell` own clearing the menu.

### R6-04 · A replaced view's late first load writes into the new view (Low)
- **Observed:** on a 1.5 s server, Open the view again ran while the first load was in flight ([screenshot](review-wireframe-r6-agent/stale-mount-reopen-1280-light.png)).
  - At 1846 ms, the old loader's `onData` had logged "Task: loaded." through the global `mount`.
  - It showed Actions and mounted the log panel, which said "Loading log entries…".
  - Meanwhile, the new header still said "Loading task…", with no heading.
  - In plan, a task switch during a slow load would show the old task's actions under the new task.
- **Proposed change:** give each mount a `destroy()` that cancels its loaders and ignores late results.
  List it in W3 and W5 and in the unit tests.

### R6-05 · A turn wrap duplicates time ids (Low)
- **Observed:** after six Turn advances refreshes, the example server wraps from turn 8 to 3.
  The Agent Logs list then holds two `run-3` rows and two `wf-steady-refresh-utc-run-3` ids ([screenshot](review-wireframe-r6-agent/agent-logs-after-turn-wrap-1280-light.png)).
  The newer `14:23` time then resolves its tooltip and description to the older `13:53` row's UTC.
- **Proposed change:** keep turn numbers growing in the example server, or key runs by a unique run id.

### R6-06 · The empty state still says "Sign in above" after Dismiss (Low)
- **Observed:** after a first-load 401 and Dismiss, the panel reads "Use Sign in above or in the account menu to resume updates.".
  No Sign in link remains above ([screenshot](review-wireframe-r6-agent/first-load-401-dismissed-1280-light.png)).
- **Proposed change:** say "Sign in from the account menu to resume updates.", or put a Sign in action in the empty state.

### R6-07 · A nested log Retry moves focus far from the log (Low)
- **Observed:** a successful Retry on the Execution Log warning focuses `h3#wf-steady-refresh-task`, above the header and tabs.
  W12 says "the view heading", but the retried content is the log card.
- **Proposed change:** after a nested Retry, focus that panel's list or card, and keep the task heading for the outer Retry.

### R6-08 · Status lines lack `aria-atomic="true"` (Low)
- **Observed:** the components.md loading contract and the gallery mark `.loading__status` with `aria-atomic="true"`.
  The screen's four status lines omit it.
- **Proposed change:** add `aria-atomic="true"` to each `.loading__status`.

### R6-09 · Task docs cite the pre-rebase base and commit (Low)
- **Observed:** `technical-spec.md`, `validation-proof.md`, `review.html`, and W17 cite `main` at `aca9e92` and round 6 at `f16e4d4`.
  The branch now sits on `e50b2f2` at `4181691`, and `f16e4d4` is on no branch.
  The 72-test proof ran before that rebase.
- **Proposed change:** update the hashes, and keep this round's 72-test run as the post-rebase proof.
