# T0368 wireframe review, round 5

## Verdict
Reject the wireframe.
The round 4 items are fixed, and the pickers compose the real chip combo box.
But labels still break mid-word at 320 px, although T0375 now fixes that on `main`.
At 200% text the label-column form overflows the page, and composed Agents chips break letter by letter.

## Scope
- Branch `task/T0368-add-list-and-map-editor-fields-to-the` at `a8fecbc`, based on `main` at `eeb3137`.
- Reviewed `#wf-list-map` in the shared `docs/design/ui-wireframes.html`, `review.html` entries R1 to R8 and questions S1 to S3.
- Read `technical-spec.md`, `validation-proof.md`, [round 4](review-findings-wireframe-r4.md), and plan#T0926's `technical-spec.md`.
- Checked `src/js/chip-combo.js` and the `#wf-chip-combo` screen on `main`, and T0375's commit `1e5f51d`.
- The branch changes `CHANGELOG.md`, `docs/design/ui-wireframes.html` and `tests/e2e/ui-wireframes.spec.js`.
- Nothing under `src/` changed.
- The task worktree was left clean; the review's static server was stopped.

## Method
- A static server served the checkout, so the pickers loaded `src/js/chip-combo.js` live.
- Playwright ran 1280, 390 and 320 px, light and dark, in the filled, empty, read-only, loading and error starts.
- Filled runs repeated with WCAG 1.4.12 text spacing, and at 390 and 320 px with 200% text.
- 200% text sets the root font size to 200%, as a browser text-size setting does.
- Every help toggle was opened; the Needs list was opened at each width and its position measured.
- Keyboard probes drove Needs, Agents moves, Agent models and Tab order.
- A sweep measured the settings table from 560 to 1100 px, with and without text spacing.
- One probe opened `review.html` at 1440 px: three pane widths, `j`, `2`, reload and export.
- One probe loaded a merge of T0367, T0368, T0369 and T0370.
- Probe scripts, output and screenshots are in [review-wireframe-r5-agent/](review-wireframe-r5-agent/).

## Round 4 items
- **Q1, fixed (R1, R2).** Needs, Agents and Agent models compose `createChipCombo`.
  - Needs shows `Loading tasks…`, then labeled tasks; the edited task T0104 is never offered.
  - The list opens 4 px under its input and stays inside the viewport at 1280, 390 and 320 px.
  - ArrowDown moves the active option; Enter adds it; Backspace in an empty input removes the last chip.
  - The error and loading starts show `Could not load tasks. Type again to retry.` and `Loading tasks…`.
  - Move earlier reorders Agents and announces `codex moved to 1 of 2` in a live region.
  - Focus then moves to Move later, since the pressed button becomes disabled.
  - In Agent models, ArrowDown adds nothing and Enter adds; the value is a `{ agent: model }` map.
  - Removing claude-code from Agents shows `claude-code is not in Agents: add it there or remove its model.`.
- **Q2 and Q3, fixed (R3).** Cards show below 40rem of frame width, with Value and Context captions.
  - The sweep found no sideways frame or page scroll from 560 to 1100 px, also with text spacing.
  - With text spacing the switch moves from 680 to 740 px, as the overflow rule intends.
- **Q4, fixed (R4).** A 330-character help row wraps at 1280 px, and the frame does not scroll.
- **Q5, fixed at normal text (R5).** List items break after separators at 390 and 320 px.
  - With text spacing at 320 px, `modernizatio|n-` still breaks mid-word; see V2.
- **Q6, open as question S1.**
- **Q7, fixed (R6).** The banner takes focus after a server error without a row.
- **Q8, fixed (R7).** The spec states that the editors take help and its tooltip from `field.js`.
- **R8, verified.** The branch sits on `eeb3137`, and the page check ignores only `net::ERR_ABORTED`; see V6.
- **L1, now stale.** T0375 landed on `main` at `1e5f51d`; see V1.

## New findings
- **V1, medium:** label-column labels break mid-word at 320 px, though T0375 fixed this on `main`.
  - Observed at normal text: `Proje|ct roots`, `Embe|d origin|s`, `Agent defaul|t models`.
  - See [form-viewport-320-light.png](review-wireframe-r5-agent/form-viewport-320-light.png).
  - `main` now has `fitColumnLabels` and `.field--stacked`, which stack a field whose label word does not fit.
  - The wireframe calls neither, and the spec still lists this as a known limit waiting for T0375.
  - Proposed: draw the fitted state, stacking these fields at 320 px, and drop the known limit.
