---
task: T0370
round: 8
verdict: rejected
reviewer: '@gpellicciotta'
---
# T0370 Wireframe Review, Round 8

**TL;DR:** **Rejected.** R7-01 and R7-02 are fixed, and layout, overlays, keyboard, and gallery styles pass.
One Medium finding remains: visible actions break main's Actions menu rule, which no earlier round checked.

## Scope and Method
- The branch tip is `f855f27`, and its merge base with `main` is `22462dd`, the current `main`.
- `git diff main...HEAD` changes only `CHANGELOG.md` (+1) and `docs/design/ui-wireframes.html` (+1645/-3).
- Playwright Chromium opened the page as a file, in `America/New_York`.
- `node scripts/serve.mjs --port 35281` served the gallery as PID 892224.
  The 10-minute background limit stopped it after the gallery probes finished; `processes list` shows it gone.
- No source file changed, and the worktree stayed clean.
- Probe scripts, logs, and screenshots are in [review-wireframe-r8-agent/](review-wireframe-r8-agent/).
  Run each with `WT={{worktree}} node {{script}}`; `gallery.mjs`, `align.mjs`, and `lines.mjs` also need `GALLERY={{origin}}`.
- The round 7 probes ran again unchanged, so their logs diff cleanly against round 7.
  [r8.mjs](review-wireframe-r8-agent/r8.mjs) and [dark-crops.mjs](review-wireframe-r8-agent/dark-crops.mjs) are new.
  [states.mjs](review-wireframe-r8-agent/states.mjs) adds `turn-past-max` (nine Turn advances) and `add-log-typed`.

### Wireframe suite
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --reporter=line` (exit code 0; [log](review-wireframe-r8-agent/wireframe-suite.log)).

```text
  76 passed (38.4s)
