# T0382 Agent Review 2

TL;DR: Reject. Round 1 selection and entry-list findings are fixed.
Two new Medium regressions appear outside the probed sections: help page steps clip, and chip-combo buttons drop below wrapped labels at 100% text.

- Reviewer: agent review 2, 2026-12-23.
- Branch: `task/T0382-stop-the-library-card-s-overflow-wrap-anywhere` at `e8445c4`, compared with `main` at `5e714e8`.
- Verdict: **Reject**, with three Medium findings.

## Method
- Served the worktree and an archive of `main` side by side, each from its repository root.
- Probed 9 pages on both sides: the gallery, the wireframes, the help page, and the 6 other demo pages.
- Used 18 combinations per page and side:
  - 1280 px in light and dark, with 100% text;
  - 390 and 320 px in light and dark, with 100% and 200% text, each with and without WCAG 1.4.12 text spacing.
- 200% text is `html { font-size: 200% !important; }`, as in the task's own tests.
- The probe recorded these items per page:
  - mid-word breaks, with word and line widths;
  - text escaping its box, by the branch's own `escapingText` rule, page-wide and without exclusions;
  - page horizontal scroll and its widest elements;
  - chip line counts, targets under 44 px, and `.selection` or `.list--facts` boxes collapsed by containment;
  - console errors and failed requests.
- Opened every menu, popover and account-menu trigger at 1280, 390 and 320 px, and measured gap and viewport fit.
- Materialized each `git merge-tree` result and ran the wrap specs in it.
- Screenshots in [review-agent-2/](review-agent-2/) show main on the left and the branch on the right.
  Probe sources: [probe.mjs.txt](review-agent-2/probe.mjs.txt), [analyze.mjs.txt](review-agent-2/analyze.mjs.txt), [menus.mjs.txt](review-agent-2/menus.mjs.txt).

## Results Summary
- No console errors or failed requests on either side, in 324 page loads.
- Page horizontal scroll dropped or stayed equal everywhere; it never grew.
  - The gallery at 200% text with spacing dropped by 10 px.
  - The wireframes at 320 px with 200% text dropped from 17 px to 0 px.
  - The admin console dropped from 266 to 185 px at 390 px; the rest is pre-existing.
- Escaping text fell sharply: 306 runs fixed, such as 128 in the entry list and 94 on the help page.
- Only 4 new escaping runs appeared: 2 on the help page (N1) and 2 in the excluded form section.
- Every opened menu kept the same gap and viewport fit as main; the overlay CSS change is neutral.
- No `.selection` or `.list--facts` box collapsed under its new size containment.

## Round 1 Items
- F1, selection rows overflow: **fixed**.
  Rows wrap between words inside the row and fieldset, also checked and with spacing.
  Evidence: [selection-320-200sp-checked-light.png](review-agent-2/selection-320-200sp-checked-light.png), [selection-320-200-checked-dark.png](review-agent-2/selection-320-200-checked-dark.png).
- F2, entry-list chips clipped: **fixed**.
  Chips wrap inside the card; 100% text is unchanged.
  Evidence: [entry-list-320-200-light.png](review-agent-2/entry-list-320-200-light.png), [entry-list-390-100-dark.png](review-agent-2/entry-list-390-100-dark.png).
- F3, chip-combo button group splits: **open, and wider than reported**; see N2.
- F4, probe allowance hides heading breaks: **open**; see L2.
- F5, hard-coded layout values: **fixed by documentation**.
  The style guide now names the 7.5% card cap, the viewport shares, and the 16em and 9em stacking widths.
- F6, breaks under combined stress: unchanged, still Info.
- F7, pre-existing issues: now owned by T0385 to T0388 through the known-escape list.
- Human rejection, "tighten the probe": done for the gallery and wireframes.
  The probe still skips the help page and the shell demos, which hid N1.

## Findings

### N1: Help page steps clip text at 320 px with 200% text (Medium, regression)
- Observed: `.help-page__steps` is a grid with one implicit `auto` track.
  With `break-word`, that track grows to the longest word and runs past the card.
- Step text runs 32 to 45 px past the `ol`, and the card clips it.
  Visible cuts: "unrecognize", "Accoun", "Dark", "session".
- Main broke these words mid-word instead, but showed all text.
- No spec probes `src/demo/help-page.html`, so the branch's checks pass.
- Evidence: [help-steps-320-200-light.png](review-agent-2/help-steps-320-200-light.png), [help-steps-320-200-dark.png](review-agent-2/help-steps-320-200-dark.png).
- Proposed change: give `.help-page__steps` `grid-template-columns: minmax(0, 1fr)`.
  An injected-style check took the overflow from 45 px to 0 px.
  Add the help page demo to the escaping-text and mid-word specs.

