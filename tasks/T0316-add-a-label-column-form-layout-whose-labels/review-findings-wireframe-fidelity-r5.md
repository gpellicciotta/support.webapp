# T0316 Wireframe Fidelity Review, Round 5

Verdict: reject.
Rework `cbbaf93` fixes the round-4 gap for one or two message rows and equalizes segmented widths.
A field with help, hint, and error still detaches its error below a tall label.

## Method
- Served the worktree `src/` on 127.0.0.1:8761 with `python3 -m http.server`.
- Measured with Playwright at 1280, 390, and 320 px, light and dark.
- Injected extras into `.form--columns`:
  - `x-help`: help toggle with open help, hint, and counter.
  - `x-7line`: 7-line label with hint.
  - `x-7err`: 7-line label with a long error.
  - `x-7help`: tall label with open help, hint, counter, and error.
  - Radio group, checkbox group, and 3-option segmented control.
- Also tested open help plus error, without hint, under "Reference code".
- Metric: label first-line center minus control first-line center (limit 1 px).
- Gap metric: message top minus control bottom (field gap is 16 px).
- Screenshots: `review-r5/r5-{1280,390,320}-{light,dark}.png`, `seg-*.png`, `he-*.png`.

## Measurements

| Field                         | Offset    | Start x (1280 / 390 / 320) | End x (1280 / 390 / 320) | First message gap | Result              |
|-------------------------------|-----------|----------------------------|--------------------------|-------------------|---------------------|
| Title: help, hint, counter    | -1 px     | 244 / 182 / 124            | 1208 / 374 / 304         | 4 px              | Pass                |
| Priority select               | -1 px     | 244 / 182 / 124            | 1208 / 374 / 304         | none              | Pass                |
| Textarea, 2-line label        | 0 px      | 244 / 182 / 124            | 1208 / 374 / 304         | none              | Pass                |
| Email, 3-line label, error    | -1 px     | 244 / 182 / 124            | 1208 / 374 / 304         | 4 px              | Pass (was 41 px)    |
| View segmented, 3 options     | -1 px     | 244 / 182 / 124            | 1208 / 374 / 304         | none              | Fail: Calendar text |
| Visibility, Alerts groups     | -1 px     | 244 / 182 / 124            | 1208 / 374 / 304         | none              | Pass                |
| x-help: open help, hint       | -1 px     | 244 / 182 / 124            | 1208 / 374 / 304         | 4 px              | Pass                |
| x-7line: hint                 | -1 px     | 244 / 182 / 124            | 1208 / 374 / 304         | 4 px              | Pass                |
| x-7err: long error            | -1 px     | 244 / 182 / 124            | 1208 / 374 / 304         | 4 px              | Pass                |
| x-7help: help, hint, error    | -1 px     | 244 / 182 / 124            | 1208 / 374 / 304         | 4 px              | Fail: error gap     |
| Open help + error, no hint    | n/a       | n/a                        | n/a                      | 4 px, then 4 px   | Pass                |
| Injected radio, checkbox      | -1 px     | 244 / 182 / 124            | 1208 / 374 / 304         | none              | Pass                |
| Injected segmented, 3 options | -1 px     | 244 / 182 / 124            | 1208 / 374 / 304         | none              | Pass                |

- Light and dark gave identical geometry.
- Field gaps are 16 px everywhere.
- No console errors, failed requests, or horizontal scrolling at any width.
- Hint and counter share one top in every field; counters sit after hints.
- Help toggles end before the control column with a 0 px top offset.
- Segmented options: 1 row at every width, equal widths (316 / 58.7 / 54.7 px).

## Findings
1. Major: error detached when help, hint, and error are all shown.
   In `x-7help`, the error starts 144 px below the hint at 1280 and 390.
   At 320 it starts about 460 px below the hint.
   The three-row rule (`auto auto 1fr`) covers only two message rows.
   With help, hint row, and error, the 1fr track lands on the hint row.
   The tall label then stretches that row and pushes the error down.
   An invalid field with open help is a normal state.
   Fix: put the 1fr track after the last message row, for any message count.
   For example, give the label `grid-row: 1 / -1` with a trailing `1fr` row.
   The e2e test checks only the first message, so it misses this.
   Add a specimen or test that checks each message follows the previous one.
2. Major: "Calendar" overflows its segmented option.
   Equal `flex: 1 1 0` widths are narrower than "Calendar" at small widths.
   At 390 its text sits 0.7 px past each option edge, with 0 px padding left.
   At 320 it overflows 2.7 px per side; `scrollWidth > clientWidth`.
   The selected List text has 0 px clear inset inside its padding too.
   390 is a supported width, so this breaks "never clip text".
   Fix: let options wrap to equal rows, or use `minmax(min-content, 1fr)` columns.
3. Minor: the segmented option font drops to `--text-sm`.
   That deviates from the base segmented component without a guide entry.
   Document it in the visual style guide, or drop it once finding 2 is fixed.
4. Minor, 320 px only: "Reference code" still breaks mid-word ("Refer" / "ence").
   320 is below the 360 px minimum, so this does not block alone.

## Round-4 Items
1. Error under a 3-line label: fixed for one message row; 4 px at all widths.
   Still open for three message rows; see finding 1.
2. Unequal segmented widths: fixed; widths are equal.
3. Selected option padding at 390: not fixed; still 4 px, text at the edge.
4. "Reference code" mid-word break at 320: not fixed.
   Calendar no longer wraps to row 2 at 320, but it now overflows.

## Earlier Regressions
- None in alignment: offsets stay within 1 px, start and end x hold.
- Help toggle placement, hint-counter row, error inset, and group columns hold.
- New regression: Calendar overflow from equal widths, finding 2.

## Tests Run
- `npx playwright test tests/e2e/form.spec.js`: 32 passed.
- `npx vitest run tests/unit/form.test.js tests/unit/tokens.test.js`: 1940 passed.
- A new e2e assertion checks the first hint or error is within `--space-1` of the control.
  It does not check later messages, nor text overflow beyond an option box.

## Coverage
- Covered: input, select, textarea, error, long error, 2-, 3-, and 7-line labels.
- Covered: help toggle with open help, hint, counter, and help plus error.
- Covered: 3-option segmented (gallery and injected), radio and checkbox groups.
- Covered: 1280, 390, and 320 px, light and dark.
- Not covered: RTL, 200 percent zoom, WCAG 1.4.12 text spacing, 1440 px.

## Rejection Comment
Error detaches below tall labels when help, hint, and error all show; "Calendar" overflows its segmented option at 390. Test every message gap.
