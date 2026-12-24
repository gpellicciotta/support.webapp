## Walkthrough & Validation

### Key changes
- `table.js`: `total`, `totalLabel`, column `help`, `helpHref` and `href`, `onLoadMore` and `hasMore`, and `urlState: false`.
- `table.js` controller: `loadMore()`, `appendRows(rows, { hasMore })` and `setHasMore(value)`.
- `table.css`: total row look, `.table__head`, `.table__help`, `.table__load-more`, and descendant `aria-sort` indicator rules.
- `shell.css`: the total row sticks below the sticky header through the `[data-table-total]` hook and `--_app-table-head-block-size`.
- Gallery `#table`: an "Example work logs" table shows all three features, with in-memory URL state.

### Red phase (unit)
Command: `npx vitest run tests/unit/table.test.js 2>&1 | grep -E "^ (FAIL|×)|AssertionError|TypeError" | head -20` (vitest exit code 1)

```text
 FAIL  tests/unit/table.test.js > table total row, header help or link, and Load more (T0379) > renders a static total row in its own tbody that sorting, filtering and CSV skip
AssertionError: expected  to have a length of 1 but got +0
 FAIL  tests/unit/table.test.js > table total row, header help or link, and Load more (T0379) > recomputes a function total from the filtered rows and hides it with the frame
TypeError: Cannot read properties of null (reading 'children')
 FAIL  tests/unit/table.test.js > table total row, header help or link, and Load more (T0379) > adds a header help button with a tooltip, a help link, and a label link beside its sort button
AssertionError: expected null not to be null
 FAIL  tests/unit/table.test.js > table total row, header help or link, and Load more (T0379) > appends rows through Load more, announces them, and marks the last page
AssertionError: expected null not to be null
 FAIL  tests/unit/table.test.js > table total row, header help or link, and Load more (T0379) > announces a failed Load more and keeps the button usable
TypeError: table.loadMore is not a function
 FAIL  tests/unit/table.test.js > table total row, header help or link, and Load more (T0379) > sticks total cells below the measured header and keeps them static in cards
AssertionError: expected '\n.table__view {\n  min-inline-size: …' to match /\.table tr\.table__total :is\(th, td\…/
```

Test-order notes:
- The `urlState: false` unit test was written right after its implementation, so it has no red run.
- The Playwright gallery test was written after the specimen existed. Its first runs failed only on the test's own geometry probe.

### Final verification
Command: `plan tasks supervise T0379 -- python scripts/devops.py check` (exit code: 0, run `20261223T232442-2103829-2f915f`, 23:24:42 to 23:45:50 UTC)
Paths are shortened to `{{worktree}}` and `{{npm}}`; every other character is verbatim from the supervisor log.

```text
Command: {{worktree}}/.venv/bin/lint-markdown check --offline
Process ID: 2103944
All 29 markdown files passed linting.
Command: {{worktree}}/.venv/bin/python -m ruff check scripts tests
Process ID: 2103997
All checks passed!
Command: {{worktree}}/.venv/bin/python -m ruff format --check scripts tests
Process ID: 2104022
10 files already formatted
[... 20 lines omitted ...]
Process ID: 2104895
> @gpellicciotta/support.webapp@0.7.0-pre test
> vitest run
 RUN  v5.1.0 {{worktree}}
 Test Files  70 passed (70)
      Tests  2917 passed (2917)
   Start at  23:24:48
   Duration  4.72s (environment 41%, tests 34%, import 21%, transform 3%, worker 1%)
```

```text
[... 334 lines omitted ...]
  ✓   326 [desktop-light] › tests/e2e/table.spec.js:225:1 › gallery totals table pins its total row, opens header help, and pages with Load more (3.1s)
[... 546 lines omitted ...]
  ✓   813 [desktop-dark] › tests/e2e/table.spec.js:225:1 › gallery totals table pins its total row, opens header help, and pages with Load more (3.1s)
[... 546 lines omitted ...]
  ✓  1300 [mobile-light] › tests/e2e/table.spec.js:225:1 › gallery totals table pins its total row, opens header help, and pages with Load more (2.8s)
[... 536 lines omitted ...]
  ✓  1787 [mobile-dark] › tests/e2e/table.spec.js:225:1 › gallery totals table pins its total row, opens header help, and pages with Load more (2.7s)
[... 210 lines omitted ...]
  ✓  1948 [mobile-dark] › tests/e2e/word-wrap.spec.js:393:1 › hidden inbox and release-notes chips stay hidden (878ms)
  144 skipped
  1804 passed (20.5m)
Command: {{npm}} run test:integration
Process ID: 2387504
> @gpellicciotta/support.webapp@0.7.0-pre test:integration
> vitest run --config vitest.integration.config.js
 RUN  v5.1.0 {{worktree}}
 Test Files  3 passed (3)
      Tests  7 passed (7)
   Start at  23:45:22
   Duration  27.21s (tests 100%)
```

