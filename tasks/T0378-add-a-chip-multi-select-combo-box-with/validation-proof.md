## Walkthrough & Validation
We added the `chip-combo` component: `src/js/chip-combo.js`, its partial, a contract key, a catalog skeleton, and a gallery section.
The wireframe screen `#wf-chip-combo` draws plan's Needs, Agents, and agent-model uses and modernize's folder picker.

### Red phase
Run at commit 80795e1, before `chip-combo.js` existed.

`npx vitest run tests/unit/chip-combo.test.js` exited 1:

```text
 FAIL  tests/unit/chip-combo.test.js [ tests/unit/chip-combo.test.js ]
Error: Failed to resolve import "../../src/js/chip-combo.js" from "tests/unit/chip-combo.test.js". Does the file exist?
 Test Files  1 failed (1)
      Tests  no tests
exit=1
```

`npx playwright test tests/e2e/chip-combo.spec.js --project=desktop-light --reporter=line --timeout=15000` exited 1.
Counted with `grep -E "passed|failed|exit=|Error: " | sort | uniq -c`:

```text
      1   20 failed
     20     Error: locator.scrollIntoViewIfNeeded: Test timeout of 15000ms exceeded.
      1 exit=1
```

### Green phase
`npx vitest run tests/unit/chip-combo.test.js tests/unit/tokens.test.js tests/unit/ui-wireframes.test.js` exited 0:

```text
 Test Files  3 passed (3)
      Tests  2024 passed (2024)
exit=0
```

`npx playwright test tests/e2e/chip-combo.spec.js tests/e2e/ui-wireframes.spec.js --reporter=line` exited 0.
The specs run at 1280, 390, and 320 px under the four light and dark projects; the drag test skips on the two mobile projects.

```text
  2 skipped
  110 passed (29.7s)
exit=0
```

### Full check
`python scripts/devops.py check` at commit f6cfb4c exited 0.
The first run failed the gallery verifier: disabled chip labels had 2.34:1 contrast; commit f6cfb4c keeps them at the text color.

```text
All 29 markdown files passed linting.
All checks passed!
9 files already formatted
============================== 66 passed in 0.63s ==============================
> eslint .
 Test Files  67 passed (67)
      Tests  2813 passed (2813)
  62 skipped
  1338 passed (6.0m)
 Test Files  3 passed (3)
      Tests  7 passed (7)
gpellicciotta-support.webapp-0.5.2-pre.tgz
```

### Contrast probe
A temporary Playwright probe measured option, message, chip, and button text in every look, light and dark.
Every pair measured at least 5.09:1, for example neutral dark `chip-combo__option-value` on hover at 5.71:1.

### Screenshots
- Before: [before-wireframe-index-1280-light.png](before-wireframe-index-1280-light.png), the screen index without the chip combo.
- After: [after-wireframe-index-1280-light.png](after-wireframe-index-1280-light.png).
- Wireframe: [1280 light](wireframe-1280-light.png), [1280 dark](wireframe-1280-dark.png), [390 light](wireframe-390-light.png),
  [390 dark](wireframe-390-dark.png), [320 light](wireframe-320-light.png), [320 dark](wireframe-320-dark.png).
- Gallery, with the Agents list open: [1280 light](gallery-1280-light.png), [1280 dark](gallery-1280-dark.png),
  [390 light](gallery-390-light.png), [390 dark](gallery-390-dark.png), [320 light](gallery-320-light.png), [320 dark](gallery-320-dark.png).

### Review round 1 rework
Finding 1: an older async lookup answering during the next query's debounce showed stale options, and Enter added one.
`update()` now aborts the running lookup, bumps the generation, and clears the timer before the debounce.

Red, at f6cfb4c with the new test: `npx vitest run tests/unit/chip-combo.test.js` exited 1.
The older lookup's signal stayed unaborted after the next query was typed:

```text
     × ignores an older lookup that answers while the newer query still waits for its debounce 16ms
AssertionError: expected false to be true // Object.is equality
      Tests  1 failed | 39 passed (40)
exit=1
```

Green, at ff9c3ca: `npx vitest run tests/unit/chip-combo.test.js` exited 0.
The test also checks the loading line, no options, no active option, no announcement, and that Enter adds nothing.

```text
 Test Files  1 passed (1)
      Tests  40 passed (40)
exit=0
```

`npx playwright test tests/e2e/chip-combo.spec.js --reporter=line` exited 0, with the new agent-model specimen check:

```text
  2 skipped
  82 passed (19.5s)
```

`python scripts/devops.py check` at ff9c3ca exited 0:

```text
All 29 markdown files passed linting.
All checks passed!
9 files already formatted
============================== 66 passed in 0.67s ==============================
 Test Files  67 passed (67)
      Tests  2814 passed (2814)
  62 skipped
  1342 passed (6.4m)
 Test Files  3 passed (3)
      Tests  7 passed (7)
gpellicciotta-support.webapp-0.5.2-pre.tgz
```

The non-blocking notes are also handled: Escape clears the text without reopening or announcing, which a unit assertion covers.
The gallery now shows an Agent models specimen that uses `exclude`.
