---
id: T0368
owner: "@claude"
session: claude-20261224-7eff12
needs: []
branch: task/T0368-add-list-and-map-editor-fields-to-the
worktree: .plan/work/T0368-add-list-and-map-editor-fields-to-the
status: completed
started_at: "2026-12-24T01:01:14Z"
ended_at: "2026-12-24T03:20:25Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 44, duration_s: 19155.2, input: 1000702, output: 662593, cache_read: 131550490, cache_write: 2082668}
  review: {turns: 2, duration_s: 1211.0, input: 699227, output: 71789, cache_read: 9486094}
review_status: approved
review_round: 7
work_duration: 48917.3
contributors: "@claude, @gemini"
size_status: approved
size_estimate: 11 files, 2836 lines
size_approved: 11 files, 2836 lines
size_approved_by: "@gpellicciotta"
size_approved_at: "2026-12-24T01:00:47Z"
review_requested_at: "2026-12-24T03:07:26Z"
review_session: antigravity-20261224-fadbed
reviewed_by: "@gemini"
completion-commit: 7d556e6b12c1e62725c883a5c9ccad94760a2ce6
---
# T0368: Add list and map editor fields to the design system, promoted from the modernize.server profile view

## Goals
Let apps edit list and per-key settings with real controls instead of raw JSON text.

## Source
Created on 2026-12-22 from the human's review of the plan web UI, which should reuse the Modernize UI's recent improvements.

## Requirements
- Promote the add-one-by-one list editor from `modernize.server/src/modernize_server/webapp/views/profile.js`, naming the source commit.
- List field: add an item, remove an item, keep order; an empty list shows a muted empty line.
- Map field: repeatable rows of a key select (from a given set) and a value input, refusing duplicate keys.
- Both fields emit the same value shape as a JSON setting, so apps can swap them in without API changes.
- Update the wireframe first and get it approved before changing the app.
- Compare app and wireframe side by side at 1280 and 390 px, light and dark, and open every menu, popover and tooltip.

## Verification
- Unit tests for add, remove, duplicate keys and value shape.
- A Playwright test of both fields in the gallery at 1280 and 390 px.

## Task Execution Steps
- [x] **[Implement]** Implement required changes for T0368.
- [x] **[Verify]**    Verify implementation with automated test suites.
- [x] **[Doc]**       Update documentation and CHANGELOG.md.
- [x] **[Decide]**    Get human approval of the latest wireframe round in the companion review.html.
- [x] **[Implement]** Rebase on main; make T0382's wireframe and gallery escape checks pass for this task's screens.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Human Review of Wireframe Round 12 (2026-12-23)
The human reviewed round 12 in the session and asked for these changes.
- **[Decided]** List fields keep their input and Add button on the first row, beside the label; filled rows follow below it.
  **[Why]** The place to add stays put as the list grows.
- **[Decided]** Every picker drop-down shows all its options when it opens; only typing narrows them.
  **[Why]** Users see every choice before they know what to type.
- **[Decided]** Opened help text has no background and uses the hint's color, through `.field__help` and T0397's `--color-text-help`.
  **[Why]** Help reads like a hint, and a dedicated class lets help take its own color later.
- **[Decided]** On phones, a setting's label becomes a heading above its editor instead of a label column.
  **[Why]** The label column wastes the narrow screen's width.
- **[Decided]** Reorderable pickers, such as Agents, stack their chips one per row with up and down move buttons (T0398).
  **[Why]** Order reads top to bottom, so up and down match it.
- **[Decided]** The settings table drops its Help column; each help button sits beside the setting's name, tooltip first, and opens inline beside or under the name (T0397).
  **[Why]** Help belongs next to the label or name it describes, the same everywhere.
- **[Decided]** List fields take an opt-in `reorderable` option: each filled row gets Move up and Move down buttons, as T0398 gives chips; the Project roots example uses it.
  **[Why]** Some lists, such as Project roots, carry a meaningful order.
- **[Decided]** AJ3: the help color token is `--color-text-help`, as T0397 now names it.
  **[Why]** It matches the library's `--color-text-*` pattern.
