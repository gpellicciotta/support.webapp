## Technical Specifications
This is an owner request from 2026-12-13, after the review of the hiscores web app, which uses the bright look.

### Cause
- `icon-help` is a core icon, so every look draws it.
- The neutral and warm looks, and the look template, draw a question mark in a circle.
- The bright look draws the Feather `help-circle` icon without its circle, so only a small question mark is left.
- No decision or document gives a reason for that.

### Change
- Replace the symbol in `src/looks/bright/icons.svg` with the drawing of the neutral look, so Help looks the same in every app:

  ```xml
  <symbol id="icon-help" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="9"/>
    <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.2M12 16.5h.01"/>
  </symbol>
  ```

- Check the other users of the glyph in the bright look: the help toggle of a field and the empty state of the help page.
- After the release, hiscores can drop its local copy of the glyph (hiscores T0446). Meteo also uses the bright glyph and changes when it upgrades.

### Declared Files
- `src/looks/bright/icons.svg`
- `tests/unit/icon.test.js`

### Tests
- Unit: `icon.test.js` checks that `icon-help` holds a circle in every look.
- Integration: none (one static glyph; the existing gallery tests load every sprite)

Completion check: npx vitest run tests/unit/icon.test.js
Size estimate: 2 files, 20 lines
