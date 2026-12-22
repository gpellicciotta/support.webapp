## Walkthrough & Validation

### Key Changes
- `attachTooltip` and `createTooltip` take a `gap` option; tooltips stay flush below by default.
- The field help preview opens 4 px below its button, clear of its hover surface (PM2).
- The help button names the preview in `aria-describedby` only while help is collapsed (PM3).
- The guide's Tooltip section records the mouse-only exception with `**[Decided]**` and `**[Why]**` (PM4).
- Browser tests assert placement, viewport fit, the description, and touch taps on all three specimens (PM5).

### Red Phase: Unit Tests
Command: `npx vitest run tests/unit/field.test.js tests/unit/tooltip.test.js`. Exit code: 1.

```text
   × anchors the tooltip flush below its trigger by default, or a given gap below it 9ms
     × anchors the help preview a 4 px gap below the help button 17ms
     × drops the help preview from the button description while inline help is expanded 8ms
     × keeps an authored button description and leaves out the preview when help starts expanded 10ms
 FAIL  tests/unit/field.test.js > attachField > anchors the help preview a 4 px gap below the help button
AssertionError: expected '64px' to be '68px' // Object.is equality
 FAIL  tests/unit/field.test.js > attachField > drops the help preview from the button description while inline help is expanded
AssertionError: expected true to be false // Object.is equality
 FAIL  tests/unit/field.test.js > attachField > keeps an authored button description and leaves out the preview when help starts expanded
AssertionError: expected [ 'name-hint', 'tooltip-1' ] to deeply equal [ 'name-hint' ]
 FAIL  tests/unit/tooltip.test.js > anchors the tooltip flush below its trigger by default, or a given gap below it
AssertionError: expected '40px' to be '44px' // Object.is equality
 Test Files  2 failed (2)
      Tests  4 failed | 34 passed (38)
```

### Red Phase: Browser Tests
Command: `npx playwright test tests/e2e/field.spec.js -g "help preview opens|touch screen" --reporter=line`. Exit code: 1.
The placement test failed with a 0 px gap in every project.
The touch test failed on the Column form, whose help starts expanded in markup.
That was a test assumption, not a product defect; the test now starts from each field's initial state.
The touch test guards existing behavior, so it passes against the old code once corrected.

```text
  1) [mobile-light] › tests/e2e/field.spec.js:67:1 › the help preview opens a gap below its button, inside the viewport, and leaves the description once expanded
    Error: field-live gap below the button
    Expected: >= 3.5
    Received:    0
  2) [desktop-light] › tests/e2e/field.spec.js:67:1 › the help preview opens a gap below its button, inside the viewport, and leaves the description once expanded
    Error: field-live gap below the button
    Expected: >= 3.5
    Received:    0
[... 8 lines omitted ...]
  5) [mobile-light] › tests/e2e/field.spec.js:106:5 › on a touch screen › tapping the help button toggles inline help and never shows the preview
    Error: form-columns-title-input
    expect(locator).toBeVisible() failed
    Expected: visible
    Received: hidden
[... 12 lines omitted ...]
  8 failed
```

### Green Phase: Unit Tests
Command: `npx vitest run tests/unit/field.test.js tests/unit/tooltip.test.js`. Exit code: 0.

```text
 Test Files  2 passed (2)
      Tests  38 passed (38)
```

### Green Phase: Affected Browser Tests
Command: `npx playwright test tests/e2e/field.spec.js tests/e2e/form.spec.js tests/e2e/tooltip.spec.js --reporter=line`. Exit code: 0.

```text
[12/112] [desktop-light] › tests/e2e/form.spec.js:17:1 › a failed submit by Enter fills the error summary, announces it, and focuses it
[... 110 lines omitted ...]
  112 passed (23.6s)
```

### Full Check
Command: `.venv/bin/python scripts/devops.py check`. Exit code: 0.

```text
All 29 markdown files passed linting.
All checks passed!
9 files already formatted
> eslint .
============================== 66 passed in 0.86s ==============================
 Test Files  66 passed (66)
      Tests  2763 passed (2763)
[... 1540 lines omitted ...]
  60 skipped
  1256 passed (4.4m)
 Test Files  3 passed (3)
      Tests  7 passed (7)
npm notice total files: 144
gpellicciotta-support.webapp-0.5.2-pre.tgz
```

### Visual Verification
Hovered the Form Name help button at 1440 px and 390 px with a mouse, in light and dark.
The temporary capture spec ran through the Playwright config's web server, which stopped with the run.
The capture spec asserted nothing about errors.
The placement test asserts no console errors, page errors, or HTTP 400+ responses for the same hovers.
The preview now clears the button's hover surface by 4 px; it still overlays the control, as overlays may.

| Viewport      | Before                                            | After                                           |
|---------------|---------------------------------------------------|-------------------------------------------------|
| Desktop light | ![Before](before-desktop-light.png)               | ![After](after-desktop-light.png)               |
| Desktop dark  | ![Before](before-desktop-dark.png)                | ![After](after-desktop-dark.png)                |
| Mobile light  | ![Before](before-mobile-light.png)                | ![After](after-mobile-light.png)                |
| Mobile dark   | ![Before](before-mobile-dark.png)                 | ![After](after-mobile-dark.png)                 |
