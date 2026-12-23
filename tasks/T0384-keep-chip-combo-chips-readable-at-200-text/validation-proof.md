## Walkthrough & Validation

The previous session left no failing-first record.
The red phase below runs this branch's tests against main's component code, in a scratch worktree.

```text
$ npx vitest run tests/unit/chip-combo.test.js   # main src, branch tests
exit 1
× lets a chip label wrap after each slash, after a dot before a letter, and before each #, keeping its text
× shows no value line when the label starts with the value as a whole word
× says that typed text naming a chosen value is already chosen, and Enter announces it without adding
× names a chosen value by its label, also when the typed text is its label
× shows the reason exclude returns for a candidate the typed text names, beside the other matches
× refuses typed text that exclude hides with allowNew, with a default reason when exclude returns true
× opens the list with the reason on Enter after Escape closed it
× takes reasons from async results, and from custom messages with the label and value
× drops the reason once the text changes or the list closes
× groups the move and remove buttons after the label, so they wrap below it together
⎯⎯⎯⎯⎯⎯ Failed Tests 10 ⎯⎯⎯⎯⎯⎯⎯
Tests  10 failed | 40 passed (50)
```

```text
$ npx playwright test tests/e2e/chip-combo.spec.js tests/e2e/ui-wireframes.spec.js --project mobile-light -g "200% text|ID once|chip combo screen"   # main src
exit 1
1) [mobile-light] › tests/e2e/chip-combo.spec.js:122:9 › at 320 px › at 200% text, chip labels keep whole words and chip buttons wrap below a label they would squeeze 
2) [mobile-light] › tests/e2e/chip-combo.spec.js:122:9 › at 390 px › at 200% text, chip labels keep whole words and chip buttons wrap below a label they would squeeze 
3) [mobile-light] › tests/e2e/chip-combo.spec.js:140:9 › at 320 px › at 200% text, a refused choice shows and announces its reason in whole words 
Error: expect(locator).toHaveText(expected) failed
4) [mobile-light] › tests/e2e/chip-combo.spec.js:140:9 › at 390 px › at 200% text, a refused choice shows and announces its reason in whole words 
Error: expect(locator).toHaveText(expected) failed
5) [mobile-light] › tests/e2e/chip-combo.spec.js:140:9 › at 1280 px › at 200% text, a refused choice shows and announces its reason in whole words 
Error: expect(locator).toHaveText(expected) failed
6) [mobile-light] › tests/e2e/chip-combo.spec.js:213:1 › a same-project option whose label starts with its ID shows the ID once 
Error: expect(locator).toBeVisible() failed
6 failed
10 passed (9.6s)
```

Green phase on this branch, after the rebase onto main:

```text
$ npx vitest run tests/unit/chip-combo.test.js
exit 0
Tests  50 passed (50)
$ npx playwright test tests/e2e/chip-combo.spec.js tests/e2e/word-wrap.spec.js tests/e2e/ui-wireframes.spec.js
exit 0
258 passed (1.0m)
```

Screenshots before and after, at 1280, 390, and 320 px with 200% text, in light and dark:

- gallery 1280 px: [before light](before-gallery-1280-light-text-200.png), [after light](after-gallery-1280-light-text-200.png), [before dark](before-gallery-1280-dark-text-200.png), [after dark](after-gallery-1280-dark-text-200.png).
- gallery 390 px: [before light](before-gallery-390-light-text-200.png), [after light](after-gallery-390-light-text-200.png), [before dark](before-gallery-390-dark-text-200.png), [after dark](after-gallery-390-dark-text-200.png).
- gallery 320 px: [before light](before-gallery-320-light-text-200.png), [after light](after-gallery-320-light-text-200.png), [before dark](before-gallery-320-dark-text-200.png), [after dark](after-gallery-320-dark-text-200.png).
- wireframe 1280 px: [before light](before-wireframe-1280-light-text-200.png), [after light](after-wireframe-1280-light-text-200.png), [before dark](before-wireframe-1280-dark-text-200.png), [after dark](after-wireframe-1280-dark-text-200.png).
- wireframe 390 px: [before light](before-wireframe-390-light-text-200.png), [after light](after-wireframe-390-light-text-200.png), [before dark](before-wireframe-390-dark-text-200.png), [after dark](after-wireframe-390-dark-text-200.png).
- wireframe 320 px: [before light](before-wireframe-320-light-text-200.png), [after light](after-wireframe-320-light-text-200.png), [before dark](before-wireframe-320-dark-text-200.png), [after dark](after-wireframe-320-dark-text-200.png).

The first full check failed twice: an icon request abort, and the banner alignment test measuring across a late reflow.
The test now reads the icon and first line in one step. Full check after that change:

```text
$ python scripts/devops.py check
exit 0
All 29 markdown files passed linting.
Tests  2840 passed (2840)
1490 passed (5.1m)
```

