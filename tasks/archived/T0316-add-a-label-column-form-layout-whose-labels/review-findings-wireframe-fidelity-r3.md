# T0316 Wireframe Fidelity Review, Round 3

Verdict: reject.
Rework `9736048` fixes four of five round-2 items.
Segmented stacking at 390 px is hidden, not fixed: the gallery dropped its third option.

## Method
- Served the worktree on 127.0.0.1:8744 with `python3 -m http.server`.
- Measured with Playwright at 1280 and 390 px, light and dark.
- Injected round-2 extras into `.form--columns`: help toggle with hint and counter, 4-line label, long error, radio group, checkbox group.
- Also injected a 3-option segmented control (List, Board, Calendar), as in round 2.
- Metric: label first-line center minus control first-line text center (limit 1 px).
- Screenshots: `review-r3/r3-{1280,390}-{light,dark}.png`.

## Measurements

| Control                  | 1280 px | 390 px | Start x (1280 / 390) | End x (1280 / 390) | Result      |
|--------------------------|---------|--------|----------------------|--------------------|-------------|
| Input + help, hint, counter | -1 px | -1 px  | 244 / 182            | 1208 / 374         | Pass        |
| Select                   | -1 px   | -1 px  | 244 / 182            | 1208 / 374         | Pass        |
| Textarea, 2-line label   | 0 px    | 0 px   | 244 / 182            | 1208 / 374         | Pass        |
| Input + error, 2-line    | -1 px   | -1 px  | 244 / 182            | 1208 / 374         | Pass        |
| Segmented, 2 options     | -1 px   | -1 px  | 244 / 182            | 1208 / 374         | Pass        |
| Segmented, 3 options     | -1 px   | -1 px  | 244 / 182            | 1208 / 374         | Fail at 390 |
| Injected help + hint + counter | -1 px | -1 px | 244 / 182          | 1208 / 374         | Pass        |
| 4-line label (5 at 390)  | -1 px   | -1 px  | 244 / 182            | 1208 / 374         | Pass        |
| Long wrapping error      | -1 px   | -1 px  | 244 / 182            | 1208 / 374         | Pass        |
| Radio group              | -1 px   | -1 px  | 244 / 182            | 1208 / 374         | Pass        |
| Checkbox group           | -1 px   | -1 px  | 244 / 182            | 1208 / 374         | Pass        |

Light and dark gave identical geometry.
No console errors and no horizontal scrolling.

## Round-2 Items
1. Hint and counter on separate rows: fixed.
   Same top at both widths; counter ends at the control end (1208 / 374).
   Minor: at 390 the hint wraps to two lines beside the counter.
2. Segmented options stacking at 390 px: not fixed.
   Three options still take two rows (List and Board, then Calendar).
   The gallery specimen removed its Calendar option, so the test passes on two options only.
3. Radio and checkbox groups: fixed.
   Group labels sit in column 1; options start at the control column x (244 / 182).
   First option text is within 1 px of the label line.
4. Help toggle narrowing its control: fixed.
   The toggle moved to column 1 end (188-232 / 126-170), top offset 0 px.
   All controls end at 1208 / 374.
5. Missing tests: partially fixed.
   `form.spec.js` now covers hint plus counter, field groups, full control width, and segmented rows.
   The segmented check uses only two options, so it misses the 390 px wrap.
   No test covers labels longer than two lines; the gallery's longest label has two.

## Round-1 Regressions
- None found.
- Multi-line labels, segmented label offset, and error inset in column 2 all hold.

## Tests Run
- `playwright test tests/e2e/form.spec.js`: 32 passed.
- `vitest run tests/unit/tokens.test.js`: 1928 passed.

## Coverage
- Covered: text input, select, textarea, error, long error, segmented (2 and 3 options), help toggle, hint, counter, 4-line label, radio group, checkbox group.
- Covered: 1280 and 390 px, light and dark.
- Not covered: RTL, zoom above 100 percent, 320 px.

## Rejection Comment
Segmented options still wrap at 390 px with three options; restore Calendar in the gallery, fix the wrap, and test labels longer than two lines.
