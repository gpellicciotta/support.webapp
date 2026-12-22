# T0316 Wireframe Fidelity Review, Round 2

Verdict: reject.
Rework `8027a94` fixes three of six round-1 items; three remain open.

## Method
- Served the worktree on 127.0.0.1:8743 with `python3 -m http.server`.
- Measured with Playwright at 1280 and 390 px, light and dark.
- Injected round-1 extras into `.form--columns`: help toggle with hint and counter, long label, long error, radio group, checkbox group.
- Metric: label first-line center minus control first-line text center.
- Screenshots: `review-r2/r2-{1280,390}-{light,dark}.png`.

## Measurements

| Control                 | 1280 px | 390 px | Control x (1280 / 390) | Result |
|-------------------------|---------|--------|------------------------|--------|
| Input + help toggle     | -1 px   | -1 px  | 244 / 182              | Pass   |
| Select                  | -1 px   | -1 px  | 244 / 182              | Pass   |
| Textarea, 2-line label  | 0 px    | 0 px   | 244 / 182              | Pass   |
| Input + error, 2-line   | -1 px   | -1 px  | 244 / 182              | Pass   |
| Segmented               | -1 px   | -1 px  | 244 / 182              | Pass   |
| Help + hint + counter   | -1 px   | -1 px  | 244 / 182              | Pass   |
| 4-line label            | -1 px   | -1 px  | 244 / 182              | Pass   |
| Long wrapping error     | -1 px   | -1 px  | 244 / 182              | Pass   |
| Radio group             | -38 px  | -38 px | 88 / 32                | Fail   |
| Checkbox group          | -38 px  | -38 px | 88 / 32                | Fail   |

Light and dark gave identical geometry.

## Round-1 Items
1. Help toggle stretching: fixed.
   It sits in column 3, top-aligned with the control (0 px offset).
2. Multi-line label misalignment: fixed.
   `align-items: start` keeps 2- and 4-line labels within 1 px.
3. Segmented label 5 px high: fixed, now -1 px.
   Options stacking at 390 px: not fixed; three rows remain.
4. Hint and counter on one row: not fixed.
   At 1280 the counter sits 25 px below the hint; at 390, 46 px.
   Both are forced into column 2, so they stack.
5. Radio and checkbox groups: not fixed.
   Legends stay above the options; options start at the form edge.
6. Tests: partially fixed.
   `form.spec.js` now checks segmented alignment and help toggle placement.
   No test covers hint plus counter, long wrapped labels beyond two lines, or field groups.

## New Deviation
- A help toggle narrows its control.
  Control end x is 1152 vs 1208 at 1280, and 302 vs 358 at 390.
  Right edges are no longer flush across rows.

## Coverage
- Covered: text input, select, textarea, error, segmented, help toggle, hint, counter, long label, long error, radio group, checkbox group.
- Covered: 1280 and 390 px, light and dark.
- Not covered: RTL, zoom above 100 percent.

## Rejection Comment
Hint and counter still stack, segmented options stack at 390, and radio/checkbox groups lack columns. Fix these and add tests for them.
