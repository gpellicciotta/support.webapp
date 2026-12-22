# T0316 Wireframe Fidelity Review, Round 6

Verdict: approve, with minor follow-ups for the human reviewer.
Rework `cf83318` fixes both round-5 majors.
Every message gap is 4 px, and no segmented text clips at 390, 360, or 320.

## Method
- Served the worktree `src/` on 127.0.0.1:8763 with `python3 -m http.server`.
- Measured with Playwright at 1280, 390, 360, and 320 px, light and dark.
- Injected 18 fields into `.form--columns`: 1-, 3-, and 7-line labels, each with six message sets.
  - Sets: hint; error; help+error; hint+error; help+hint+error; hint+counter+error.
- Injected a 3-option segmented control: Agenda, Timeline, Calendar.
- Also probed status combinations under a 7-line label.
- Offset: label first-line center minus control first-line center (limit 1 px).
- Gaps: control bottom to first message, then each message to the next (limit about 4 px).
- Clipping: `scrollWidth <= clientWidth` and text inset per segmented option.
- Screenshots: `review-r6/r6-{1280,390,320}-{light,dark}.png`.

## Measurements

| Field set                       | Offset      | Start x (1280 / 390 / 360 / 320) | End x (1280 / 390 / 360 / 320) | Gaps         | Result |
|---------------------------------|-------------|----------------------------------|--------------------------------|--------------|--------|
| Gallery fields (7)              | -1 to 0 px  | 244 / 182 / 152 / 124            | 1208 / 374 / 344 / 304         | 4 px         | Pass   |
| 1-, 3-, 7-line: hint            | -1 px       | 244 / 182 / 152 / 124            | 1208 / 374 / 344 / 304         | 4            | Pass   |
| 1-, 3-, 7-line: error           | -1 px       | same                             | same                           | 4            | Pass   |
| 1-, 3-, 7-line: help+error      | -1 px       | same                             | same                           | 4, 4         | Pass   |
| 1-, 3-, 7-line: hint+error      | -1 px       | same                             | same                           | 4, 4         | Pass   |
| 1-, 3-, 7-line: help+hint+error | -1 px       | same                             | same                           | 4, 4, 4      | Pass   |
| 1-, 3-, 7-line: hint+counter+error | -1 px    | same                             | same                           | 4, 4         | Pass   |
| Segmented, gallery and injected | -0.5 px     | same                             | same                           | none         | Pass   |

- Light and dark geometry is identical at every width.
- Field gaps are 16 px everywhere.
- No console errors, failed requests, or horizontal scrolling.

Segmented options, all on one row with equal widths:

| Width | Option width | Calendar inset | Timeline inset | scrollWidth vs clientWidth |
|-------|--------------|----------------|----------------|----------------------------|
| 1280  | 316 px       | 131.5 px       | 132 px         | equal                      |
| 390   | 58.7 px      | 2.8 px         | 3.3 px         | equal                      |
| 360   | 58.7 px      | 2.8 px         | 3.3 px         | equal                      |
| 320   | 54.7 px      | 0.8 px         | 1.3 px         | equal                      |

## Findings
1. Minor: segmented option font is now `--text-xs` (12 px), down from `--text-sm`.
   The base component keeps its size; the guide documents neither change.
   Round 5 asked to document or drop it; this round shrank it further.
   Document the column-form variant in the visual style guide, or let options wrap instead.
2. Minor: "Calendar" keeps only 2.8 px clear on each side at 390 and 360.
   At 320 it keeps 0.8 px. Nothing clips, but the text nearly touches the option edge.
3. Advisory: the row fix enumerates message combinations instead of spanning `1 / -1`.
   Status with error under a tall label still detaches: help+status+error gap 143 px, hint+status+error 159 px.
   `field.js` hides the status whenever it shows an error, so the API never renders these.
   Only hand-written markup can reach them; a `1 / -1` span would remove the risk.
4. Minor, 320 px only: "Reference code" still breaks mid-word, below the 360 px minimum.

## Round-5 Items
1. Error detached with help, hint, and error: fixed; 4, 4, 4 px under 1-, 3-, and 7-line labels.
2. "Calendar" overflow at 390 and 320: fixed; no clipping at 390, 360, or 320.
3. Undocumented segmented font: not fixed; worsened to `--text-xs`, see finding 1.
4. Selected option padding: List has 18.8 px clear at 390; padding stays `--space-1`.

## Earlier Regressions
- None. Offsets stay within 1 px; start and end x hold at every width.
- Help toggle placement, hint-counter row, error inset, and group columns hold.

## Tests Run
- `npx playwright test tests/e2e/form.spec.js`: 36 passed (1440 and 390, light and dark).
- `npx vitest run tests/unit/form.test.js tests/unit/tokens.test.js`: 1940 passed.
- Test coverage of the round-5 gaps:
  - The layout test checks every consecutive message gap of each gallery field.
  - A new test injects help, hint, and error under a tall label and checks each gap.
  - Segmented text must sit 2 px inside its option at 1440 and 390.
  - Not covered: hint+counter+error, 360 px, and a `scrollWidth` check.

## Coverage
- Covered: 1-, 3-, and 7-line labels with all six requested message sets.
- Covered: status combinations, gallery and injected 3-option segmented controls.
- Covered: 1280, 390, 360, and 320 px, light and dark.
- Not covered: RTL, 200 percent zoom, WCAG 1.4.12 text spacing, 1440 px manual measurement.