The log ends with `npm pack --dry-run` listing 147 files in `gpellicciotta-support.webapp-0.7.0-pre.tgz`; the supervisor recorded exit code 0.

### Review round 1 rework
Key changes for R1-01 to R1-09, with R1-02 as the Human Decision changed it:
- Header help sits at the cell's end edge, after the label in DOM and Tab order; a click opens `p.table__head-help` under the label.
- Label links and text use `.table__head-label`, with a 44 px target and an inset focus glow; numeric links follow their sort button.
- Icon-only header controls get label tooltips; Load more announces loading; the gallery help list uses the List component.
- The total row shows no hover; sticky header and total cells drop their collapsed bottom borders for inset dividers, one z-index apart.

Red phase, unit: `npx vitest run tests/unit/table.test.js` (exit code 1)
```text
     × previews header help in a tooltip and opens it inline under the label on click 14ms
     × adds a help link and a label link beside its sort button, all after or around the label 9ms
     × names icon-only header controls in label tooltips on keyboard focus 7ms
     × appends rows through Load more, announces them, and marks the last page 12ms
     × keeps the total card still on hover, divides the sticky header, and layers the total below it 1ms
     × gives header label links a 44 px target and an inset focus glow, and keeps help links unpadded 1ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 6 ⎯⎯⎯⎯⎯⎯⎯
 Test Files  1 failed (1)
      Tests  6 failed | 13 passed (19)
```

Red phase, browser, with the new tests run against the round 1 sources (exit code 1):
`npx playwright test tests/e2e/table.spec.js -g "totals" --reporter=line --project=desktop-light --project=mobile-light`
```text
  1) [desktop-light] › tests/e2e/table.spec.js:225:1 › gallery totals table pins its total row, opens header help, and pages with Load more 
    Error: expect(received).toBe(expected) // Object.is equality
    Expected: 6
    Received: 3
  2) [desktop-light] › tests/e2e/table.spec.js:330:1 › gallery totals table puts header help on the end edge, after the label, and opens it under the label 
    Error: expect(locator).toBeFocused() failed
    Expected: focused
    Received: inactive
  3) [mobile-light] › tests/e2e/table.spec.js:225:1 › gallery totals table pins its total row, opens header help, and pages with Load more 
    Error: expect(received).toEqual(expected) // deep equality
    - Expected  - 1
    + Received  + 1
  3 failed
  1 skipped
```

Green phase, browser: `npx playwright test tests/e2e/table.spec.js tests/e2e/table-state.spec.js tests/e2e/ui-wireframes-table.spec.js --reporter=line` (exit code 0)
```text
[10/208] [desktop-light] › tests/e2e/table.spec.js:225:1 › gallery totals table pins its total row, opens header help, and pages with Load more
[11/208] [desktop-light] › tests/e2e/table.spec.js:330:1 › gallery totals table puts header help on the end edge, after the label, and opens it under the label
[62/208] [desktop-dark] › tests/e2e/table.spec.js:225:1 › gallery totals table pins its total row, opens header help, and pages with Load more
[63/208] [desktop-dark] › tests/e2e/table.spec.js:330:1 › gallery totals table puts header help on the end edge, after the label, and opens it under the label
[114/208] [mobile-light] › tests/e2e/table.spec.js:225:1 › gallery totals table pins its total row, opens header help, and pages with Load more
[115/208] [mobile-light] › tests/e2e/table.spec.js:330:1 › gallery totals table puts header help on the end edge, after the label, and opens it under the label
[166/208] [mobile-dark] › tests/e2e/table.spec.js:225:1 › gallery totals table pins its total row, opens header help, and pages with Load more
[167/208] [mobile-dark] › tests/e2e/table.spec.js:330:1 › gallery totals table puts header help on the end edge, after the label, and opens it under the label
  86 skipped
  122 passed (54.4s)
```

