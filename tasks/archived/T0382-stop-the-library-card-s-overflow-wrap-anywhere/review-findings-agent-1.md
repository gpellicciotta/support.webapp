# T0382 Agent Review 1

TL;DR: Reject. The sweep fixes the reported mid-word breaks, but it makes selection rows overflow and leaves entry-list chips clipped.

- Reviewer: agent review 1, 2026-12-23.
- Branch: `task/T0382-stop-the-library-card-s-overflow-wrap-anywhere` at `f49870c`, compared with `main` at `eeb3137`.
- Verdict: **Reject**, with two Medium findings.

## Method
- Served the main checkout and the worktree side by side, each from its repository root.
- Probed 9 pages on both sides: the gallery, `docs/design/ui-wireframes.html` (all 5 screens), and the 7 demo pages under `src/demo/`.
- Used 216 combinations per side:
  - widths 1280, 390, and 320 px;
  - light and dark themes;
  - 100% and 200% text;
  - with and without WCAG 1.4.12 text spacing.
- 200% text is `html { font-size: 200% !important; }`, as in the task's own tests.
- The probe recorded these items:
  - every word split across lines, with its width and its line width;
  - page horizontal scroll;
  - text that escapes its own box;
  - ellipsis truncation without an accessible full value;
  - console errors and failed requests.
- Screenshots in [review-agent-1/](review-agent-1/) show main on the left and the branch on the right.
  The probe source is [probe.mjs.txt](review-agent-1/probe.mjs.txt).

## Results Summary
- No console errors and no failed requests appeared on either side.
- Page horizontal scroll matched main in every combination except one.
  The wireframes at 320 px with 200% text dropped from 17 px to 0 px.
- Avoidable plain-word breaks in the gallery dropped to 0.
  On main, the gallery at 320 px with 200% text had 8, plus 5 inside buttons.
- Breaks inside buttons dropped to 0 everywhere.
- No regressions appeared in tables, cards, menus, toasts, tabs, badges, rows, the inbox, or release notes.

## Findings

### F1: Selection rows overflow their row and fieldset (Medium, regression)
- Observed: `.selection__row` is a flex container, and its label is a bare text node.
  With `break-word`, that anonymous flex item cannot shrink below its longest word.
- At 320 px with 200% text, text runs 4 to 11 px past the row's border box.
- With text spacing added, it runs up to 46 px past the row, and 13 to 31 px past the fieldset or list item border.
  "available" and "meeting" spill out of the checked-row ground.
- Main broke these words mid-word instead.
- The same markup is used by `src/js/inbox.js` (select all) and `src/js/admin-broadcasts.js`.
- Evidence:
  - [selection-320-200sp-checked-light.png](review-agent-1/selection-320-200sp-checked-light.png);
  - [selection-320-200-light.png](review-agent-1/selection-320-200-light.png);
  - [selection-320-200-checked-dark.png](review-agent-1/selection-320-200-checked-dark.png).
- Proposed change: wrap the row text in a `min-inline-size: 0` element, or give `.selection__row` a grid.
  Then the row wraps between words inside its own box.
  Add a browser assertion that row text stays inside the row at 320 px, with 200% text and with text spacing.

### F2: Entry-list chips still clip long tokens with no ellipsis or tooltip (Medium, requirement gap)
- Observed: at 320 px with 200% text, the timestamp chip runs 146 px past the item edge.
  "2026-11-17 09:14:02" shows as "2026-11-1".
- At 390 px, it runs 76 px past the edge.
- The `ann@example.test` chip runs 66 px past the edge at 320 px.
- These chips use `white-space: nowrap`, so `break-word` never applies.
- The text is clipped with no ellipsis and no tooltip.
- The task asks to "break only long unbreakable tokens such as paths and IDs, with a tooltip or truncation where needed".
  The new style guide says "a chip or code sample shows them in full".
  Both statements fail here.
- The branch edited `entry-list.css`, and the clipping also exists on main, so this is an unmet requirement, not a regression.
- Evidence: [entry-list-320-200-light.png](review-agent-1/entry-list-320-200-light.png).
- Proposed change: let entry-list chips wrap, or truncate them with an ellipsis plus a tooltip and an accessible name.
  Extend the browser check so it fails on text that escapes its container, not only on mid-word breaks.

### F3: Chip-combo button group splits across lines (Low)
- Observed: `flex-wrap: wrap` on `.chip-combo__chip` wraps each button on its own.
- At 320 and 390 px with 200% text, "Move earlier" can stay beside the label while "Move later" drops to the next line.
  The remove button can also drop alone.