- **[Decided]** AJ7: Copybook libraries is reorderable too.
  **[Why]** Its libraries are searched in order, so order changes the result.

## Human Review of Wireframe Round 13 (2026-12-23)
The human approved AJ1, AJ2, AJ3, AJ4, AJ5 and AJ7, and asked for two changes to AJ6.
- **[Decided]** In the settings table, each help button sits at the end edge of the Name column, not right after the name text.
  **[Why]** In a table, help buttons aligned on one edge read as a column of controls.
- **[Decided]** Opened help always appears right under its label or name; in a side label column it wraps inside that column, as in the settings table.
  **[Why]** The help keeps its visual tie to the label, the same everywhere.

## Screenshots
Before, the gallery had no list or map fields; the approved wireframe is the baseline.
- [Baseline wireframe, 1280 light](T0368-add-list-and-map-editor-fields-to-the/wireframe-filled-1280-light.png)
- [Baseline wireframe, 390 dark](T0368-add-list-and-map-editor-fields-to-the/wireframe-filled-390-dark.png)
- [After: gallery list field, 1280 light](T0368-add-list-and-map-editor-fields-to-the/app-list-field-1280-light.png)
- [After: gallery list field, 390 dark](T0368-add-list-and-map-editor-fields-to-the/app-list-field-390-dark.png)
- [After: gallery map field, 1280 light](T0368-add-list-and-map-editor-fields-to-the/app-map-field-1280-light.png)

## Execution Log
- [2026-12-22] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-22] **[Doc]**
  Added the list and map wireframe at 9732939, promoted from modernize.server ba7a8ae9. Preview checks passed at 390 and 1280 px in both themes; see validation-proof.md.

- [2026-12-22] **[Decide]**
  Approve review.html entries W1 to W8 before implementation: free-text list add, chips in order, duplicate errors, map rows, Add focus, empty lines, value shape, names.

- [2026-12-22] **[Doc]**
  Expect an add/add conflict with T0367 on docs/design/ui-wireframes.html; merge both screens into one page.

- [2026-12-22] **[Review]**
  Round 1 rejected by @gpellicciotta: Rejected: long items overflow phones, unknown stored keys display wrong, map rows clip agent names, no read-only state, ignores label-column layout; redo with plan's agent settings.

- [2026-12-22] **[Implement]**
  Reworked the wireframe at 45c4d3f for round 1 findings F1 to F12, rebased on main. Checks pass at 1280, 390 and 320 px in both themes.

- [2026-12-22] **[Decide]**
  Approve review.html round 2 entries W1 to W13 before implementation. W13 proposes a separate task for label-column labels breaking mid-word at 320 px.

- [2026-12-22] **[Review]**
  Round 2 rejected by @gpellicciotta: Omit error when valid; set white-space: normal; canonicalize agent aliases; give stacked values the full row; match plan's limit grammar. See review-findings-wireframe-r2.md.

- [2026-12-22] **[Implement]**
  Reworked the wireframe at 195e035 for round 2 findings N1 to N15. Checks pass at 1280, 390 and 320 px in both themes; queued T0375 for W13.

- [2026-12-22] **[Decide]**
  Approve review.html round 3 entries N1 to N15 and L1 before implementation. L1 accepts label-column input clipping at 320 px until T0375 lands.

- [2026-12-22] **[Review]**
  Round 3 rejected by @gpellicciotta: Phone table hides remove, Add, Context and Help off-frame; show plan's settings as phone cards. Keep remove with its row below 16rem; keep removed stored choices re-addable.

- [2026-12-22] **[Decide]**
  Waits for T0376, a shared wireframe page skeleton; rebase onto it and move this task's screen into its own scoped section.

- [2026-12-22] **[Implement]**
  Reworked the wireframe at eb23a1b for round 3 findings P1 to P11: phone setting cards, divided narrow rows, re-addable stored choices, scoped scripts. Checks pass at 1280, 390 and 320 px.

- [2026-12-22] **[Decide]**
  Approve review.html round 4 entries P1 to P11 and L1. Plan needs agent aliases in /api/agents and should refuse nan limits; creating those plan tasks needs approval.

