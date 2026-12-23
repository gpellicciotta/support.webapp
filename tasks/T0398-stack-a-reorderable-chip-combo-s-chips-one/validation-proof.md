## Walkthrough & Validation

### Key changes
- A reorderable chip combo adds `chip-combo__chips--stacked`: one full-width chip per row, buttons at the end edge.
- Move buttons read "Move {label} up" and "Move {label} down", with `icon-chevron-up` and `icon-chevron-down`.
- The first chip's Move up and the last chip's Move down carry the reason in `title` and `aria-description`.
- Every look sprite and the core icon list gain `icon-chevron-up`; the gallery Icon section shows it.
- The `#wf-chip-combo` wireframe, components spec, and style guide follow the new layout.

### Red phase

Command: `npx vitest run tests/unit/chip-combo.test.js tests/unit/icon.test.js` (exit code 1)

```text
[... 170 lines omitted ...]
 FAIL  tests/unit/chip-combo.test.js > reorderable > gives each chip Move up and Move down buttons with up and down chevrons, disabled at the ends with a reason
AssertionError: expected [ 'Move claude earlier', …(1) ] to deeply equal [ Array(2) ]
 FAIL  tests/unit/chip-combo.test.js > reorderable > stacks the chips of a reorderable field one per row through a list modifier
AssertionError: expected false to be true // Object.is equality
 FAIL  tests/unit/chip-combo.test.js > reorderable > groups the move and remove buttons after the label, so they sit at the end edge together
AssertionError: expected [ 'Move claude earlier', …(2) ] to deeply equal [ 'Move claude up', …(2) ]
 FAIL  tests/unit/chip-combo.test.js > reorderable > moves a chip, keeps focus on its button, announces the move, and fires change
TypeError: Cannot read properties of null (reading 'click')
 FAIL  tests/unit/chip-combo.test.js > reorderable > takes custom move texts and reasons from messages
AssertionError: expected [ 'Move claude earlier', …(3) ] to deeply equal [ Array(4) ]
 FAIL  tests/unit/icon.test.js > core icon ids > lists unique icon-prefixed kebab-case ids, validation and admin console icons included
AssertionError: expected [ 'icon-close', 'icon-more', …(17) ] to deeply equal ArrayContaining{…}
 FAIL  tests/unit/icon.test.js > core icon ids > _template sprite > draws chevron up as chevron down turned upside down
 FAIL  tests/unit/icon.test.js > core icon ids > bright sprite > draws chevron up as chevron down turned upside down
 FAIL  tests/unit/icon.test.js > core icon ids > neutral sprite > draws chevron up as chevron down turned upside down
 FAIL  tests/unit/icon.test.js > core icon ids > warm sprite > draws chevron up as chevron down turned upside down
AssertionError: the given combination of arguments (undefined and string) is invalid for this assertion. You can use an array, a map, an object, a set, a string, or a weakset instead of a string
```

Command: `npx playwright test tests/e2e/chip-combo.spec.js tests/e2e/ui-wireframes.spec.js --project desktop-light -g "chip combo screen|stacks its chips|Move up and Move down|44 px targets with names"` (exit code 1)

