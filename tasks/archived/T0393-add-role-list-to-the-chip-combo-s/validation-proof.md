## Walkthrough & Validation
- Added `role="list"` to the chosen-chip `ul.chip-combo__chips` in [chip-combo.js](../../../../src/js/chip-combo.js), [visual-style-gallery.html](../../../../src/demo/visual-style-gallery.html), [ui-wireframes.html](../../../../docs/design/ui-wireframes.html), and [components.md](../../../../docs/specs/components.md).
- Added unit and Playwright browser tests verifying `role="list"` and list semantics in the accessibility tree, and recorded the change in [CHANGELOG.md](../../../../CHANGELOG.md).

### Red Phase: Failing Unit Test
Command: `npx vitest run tests/unit/chip-combo.test.js`
Exit code: `1`

```text
 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0393-add-role-list-to-the-chip-combo-s

 ❯ tests/unit/chip-combo.test.js (55 tests | 1 failed) 274ms
   ❯ createChipCombo markup (6)
     × gives the chosen-chip list role="list" so markerless lists keep list semantics 11ms

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/chip-combo.test.js > createChipCombo markup > gives the chosen-chip list role="list" so markerless lists keep list semantics
AssertionError: expected null to be 'list' // Object.is equality

- Expected:
"list"

+ Received:
null

 ❯ tests/unit/chip-combo.test.js:122:43
    120|         const combo = make({ label: 'Needs', value: ['claude'] });
    121|         const list = combo.element.querySelector('ul.chip-combo__chips…
    122|         expect(list.getAttribute('role')).toBe('list');
       |                                           ^
    123|     });
    124|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 54 passed (55)
   Start at  20:32:01
   Duration  870ms (tests 37%, environment 34%, transform 24%, import 5%)
```

### Green Phase: Chip Combo Unit Tests
Command: `npx vitest run tests/unit/chip-combo.test.js`
Exit code: `0`

```text
 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0393-add-role-list-to-the-chip-combo-s


 Test Files  1 passed (1)
      Tests  55 passed (55)
   Start at  20:32:34
   Duration  691ms (tests 42%, environment 40%, transform 14%, import 4%, worker 1%)
```

### Green Phase: Chip Combo and Wireframes Playwright Tests
Command: `npx playwright test tests/e2e/chip-combo.spec.js tests/e2e/ui-wireframes.spec.js`
Exit code: `0`

```text
Running 260 tests using 2 workers
[... 261 lines omitted ...]
  ✓  260 … every screen's text inside its boxes at 390 px with 200% text (821ms)
  2 skipped
  258 passed (3.3m)
```

### Full Fast Suite and Linters
Command: `npm run lint && npm test`
Exit code: `0`

```text
> @gpellicciotta/support.webapp@0.7.0-pre lint
> eslint .


> @gpellicciotta/support.webapp@0.7.0-pre test
> vitest run


 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0393-add-role-list-to-the-chip-combo-s


 Test Files  70 passed (70)
      Tests  2896 passed (2896)
   Start at  20:33:06
   Duration  4.73s (environment 33%, tests 27%, transform 20%, import 19%, worker 1%)

    Isolate  70 workers spawned · ~315ms startup each (spawn + environment, per file)
             at least ~1.69s faster with isolate: false — reuses workers across files instead of one per file
```

Command: `lint-markdown check --offline`
Exit code: `0`

```text
All 29 markdown files passed linting.
```