- [2026-12-22] **[Decide]**
  Round 4 review deferred: rebase onto T0376's shared wireframe page first, then request review once on the merged page.

- [2026-12-22] **[Implement]**
  Rebased onto main with T0376 and moved the round 4 screen into the shared page's #wf-list-map section (ed0b998); skeleton unit 14/14, e2e 32/32, preview.cjs all six passes. devops check fails only in button-alignment.spec.js, which predates this branch; queued T0377.

- [2026-12-22] **[Review]**
  Round 4 rejected by @gpellicciotta: Draw plan#T0926 Needs and agent-model pickers: chips, type-ahead, async labeled choices. Use T0367's card pattern at 40rem with labels; wrap help rows.

- [2026-12-22] **[Decide]**
  Human: chips and type-ahead go into T0378, a separate combo box; this task's list field builds on it.

- [2026-12-23] **[Suspended]**
  Continuation checkpoint suspended the task: scope decision needed: split proposal for 1 independent deliverables. Next action: Decide the split proposal recorded in the continuation record, then resume the task.

- [2026-12-23] **[Decide]**
  Split accepted: the chip combo box is T0378, done on main (eeb3137). This task composes it for Needs and agent-model pickers and keeps list and map fields.

- [2026-12-23] **[Implement]**
  Rebased onto eeb3137 and reworked the wireframe for round 4 findings Q1 to Q8 at a8fecbc.
  - Needs, Agents, Agent models pickers from the chip combo.
  - Labeled cards below 40rem; help rows wrap.

- [2026-12-23] **[Verify]**
  Round 5 preview checks failed first, then passed at 1280, 390 and 320 px with a 560 to 1100 px card sweep. Full devops check passed; see validation-proof.md.

- [2026-12-23] **[Review]**
  Wireframe round 5 awaits approval in review.html: entries R1 to R8, and questions S1 to S3 on narrow remove, refusal reasons, and repeated option IDs.

- [2026-12-23] **[Review]**
  Round 5 rejected by @gpellicciotta: Apply T0375's stacked labels: labels break mid-word at 320 px, and 200% text overflows the form. Queue a chip-combo fix for letter-by-letter Agents chips at 200%.

- [2026-12-23] **[Decide]**
  Main gained T0382's escape probes; this branch's screens must pass them after rebase, not be skipped, before review.

- [2026-12-23] **[Implement]**
  Rebased onto main 843fb01 and reworked the wireframe for round 5 findings V1 to V3 at 6faa4a2.
  - fitColumnLabels stacks unfitted labels; editors follow form.css at 16em.
  - Narrow list rows and cards keep words whole at 200% text.
  - T0384 already queues the chip combo fix.

- [2026-12-23] **[Verify]**
  Main's escape probes failed first on wf-list-map, then passed; a new label test failed first, then passed. Full devops check passed; see validation-proof.md.

- [2026-12-23] **[Doc]**
  Size note: the counted diff is 2 files, 1149 lines, past the large line; the shared wireframe page holds the whole screen, so it cannot split.

- [2026-12-23] **[Review]**
  Wireframe round 6 awaits approval in review.html, entries T1 to T7.

- [2026-12-23] **[Review]**
  Round 6 rejected by @gpellicciotta after Antigravity's agent review: fix X1 to X5 in review-findings-wireframe-r6-agent.md; X7 is T0384's; recheck X6 on the latest main.

- [2026-12-23] **[Implement]**
  Rebased onto main cde3ce8 and fixed round 6 findings X1 to X5 at f17fa2a.
  - Errors wrap in their field; card help rows honor hidden.
  - Read-only rows keep one inset; no overflow-wrap anywhere.
  - setError returns its row's input, or null without a row.

- [2026-12-23] **[Verify]**
  New X1 to X5 page tests failed first (40 of 48), then passed; preview.cjs passed all runs. See validation-proof.md.

- [2026-12-23] **[Decide]**
  X6 still reproduces on main cde3ce8, from field.css; queued T0390 and exempted only the Copybook label in the new tests.

- [2026-12-23] **[Doc]**
  Size note: the counted diff is 2 files, 1251 lines, past the large line; the whole screen lives in the shared wireframe page.