### Round 2: agent review findings F1, F2, F3, F6, F7

New tests, run before the fixes:

```text
$ npx vitest run tests/unit/chip-combo.test.js
exit 1
× shows its status line as a div, so text spacing for paragraphs never pads the list
Tests  1 failed | 50 passed (51)
$ npx playwright test tests/e2e/chip-combo.spec.js tests/e2e/ui-wireframes.spec.js -g "open list stays|chip labels keep whole words|chip combo screen"
exit 1
1) [desktop-light] › tests/e2e/chip-combo.spec.js:202:13 › at 390 px › an open list stays in the viewport and next to its input, near the bottom too 
2) [desktop-light] › tests/e2e/chip-combo.spec.js:202:13 › at 1280 px › an open list stays in the viewport and next to its input, near the bottom too, at 200% text 
+   "gap": -155,
+   "gap": -314,
-   "gap": 4,
+   "gap": -404,
-   "gap": 8,
+   "inside": false,
-   "inside": true,
+   "src/main/cobol/copy-books-from-the-old-mainframe: buttons 18 px off the first text line",
[... further failures omitted ...]
44 failed
4 passed (24.8s)
```

After fixing F6, the split rows of F2 showed at 320 px:

```text
$ npx playwright test tests/e2e/chip-combo.spec.js -g "chip labels keep whole words" --project desktop-light
exit 1
+   "claude: buttons split over 2 rows",
+   "codex: buttons split over 2 rows",
1 failed
2 passed (2.8s)
```

After the fixes:

```text
$ npx vitest run tests/unit/chip-combo.test.js
exit 0
Tests  51 passed (51)
$ npx playwright test tests/e2e/chip-combo.spec.js tests/e2e/ui-wireframes.spec.js tests/e2e/word-wrap.spec.js
exit 0
282 passed (1.3m)
```

At 320 px with 200% text, the three buttons share one row at 79 by 88 px each.

Full check before the rebase onto T0388, then the related specs after it:

```text
$ python scripts/devops.py check
exit 0
All 29 markdown files passed linting.
Tests  2841 passed (2841)
1514 passed (8.3m)
$ npx vitest run tests/unit
exit 0
Tests  2843 passed (2843)
$ npx playwright test tests/e2e/chip-combo.spec.js tests/e2e/ui-wireframes.spec.js tests/e2e/word-wrap.spec.js tests/e2e/button-alignment.spec.js
exit 0
318 passed (1.5m)
```

### Round 3: agent review findings F10 to F14

New tests, run before the fixes (desktop-light):

```text
$ npx playwright test tests/e2e/chip-combo.spec.js -g "44 px targets|keeps its message inside|pairs its refusal" --project desktop-light
exit 1
1) [desktop-light] › tests/e2e/chip-combo.spec.js:233:9 › at 1280 px › chip buttons keep 44 px targets in a narrow field, read-only chips stay compact, and wrapped buttons sit close below 
2) [desktop-light] › tests/e2e/chip-combo.spec.js:233:9 › at 390 px › chip buttons keep 44 px targets in a narrow field, read-only chips stay compact, and wrapped buttons sit close below 
3) [desktop-light] › tests/e2e/chip-combo.spec.js:233:9 › at 320 px › chip buttons keep 44 px targets in a narrow field, read-only chips stay compact, and wrapped buttons sit close below 
4) [desktop-light] › tests/e2e/chip-combo.spec.js:346:5 › at 320 by 568 px with 200% text, the open list keeps its message inside and at least one option in view 
5) [desktop-light] › tests/e2e/chip-combo.spec.js:346:5 › at 1280 by 220 px with 200% text, the open list keeps its message inside and at least one option in view 
6) [desktop-light] › tests/e2e/chip-combo.spec.js:346:5 › at 320 by 200 px with 200% text, the open list keeps its message inside and at least one option in view 
7) [desktop-light] › tests/e2e/chip-combo.spec.js:346:5 › at 320 by 140 px with 200% text, the open list keeps its message inside and at least one option in view 
8) [desktop-light] › tests/e2e/chip-combo.spec.js:386:1 › the gallery pairs its refusal line with the chosen chip it refers to 
Error: read-only chip height

expect(received).toBe(expected) // Object.is equality
+   "messageInside": false,
[desktop-light] › tests/e2e/chip-combo.spec.js:386:1 › the gallery pairs its refusal line with the chosen chip it refers to 
3 passed (9.2s)
```

After the fixes, the full check, then the related specs after rebasing onto T0385, T0386, and T0387:

```text
$ python scripts/devops.py check
exit 0
All 29 markdown files passed linting.
Tests  2851 passed (2851)
1546 passed (7.2m)
$ npx vitest run tests/unit
exit 0
Tests  2856 passed (2856)
$ npx playwright test tests/e2e/chip-combo.spec.js tests/e2e/ui-wireframes.spec.js tests/e2e/word-wrap.spec.js tests/e2e/button-alignment.spec.js
exit 0
418 passed (1.9m)
```