```text
  ✘   1 [desktop-light] › tests/e2e/chip-combo.spec.js:309:9 › at 1280 px › a reorderable field stacks its chips one per row at full width, with the buttons at the end edge (1.6s)
  ✘   2 [desktop-light] › tests/e2e/chip-combo.spec.js:81:9 › at 1280 px › chip buttons and options are 44 px targets with names (6.3s)
  ✘   4 [desktop-light] › tests/e2e/chip-combo.spec.js:81:9 › at 390 px › chip buttons and options are 44 px targets with names (6.1s)
  ✘   5 [desktop-light] › tests/e2e/chip-combo.spec.js:309:9 › at 390 px › a reorderable field stacks its chips one per row at full width, with the buttons at the end edge (1.4s)
  ✘   3 [desktop-light] › tests/e2e/chip-combo.spec.js:352:9 › at 1280 px › Move up and Move down reorder chips from the keyboard and keep focus, announcing the new position (2.0m)
  ✘   7 [desktop-light] › tests/e2e/chip-combo.spec.js:81:9 › at 320 px › chip buttons and options are 44 px targets with names (6.0s)
  ✘   8 [desktop-light] › tests/e2e/chip-combo.spec.js:309:9 › at 320 px › a reorderable field stacks its chips one per row at full width, with the buttons at the end edge (1.3s)
  ✘   6 [desktop-light] › tests/e2e/chip-combo.spec.js:352:9 › at 390 px › Move up and Move down reorder chips from the keyboard and keep focus, announcing the new position (2.0m)
  ✘  10 [desktop-light] › tests/e2e/ui-wireframes.spec.js:83:5 › keeps the chip combo screen in whole words and in the page at 200% text, at 1280 px (6.0s)
  ✘  11 [desktop-light] › tests/e2e/ui-wireframes.spec.js:83:5 › keeps the chip combo screen in whole words and in the page at 200% text, at 390 px (5.9s)
  ✘  12 [desktop-light] › tests/e2e/ui-wireframes.spec.js:83:5 › keeps the chip combo screen in whole words and in the page at 200% text, at 320 px (6.0s)
  ✘   9 [desktop-light] › tests/e2e/chip-combo.spec.js:352:9 › at 320 px › Move up and Move down reorder chips from the keyboard and keep focus, announcing the new position (2.0m)
  2) [desktop-light] › tests/e2e/chip-combo.spec.js:309:9 › at 1280 px › a reorderable field stacks its chips one per row at full width, with the buttons at the end edge 
    Error: chips narrower than the field
    expect(received).toEqual(expected) // deep equality
    - Expected  - 1
    + Received  + 5
    - Array []
    + Array [
    +   "claude",
    +   "codex",
    +   "gemini",
  10) [desktop-light] › tests/e2e/ui-wireframes.spec.js:83:5 › keeps the chip combo screen in whole words and in the page at 200% text, at 1280 px 
    Error: expect(locator).toHaveCount(expected) failed
    Locator:  locator('#wf-chip-combo').locator('.chip-combo__chips--stacked')
    Expected: 1
    Received: 0
[... 305 lines omitted ...]
  12 failed
```

### Green phase

Command: `npx vitest run tests/unit/chip-combo.test.js tests/unit/icon.test.js` (exit code 0)

```text

 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0398-stack-a-reorderable-chip-combo-s-chips-one


 Test Files  2 passed (2)
      Tests  137 passed (137)
   Start at  23:20:04
   Duration  672ms (tests 44%, environment 42%, import 8%, transform 5%, worker 1%)

```

Command: `npx playwright test tests/e2e/chip-combo.spec.js tests/e2e/ui-wireframes.spec.js tests/e2e/look-loading.spec.js` (exit code 0, all four projects)

```text
  ✓   11 [desktop-light] › tests/e2e/chip-combo.spec.js:309:9 › at 1280 px › a reorderable field stacks its chips one per row at full width, with the buttons at the end edge (1.3s)
  ✓   12 [desktop-light] › tests/e2e/chip-combo.spec.js:352:9 › at 1280 px › Move up and Move down reorder chips from the keyboard and keep focus, announcing the new position (1.2s)
  ✓   35 [desktop-light] › tests/e2e/chip-combo.spec.js:309:9 › at 320 px › a reorderable field stacks its chips one per row at full width, with the buttons at the end edge (1.2s)
  ✓   36 [desktop-light] › tests/e2e/chip-combo.spec.js:352:9 › at 320 px › Move up and Move down reorder chips from the keyboard and keep focus, announcing the new position (1.3s)
  ✓  224 [mobile-dark] › tests/e2e/chip-combo.spec.js:309:9 › at 1280 px › a reorderable field stacks its chips one per row at full width, with the buttons at the end edge (1.3s)
  ✓  225 [mobile-dark] › tests/e2e/chip-combo.spec.js:352:9 › at 1280 px › Move up and Move down reorder chips from the keyboard and keep focus, announcing the new position (1.2s)
  ✓  248 [mobile-dark] › tests/e2e/chip-combo.spec.js:309:9 › at 320 px › a reorderable field stacks its chips one per row at full width, with the buttons at the end edge (1.3s)
  ✓  249 [mobile-dark] › tests/e2e/chip-combo.spec.js:352:9 › at 320 px › Move up and Move down reorder chips from the keyboard and keep focus, announcing the new position (1.2s)
[... 280 lines omitted ...]
  2 skipped
  282 passed (3.9m)
```