- [2026-12-23] **[Review]**
  Wireframe round 7 awaits approval in review.html, entries Y1 to Y7; X8 to X10 left for a later decision.

- [2026-12-23] **[Verify]**
  Started the full check under plan tasks supervise, PID 3138743.
  - Command: python scripts/devops.py check.
  - Run 20261223T150258-3138669-5470b7.

- [2026-12-23] **[Verify]**
  Supervised full check passed at f17fa2a: exit 0, Playwright 1630 passed, 62 skipped, 0 failed. See validation-proof.md.

- [2026-12-23] **[Review]**
  Round 7 wireframe rejected by @gpellicciotta after Antigravity's review: fix Z1 to Z6 in review-findings-wireframe-r7-agent.md; X1 to X5 are fixed.

- [2026-12-23] **[Implement]**
  Fixed round 7 findings Z1 to Z6 at 1ae7b5e.
  - Opened card help rows span the card; closed last rows drop borders.
  - Errors start at control text, and flow as text below 16rem.
  - Map Escape restores row state, form data, and shown errors.

- [2026-12-23] **[Verify]**
  Ten new Z1 to Z5 page tests failed first, then passed; the wireframe spec passed 176 of 176, and preview.cjs passed all runs. See validation-proof.md.

- [2026-12-23] **[Review]**
  Wireframe round 8 awaits approval in review.html, entries AA1 to AA6, beside round 7's wireframe-r7.html.

- [2026-12-23] **[Verify]**
  Started the full check under plan tasks supervise, PID 279020.
  - Command: python scripts/devops.py check.
  - Run 20261223T155117-278068-128f44.

- [2026-12-23] **[Suspended]**
  Continuation checkpoint suspended the task: needs human action: Human decides AA1 to AA6 in review.html. Next action: Human decides AA1 to AA6 in review.html.

- [2026-12-23] **[Review]**
  Round 8 wireframe rejected by @gpellicciotta after Antigravity's review: fix AB1 and AB2, and AB3, in review-findings-wireframe-r8-agent.md.

- [2026-12-23] **[Implement]**
  Fixed round 8 findings AB1 to AB3 at 4c543c1.
  - Hidden list and map errors stay hidden below 16rem.
  - List Escape restores the add error shown on focus.
  - Map row notes drop their end inset below 16rem.

- [2026-12-23] **[Verify]**
  Six new AB1 to AB3 page tests failed first, then passed; the wireframe spec passed 200 of 200, and preview.cjs passed all runs. See validation-proof.md.

- [2026-12-23] **[Review]**
  Wireframe round 9 awaits approval in review.html, entries AC1 to AC4, beside round 8's wireframe-r8.html.

- [2026-12-23] **[Doc]**
  Size note: the counted diff is 2 files, 1516 lines, past the large line; the whole screen lives in the shared wireframe page.

- [2026-12-23] **[Verify]**
  Started the full check under plan tasks supervise, PID 975896.
  - Command: python scripts/devops.py check.
  - Run 20261223T161415-975767-6d80f9.

- [2026-12-23] **[Implement]**
  Split the wireframe :is(th, td) selector at 4992f54 so ui-wireframes.test.js passes (14/14, full fast suite 2845/2845).

- [2026-12-23] **[Verify]**
  Started the full check under plan tasks supervise, PID 1034470.
  - Command: python scripts/devops.py check.
  - Run 20261223T161705-1034281-067da7.

- [2026-12-23] **[Suspended]**
  Continuation checkpoint suspended the task: needs human action: Human decides AC1 to AC4 in review.html. Next action: Human decides AC1 to AC4 in review.html.

- [2026-12-23] **[Review]**
  Round 9 wireframe rejected by @gpellicciotta after a Claude Code review: rebase onto main (AD1), fix AD2, and address AD3 and AD4 in review-findings-wireframe-r9-agent.md.

- [2026-12-23] **[Implement]**
  Rebased onto main aca9e92 and fixed round 9 findings AD1 to AD4 at 139012d.
  - Dropped the obsolete Copybook libraries exemption; X6 and X7 fixed upstream.
  - Rendered read-only map values as wrapping spans and dropped narrow key end insets.
  - Placed open column-form help above editors and cleared stale list duplicate errors.