Green phase, fast suite: `npx vitest run` (exit code 0)
```text
 Test Files  70 passed (70)
      Tests  2921 passed (2921)
```

Lint: `python scripts/devops.py lint` (exit code 0)
```text
Command: {{worktree}}/.venv/bin/lint-markdown check --offline
All 29 markdown files passed linting.
Command: {{worktree}}/.venv/bin/python -m ruff check scripts tests
All checks passed!
Command: {{worktree}}/.venv/bin/python -m ruff format --check scripts tests
10 files already formatted
> eslint .
```

Visual matrix: 1440, 390, and 320 px, light and dark, at 100%, 200%, and 200% with WCAG 1.4.12 text spacing, plus 1024 and 800 px.
- Zero mid-word breaks, escaping text, header part overlaps, table overflow, console errors, or failed requests.
- Page overflow at 200% text (14 px at 390, 80 px at 320) comes from the gallery header and avatar, as round 1 found.
- Screenshots: [1440 light](after-r1/totals-1440-light-100.png), [help open](after-r1/help-open-1440-light-100.png), [help open at 1024](after-r1/help-open-1024-light-100.png).
- Screenshots: [sticky with help open, dark](after-r1/help-open-sticky-1440-dark-100.png), [Status link focus](after-r1/focus-status-link-1440-light-100.png), [390 dark cards](after-r1/totals-390-dark-100.png).

Supervised check run `20261224T001818-2695984-b649c1` failed `menu.spec.js:282` in 4 projects (strict `body > .tooltip--label` locator).
After scoping the locator to the shown tooltip: `npx playwright test tests/e2e/menu.spec.js -g "hides the label tooltip while an icon-button Actions menu is open" --reporter=line` (exit code 0)
```text
[1/4] [desktop-dark] › tests/e2e/menu.spec.js:282:1 › hides the label tooltip while an icon-button Actions menu is open
[2/4] [desktop-light] › tests/e2e/menu.spec.js:282:1 › hides the label tooltip while an icon-button Actions menu is open
[3/4] [mobile-light] › tests/e2e/menu.spec.js:282:1 › hides the label tooltip while an icon-button Actions menu is open
[4/4] [mobile-dark] › tests/e2e/menu.spec.js:282:1 › hides the label tooltip while an icon-button Actions menu is open
  4 passed (5.7s)
```

Final supervised check: `plan tasks supervise T0379 -- python scripts/devops.py check`, run `20261224T004015-2905379-294083` at `54a41efa` (exit code 0)
```text
Command: {{worktree}}/.venv/bin/lint-markdown check --offline
Process ID: 2905520
All 29 markdown files passed linting.
Command: {{worktree}}/.venv/bin/python -m ruff check scripts tests
Process ID: 2905560
All checks passed!
Command: {{worktree}}/.venv/bin/python -m ruff format --check scripts tests
Process ID: 2905586
[... 19 lines omitted ...]
============================== 68 passed in 0.61s ==============================
Command: {{npm}} test
Process ID: 2906266
> @gpellicciotta/support.webapp@0.7.0-pre test
> vitest run
 RUN  v5.1.0 {{worktree}}
 Test Files  70 passed (70)
      Tests  2921 passed (2921)
[... 2179 lines omitted ...]
  146 skipped
  1806 passed (20.8m)
Command: {{npm}} run test:integration
Process ID: 3115197
> @gpellicciotta/support.webapp@0.7.0-pre test:integration
> vitest run --config vitest.integration.config.js
 RUN  v5.1.0 {{worktree}}
 Test Files  3 passed (3)
      Tests  7 passed (7)
```

### Review round 2 rework
R2-01 adds `justify-content: flex-end` to numeric header label links.
R2-02 end-aligns inline help in numeric headers.
The new synthetic test covers short numeric links `ID`, `#`, and `%`.

Red phase on round 2 sources:

`npx playwright test tests/e2e/table.spec.js -g "short numeric|end edge, after the label" --project desktop-light --reporter=line` (exit 1)

```text
  1) [desktop-light] › tests/e2e/table.spec.js:428:1 › short numeric header label links end where their column numbers end, and numeric inline help ends there too
    Error: ID label end
    expect(received).toBeLessThanOrEqual(expected)
    Expected: <= 1
    Received:    8
  2) [desktop-light] › tests/e2e/table.spec.js:330:1 › gallery totals table puts header help on the end edge, after the label, and opens it under the label
    Error: expect(received).toBeLessThanOrEqual(expected)
    Expected: <= 1
    Received:    41.71875
  2 failed
```

