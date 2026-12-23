---
task: T0370
round: 7
verdict: rejected
reviewer: '@gpellicciotta'
---
# T0370 Wireframe Review, Round 7

**TL;DR:** **Rejected.** R6-01 to R6-09 are fixed, and layout, overlays, keyboard, and gallery styles all pass.
One Medium finding remains: the R6-02 fix moved Add log and Sign in off the form's end edge.

## Scope and Method
- The branch tip is `c18c11e`, and its merge base with `main` is `9097fab`.
- `git diff main...HEAD` changes only `CHANGELOG.md` (+1) and `docs/design/ui-wireframes.html` (+1646/-3).
- Playwright Chromium opened the page as a file, in `America/New_York`.
- `node scripts/serve.mjs --port 35241` served the gallery; `processes kill` stopped it afterwards.
- No source file changed, and the worktree stayed clean.
- Probe scripts, logs, and screenshots are in [review-wireframe-r7-agent/](review-wireframe-r7-agent/).
  Run each with `WT={{worktree}} node {{script}}`; `gallery.mjs`, `align.mjs`, and `lines.mjs` also need `GALLERY={{origin}}`.
- The round 6 probes ran again unchanged, so their logs diff cleanly against round 6.
  [r7.mjs](review-wireframe-r7-agent/r7.mjs), [lines.mjs](review-wireframe-r7-agent/lines.mjs), and [form-layout.mjs](review-wireframe-r7-agent/form-layout.mjs) are new.

### Wireframe suite
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line` (exit code 0; [log](review-wireframe-r7-agent/wireframe-suite.log)).

```text
  72 passed (31.2s)