- [2026-12-23] **[Verify]**
  New AD2 to AD4 tests failed first (8 of 13), then passed; wireframe spec 252/252, preview.cjs 12/12, fast suite 2892/2892. See validation-proof.md.

- [2026-12-23] **[Review]**
  Wireframe round 10 awaits human approval in review.html, entries AE1 to AE5, beside round 9's wireframe-r9.html.

- [2026-12-23] **[Doc]**
  Size note: the counted diff is 2 files, 1648 lines, past the large line; the whole screen lives in the shared wireframe page.

- [2026-12-23] **[Verify]**
  Started the full check under plan tasks supervise, PID 1930241.
  - Command: python scripts/devops.py check.
  - Run 20261223T171653-1930144-429a14.

- [2026-12-23] **[Suspended]**
  Continuation checkpoint suspended the task: needs human action: Human approves round 10 in review.html before implementation changes the app. Next action: Human approves round 10 in review.html before implementation changes the app.

- [2026-12-23] **[Review]**
  Round 10 wireframe rejected by @gpellicciotta after a Claude Code review: add role=list (AF1), and fix AF2, AF3 and AF4 in review-findings-wireframe-r10-agent.md.

- [2026-12-23] **[Implement]**
  Fixed round 10 findings AF1 to AF4 at 9e7bb6b (based on main e50b2f2).
  - Added role=list to wireframe lists; queued T0393 for chip-combo.js.
  - Moved open card help above Value and scrolled open table help into view.
  - Added visually hidden value labels and kept dotted version numbers whole.

- [2026-12-23] **[Verify]**
  New AF1 to AF4 tests failed first (9 of 9), then passed; wireframe spec 288/288, preview.cjs 12/12, fast suite 2892/2892. See validation-proof.md.

- [2026-12-23] **[Review]**
  Wireframe round 11 awaits human approval in review.html, entries AG1 to AG5, beside round 10's wireframe-r10.html.

- [2026-12-23] **[Doc]**
  Size note: the counted diff is 2 files, 1826 lines, past the large line; the whole screen lives in the shared wireframe page.

- [2026-12-23] **[Verify]**
  Started the full check under plan tasks supervise, PID 332159.
  - Command: python scripts/devops.py check.
  - Run 20261223T192012-331925-ccae1e.

- [2026-12-23] **[Suspended]**
  Continuation checkpoint suspended the task: needs human action: Human approves round 11 (entries AG1 to AG5) in review.html. Next action: Human approves round 11 (entries AG1 to AG5) in review.html.

- [2026-12-23] **[Review]**
  Round 11 wireframe rejected by @gpellicciotta after a Claude Code review: copy #wf-chip-combo's drawn chip markup into the file:// pickers (AH1), and fix AH2 to AH5.

- [2026-12-23] **[Implement]**
  Rebased onto main 22462dd and fixed round 11 findings AH1 to AH5 at 605f169.
  - Copied #wf-chip-combo chip actions, break chances, and option deduplication into file:// pickers.
  - Made hint and help tokens breakable, updated pickers copy, and scrolled form help into view.
  - Dropped the T0393 test exemption on 22462dd and recorded the AH4 table exception.

- [2026-12-23] **[Verify]**
  New AH1, AH3, AH5 tests failed first (10/10), then passed (12/12 with role=list); wireframe spec 332/332, preview.cjs 12/12, fast suite 2896/2896.

- [2026-12-23] **[Review]**
  Wireframe round 12 awaits human approval in review.html, entries AI1 to AI5, beside round 11's wireframe-r11.html.

- [2026-12-23] **[Doc]**
  Size note: the counted diff is 2 files, 1911 lines, past the large line; the whole screen lives in the shared wireframe page.

- [2026-12-23] **[Verify]**
  Started the full check under plan tasks supervise, PID 837644.
  - Command: python scripts/devops.py check.
  - Run 20261223T204936-837623-75d20f.

- [2026-12-23] **[Size]**
  Size approval requested by the work loop: 2 files, 1911 lines exceeds 5x the approved 7 files, 380 lines.