Green phase after the CSS fix:

`npx playwright test tests/e2e/table.spec.js tests/e2e/table-state.spec.js tests/e2e/ui-wireframes-table.spec.js --reporter=line` (exit 0)

```text
[... 210 lines omitted ...]
  88 skipped
  124 passed (57.8s)
```

Screenshots in [after-r2](after-r2/): [short numeric links](after-r2/short-numeric-desktop-light.png), [help open dark](after-r2/totals-help-open-desktop-dark.png).
Before: [short links](review-r2-agent/short-numeric-href-misaligned-1280-light.png), [help open](review-r2-agent/help-inline-open-1280-light.png).

## Round 3 resume after the T0400 split

The 24a96aa9 full check failed only the `table-state.spec.js:5` icons.svg reload flake, now owned by T0400.
Fresh runs at 24a96aa9, unchanged sources:

`python scripts/devops.py tests` (exit 0)

```text
 Test Files  70 passed (70)
      Tests  2921 passed (2921)
```

`npx playwright test tests/e2e/table.spec.js tests/e2e/ui-wireframes-table.spec.js tests/e2e/menu.spec.js --reporter=line` (exit 0)

```text
[... 259 lines omitted ...]
  86 skipped
  170 passed (1.5m)
```

## Review round 3 rework

H3-01 adds column help to the first card holding each field; R3-01 centers icon-only numeric sort arrows.

### Red phase

`npx vitest run tests/unit/table.test.js` (exit 1)

```text
     × puts each column help and help link beside its field label in the first card holding that field only 13ms
     × puts column help in the first data card when the table has no total 7ms
     × keeps icon-only numeric sort buttons centered in their target 1ms
AssertionError: expected false to be true // Object.is equality
AssertionError: expected undefined to be 'Help for Turns' // Object.is equality
AssertionError: expected '\n.table__view {\n  min-inline-size: …' to match /\.table__numeric \.table__sort:not\(\…/
[... 650 lines omitted ...]
      Tests  3 failed | 19 passed (22)
```

`npx playwright test tests/e2e/table.spec.js -g "first card only"` (exit 1)

```text
  -  1 [desktop-light] › tests/e2e/table.spec.js:428:1 › gallery totals cards show column help beside its label in the first card only, opening under the label
  -  2 [desktop-dark] › tests/e2e/table.spec.js:428:1 › gallery totals cards show column help beside its label in the first card only, opening under the label
  ✘  3 [mobile-light] › tests/e2e/table.spec.js:428:1 › gallery totals cards show column help beside its label in the first card only, opening under the label (6.0s)
  ✘  4 [mobile-dark] › tests/e2e/table.spec.js:428:1 › gallery totals cards show column help beside its label in the first card only, opening under the label (6.0s)
    Error: expect(locator).toBeVisible() failed
    Error: element(s) not found
[... 53 lines omitted ...]
  2 failed
    [mobile-light] › tests/e2e/table.spec.js:428:1 › gallery totals cards show column help beside its label in the first card only, opening under the label 
    [mobile-dark] › tests/e2e/table.spec.js:428:1 › gallery totals cards show column help beside its label in the first card only, opening under the label 
  2 skipped
```

### Green phase

`npx vitest run tests/unit/table.test.js` (exit 0)

```text
 Test Files  1 passed (1)
      Tests  22 passed (22)
```

`npx playwright test tests/e2e/table.spec.js tests/e2e/table-state.spec.js tests/e2e/ui-wireframes-table.spec.js tests/e2e/menu.spec.js` (exit 0)

```text
  90 skipped
  174 passed (1.6m)
```

Screenshots: [390 help open](after-r3/cards-390-help-open-mobile-light.png), [320 px 200% dark](after-r3/cards-320-text200-help-open-mobile-dark.png), [numeric sort focus](after-r3/numeric-sort-beside-focus-desktop-light.png).
Before: [cards-390-no-help.png](review-r3-human/cards-390-no-help.png) and [sort-beside-numeric-vs-text-1280-light.png](review-r3-agent/sort-beside-numeric-vs-text-1280-light.png).

### Round 3 supervised full check

`plan tasks supervise T0379 -- python scripts/devops.py check` (exit 0, run 20261224T092456-587997-b0323c, PID 588090)