- **V2, medium:** at 200% text the label-column form overflows the page.
  - The page scrolls 144 px at 390 px and 214 px at 320 px.
  - 8 controls at 390 px and 31 at 320 px sit outside the viewport, such as remove and Add.
  - Paths wrap every three or four letters, as in `exa|mple-tea|m/rep|osit|orie|s/`.
  - See [form-viewport-390-light-zoom200.png](review-wireframe-r5-agent/form-viewport-390-light-zoom200.png).
  - The settings cards keep every control inside, but break paths the same way at 320 px.
  - See [table-viewport-320-dark-zoom200.png](review-wireframe-r5-agent/table-viewport-320-dark-zoom200.png).
  - The round 5 checks never ran 200% text.
  - Proposed: V1's stacking for the form.
  - Proposed: in narrow list rows, put remove below the item text, so the text gets the full row.
  - Proposed: add 200% text at 390 and 320 px to `preview.cjs`.
- **V3, medium:** composed Agents chips break letter by letter at 200% text.
  - Observed at 390 and 320 px: `claude-code` and `codex` stand one letter per line.
  - See [pickers-filled-390-light-zoom200.png](review-wireframe-r5-agent/pickers-filled-390-light-zoom200.png).
  - The two move buttons and remove take the whole chip, leaving the label about one letter wide.
  - The cause is the chip layout in `chip-combo.css`, from T0378; T0368 cannot fix it by composing.
  - On `main`, the drawn `#wf-chip-combo` screen instead scrolls the page 24 and 94 px at 200% text.
  - Plan#T0926 requires no mid-word breaks at 320 px with 200% text.
  - Proposed: queue a chip combo fix that moves chip buttons below the label when the label cannot fit a word.
- **V4, low:** the file fallback hand-copies the chip combo markup.
  - It is a third copy, beside `chip-combo.js` and the `#wf-chip-combo` drawing, and can drift from both.
  - It is also the shared page's first `import()` of library modules.
  - Proposed: keep it, but have the page check compare drawn and live picker markup.
- **V5, low:** two screens draw plan's pickers with different data and labels.
  - `#wf-chip-combo` labels pairs `claude · opus` and names chips `Chosen agents`.
  - `#wf-list-map` labels pairs `claude-code claude-opus-4-1` and names chips `Agents chosen`.
  - T0368 matches plan#T0926 and the component; the `main` drawing differs.
  - Proposed: align `#wf-chip-combo` in the chip combo follow-up of V3.
- **V6, info:** the page check now ignores every `net::ERR_ABORTED` request on every screen.
  - That covers the sprite aborted by navigation, but would also hide a request a screen cancels by mistake.
- **V7, info:** the Agent models error names the stray agent but does not mark its chip.
- **V8, info:** Escape closes the Needs list but keeps the typed `T0104`; the component's pending message covers it.

## Answers to the questions
- **S1, remove on its own line below 16rem:** Accept, keep it.
  - The human asked in round 3 to keep remove inside its row.
  - Beside the value, remove would take 52 px from an input already under 16rem.
- **S2, refusal reasons:** Accept, as a separate chip combo follow-up.
  - Plan#T0926 needs it, so make the follow-up one of its needs.
  - Put V3 and S3 into the same follow-up; creating it needs the human's approval.
- **S3, repeated ID:** Accept for now.
  - Do not drop the ID from the label, since chips show the label and need the ID.
  - In the S2 follow-up, hide the value line when the label already starts with the value.

## Checks that passed
- No console errors, page errors or failed requests in any run.
- No page scrolling at 1280, 390 or 320 px at normal text, in any start or theme, also with text spacing.
- Every control is at least 44 by 44 px.
- Text contrast meets AA in both themes; only disabled Add buttons fall below, at 2.34, which AA exempts.
- The label box spans its help toggle by design, as in round 4.
- `review.html` keeps panes side by side at 390, 320 and 1280; decisions survive reload and export.

## Merge conflicts
- T0368 merges cleanly with `main`.
- T0367, T0369 and T0370 all sit on `eeb3137`; each conflicts with T0368 only in `CHANGELOG.md`.
- `docs/design/ui-wireframes.html` merges cleanly with all three.
- A merge of all four loads at 1280, 390 and 320 px with five screens and no errors.
- It has no duplicate ids and no page scrolling.

## Comment for the worker
Apply T0375's stacked labels: labels break mid-word at 320 px, and 200% text overflows the form. Queue a chip-combo fix for letter-by-letter Agents chips at 200%.
