## Walkthrough & Validation

### Red Phase (Before Fix)

Command: `npx vitest run tests/unit/table.test.js` (exit code 1)

```text
 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0401-fix-table-csv-export-dropping-a-row-header

 ❯ tests/unit/table.test.js (30 tests | 3 failed) 639ms
   ❯ table module (sortable, filterable, cards, time tooltips, CSV) (9)
     × keeps a non-sortable row-header column 0 in CSV matching its th[scope="row"] rendering 33ms
     × reads array rows by original column index when earlier columns are omitted 3ms
     × keeps help-, helpHref-, href-, and csvLabel-only non-sortable columns and honors csv overrides 1ms

 FAIL  tests/unit/table.test.js > table module (sortable, filterable, cards, time tooltips, CSV) > keeps a non-sortable row-header column 0 in CSV matching its th[scope="row"] rendering
AssertionError: expected 'Value\r\nok\r\n' to be 'Col0,Value\r\nAlpha,ok\r\n' // Object.is equality
[... 14 lines omitted ...]
 FAIL  tests/unit/table.test.js > table module (sortable, filterable, cards, time tooltips, CSV) > reads array rows by original column index when earlier columns are omitted
AssertionError: expected 'A,B\r\nvalA,Stop\r\n' to be 'A,B\r\nvalA,valB\r\n' // Object.is equality
[... 13 lines omitted ...]
 FAIL  tests/unit/table.test.js > table module (sortable, filterable, cards, time tooltips, CSV) > keeps help-, helpHref-, href-, and csvLabel-only non-sortable columns and honors csv overrides
AssertionError: expected 'ID,HelpOnly,HelpHrefOnly,HrefOnly,Kep…' to be 'ID,HelpOnly,HelpHrefOnly,HrefOnly,Exp…' // Object.is equality
[... 14 lines omitted ...]
 Test Files  1 failed (1)
      Tests  3 failed | 27 passed (30)
   Start at  12:41:15
   Duration  1.33s (tests 54%, import 27%, transform 18%)
```

Command: `npx playwright test tests/e2e/table.spec.js --project=desktop-light -g "downloads the gallery sortable table CSV"` (exit code 1)

```text
Running 1 test using 1 worker

     1 …ith Actions excluded, row-header column 0 kept, and array rows unshifted
  ✘  1 …ions excluded, row-header column 0 kept, and array rows unshifted (1.4s)

  1) [desktop-light] › tests/e2e/table.spec.js:695:1 › downloads the gallery sortable table CSV matching visible column labels with Actions excluded, row-header column 0 kept, and array rows unshifted 

    Error: expect(received).toBe(expected) // Object.is equality

    - Expected  - 2
    + Received  + 2

    - Col0,B
    - valA,valB
    + B
    + valB

  1 failed
    [desktop-light] › tests/e2e/table.spec.js:695:1 › downloads the gallery sortable table CSV matching visible column labels with Actions excluded, row-header column 0 kept, and array rows unshifted 
```

### Green Phase (After Fix)

Command: `npx vitest run tests/unit/table.test.js` (exit code 0)

```text
 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0401-fix-table-csv-export-dropping-a-row-header


 Test Files  1 passed (1)
      Tests  30 passed (30)
   Start at  12:41:57
   Duration  924ms (tests 54%, import 34%, transform 12%)
```

Command: `npx vitest run` (exit code 0)

```text
 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0401-fix-table-csv-export-dropping-a-row-header


 Test Files  73 passed (73)
      Tests  3051 passed (3051)
   Start at  12:42:16
   Duration  6.22s (environment 36%, tests 29%, import 19%, transform 16%, worker 1%)

    Isolate  73 workers spawned · ~421ms startup each (spawn + environment, per file)
             at least ~2.37s faster with isolate: false — reuses workers across files instead of one per file
```

Command: `npx playwright test tests/e2e/table.spec.js` (exit code 0)

```text
Running 60 tests using 2 workers
[... 58 lines omitted ...]
  ✓  58 …ns keep card labels and help without overlapping the row actions (1.1s)  ✓  60 …ns excluded, row-header column 0 kept, and array rows unshifted (956ms)
  10 skipped
  50 passed (44.9s)
```

Command: `npx eslint . && lint-markdown check --offline` (exit code 0)

```text
All 29 markdown files passed linting.
```
