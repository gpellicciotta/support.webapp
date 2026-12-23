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