- [2026-12-23] **[Size]**
  Size approved by @gpellicciotta for 2 files, 1911 lines.

- [2026-12-23] **[Decide]**
  Size approval resumed T0368 at 605f169 while supervised devops check (PID 837644) is still running. Suspending for human approval of wireframe round 12 (AI1 to AI5) in review.html.

- [2026-12-23] **[Review]**
  Round 12 wireframe reviewed by @gpellicciotta in the session: apply the six round 12 decisions; draw help and reordering as T0397 and T0398 specify.

- [2026-12-23] **[Decide]**
  Human added: list fields get an opt-in reorderable option with Move up and Move down per row; use it for Project roots.

- [2026-12-23] **[Implement]**
  Applied the round 12 decisions to the wireframe at 11bc3f0, on main fe9bd9f.
  - Add rows first; reorderable Project roots; full picker lists.
  - Plain help with tooltips, opened under names; no Help column.
  - Phone headings below 40rem; stacked Agents chips with up and down.

- [2026-12-23] **[Verify]**
  New round 12 tests failed first (72 of 116, then 3 and 2), then passed; wireframe spec 440/440, preview.cjs 12/12, fast suite 2896/2896. See validation-proof.md.

- [2026-12-23] **[Doc]**
  Size note: the counted diff is 2 files, 2363 lines, past the large line; the whole screen lives in the shared wireframe page.

- [2026-12-23] **[Review]**
  Wireframe round 13 awaits human approval in review.html, entries AJ1 to AJ7, beside round 12's wireframe-r12.html.
  - Questions: help token name (AJ3); reorderable Copybook libraries (AJ7).

- [2026-12-23] **[Implement]**
  Rebased onto main 25d4c1a with T0367 at 1e60773; wireframe spec 440/440, fast suite 2910/2910, preview.cjs 12/12.

- [2026-12-23] **[Size]**
  Size approved by @gpellicciotta for 2 files, 2363 lines.

- [2026-12-23] **[Review]**
  Round 13 reviewed by @gpellicciotta: AJ1-AJ5 and AJ7 approved; AJ6 needs table help buttons at the Name column's end edge and form help under its label.

- [2026-12-23] **[Implement]**
  Applied the round 13 AJ6 changes to the wireframe at 3afd175 and 5331f01.
  - Table help buttons end at the Name column's end edge.
  - Form help opens under its label, inside the label column.
  - Cards keep the help button right after the name.

- [2026-12-23] **[Verify]**
  New AJ6 tests failed first (24 of 44), then passed; wireframe spec 448/448, preview.cjs passed, fast suite 2910/2910, lint passed. See validation-proof.md.

- [2026-12-23] **[Doc]**
  Size note: the counted diff is 2 files, 2427 lines, past the large line; the whole screen lives in the shared wireframe page.

- [2026-12-23] **[Review]**
  Wireframe round 14 awaits human approval in review.html, entries AK1 and AK2, beside round 13's wireframe-r13.html.

- [2026-12-23] **[Verify]**
  Started the full check under plan tasks supervise, PID 2466321.
  - Command: python scripts/devops.py check.
  - Run 20261223T235149-2466235-a6c93c.

- [2026-12-24] **[Suspended]**
  Continuation checkpoint suspended the task: needs human action: Human accepts or changes AK1 and AK2 in review.html. Next action: Human accepts or changes AK1 and AK2 in review.html.

- [2026-12-24] **[Review]**
  Round 14 wireframe approved by @gpellicciotta in the session: AK1 and AK2 accepted; all list and map wireframe decisions are approved, so Phase 2 may build the components.

- [2026-12-24] **[Implement]**
  Built createListField and createMapField with styles, gallery sections, and docs at 182b2eb.
  - Shared parts in editor-parts.js; field.js exports attachHelpToggle.
  - Undeclared: editor-parts.js, field.js, gallery.css, tokens.test.js.
  - Gallery forms show phone headings below 40rem.

- [2026-12-24] **[Verify]**
  Unit tests failed first, then 45/45 passed; fast suite 3017/3017; list-field.spec 27 passed; affected specs 820 passed.