### N2: Chip-combo buttons drop below any wrapped label at 100% text (Medium, regression)
- Observed: `flex-wrap: wrap` on `.chip-combo__chip` wraps the buttons before the label shrinks.
- At 1280 px with 100% text, "T0367 Add a sortable and filterable table" and the copy-books path lose their remove button to a line of its own.
- At 390 px with 100% text, the copy-books path does the same in the gallery and the wireframe.
- Main kept the button beside a two-line label.
- Round 1 F3 reported this at 200% text only; T0384 also covers 200% text only.
- Evidence: [chip-combo-1280-100-light.png](review-agent-2/chip-combo-1280-100-light.png), [wf-chip-combo-390-100-light.png](review-agent-2/wf-chip-combo-390-100-light.png).
- Proposed change: `.chip-combo__chip-label { flex: 1 1 0; min-inline-size: auto; }`.
  An injected-style check kept buttons beside every label at 1280 and 390 px with 100% text.
  At 200% text, buttons still wrapped below, with no mid-word breaks.

### N3: New wireframe checks fail once the open branches merge (Medium, merge semantics)
- `git merge-tree` against `main` and T0384 is clean.
  T0367, T0368, T0369 and T0370 conflict only in `CHANGELOG.md`.
- The new wireframe specs fail in each merged tree, on `mobile-light`:
  - T0367: 3 failures, wf-table links such as "kelp-meadow" escaping by up to 72 px.
  - T0368: 6 failures, wf-list-map paths, hints and an "Add" button.
  - T0369: 1 failure, wf-actions-menu text at 320 px with spacing.
  - T0370: 5 failures, wf-steady-refresh log words and its task heading.
- Most failures are those branches' own content, now caught by stricter checks.
- For T0370, this branch's CSS causes the escape.
  The heading "T0104: Implement rate limiter" stays inside on T0370 alone.
  Merged, it escapes `.wf-steady-refresh-meta` by 41 to 101 px.
- Proposed change: record the merge order and tell each branch owner to fix or list its escapes.
  Check the T0370 heading against the card padding and `break-word` change.

### L1: A hidden entry-list chip now shows (Low, latent regression)
- `.entry-list__meta > :not(.entry-list__action)` sets `display: inline-grid`.
  It has the same specificity as `[hidden]` in `page.css` and loads later.
- A `hidden` chip added to a meta row computes to `display: grid` on the branch, and `none` on main.
- No current consumer hides meta chips; `extraChips` callbacks could.
- Proposed change: add `:not([hidden])` to the selector.

### L2: View-header titles still break mid-word (Low, round 1 F4 open)
- At 320 px with 200% text, cards show "Notificat/ions" and "Account/s".
  Main showed "Notific/ations" and "Accou/nts".
- The words are wider than their line, which the style guide accepts.
- The probe still lets such breaks pass silently when the line is half the viewport or wider.
- The human rule says "no mid-word breaks", with no stated exception.
  **[Feedback Needed]** Should we keep the documented exception for headings wider than their line?
- Evidence: [view-header-320-200-light.png](review-agent-2/view-header-320-200-light.png).

### I1: Chips now wrap between words at every size (Info)
- `.chip` dropped `white-space: nowrap`, so status chips wrap when their cell is narrow.
- In the admin console table at 1280 px, "Marked for deletion" now wraps to 3 lines.
  Main ran it past its cell, where the table region clipped it.
- Sibling apps with chips in tight rows, such as todos.webapp, will see the same.
- Evidence: [admin-table-1280-100-light.png](review-agent-2/admin-table-1280-100-light.png).

### I2: Remaining allowed breaks and pre-existing issues (Info)
- Token breaks wider than their line, as the requirement allows:
  - times such as "09:14:02" at 320 px with 200% text and spacing, 149 px on a 148 px line;
  - "ann@exam/ple.test" at 390 and 320 px with 200% text.
- The form section shows 2 new escape runs at 390 px with spacing, but fewer overall; T0385 owns it.
- An inline prose link is 39 px tall at 320 px with spacing; inline links are exempt from 44 px.
- Menus at 200% text still pass the viewport bottom by 68 to 100 px, as on main; T0386 owns them.
- I did not generate a template app; round 1 found the generator test failing on the environment.
  The 6 shell demos stand in for it.

## What Works
- Cards, facts lists, selection rows and entry-list chips wrap between words.
  Evidence: [card-320-200-light.png](review-agent-2/card-320-200-light.png), [list-320-200sp-light.png](review-agent-2/list-320-200sp-light.png).
- Chips with spaces now wrap inside their box, such as "Tomorrow 18:00".
  Evidence: [chip-320-200sp-light.png](review-agent-2/chip-320-200sp-light.png), [chip-390-100-dark.png](review-agent-2/chip-390-100-dark.png).
- Tables, inbox rows and normal-size views look the same as main or better.
  Evidence: [table-390-100-light.png](review-agent-2/table-390-100-light.png), [inbox-320-200-light.png](review-agent-2/inbox-320-200-light.png).
- The `escapingText` fixture test proves the probe flags overflow and clipping.

## Test Results
- `npx vitest run tests/unit/word-wrap.test.js`: exit 0, 2 of 2 passed.
- 12 affected Playwright specs on all four projects: exit 0, 358 passed, 2 skipped.
  - Specs: word-wrap, ui-wireframes, card, chip-combo, chip, entry-list, help-page, inbox, list, selection, table, view-header.
- `git merge-tree`: see N3.

## Reviewer Comment
Help page steps now clip text at 320 px with 200% text, and chip-combo buttons drop below wrapped labels at normal text sizes. Probe the help page too.