```

### Layout matrix
[matrix.mjs](review-wireframe-r8-agent/matrix.mjs) rendered 27 states at 1280, 390, and 320 px ([log](review-wireframe-r8-agent/matrix.log)).
Each ran in both themes at 100%, 200%, and 200% plus WCAG 1.4.12 spacing.
- Start states: `filled`, `empty`, `loading`, `error`, `readonly`, and `route=sign-in`, on every tab.
- Dynamic states: every round 7 state, nine Turn advances, and a typed Add log draft.

Each run checked:
- page scroll and the app box;
- T0382's `midWordBreaks`, default and strict, and `escapingText`;
- pairwise overlap, clipped `overflow: hidden` boxes, and console errors.

```text
486 runs, 16 with problems; strict-only breaks in 0
```

All 16 flags are the typed draft "Checked the limiter under load." scrolling inside its own `input` at 390 and 320 px with 200% text.
That is native text-input behavior, as in rounds 6 and 7, so the matrix found no real problem.
- Screenshots:
  - [Add log 401, 320 px, 200% + spacing, light](review-wireframe-r8-agent/matrix-add-log-401-320-200sp-light.png)
  - [Refresh failed, 320 px, 200% + spacing, light](review-wireframe-r8-agent/matrix-refresh-failed-320-200sp-light.png)
  - [Invalid token, 390 px, 200%, dark](review-wireframe-r8-agent/matrix-sign-in-invalid-390-200-dark.png)
  - [Turn 12, 320 px, 200% + spacing, light](review-wireframe-r8-agent/matrix-turn-past-max-320-200sp-light.png)
  - [Filled, 1280 px, light](review-wireframe-r8-agent/matrix-filled-1280-100-light.png) and [dark](review-wireframe-r8-agent/matrix-filled-1280-100-dark.png)

### Overlays
[overlays.mjs](review-wireframe-r8-agent/overlays.mjs) opened 66 overlays at 1280, 390, and 320 px, at all three text settings ([log](review-wireframe-r8-agent/overlays.log)).

```text
66 overlays, 0 outside the 4 px rules
```

- Projects, Actions, and Account menus, the UTC tooltip, and the Actions, Account, and Dismiss labels each sit 4 px from their control.
  Each stays at least 4 px inside the viewport.
- Against round 7, only UTC tooltip widths changed, by 4 to 7 px, from the current clock.
- Touch at 390 px: a tap on a 44×44 px time opens its tooltip, a tap elsewhere closes it, and a tap on Actions shows no label.
- Toasts: the screen raises none; W11 leaves download toasts to T0369.
- Screenshots: [Actions](review-wireframe-r8-agent/overlay-actions-320-200sp-light.png), [UTC tooltip](review-wireframe-r8-agent/overlay-utc-320-200sp-light.png), and [Dismiss label](review-wireframe-r8-agent/overlay-label-dismiss-320-200sp-light.png), 320 px, 200% + spacing.

### Keyboard
[keyboard.mjs](review-wireframe-r8-agent/keyboard.mjs) walked Tab through six states at 1280 and 320 px ([log](review-wireframe-r8-agent/keyboard.log)).
- The stops match round 7; only the note input shrank from 1094 to 992 px at 1280 px, as the button moved beside it.
- The note input leads to Add log, and the token input to Sign in, matching the visual order.
- Every stop shows the focus glow.
- Add log and Sign in stay focusable with `aria-disabled`; Enter and Space send 0 requests ([log](review-wireframe-r8-agent/behavior.log)).
- Menu keys, tab links, View log, and step checkboxes behave as in round 7.

### Gallery comparison
[gallery.mjs](review-wireframe-r8-agent/gallery.mjs) compared 17 computed style sets with gallery specimens, in both themes ([log](review-wireframe-r8-agent/gallery.log)).
- Color, background, border, radius, font, padding, opacity, cursor, and shadow all match.
- The only differences are `min-height: auto` against `0px`, which come from flex context and do not show.
- The settled `aria-disabled` button reads `rgb(241, 245, 249)` on `rgb(148, 163, 184)` in light, like the gallery ([log](review-wireframe-r8-agent/r7.log)).

## Round 7 Findings
- **R7-01: fixed.** Measured by [r8.mjs](review-wireframe-r8-agent/r8.mjs) ([log](review-wireframe-r8-agent/r8.log)).

  | Form, width, text     | Button to end edge | Button beside input | Hint text vs input text |
  | :-------------------- | :----------------- | :------------------ | :---------------------- |
  | Add log, 1280, 100%   | 0 px               | yes, 8 px gap       | 106 / 106 px            |
  | Add log, 390, 100%    | 0 px               | yes, 8 px gap       | 33 / 33 px              |
  | Add log, 390, 200%    | 0 px               | no, wrapped         | 45 / 45 px              |
  | Add log, 320, 100%    | 0 px               | no, wrapped         | 29 / 29 px              |
  | Add log, 320, 200%+sp | 0 px               | no, wrapped         | 41 / 41 px              |
  | Sign in, 1280, 100%   | 0 px               | own row             | 237 / 237 px            |
  | Sign in, 320, 200%+sp | 0 px               | own row             | 41 / 41 px              |

  - The button and input share their top edge and 44 px height; read-only matches too.
  - Below `12rem`, the button wraps to the end edge, as `form.css` `.form__actions` does.
  - Both hints sit 4 px below their input at 100% text, inside the `.field`, so `field.css` aligns them.
  - Sign in's reason follows the existing token hint; Invalid token hides it and shows the error.
  - Screenshots:
    - [Add log, 1280 px](review-wireframe-r8-agent/r8-add-log-1280-100-light.png), [320 px](review-wireframe-r8-agent/r8-add-log-320-100-light.png), and [320 px, 200% + spacing](review-wireframe-r8-agent/r8-add-log-320-200sp-light.png)
    - [Add log 401, 390 px, dark](review-wireframe-r8-agent/r8-add-log-401-390-100-dark.png)
    - [Sign in, 1280 px](review-wireframe-r8-agent/r8-sign-in-1280-100-light.png) and [320 px, 200% + spacing](review-wireframe-r8-agent/r8-sign-in-320-200sp-light.png)
    - [Invalid token, 390 px, dark](review-wireframe-r8-agent/r8-sign-in-invalid-390-100-dark.png)
  - T0369's Add log on the same page measures 0 px from the end edge at 1280 and 390 px ([log](review-wireframe-r8-agent/form-layout.log)).
- **R7-02: fixed as proposed, but the chosen option is not sound.** See R8-02.
  - Nine Turn advances read `Turn 3/8` to `Turn 8/8`, then `Turn 9` to `Turn 12` ([screenshot](review-wireframe-r8-agent/r8-turn-badge-after-9-1280-light.png)).
  - 12 rows have 0 duplicate keys and 0 duplicate ids.

## Review Entries
- **W1: done, sound.** New log entry refreshes keep the nodes, the draft, its focus, selection `[5, 10]`, and the list end.
  0 loading samples appeared in 100 ms polling ([log](review-wireframe-r8-agent/entries.log)).
- **W2: done, sound.** Each View log button opens its own turn after Turn advances; the badge wording is R8-02.
- **W3: done, sound.** A tab switch shows kept content at once.
  Reopening during a slow first load drops the stale result; the heading lands at 2374 ms ([log](review-wireframe-r8-agent/stale.log)).
- **W4: done, sound.** A 401 removes the warning and Retry, shows one notice, and sends nothing for 5 s.
- **W5: sound.** At plan `bcc85281`, `openStream` still returns only `{ close }`.
  `task-detail.js` still calls `mountLogViewer` inside `logPanel`, which `renderDetail` builds.
- **W6: done, sound.** With focus on "Copy link", a Turn advances refresh keeps the menu open and the same node focused.
- **W7: done, sound.** Link tabs, Dismiss, Invalid token, and the Add log row follow plan's `form.app__row`.
- **W8: done, sound.** See W1.
- **W9: done, sound.** The warning reads "Task could not be refreshed: Service temporarily unavailable." and "Showing data from 16:08.".
  A repeat failure keeps the same node and one banner.
- **W10: done, sound.** With a 1.5 s server, requests arrived at 5703, 7204, and 10705 ms, so they never overlap.
- **W11: sound.** The scope is unchanged.
- **W12: done, sound.** Every `.loading__status` reads `status/polite/true` ([log](review-wireframe-r8-agent/r7.log)).
  A nested Retry focuses `ol.wf-steady-refresh-entries` or the Agent Logs `section.card`.
- **W13: done, sound.** Each time has its own tooltip; phone times are 44×44 px.
- **W14: done, sound.** See the layout matrix.
- **W15: done, with one gap.** Hiding, focus, separator, and disabled-item markup follow main's rule.
  Visible actions do not; see R8-01.
- **W16: done, sound.** Read-only reasons show, and tab links stay at least 44 px wide.
- **W17: done, sound.** The task docs cite `main` at `22462dd` and round 8 at `f855f27`, matching the branch.
  The size approval stays 13 files and 1700 lines.
- **W18: done, sound.** See the gallery comparison.
- **W19: done, sound.** Add log, step, and Invalid token errors reach the polite region on each attempt, without a `role`.
  The step error icon starts at the checkbox label, 129 px, like the gallery's `#field-invalid-error`.