- This breaks the rule that a label's actions wrap as one group.
- It is still far better than main, which squeezed each label to one letter per line.
- Evidence:
  - [wf-chip-combo-320-200-light.png](review-agent-1/wf-chip-combo-320-200-light.png);
  - [wf-chip-combo-390-200-dark.png](review-agent-1/wf-chip-combo-390-200-dark.png);
  - [chip-combo-320-200-dark.png](review-agent-1/chip-combo-320-200-dark.png).
- Proposed change: group the chip's buttons in one non-wrapping element that wraps below the label as a whole.

### F4: The probe's allowance hides plain-word breaks in headings (Low)
- Observed: `midWordBreaks` lets a plain word break when its line is at least half the viewport wide.
- Gallery view-header titles inside cards still break mid-word with 200% text:
  - "Notificat/ions" at 320 and 390 px;
  - "Account/s" at 320 px.
- Evidence: [view-header-320-200-light.png](review-agent-1/view-header-320-200-light.png).
- These words are wider than their line, and the style guide documents the exception.
  But the test passes them silently, so a future squeeze between 50% and 100% of the viewport would also pass.
- Proposed change: report each allowed break with its sizes in the test output.
  Alternatively, limit the allowance to words wider than the full content width of the page.

### F5: Hard-coded layout values in component CSS (Low)
- `card.css` uses `min(var(--space-6), 7.5vw)`, and `list.css` uses `@container list-facts (inline-size < 16em)`.
- The UI guidelines ask for spacing and layout widths as tokens.
- `16em` cannot be a `var()` inside a container query.
  `7.5vw` could become a named token.
- Proposed change: add a token for the card padding cap, or note both exceptions in the style guide.

### F6: Remaining breaks only under combined stress (Info)
- With WCAG text spacing and 200% text at 320 px, some plain words still break.
  Examples are "Environment", "Application", "authorization", and "breadcrumb,".
  In each case the word is wider than its full line.
- Token-like values also break when wider than their line, as the requirement allows.
  Examples are stack traces, emails, URLs, and token values.

### F7: Pre-existing issues seen during the sweep (Info, unchanged from main)
- Page horizontal scroll at 200% text:
  - the gallery and demo look controls (`.gallery-controls__look`), up to 135 px;
  - the admin console top bar and side panel, up to 939 px;
  - the portal banner and inbox heading.
- Menu specimens clip item text at 320 px with 200% text, such as "Remove fror" and "Delete (focu".
  Evidence: [menu-320-200-light.png](review-agent-1/menu-320-200-light.png).
- `.form--columns` controls are squeezed at 390 px with 200% text and spacing, on both sides.
  Evidence: [form-390-200sp-light.png](review-agent-1/form-390-200sp-light.png).
- Ellipsis-truncated titles have no tooltip: `.app__title` in two shell demos, and `.detail-panel__title`.
- These issues warrant separate tasks; they do not block this one.

## What Works
- Cards, facts lists, and button labels now wrap between words.
  - Evidence: [card-320-200-light.png](review-agent-1/card-320-200-light.png).
  - Evidence: [list-320-200-light.png](review-agent-1/list-320-200-light.png).
- Facts lists keep their two-column look at 320 px with 100% text.
  Evidence: [list-facts-320-100-light.png](review-agent-1/list-facts-320-100-light.png).
- The entry-list message and details now wrap inside the card instead of being clipped.
- Desktop at 1280 px shows no visual difference in the changed sections.
- The style guide's Text wrapping section has the rule, the **[Decided]** and **[Why]** pair, and the rejected alternatives.

## Test Results
- Command: `python3 scripts/devops.py check` in the worktree, which exited 1.
  - Markdown lint passed, and Ruff check and format passed.
  - ESLint passed, and pytest passed 66 tests.
  - Vitest passed 2816 tests in 68 files.
  - Playwright passed 1366 tests and skipped 62, with no failures.
  - `tests/integration/generate-app.test.js` failed 3 of 3.
    The generated app's `eslint .` cannot find `@stylistic/eslint-plugin`.
    The test symlinks the worktree's `node_modules`, which holds only caches.
- Command: `npx vitest run --config vitest.integration.config.js` in the main checkout, which exited 1.
  - The same 3 tests fail there too, with `ModuleNotFoundError: No module named 'support_python'`.
- Both integration failures come from the environment, not from this change.
  The worker's proof never reached this suite, because its check stopped at the Playwright failures.

## Reviewer Comment
Selection rows now overflow their row and fieldset, and entry-list chips still clip long tokens without ellipsis or tooltip.