```text
All 29 markdown files passed linting.
All checks passed!
10 files already formatted
======================== 68 passed in 75.90s (0:01:15) =========================
[... 5 lines omitted ...]
 Test Files  70 passed (70)
      Tests  2924 passed (2924)
[... 2189 lines omitted ...]
  150 skipped
  1810 passed (20.5m)
[... 4 lines omitted ...]
 Test Files  3 passed (3)
      Tests  7 passed (7)
[... 169 lines omitted ...]
gpellicciotta-support.webapp-0.7.0-pre.tgz
```

## Review round 4 rework
Fixes R4-01 to R4-04: short card label links reach `44px`, card labels wrap, column 0 help labels the first data card title, and the stale style guide rule is gone.

### Red phase
`npx vitest run tests/unit/table.test.js` (exit 1, before the fix; filtered with `grep`)

```text
     × labels the first data card title with column 0 help, never the total card 15ms
     × links the first data card title label when column 0 has a label link or help link 7ms
     × wraps card field labels and gives short card label links a full target 1ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/unit/table.test.js > table total row, header help or link, and Load more (T0379) > labels the first data card title with column 0 help, never the total card
AssertionError: expected false to be true // Object.is equality
 FAIL  tests/unit/table.test.js > table total row, header help or link, and Load more (T0379) > links the first data card title label when column 0 has a label link or help link
 FAIL  tests/unit/table.test.js > table total row, header help or link, and Load more (T0379) > wraps card field labels and gives short card label links a full target
AssertionError: expected '\n  display: inline-flex;\n  align-it…' to match /min-inline-size: var\(--target-min\)/
      Tests  3 failed | 22 passed (25)
```

`npx playwright test tests/e2e/table.spec.js -g "card labels give short links" --project mobile-light --reporter=line` (exit 1, before the fix)

```text
    Error: ID card link width

    expect(received).toBeGreaterThanOrEqual(expected)

    Expected: >= 44
    Received:    16
[... 12 lines omitted ...]
  1 failed
```

Same test with the target and column 0 fixes but without the wrap rules (exit 1), reproducing R4-02:

```text
    Error: expect(received).toEqual(expected) // deep equality
[... 4 lines omitted ...]
    +   Object {
    +     "element": "span.table__card-label-text",
    +     "escapes": "span.table__card-label-text",
    +     "overflow": "165 px",
    +     "section": "table",
    +     "text": "Response duration",
    +   },
    +   Object {
    +     "element": "a.table__card-label-text",
    +     "escapes": "a.table__card-label-text",
    +     "overflow": "21 px",
    +     "section": "table",
    +     "text": "Billable minutes",
    +   },
```

### Green phase
`npx vitest run tests/unit/table.test.js` (exit 0)

```text
 Test Files  1 passed (1)
      Tests  25 passed (25)
```

`npx playwright test tests/e2e/table.spec.js -g "card labels give short links" --reporter=line` (exit 0; desktop projects skip card mode)

```text
  2 skipped
  2 passed (2.8s)
```

`npx playwright test tests/e2e/table.spec.js tests/e2e/table-state.spec.js tests/e2e/ui-wireframes-table.spec.js tests/e2e/menu.spec.js --reporter=line` (exit 0), then ESLint on the changed files (exit 0)

```text
  92 skipped
  176 passed (1.7m)
ESLINT_OK
```

Screenshots: [390 light](after-r4/card-edges-390-light.png), [390 dark](after-r4/card-edges-390-dark.png), [320 px 200% spacing light](after-r4/card-edges-320-200-spacing-light.png), [dark](after-r4/card-edges-320-200-spacing-dark.png).
Before: [synthetic-card-edges-390-light.png](review-r4-agent/synthetic-card-edges-390-light.png) and [synthetic-card-numeric-wrap-320-200-spacing.png](review-r4-agent/synthetic-card-numeric-wrap-320-200-spacing.png).

### Round 4 supervised full check

`plan tasks supervise T0379 -- python scripts/devops.py check` (exit 0, run 20261224T100347-929633-f82465, PID 929675, at 2cf983a3)

