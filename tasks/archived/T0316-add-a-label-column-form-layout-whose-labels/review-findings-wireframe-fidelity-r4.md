# T0316 Wireframe Fidelity Review, Round 4

Verdict: reject.
Rework `e5f3938` fixes both round-3 items.
The new 3-line gallery label exposes a detached error line, 41 px below its control.

## Method
- Served the worktree `src/` on 127.0.0.1:8745 with `python3 -m http.server`.
- Measured with Playwright at 1280, 390, and 320 px, light and dark.
- Confirmed the gallery specimen has List, Board, and Calendar.
- Injected round-3 extras into `.form--columns`: help toggle with hint and counter, long label, long error.
- Also injected a radio group, a checkbox group, and a 3-option segmented control.
- Metric: label first-line center minus control first-line text center (limit 1 px).
- Screenshots: `review-r4/r4-{1280,390,320}-{light,dark}.png`.

## Measurements

| Control                        | Offset | Start x (1280 / 390 / 320) | End x (1280 / 390 / 320) | Result             |
|--------------------------------|--------|----------------------------|--------------------------|--------------------|
| Input + help, hint, counter    | -1 px  | 244 / 182 / 124            | 1208 / 374 / 304         | Pass               |
| Select                         | -1 px  | 244 / 182 / 124            | 1208 / 374 / 304         | Pass               |
| Textarea, 2-line label         | 0 px   | 244 / 182 / 124            | 1208 / 374 / 304         | Pass               |
| Input + error, 3-line label    | -1 px  | 244 / 182 / 124            | 1208 / 374 / 304         | Fail: error gap    |
| Gallery segmented, 3 options   | -1 px  | 244 / 182 / 124            | 1208 / 374 / 304         | Pass (1 row at 390) |
| Gallery radio group            | -1 px  | 244 / 182 / 124            | 1208 / 374 / 304         | Pass               |
| Gallery checkbox group         | -1 px  | 244 / 182 / 124            | 1208 / 374 / 304         | Pass               |
| Injected help + hint + counter | -1 px  | 244 / 182 / 124            | 1208 / 374 / 304         | Pass               |
| Injected 7-line label          | -1 px  | 244 / 182 / 124            | 1208 / 374 / 304         | Pass               |
| Injected long error            | -1 px  | 244 / 182 / 124            | 1208 / 374 / 304         | Pass               |
| Injected radio / checkbox      | -1 px  | 244 / 182 / 124            | 1208 / 374 / 304         | Pass               |
| Injected segmented, 3 options  | -1 px  | 244 / 182 / 124            | 1208 / 374 / 304         | Pass at 390        |

- Light and dark gave identical geometry.
- No console errors, failed requests, or horizontal scrolling at any width.
- Segmented option rows: 1 at 1280 and 390; 2 at 320.
- Segmented option widths: 296 / 312 / 332 at 1280; 44 / 52 / 72 at 390.
- Segmented options are 44 px tall; none clip.
- Hint and counter share one top at every width; counters end at the control end.
- Help toggles sit at the end of column 1 with a 0 px top offset.
- Group options start at the control column x.

## Findings
1. Major: error line detached from its control.
   The error sits in grid row 2, below the label's last line.
   With the 3-line email label, the error starts 41 px below the control (113 px at 320).
   Hints sit 4 px below; sibling fields sit 16 px apart.
   This breaks "spacing inside an item smaller than between siblings".
   Fix: let the label span all rows, such as `grid-row: 1 / span 9`, so row 2 starts after the control.
   Add a test that the hint and error start near the control bottom when the label is taller.
2. Minor: segmented options have unequal widths.
   `flex: 1 1 auto` sizes options by text, so widths differ.
   Earlier rounds used equal `1fr` columns; equal widths match the base segmented component.
3. Minor: at 390 the selected List option has about 4 px inline padding.
   Its text nearly touches the focus ring.
4. Minor, 320 px only: "Reference code" breaks mid-word ("Refer" / "ence").
   The help toggle leaves too little label width; `overflow-wrap: break-word` splits it.
   Also, three segmented options wrap to 2 rows at 320, with Calendar alone on row 2.
   320 is below the 360 px supported minimum, so neither blocks alone.

## Round-3 Items
1. Segmented stacking at 390 px: fixed.
   The gallery restores Calendar; all three options share one row at 390.
2. Labels longer than two lines: fixed.
   The email label has 3 lines; the test asserts at least one label with 3 or more lines.
   The test runs in the `mobile-light` and `mobile-dark` projects at 390 px.
   It asserts all segmented options share one top, so it covers 3 options at 390.

## Earlier Regressions
- None found.
- Multi-line label offsets, segmented label padding, error and hint inset in column 2 hold.
- Help toggle placement, hint-counter row, group columns, and full control widths hold.

## Tests Run
- `npx playwright test tests/e2e/form.spec.js`: 32 passed.
- `npx vitest run tests/unit/form.test.js tests/unit/tokens.test.js`: 1940 passed.

## Coverage
- Covered: text input, select, textarea, error, long error, 3-line and 7-line labels.
- Covered: 3-option segmented (gallery and injected), help toggle, hint, counter, radio and checkbox groups.
- Covered: 1280, 390, and 320 px, light and dark.
- Not covered: RTL, 200 percent zoom, WCAG 1.4.12 text spacing, 1440 px.

## Rejection Comment
Errors and hints under a multi-line label start 41 px below their control; let the label span rows and test the gap.