### Round 4: agent review findings F16 and F17

New assertions, run before the fixes (desktop-light):

```text
$ npx playwright test tests/e2e/chip-combo.spec.js -g "44 px targets|stays in the viewport, keeping" --project desktop-light
exit 1
1) [desktop-light] › tests/e2e/chip-combo.spec.js:233:9 › at 390 px › chip buttons keep 44 px targets in a narrow field, read-only chips stay compact, and wrapped buttons sit close below 
Error: neutral read-only label offset
Expected: <= 1
Received:    2.25
2) [desktop-light] › tests/e2e/chip-combo.spec.js:233:9 › at 1280 px › chip buttons keep 44 px targets in a narrow field, read-only chips stay compact, and wrapped buttons sit close below 
Error: neutral read-only label offset
Expected: <= 1
Received:    2.25
3) [desktop-light] › tests/e2e/chip-combo.spec.js:233:9 › at 320 px › chip buttons keep 44 px targets in a narrow field, read-only chips stay compact, and wrapped buttons sit close below 
Error: neutral read-only label offset
Expected: <= 1
Received:    2.25
4) [desktop-light] › tests/e2e/chip-combo.spec.js:373:5 › at 1280 by 256 px with 200% text, the open list stays in the viewport, keeping its message inside and an option in view 
Error: Needs refusal
-   "inViewport": true,
+   "inViewport": false,
5) [desktop-light] › tests/e2e/chip-combo.spec.js:373:5 › at 320 by 256 px with 200% text, the open list stays in the viewport, keeping its message inside and an option in view 
Error: Needs refusal
-   "inViewport": true,
+   "inViewport": false,
6) [desktop-light] › tests/e2e/chip-combo.spec.js:373:5 › at 1280 by 220 px with 200% text, the open list stays in the viewport, keeping its message inside and an option in view 
Error: Needs refusal
-   "inViewport": true,
+   "inViewport": false,
[desktop-light] › tests/e2e/chip-combo.spec.js:373:5 › at 1280 by 220 px with 200% text, the open list stays in the viewport, keeping its message inside and an option in view 
4 passed (7.5s)
```

After the fixes:

```text
$ npx vitest run tests/unit
exit 0
Tests  2856 passed (2856)
$ npx playwright test tests/e2e/chip-combo.spec.js tests/e2e/ui-wireframes.spec.js tests/e2e/word-wrap.spec.js
exit 0
382 passed (1.9m)
```

F18, nested scrolling in viewports shorter than the list, stays as a Low finding: each scroller still reaches every option.

Round 4 full check, under load from the work loop and a main merge:

```text
$ python scripts/devops.py check
exit 1
All 29 markdown files passed linting.
Tests  2856 passed (2856)
1) [mobile-dark] › tests/e2e/verify-ui.spec.js:390:9 › gallery passes every verifier check in the bright look blue › light theme at 390 px 
Test timeout of 120000ms exceeded.
Error: page.waitForLoadState: Test timeout of 120000ms exceeded.
1 failed
```

The failing case timed out waiting for network idle; on a quiet machine it passes on the branch and on main:

```text
$ npx playwright test tests/e2e/verify-ui.spec.js -g "bright look blue"
exit 0
22 passed (46.2s)
```

After rebasing onto main with origin's v0.6.0 and v0.6.1 releases:

```text
$ npx vitest run tests/unit
exit 0
Tests  2864 passed (2864)
$ npx playwright test tests/e2e/chip-combo.spec.js tests/e2e/ui-wireframes.spec.js tests/e2e/word-wrap.spec.js tests/e2e/tooltip.spec.js
exit 0
422 passed (6.4m)
```

### Round 5: agent review findings F21 and F22

The new test, run before the fixes (F22 first, then F21 with the scroll margin in place):

```text
$ npx playwright test tests/e2e/chip-combo.spec.js -g "snapping back" --project desktop-light
exit 1
Expected: > 0
Received:   -0
$ npx playwright test tests/e2e/chip-combo.spec.js -g "snapping back" --project desktop-light   # 60 px scroll, without the place() fix
exit 1
Expected: 60
Received: 0
1 failed
```

After the fixes:

```text
$ npx vitest run tests/unit
exit 0
Tests  2864 passed (2864)
$ npx playwright test tests/e2e/chip-combo.spec.js tests/e2e/ui-wireframes.spec.js tests/e2e/word-wrap.spec.js
exit 0
394 passed (5.2m)
```

Final full check on the round 5 commit:

```text
$ python scripts/devops.py check
exit 0
All 29 markdown files passed linting.
Test Files  70 passed (70)
Tests  2864 passed (2864)
1650 passed (32.8m)
Test Files  3 passed (3)
Tests  7 passed (7)
```