```text
[... 2 lines omitted ...]
All 29 markdown files passed linting.
[... 2 lines omitted ...]
All checks passed!
[... 21 lines omitted ...]
============================== 68 passed in 0.82s ==============================
[... 5 lines omitted ...]
 Test Files  70 passed (70)
      Tests  2927 passed (2927)
[... 2193 lines omitted ...]
  152 skipped
  1812 passed (20.9m)
[... 5 lines omitted ...]
 Test Files  3 passed (3)
      Tests  7 passed (7)
[... 168 lines omitted ...]
gpellicciotta-support.webapp-0.7.0-pre.tgz
```

## Review round 5 rework
R5-01 opens column 0 card help right under its label; R5-02 keeps non-sortable data columns labeled, with card help.

### Red phase
`npx vitest run tests/unit/table.test.js 2>&1 | grep -E "✓|×|FAIL|Expected|Received|Tests|AssertionError" | head -30` (exit 0 from the pipeline; vitest failed)

```text
     × labels the first data card title with column 0 help, never the total card 22ms
     × keeps card labels and help on non-sortable data columns, apart from the Actions column 9ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/unit/table.test.js > table total row, header help or link, and Load more (T0379) > labels the first data card title with column 0 help, never the total card
AssertionError: expected undefined to be 'T0001' // Object.is equality
- Expected:
+ Received:
 FAIL  tests/unit/table.test.js > table total row, header help or link, and Load more (T0379) > keeps card labels and help on non-sortable data columns, apart from the Actions column
AssertionError: expected null to be '#' // Object.is equality
- Expected:
+ Received:
      Tests  2 failed | 24 passed (26)
```

`timeout 300 npx playwright test tests/e2e/table.spec.js -g "card labels give short|non-sortable data columns" --project mobile-light --reporter=line 2>&1 | grep -vE "^\s*$" | grep -E "✘|✓|passed|failed|Error|Expected|Received|expect\(|^\s+[-+] " | head -40` (exit 0 from the pipeline; Playwright failed)

```text
    Error: help gap under the label
    expect(received).toBeLessThanOrEqual(expected)
    Expected: <= 8
    Received:    32
      550 |     expect(order.gap, 'help gap under the label').toBeGreaterThanOrEqual(0);
    > 551 |     expect(order.gap, 'help gap under the label').toBeLessThanOrEqual(8);
      552 |     expect(order.titleBelow, 'title below the help').toBeGreaterThanOrEqual(0);
      553 |     expect(order.sequence).toEqual(['table__card-label', 'table__card-help', 'Alpha']);
    Error Context: test-results/table-card-labels-give-sho-41a4f-under-200-text-with-spacing-mobile-light/error-context.md
    Error: expect(locator).toHaveAttribute(expected) failed
    Expected: "#count-help"
    Error: element(s) not found
      - Expect "toHaveAttribute" locator('[data-non-sortable-table]').locator('tbody[data-table-body] tr').first().getByRole('link', { name: '#', exact: true }) with timeout 5000ms
      - waiting for locator('[data-non-sortable-table]').locator('tbody[data-table-body] tr').first().getByRole('link', { name: '#', exact: true })
    > 618 |     await expect(cards.first().getByRole('link', { name: '#', exact: true })).toHaveAttribute('href', '#count-help');
      620 |     await expect(noteHelp).toBeVisible();
    Error Context: test-results/table-non-sortable-data-co-b981a-overlapping-the-row-actions-mobile-light/error-context.md
  2 failed
```

### Green phase
`timeout 600 python scripts/devops.py tests 2>&1 | tail -8` (exit 0)

```text
> vitest run
 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0379-add-a-sticky-total-row-header-help-or
 Test Files  70 passed (70)
      Tests  2928 passed (2928)
   Start at  10:39:13
   Duration  4.24s (environment 37%, tests 33%, import 22%, transform 6%, worker 1%)
    Isolate  70 workers spawned · ~300ms startup each (spawn + environment, per file)
             at least ~1.61s faster with isolate: false — reuses workers across files instead of one per file
```

`timeout 600 npx playwright test tests/e2e/table.spec.js tests/e2e/table-state.spec.js tests/e2e/ui-wireframes-table.spec.js tests/e2e/menu.spec.js --reporter=line 2>&1 | tail -6` (exit 0)