```

### Layout matrix
[matrix.mjs](review-wireframe-r7-agent/matrix.mjs) rendered 25 states from [states.mjs](review-wireframe-r7-agent/states.mjs).
Each ran at 1280, 390, and 320 px, in both themes, at 100%, 200%, and 200% plus WCAG 1.4.12 spacing.
- Start states: `filled`, `empty`, `loading`, `error`, `readonly`, and `route=sign-in`.
- Tabs: Overview, read-only Overview, empty Overview, Agent Logs, read-only Agent Logs, empty Agent Logs, and Diff.
- Dynamic states added this round: first-load 401 after Dismiss, nine turn advances, and a typed token.
- Dynamic states kept from round 6:
  - refresh failed, nested Agent Logs first-load failure, and nested Execution Log warning;
  - first-load 401, signed out, Add log 401, and step save 401;
  - Invalid token and verifying token.

Each run checked page scroll, the app box, and T0382's `midWordBreaks`, both default and strict.
It also checked `escapingText`, pairwise overlap, clipped `overflow: hidden` boxes, and console errors.

```text
450 runs, 8 with problems; strict-only breaks in 0
```

All 8 flags are the typed draft "Checked the limiter under load." scrolling inside its own `input` at 390 and 320 px with 200% text.
That is native text-input behavior, as in round 6, so the matrix has no real problem.
- `tests/test_limit|er.py` breaks at 320 px with 200% text and spacing.
  The Text wrapping rule allows that for paths wider than their line ([crop](review-wireframe-r7-agent/part-add-log-401-320-200sp-light.png)).
- The tall sign-in gaps at 200% plus spacing come from the WCAG 1.4.12 paragraph spacing, 56 px after each `p`.
  At 100% text, the error and reason lines sit 4 px below their control ([log](review-wireframe-r7-agent/signin-gaps.log)).
- Screenshots:
  - [Refresh failed, 320 px, 200% + spacing, light](review-wireframe-r7-agent/matrix-refresh-failed-320-200sp-light.png)
  - [Nested log warning, 320 px, 200% + spacing, dark](review-wireframe-r7-agent/matrix-log-nested-failed-320-200sp-dark.png)
  - [Step save 401, 390 px, 200%, dark](review-wireframe-r7-agent/matrix-step-401-390-200-dark.png)
  - [Invalid token, 390 px, 200%, dark](review-wireframe-r7-agent/matrix-sign-in-invalid-390-200-dark.png)
  - [Nine turns, 320 px, 200% + spacing, light](review-wireframe-r7-agent/matrix-turn-wrap-320-200sp-light.png)
  - [Filled, 1280 px, light](review-wireframe-r7-agent/matrix-filled-1280-100-light.png) and [dark](review-wireframe-r7-agent/matrix-filled-1280-100-dark.png)

### Overlays
[overlays.mjs](review-wireframe-r7-agent/overlays.mjs) opened 66 overlays at 1280, 390, and 320 px, with 100%, 200%, and 200% plus spacing text ([log](review-wireframe-r7-agent/overlays.log)).
They are the Projects, Actions, and Account menus, a UTC tooltip, and the Actions, Account, and Dismiss labels.

```text
66 overlays, 0 outside the 4 px rules
```

- Every overlay sits 4 px from its control and at least 4 px inside the viewport.
- Projects aligns its start edge, and Account its end edge.
  Actions aligns its end edge, and clamps 4 px inside the left edge where its menu is wider than the space.
- Touch at 390 px:
  - a tap on a 44×44 px time opens its tooltip;
  - a tap elsewhere closes it;
  - a tap on Actions shows no label.
- Toasts: the screen raises none, since W11 leaves download toasts to T0369.
- Screenshots:
  - [Actions, 320 px, 200% + spacing](review-wireframe-r7-agent/overlay-actions-320-200sp-light.png)
  - [UTC tooltip](review-wireframe-r7-agent/overlay-utc-320-200sp-light.png)
  - [Dismiss label](review-wireframe-r7-agent/overlay-label-dismiss-320-200sp-light.png)

### Keyboard
[keyboard.mjs](review-wireframe-r7-agent/keyboard.mjs) walked Tab through six states at 1280 and 320 px ([log](review-wireframe-r7-agent/keyboard.log)).
- The stops match round 6 exactly; only the note input grew from 992 to 1094 px wide.
- Every stop shows the focus glow.
  Each time is one stop that opens its UTC tooltip; icon buttons show their label.
- Add log and Sign in stay focusable with `aria-disabled`; Enter and Space send no request.
- Tab links switch on Enter, View log runs on Space, and a step saves on Space.
- Menu keys work: arrows, Home, End, type-ahead, Enter, Space, Escape, and Tab.

### Gallery comparison
[gallery.mjs](review-wireframe-r7-agent/gallery.mjs) compared 17 computed style sets with gallery specimens, in both themes ([log](review-wireframe-r7-agent/gallery.log)).
- Color, background, border, radius, font, padding, opacity, cursor, and shadow all match.
- The only differences are `min-height: auto` against `0px`, which reflect flex context and are not visible.

[lines.mjs](review-wireframe-r7-agent/lines.mjs) compared the new message lines with the gallery's button hint and field error ([log](review-wireframe-r7-agent/lines.log)).
- The reasons match the gallery's `#button-hint` in color, size, weight, and the 17 px start inset.
- The step error matches the gallery's `.field__error`: icon at the label start, text 24 px later.
  The gallery's `#field-invalid-error` does the same, with its icon at the input text start, 776 px.
- Each line sits 4 px below its control, the field's own gap.
- The visible deviation is the button placement of R7-01.

## Round 6 Findings
- **R6-01: fixed.** Each field error now reaches the shared polite region `.wf-steady-refresh-live` ([log](review-wireframe-r7-agent/r7.log)).
  - Add log 401: the region cleared, then read "Not saved: you are not signed in. Sign in, then add the entry again." 50 ms later.
    A second Enter announced the same text again.
  - Step save 401: "Step 3 not saved: you are not signed in."; a second step moved the error to step 2 and announced it.
  - Invalid token: announced on the first and the second attempt; the error has no `role`, so no late alert remains.
  - Focus stays on the input or checkbox, and typing clears the error and `aria-invalid`.
