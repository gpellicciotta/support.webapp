# T0316 Wireframe Fidelity Review, Round 1

Verdict: reject.
The shipped specimen mostly aligns, but common field parts break the layout.

## Design Reference
- No wireframe exists in the task folder or `docs/`.
- We used the technical spec and todos.webapp `.editor-columns` as the reference.

## Method
- Served the worktree on 127.0.0.1:8731 with `python3 -m http.server`.
- Measured with Playwright at 1280 and 390 px, light and dark.
- Compared each label's first line box with the control's first text line.
- Injected extra fields into the column form: help toggle, hint, counter, radio group, long label, long error.
- Screenshots: `review-r1/impl-*.png` and `review-r1/extra-*.png`.

## Measurements (label text center minus control text center)

| Control         | 1280 px | 390 px | Result                   |
|-----------------|---------|--------|--------------------------|
| Text input      | -1 px   | -1 px  | Pass, at tolerance       |
| Select          | -1 px   | -1 px  | Pass, at tolerance       |
| Textarea        | 0 px    | 0 px   | Pass                     |
| Input + error   | -1 px   | -1 px  | Pass                     |
| Segmented       | -5 px   | -5 px  | Fail                     |
| Two-line label  | ~-6 px  | n/a    | Fail, control centered   |
| Three-line label| n/a     | ~-17 px| Fail, control centered   |

Light and dark gave identical geometry.
Controls share one x: 244 px at 1280, 182 px at 390.
Label and value sit on one horizontal line for single-line controls.

## Deviations, by Visibility
1. Help toggle breaks the row.
   `:not(.field__label)` sends it to column 2 at full width.
   The control drops to row 2, so the label no longer sits beside it.
2. Multi-line labels misalign.
   The row inherits `align-items: center`, so the control centers on a tall label.
   At 390 px the label's first line sits about 17 px above the control text.
3. Segmented control label sits 5 px high.
   The label pad ignores the segmented shell padding.
   At 390 px the 192 px column also stacks the options vertically.
4. Hint and counter no longer share a row.
   The counter falls below the hint, unlike the stacked field.
5. Radio and checkbox `field-group` fieldsets get no column layout.
   The spec omits them, but the task goal implies every control type.
6. Tests cover only the gallery specimen.
   No case covers help toggles, wrapped labels, or counters.

## Coverage
- Covered: text input, select, textarea, error, segmented, help toggle, hint, counter, radio group, long label, long error.
- Covered: 1280 and 390 px, light and dark.
- Not covered: checkbox group alone, RTL, zoom above 100 percent.

## Rejection Comment
Help toggle and multi-line labels break the columns; segmented label sits 5 px high. Align controls to start and cover these parts with tests.
