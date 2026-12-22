# T0316 Wireframe Fidelity Review, Round 7

Verdict: approve.
Rework `c6af250` fixes both round-6 human points without regressions.

## Method
- Served the worktree `src/` on 127.0.0.1:8773 with `python3 -m http.server`.
- Measured with Playwright at 1280, 390, 360, and 320 px, light and dark.
- Label text end comes from a DOM Range over the label text, not the label box.
- Screenshots: `review-r7/r7-{1280,390,360,320}-{light,dark}.png`.

## Human Point 1: Open Help in Column Form
- The Title field renders with help open on load: `aria-expanded="true"`, help not hidden.
- The help box is visible at every width and theme without interaction.
- Help spans the control column: 244–1208, 182–374, 152–344, 124–304.
- Gaps: control to help 4 px, help to hint/counter row 4 px.

## Human Point 2: Stacked Form Toggle After Label
- Toggle box starts 12 px after the label text end (`--space-3`, the field column gap).
- Visible glyph starts 24 px after the text end; the 44 px target adds 12 px inset.
- Glyph center sits 0 px from the label line center.
- Identical at all widths and themes; the toggle no longer reaches the field end.
- Help still opens below the label, starting at the control start x.

## Column Form Toggle Placement
- Unchanged: the toggle ends at the label column end, 12 px before the control.
- Vertical offset from the label line: 1 px.

## Round-6 Re-measurement
- Label vs control first line: -1 to 0 px for all 7 fields.
- Message gaps: every gap is 4 px.
- Control start x: 244 / 182 / 152 / 124; end x: 1208 / 374 / 344 / 304.
- Segmented insets (List / Board / Calendar):
  - 1280: 147.5 / 140.5 / 131.5 px.
  - 390 and 360: 18.8 / 11.8 / 2.8 px.
  - 320: 16.8 / 9.8 / 0.8 px.
- No option wraps or clips (`scrollWidth <= clientWidth`).
- No console errors, failed requests, or horizontal scrolling.

## Findings
1. Advisory: the visible text-to-glyph gap is 24 px, because of the 44 px touch target.
   It reads as next to the label; a negative inline margin could tighten it if wanted.
2. Advisory: the new e2e test allows a 0–24 px box gap; it does not check the glyph or 360 px.
3. Carried over from round 6, still open: segmented `--text-xs` undocumented, "Calendar" inset 0.8 px at 320.

## Tests Run
- `npx playwright test tests/e2e/form.spec.js`: 40 passed.
- `npx vitest run tests/unit/form.test.js tests/unit/tokens.test.js`: 1940 passed.

## Coverage
- Covered: gallery Form and Column form sections, 1280, 390, 360, 320 px, light and dark.
- Covered: stacked toggle click opening help.
- Not re-run this round: injected 1-, 3-, 7-line label matrix from round 6; the CSS for those rows is unchanged.
- Not covered: RTL, 200 percent zoom, WCAG 1.4.12 text spacing, 1440 px.