- **R6-02: fixed.** Measured by [align.mjs](review-wireframe-r7-agent/align.mjs) and [lines.mjs](review-wireframe-r7-agent/lines.mjs).
  - Add log reason: text at 110 px against button text at 110 px; 33 against 33 at 320 px.
  - Sign in reason: 241 against 241; 33 against 33 at 320 px.
  - Step error: the line starts at the label, 129 px; 52 px at 320 px ([1280 crop](review-wireframe-r7-agent/part-step-401-1280-100-light.png)).
  - The fix moved both submit buttons to the start edge; see R7-01.
- **R6-03: fixed.** Focus on an item in the open Actions menu, then Open the view again.
  Focus moved to `div.wf-steady-refresh-view`, then to `h3#wf-steady-refresh-task`, never to `<body>`.
- **R6-04: fixed.** On a 1.5 s server, the view reopened during the first load ([screenshot](review-wireframe-r7-agent/stale-mount-reopen-1280-light.png)).
  - At 951 ms, the new header read "Loading task…", and Actions stayed hidden.
  - The old load's result never landed; the new load drew the heading at 2199 ms.
  - The stale probe saw the heading and empty status lines at 2370 ms ([log](review-wireframe-r7-agent/stale.log)).
- **R6-05: fixed.** After nine Turn advances refreshes, 12 runs had 0 duplicate keys and 0 duplicate ids.
  Each time resolved its own UTC description. The badge wording is R7-02.
- **R6-06: fixed.** After Dismiss, the panel reads "Sign in from the account menu to resume updates." ([crop](review-wireframe-r7-agent/part-first-load-401-dismissed-1280-100-light.png)).
- **R6-07: fixed.** Keyboard Retry after a nested failure:
  - Execution Log: focus lands on `ol.wf-steady-refresh-entries` with the focus glow ([screenshot](review-wireframe-r7-agent/nested-log-retry-focus-1280-light.png)).
  - Agent Logs: focus lands on its `section.card`, with the focus glow ([screenshot](review-wireframe-r7-agent/nested-agent-logs-retry-focus-1280-light.png)).
  - Outer Retry still focuses the task heading.
- **R6-08: fixed.** Every `.loading__status` reads `status/polite/true` on Execution Log, Agent Logs, Overview, sign-in, and loading.
- **R6-09: fixed.** The task docs cite `main` at `9097fab` and round 7 at `c18c11e`, matching the branch.
  Older hashes remain only in the round 6 history lines.

## Review Entries
- **W1: done, sound.** Four New log entry refreshes kept the nodes, the draft, its focus, selection `[5, 10]`, and the list end.
  Loading text never appeared in 100 ms samples.
- **W2: done, sound.** After six Turn advances refreshes, each View log button opens its own turn.
- **W3: done, sound.** Overview and the kept log both show 30 ms after a tab switch; R6-04 adds `destroy()`.
- **W4: done, sound.** A 401 removes the warning and Retry, shows one notice, and sends nothing for 5 s.
  Keyboard Dismiss focuses the heading.
- **W5: sound.** At plan `bcc85281`, `openStream` still returns only `{ close }`.
  `task-detail.js` still calls `mountLogViewer` inside its render, and Agent Logs rows carry `item.id`.
- **W6: done, sound.** With focus on "Open turn 3 agent log", a Turn advances refresh keeps the menu open on the same node.
- **W7: done, with one gap.** The link tabs, Dismiss, and Invalid token follow plan.
  plan's Add log form is `form.app__row`, with the button beside the input; see R7-01.
- **W8: done, sound.** See W1.
- **W9: done, sound.** The warning reads "Task could not be refreshed: Service temporarily unavailable." and "Showing data from 15:31.".
  A repeat failure keeps the same node.