- **W20: done, sound.** See R7-01; the reasons follow the R5-03 Human Decision.

## Findings Summary
| ID    | Severity | Summary                                                              |
| :---- | :------- | :------------------------------------------------------------------- |
| R8-01 | Medium   | Visible actions lack stated reasons, a menu entry, or a row ⋯ menu   |
| R8-02 | Low      | The turn badge drops its maximum after `Turn 8/8`                    |
| R8-03 | Low      | Add log's only visible label is a placeholder that clips on phones   |

### R8-01 · Visible actions lack stated reasons, a menu entry, or a row ⋯ menu (Medium)
- **Rule:** the Actions menu section of the visual style guide on `main` (`f5465d9`):
  - "Keep a control visible only where it adds a lot of value, and state that reason in the screen's spec."
  - "A visible action stays in the Actions menu too, so the menu always lists every action."
  - "A row or card with actions of its own gets its own ⋯ menu, which holds only those actions."
  - **[Decided]** "each visible control states its reason."
- **Observed:**
  - The screen shows three action kinds outside the Actions menu: the Add log form, the step checkboxes, and a View log button on each Agent Logs row ([screenshot](review-wireframe-r8-agent/matrix-agent-logs-1280-100-light.png)).
  - Neither technical-spec.md, review.html, nor the screen's intro states a reason for any of them.
    W7 says only that the screen follows plan's shape.
  - The Actions menu lists Copy link, `Open turn 3 agent log`, Add a note, and Download formatted.
    It has no Add log item; plan has no "Add a note" action, so that item does not stand for Add log.
  - The Agent Logs rows carry no ⋯ menu; T0369's Sessions rows on the same page do, through `rowMenu()`.
  - This predates round 8; rounds 5 to 7 checked only hiding, focus, separators, and disabled items.
- **Severity note:** this reads the step checkboxes, Add log, and View log as screen actions.
  If the human reads in-panel forms and row buttons as content, it drops to Low.
- **Proposed change:**
  - Add a W15 line to technical-spec.md and review.html stating why each control stays visible.
    For example, Add log is the Execution Log's writing form, and steps are checked where they are read.
  - Rename the menu's "Add a note" to "Add log", or add an "Add log" item that focuses the note input.
  - For View log, either state why each row keeps a visible button, or give each row a ⋯ menu as T0369's `rowMenu()` does.

### R8-02 · The turn badge drops its maximum after `Turn 8/8` (Low)
- **Observed:** the badge reads `Turn 8/8`, then `Turn 9`, after the next refresh.
  plan's `task-detail.js` and `overview.js` choose one form per loop: `Turn ${turnCount}/${maxTurns}` with `max-turns`, else `Turn ${turnCount}`.
  `work_loops.py` reads `max-turns` from the loop's state, set when `plan project work` starts it.
  `status.py` floors `turns_remaining` at 0.
  So plan never draws `Turn 8/8` followed by `Turn 9`.
  W2's "matching plan without max-turns" holds only after turn 8.
  R7-02's own second option caused this.
- **Proposed change:** stop Turn advances at `Turn 8/8` and say so in the simulation log.
  Or draw the loop without `max-turns`, as `Turn 3` onward.
  Update W2 to match.

### R8-03 · Add log's only visible label is a placeholder that clips on phones (Low)
- **Observed:** the note input has a visually hidden label, so its placeholder is its only visible label.
  At 320 px with 200% text and spacing, the placeholder shows as "Append execu" ([screenshot](review-wireframe-r8-agent/r8-add-log-320-200sp-light.png)).
  It disappears as soon as the user types.
  T0369's Add log on the same page shows a visible "Log entry" label.
  plan uses the same placeholder with `aria-label`, so this follows W7 and predates round 8.
- **Proposed change:** show the label "Log entry" above the input, as T0369 does, or record the plan-shape choice under W7.

## Outside This Task
- T0369's Add log on `main` wraps its button to the start edge at 320 px: 39 to 133 px of a 39 to 281 px form ([log](review-wireframe-r8-agent/form-layout.log)).
  That is T0369's form on `main`, not this screen; T0370 now wraps to the end edge.
