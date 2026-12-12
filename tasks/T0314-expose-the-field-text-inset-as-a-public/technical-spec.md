## Technical Specifications

### Background
`src/css/components/field.css` sets `--_field-text-inset: calc(var(--space-3) + var(--border-width))` on `.field`.
It insets `.field > :is(.field__hint, .field__counter, .field__status, .field__error)` by that amount.
The guide already states: "Hint, counter, status, and error lines align their text start with the text inside their control."

Apps that place a control and its message in their own wrapper lose the inset.
On 2026-12-12 todos.webapp found a food unit error 13 px left of its field text, because the unit inputs sit in a grid cell, not a `.field`.
The fix had to copy the formula, because naming.md lets only `field.css` use `--_field-*` private tokens.

### Change
- Add a contract token, owner `base`, for the inline inset of text inside field controls.
  Pick its name by `docs/specs/naming.md`; a candidate is `--field-text-inset`.
  Value: `calc(var(--space-3) + var(--border-width))`, the current private value.
- Record it in `src/contract.json` with its category and group, as ADR-0001 requires.
- Make `.field` set `--_field-text-inset` from the new token, so existing overrides (checkbox, switch, button) keep working.
- Make field controls' inline padding use the same token, so control text and message text cannot drift apart.
- Add to `docs/specs/visual-style-guide.md`, under Fields and forms:
  - A message line outside `.field` takes `padding-inline: var({{token}})` to align with the control text.
  - End-aligned numeric controls use the same inset on the end side.

### Declared Files
- src/css/components/field.css
- src/css/base.css
- src/contract.json
- docs/specs/visual-style-guide.md
- src/demo/visual-style-gallery.html
- tests/e2e/field.spec.js

Use the actual base token file if it is not `src/css/base.css`, and log the path.

### Tests
- Unit: the contract test finds the new token in contract.json and in base, in both themes where required.
- Integration: a gallery specimen shows an error line outside `.field` with the token; at 390 and 1440 px its text start is within 1 px of the control text start (text range box).

Completion check: `npm run lint`, `npm test`, and `npx playwright test tests/e2e/field.spec.js` pass.

Size estimate: 6 files, 90 lines