- [2026-12-24] **[Doc]**
  Size note: the counted diff is 11 files, 2796 lines; the components add catalog, gallery, and field.js changes to the wireframe.

- [2026-12-24] **[Verify]**
  Started the full check under plan tasks supervise, PID 3086082.
  - Command: python scripts/devops.py check.
  - Run 20261224T005802-3085990-d83826.

- [2026-12-24] **[Size]**
  Size approval requested by the work loop: 11 files, 2836 lines exceeds 5x the approved 2 files, 2363 lines.

- [2026-12-24] **[Size]**
  Size approved by @gpellicciotta for 11 files, 2836 lines.

- [2026-12-24] **[Review]**
  Size note: Phase 2 adds the list and map editor modules, styles, gallery and tests to the approved wireframe; @gpellicciotta approved 11 files under standing consent.

- [2026-12-24] **[Implement]**
  Aligned the wireframe with main's T0397 help placement and T0398 move buttons at e2e9194.
  - The full check at 182b2eb failed 8 wireframe tests.
  - Dropped duplicate help rules; drawn chips use up and down.

- [2026-12-24] **[Verify]**
  Updated tests failed first on the old wireframe, then passed; three specs 750 passed on all projects; lint passed.

- [2026-12-24] **[Verify]**
  Started the full check under plan tasks supervise, PID 3313402.
  - Command: python scripts/devops.py check.
  - Run 20261224T013616-3313343-5d0ddb.

- [2026-12-24] **[Verify]**
  Supervised full check passed at e2e9194: exit 0, Playwright 2300 passed, 148 skipped, 0 failed. See validation-proof.md.

- [2026-12-24] **[Verify]**
  Completion validation found 2 errors; pending fix turn 1 of 2.
  - TF017.
  - TF019.

- [2026-12-24] **[Decided]**
  The wireframe uses form.css help placement and chip-combo.js move buttons instead of its own copies.
  - Why: T0397 and T0398 now define both in the library.

- [2026-12-24] **[Review]**
  Round 6 requested (mode: agent).

- [2026-12-24] **[Review]**
  Round 6 rejected by @gemini: Rejected with 3 blocking defects found across implementation, wireframe alignment, and side-by-side visual verification at 1280 px and 390 px.
  - Findings: [review-findings-6.md](T0368-add-list-and-map-editor-fields-to-the/review-findings-6.md).

- [2026-12-24] **[Implement]**
  Fixed round 6 defects 1 to 3 at f954f4a.
  - Copybook libraries is reorderable in wireframe and gallery (AJ7).
  - Wireframe drops its help override; stacked help follows field.css.
  - attachHelpToggle scrolls opened help into view.

- [2026-12-24] **[Decided]**
  Stacked help keeps T0397's control-text inset in wireframe and app, instead of changing field.css.
  - Why: T0397 locks that inset in field.css, its spec, and tests.

- [2026-12-24] **[Verify]**
  New tests failed first (12 of 15), then passed; affected specs 1212 passed on all projects; fast suite 3018/3018; lint passed.

- [2026-12-24] **[Verify]**
  Started the full check under plan tasks supervise, PID 3702202.
  - Command: python scripts/devops.py check.
  - Run 20261224T023918-3702158-43a89c.

- [2026-12-24] **[Verify]**
  Supervised full check passed at f954f4a: exit 0, Playwright 2312 passed, 148 skipped, 0 failed; fast suite 3018/3018. See validation-proof.md.

- [2026-12-24] **[Review]**
  Round 7 requested (mode: agent).

- [2026-12-24] **[Review]**
  Round 7 approved by @gemini: Approved at commit `f954f4a5` with 0 blocking defects.
  - Findings: [review-findings-7.md](T0368-add-list-and-map-editor-fields-to-the/review-findings-7.md).

- [2026-12-24] **[Complete]**
  Task completed successfully.

- [2026-12-24] **[Review]**
  Final check by @gpellicciotta on main: 3029 unit and 796 browser tests pass; gallery list and map fields match the approved round 14 wireframe at 1280, 390 and 320 px with 200% text.