```text
[269/272] [mobile-dark] › tests/e2e/ui-wireframes-table.spec.js:785:1 › switches to cards whenever the table would overflow its frame, including Cards below 40rem and 1440 px at 200% text
[270/272] [mobile-dark] › tests/e2e/ui-wireframes-table.spec.js:807:1 › keeps Started aligned with the row text in table mode below 48rem
[271/272] [mobile-dark] › tests/e2e/ui-wireframes-table.spec.js:850:1 › shows icon-button names in centered label tooltips with role=tooltip and steps account title aside while open
[272/272] [mobile-dark] › tests/e2e/ui-wireframes-table.spec.js:839:1 › keeps desktop toolbar selects native and enables wrapping selects in card mode
  94 skipped
  178 passed (1.6m)
```

`timeout 300 python scripts/devops.py lint 2>&1 | tail -6` (exit 0)

```text
Process ID: 1342113
10 files already formatted
Command: /home/dev/.local/state/fnm_multishells/3965222_1796990743253/bin/npm run lint
Process ID: 1342157
> @gpellicciotta/support.webapp@0.7.0-pre lint
> eslint .
```

Screenshots: [column 0 help 390 light](after-r5/card-col0-open-390-mobile-light.png), [dark](after-r5/card-col0-open-390-mobile-dark.png), [non-sortable 390 light](after-r5/nonsortable-card-390-mobile-light.png), [dark](after-r5/nonsortable-card-390-mobile-dark.png).
Before: [r5-card-col0-open-390-light.png](review-r5-agent/r5-card-col0-open-390-light.png) and [r5-nonsortable-card-390-light.png](review-r5-agent/r5-nonsortable-card-390-light.png).

### Round 5 supervised full check

`plan tasks supervise T0379 -- python scripts/devops.py check` (exit 0, run 20261224T104218-1347415-f64af4, PID 1347478, at 01a4d6a6)

```text
[... 2 lines omitted ...]
All 29 markdown files passed linting.
[... 2 lines omitted ...]
All checks passed!
[... 21 lines omitted ...]
============================== 68 passed in 0.67s ==============================
[... 5 lines omitted ...]
 Test Files  70 passed (70)
      Tests  2928 passed (2928)
[... 2197 lines omitted ...]
  154 skipped
  1814 passed (20.7m)
[... 5 lines omitted ...]
 Test Files  3 passed (3)
      Tests  7 passed (7)
[... 168 lines omitted ...]
gpellicciotta-support.webapp-0.7.0-pre.tgz
```

## Review round 6 rework
R6-01 keeps non-sortable data columns in CSV export by reusing `isActionsColumn()` in `formatTableCsv()`.

### Red phase
`npx vitest run tests/unit/table.test.js -t "non-sortable data columns in CSV" 2>&1 | tail -20` (vitest failed; output tail)

```text
+ iris
+ birch
 ❯ tests/unit/table.test.js:148:21
    148|         expect(csv).toBe('#,Name,Note\r\n1,iris,"first, best"\r\n2,bir…
 Test Files  1 failed (1)
      Tests  1 failed | 26 skipped (27)
```

### Green phase
`npx vitest run tests/unit/table.test.js` passed 27 of 27; `python scripts/devops.py tests` passed 2929 of 2929; ESLint on the two changed files was clean.
`npx playwright test tests/e2e/ui-wireframes-table.spec.js` passed 82, with 82 skipped.

### Round 6 supervised full checks
The first run (20261224T111729-1652915-a3ca17, PID 1652956) exited failed on one test only.
`admin-system-events.spec.js:25` on mobile-light logged an aborted `looks/neutral/icons.svg` request; 1813 passed, 154 skipped.
`npx playwright test tests/e2e/admin-system-events.spec.js:25 --project=mobile-light --repeat-each=10` passed 10 of 10, so we treat it as a flake.

`plan tasks supervise T0379 -- python scripts/devops.py check` (exit 0, run 20261224T113916-1991107-6dbd08, PID 1991292, at 11850f15)

```text
[... 2 lines omitted ...]
All 29 markdown files passed linting.
[... 2 lines omitted ...]
All checks passed!
[... 21 lines omitted ...]
============================== 68 passed in 0.67s ==============================
[... 5 lines omitted ...]
 Test Files  70 passed (70)
      Tests  2929 passed (2929)
[... 2197 lines omitted ...]
  154 skipped
  1814 passed (20.7m)
[... 5 lines omitted ...]
 Test Files  3 passed (3)
      Tests  7 passed (7)
[... 161 lines omitted ...]
npm notice filename: gpellicciotta-support.webapp-0.7.0-pre.tgz
[... 6 lines omitted ...]
gpellicciotta-support.webapp-0.7.0-pre.tgz
```