- **W10: done, sound.** With a 1.5 s server, requests arrived at 5700, 7201, and 10702 ms, so they never overlap.
- **W11: sound.** The scope is unchanged.
- **W12: done, sound.** A slow first load shows no text at 150 ms and "Loading task…" at 500 ms; see R6-07 and R6-08.
- **W13: done, sound.** See R6-05; phone times are 44×44 px.
- **W14: done, sound.** See the layout matrix.
- **W15: done, sound.** See R6-03; Actions hides in `loading`, `error`, first-load 401, and sign-in.
- **W16: done, sound.** Read-only reasons show, and tab links stay at least 44 px wide.
- **W17: done, sound.** See R6-09; the size approval stays 13 files and 1700 lines.
- **W18: done, sound.** See the gallery comparison.
- **W19: done, sound.** See R6-01, R6-02, and R6-06.
- **W20: done, not sound as written.** Placing each reason "directly after each button" forces a start-edge button; see R7-01.

## Findings Summary
| ID    | Severity | Summary                                                            |
| :---- | :------- | :----------------------------------------------------------------- |
| R7-01 | Medium   | Add log and Sign in sit on the start edge, below their field       |
| R7-02 | Low      | The turn badge's maximum grows with the turn, as "Turn 12/12"      |

### R7-01 · Add log and Sign in sit on the start edge, below their field (Medium)
- **Rule:** the Fields and forms section says "The form actions row flows its buttons to the end edge and puts the main action last."
  `form.css` sets `.form__actions` to `justify-content: flex-end`, and the gallery's Form specimen ends with Save on the end edge.
  W7 also promises plan's shape, and plan builds Add log as `form.app__row`, the button beside the input.
- **Observed:** measured by [form-layout.mjs](review-wireframe-r7-agent/form-layout.mjs) ([log](review-wireframe-r7-agent/form-layout.log)).
  - Round 7 Add log, 1280 px: the button spans 93 to 187 px of a 93 to 1187 px form, 1000 px from the end edge.
    It sits on its own row under the input ([screenshot](review-wireframe-r7-agent/form-t0370-add-log-1280-light.png)).
  - Round 6 put Add log beside the input, its text at 1110 px.
  - T0369's Add log on the same page sits beside its input, 0 px from the end edge, at 1280 and 390 px ([screenshot](review-wireframe-r7-agent/form-t0369-add-log-1280-light.png)).
  - Sign in spans 224 to 308 px of a 200 to 1080 px form, 772 px from the end edge ([screenshot](review-wireframe-r7-agent/matrix-sign-in-1280-100-light.png)).
    That placement predates round 7; earlier reviews did not flag it.
  - Cause: the R6-02 proposal put each reason after its button, and `field.css` aligns such a line only at the start.
    So the round 6 review's own proposal pushed both buttons to the start edge.
- **Severity note:** this rests on reading the rule as covering every submitted form, not only `.form`.
  Under the narrower reading, it drops to Low as a deviation from T0369 and plan.
- **Proposed change:**
  - Add log: restore the T0369 row, the field `flex: 1 1 12rem` and the button `flex: none` on the end edge.
    Render the reason as a second `.field__hint` inside the note's `.field`, so `field.css` aligns it with the input text.
    Keep the button's `aria-describedby` on that hint, per the R5-03 Human Decision.
  - Sign in: put the button in a `.form__actions` row, and the reason in the token field after its existing hint.
  - Update W20 and the technical spec to name the reason as the field's hint, not a line after the button.

### R7-02 · The turn badge's maximum grows with the turn (Low)
- **Observed:** the R6-05 fix renders `Turn ${task.turn}/${Math.max(8, task.turn)}`.
  After nine Turn advances refreshes, the badge reads "Turn 12/12" ([log](review-wireframe-r7-agent/r7.log)).
  plan's `task-detail.js` writes `Turn ${turnCount}/${maxTurns}` from the loop's fixed `max-turns`, or `Turn ${turnCount}` without one.
  So the drawing suggests every turn is the last one.
- **Proposed change:** keep a fixed maximum and stop advancing at it.
  Or drop the maximum after it is reached, as plan does without `max-turns`.