The two skips are the mouse-drag test, which skips on the mobile projects by design.

Command: `python scripts/devops.py lint` (exit code 0)

```text
Command: /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0398-stack-a-reorderable-chip-combo-s-chips-one/.venv/bin/lint-markdown check --offline
Process ID: 2055048
All 29 markdown files passed linting.
Command: /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0398-stack-a-reorderable-chip-combo-s-chips-one/.venv/bin/python -m ruff check scripts tests
Process ID: 2055115
All checks passed!
Command: /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0398-stack-a-reorderable-chip-combo-s-chips-one/.venv/bin/python -m ruff format --check scripts tests
Process ID: 2055140
10 files already formatted
Command: /home/dev/.local/state/fnm_multishells/3965222_1796990743253/bin/npm run lint
Process ID: 2055167
> @gpellicciotta/support.webapp@0.7.0-pre lint
> eslint .
```

Command: `python scripts/devops.py tests` (exit code 0)

```text
Command: /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0398-stack-a-reorderable-chip-combo-s-chips-one/.venv/bin/python -m pytest
Process ID: 2055771
============================= test session starts ==============================
platform linux -- Python 3.15.2, pytest-9.2.0, pluggy-1.7.0
rootdir: /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0398-stack-a-reorderable-chip-combo-s-chips-one
configfile: pyproject.toml
testpaths: tests
plugins: timeout-2.4.0, xdist-3.9.0
timeout: 30.0s
timeout method: signal
timeout func_only: False
created: 3/3 workers
3 workers [68 items]
....................................................................     [100%]
============================== 68 passed in 0.85s ==============================
Command: /home/dev/.local/state/fnm_multishells/3965222_1796990743253/bin/npm test
Process ID: 2055931
> @gpellicciotta/support.webapp@0.7.0-pre test
> vitest run
 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0398-stack-a-reorderable-chip-combo-s-chips-one
 Test Files  70 passed (70)
      Tests  2916 passed (2916)
   Start at  23:19:49
   Duration  3.98s (environment 40%, tests 32%, import 22%, transform 5%, worker 1%)
    Isolate  70 workers spawned · ~314ms startup each (spawn + environment, per file)
             at least ~1.69s faster with isolate: false — reuses workers across files instead of one per file
```

Command: `plan tasks supervise T0398 --timeout 1h -- python scripts/devops.py check` (exit code 0, verification 20261223T232456-2108068-2122d3)

```text
[... 2 lines omitted ...]
All 29 markdown files passed linting.
[... 2 lines omitted ...]
All checks passed!
[... 2 lines omitted ...]
10 files already formatted
[... 24 lines omitted ...]
 Test Files  70 passed (70)
      Tests  2916 passed (2916)
[... 2185 lines omitted ...]
  144 skipped
  1812 passed (20.4m)
[... 5 lines omitted ...]
 Test Files  3 passed (3)
      Tests  7 passed (7)
[... 168 lines omitted ...]
gpellicciotta-support.webapp-0.7.0-pre.tgz
```

The check ran lint, pytest, the fast suite, the slow suite in all four projects, the integration suite, and `npm pack --dry-run`.

### Screenshots
Captured at 1280 and 320 px in light and dark, after adding gemini to the gallery's Agents specimen.

- gallery-agents-1280-light: [before](before-gallery-agents-1280-light.png), [after](after-gallery-agents-1280-light.png)
- gallery-agents-320-dark: [before](before-gallery-agents-320-dark.png), [after](after-gallery-agents-320-dark.png)
- wireframe-agents-1280-light: [before](before-wireframe-agents-1280-light.png), [after](after-wireframe-agents-1280-light.png)
- wireframe-agents-1280-dark: [before](before-wireframe-agents-1280-dark.png), [after](after-wireframe-agents-1280-dark.png)

All eight before and after captures sit in this directory.
