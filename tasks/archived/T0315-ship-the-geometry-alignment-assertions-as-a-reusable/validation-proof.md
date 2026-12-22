# T0315 verification

## Walkthrough & Validation

`npm test -- tests/unit/geometry.test.js` (exit 1)

```text

> @gpellicciotta/support.webapp@0.5.2-pre test
> vitest run tests/unit/geometry.test.js


 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0315-ship-the-geometry-alignment-assertions-as-a-reusable

 ❯ tests/unit/geometry.test.js (0 test)

⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/geometry.test.js [ tests/unit/geometry.test.js ]
Error: Cannot find module '../../src/testing/geometry.js' imported from /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0315-ship-the-geometry-alignment-assertions-as-a-reusable/tests/unit/geometry.test.js
 ❯ tests/unit/geometry.test.js:2:1
      1| import { expect, it } from 'vitest';
      2| import * as geometry from '../../src/testing/geometry.js';
       | ^
      3| import { buildManifest } from '../../bin/manifest.mjs';
      4|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  no tests
   Start at  20:35:17
   Duration  172ms (worker 95%, environment 5%)
```

`npm test -- tests/unit/geometry.test.js` (exit 1)

```text

> @gpellicciotta/support.webapp@0.5.2-pre test
> vitest run tests/unit/geometry.test.js


 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0315-ship-the-geometry-alignment-assertions-as-a-reusable

 ❯ tests/unit/geometry.test.js (10 tests | 1 failed) 27ms
   × keeps test helpers out of vendored app assets 20ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/geometry.test.js > keeps test helpers out of vendored app assets
AssertionError: expected { 'contract.json': { …(2) }, …(133) } to not have property "testing/geometry\.js"

- Expected:
undefined

+ Received:
{
  "look": null,
  "sha256": "821e025c65004f7d0f087076dc9e28014faf9617a8414644af059c822eb2515e",
}

 ❯ tests/unit/geometry.test.js:35:39
     33|
     34| it('keeps test helpers out of vendored app assets', () => {
     35|     expect(buildManifest().files).not.toHaveProperty(['testing/geometr…
       |                                       ^
     36| });
     37|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 9 passed (10)
   Start at  20:35:33
   Duration  252ms (transform 54%, tests 24%, import 18%, worker 3%)
```

`npm run lint` (exit 0)

```text

> @gpellicciotta/support.webapp@0.5.2-pre lint
> eslint .
```

`npm test` (exit 0)

```text

> @gpellicciotta/support.webapp@0.5.2-pre test
> vitest run


 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0315-ship-the-geometry-alignment-assertions-as-a-reusable


 Test Files  64 passed (64)
      Tests  2644 passed (2644)
   Start at  20:36:18
   Duration  3.39s (environment 44%, tests 31%, import 22%, transform 2%, worker 1%)

    Isolate  64 workers spawned · ~308ms startup each (spawn + environment, per file)
             at least ~1.48s faster with isolate: false — reuses workers across files instead of one per file
```

`npx playwright test tests/e2e/button-alignment.spec.js` (exit 0)

```text
(node:2915237) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:2915249) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  15 [desktop-dark] › tests/e2e/button-alignment.spec.js:169:1 › the error summary title takes the danger color and its links the text color (885ms)
(node:2915557) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  16 [desktop-dark] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders (1.1s)
(node:2915624) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  17 [mobile-light] › tests/e2e/button-alignment.spec.js:103:5 › neutral row button labels sit on the row text's first baseline (1.2s)
  ✓  22 [mobile-light] › tests/e2e/button-alignment.spec.js:160:1 › message text aligns with the control content inside its border and padding (188ms)
  ✓  20 [mobile-light] › tests/e2e/button-alignment.spec.js:130:1 › row actions end at the row end edge (1.0s)
  ✓  19 [mobile-light] › tests/e2e/button-alignment.spec.js:103:5 › warm row button labels sit on the row text's first baseline (1.3s)
  ✓  18 [mobile-light] › tests/e2e/button-alignment.spec.js:51:1 › banner buttons keep the same space above, below, and after them (1.5s)
  ✓  21 [mobile-light] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge (908ms)
(node:2915842) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:2915876) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:2915903) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:2915911) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  23 [mobile-light] › tests/e2e/button-alignment.spec.js:169:1 › the error summary title takes the danger color and its links the text color (858ms)
  ✓  24 [mobile-light] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders (1.1s)
(node:2916283) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:2916309) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  30 [mobile-dark] › tests/e2e/button-alignment.spec.js:160:1 › message text aligns with the control content inside its border and padding (170ms)
  ✓  26 [mobile-dark] › tests/e2e/button-alignment.spec.js:103:5 › neutral row button labels sit on the row text's first baseline (1.1s)
  ✓  28 [mobile-dark] › tests/e2e/button-alignment.spec.js:130:1 › row actions end at the row end edge (1.1s)
  ✓  25 [mobile-dark] › tests/e2e/button-alignment.spec.js:51:1 › banner buttons keep the same space above, below, and after them (1.5s)
  ✓  27 [mobile-dark] › tests/e2e/button-alignment.spec.js:103:5 › warm row button labels sit on the row text's first baseline (1.4s)
  ✓  29 [mobile-dark] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge (857ms)
  ✓  31 [mobile-dark] › tests/e2e/button-alignment.spec.js:169:1 › the error summary title takes the danger color and its links the text color (947ms)
  ✓  32 [mobile-dark] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders (1.2s)

  32 passed (8.8s)
```

`npm run test:integration -- tests/integration/pack.test.js` (exit 0)

```text

> @gpellicciotta/support.webapp@0.5.2-pre test:integration
> vitest run --config vitest.integration.config.js tests/integration/pack.test.js


 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0315-ship-the-geometry-alignment-assertions-as-a-reusable


 Test Files  1 passed (1)
      Tests  3 passed (3)
   Start at  20:36:38
   Duration  796ms (tests 95%, transform 3%, import 1%)
```

`python scripts/devops.py check` (exit 1)

```text
Command: /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0315-ship-the-geometry-alignment-assertions-as-a-reusable/.venv/bin/python -m ruff check scripts
Process ID: 2950712
All checks passed!
Command: /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0315-ship-the-geometry-alignment-assertions-as-a-reusable/.venv/bin/python -m ruff format --check scripts
Process ID: 2950738
2 files already formatted
Command: /home/dev/.local/state/fnm_multishells/2905609_1797885231949/bin/npm run lint
Process ID: 2950763
> sample-bright@0.1.0-pre lint
> eslint .
Oops! Something went wrong! :(
ESLint: 9.39.5
Error [ERR_MODULE_NOT_FOUND]: Cannot find package '@stylistic/eslint-plugin' imported from /tmp/design-generate-8Bv44I/sample-bright/eslint.config.js
    at Object.getPackageJSONURL (node:internal/modules/package_json_reader:314:9)
    at packageResolve (node:internal/modules/esm/resolve:772:81)
    at moduleResolve (node:internal/modules/esm/resolve:859:18)
    at defaultResolve (node:internal/modules/esm/resolve:989:11)
    at #cachedDefaultResolve (node:internal/modules/esm/loader:747:20)
    at ModuleLoader.resolve (node:internal/modules/esm/loader:724:38)
    at ModuleLoader.getModuleJobForImport (node:internal/modules/esm/loader:320:38)
    at ModuleJob._link (node:internal/modules/esm/module_job:182:49)
**[ERROR]** Finished devops check in 0.5s with status: failed
: expected 1 to be +0 // Object.is equality
- Expected
+ Received
- 0
+ 1
 ❯ tests/integration/generate-app.test.js:43:79
     41|         symlinkSync(resolve('node_modules'), link, 'junction');
     42|         const check = spawnSync(python, ['scripts/devops.py', 'check']…
     43|         expect(check.status, `${check.stdout}\n${check.stderr}`.slice(…
       |                                                                               ^
     44|     }, 600_000);
     45| }
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯
 Test Files  1 failed | 2 passed (3)
      Tests  3 failed | 4 passed (7)
   Start at  20:40:48
   Duration  6.12s (tests 98%, transform 1%, import 1%)
**[ERROR]** Finished devops check in 254.8s with status: failed
```

`python scripts/devops.py check` (exit 0)

```text
npm notice 34.5kB src/looks/bright/fonts/lexend/lexend-latin-ext-wght-normal.woff2
npm notice 39.7kB src/looks/bright/fonts/lexend/lexend-latin-wght-normal.woff2
npm notice 4.4kB src/looks/bright/fonts/lexend/OFL.txt
npm notice 7.6kB src/looks/bright/icons.svg
npm notice 179B src/looks/bright/index.css
npm notice 1.1kB src/looks/bright/LICENSE.txt
npm notice 5.9kB src/looks/bright/look.css
npm notice 1.2kB src/looks/bright/primitives.css
npm notice 432B src/looks/neutral/fonts.css
npm notice 352.2kB src/looks/neutral/fonts/InterVariable.woff2
npm notice 4.4kB src/looks/neutral/fonts/OFL.txt
npm notice 7.2kB src/looks/neutral/icons.svg
npm notice 179B src/looks/neutral/index.css
npm notice 4.8kB src/looks/neutral/look.css
npm notice 1.2kB src/looks/neutral/primitives.css
npm notice 3.0kB src/looks/warm/fonts.css
npm notice 20.8kB src/looks/warm/fonts/dm-sans/dm-sans-latin-ext-wght-italic.woff2
npm notice 18.2kB src/looks/warm/fonts/dm-sans/dm-sans-latin-ext-wght-normal.woff2
npm notice 39.7kB src/looks/warm/fonts/dm-sans/dm-sans-latin-wght-italic.woff2
npm notice 36.9kB src/looks/warm/fonts/dm-sans/dm-sans-latin-wght-normal.woff2
npm notice 4.5kB src/looks/warm/fonts/dm-sans/OFL.txt
npm notice 4.4kB src/looks/warm/fonts/outfit/OFL.txt
npm notice 14.8kB src/looks/warm/fonts/outfit/outfit-latin-ext-wght-normal.woff2
npm notice 32.3kB src/looks/warm/fonts/outfit/outfit-latin-wght-normal.woff2
npm notice 9.0kB src/looks/warm/icons.svg
npm notice 179B src/looks/warm/index.css
npm notice 7.0kB src/looks/warm/look.css
npm notice 2.3kB src/looks/warm/primitives.css
npm notice 16.5kB src/testing/geometry.js
npm notice Tarball Details
npm notice name: @gpellicciotta/support.webapp
npm notice version: 0.5.2-pre
npm notice filename: gpellicciotta-support.webapp-0.5.2-pre.tgz
npm notice package size: 1.2 MB
npm notice unpacked size: 2.0 MB
npm notice shasum: afad5fbf25be9e21048dac7b34f279a70d9b3949
npm notice integrity: sha512-Lp4jS60vygIGK[...]+9ZT016Scy1JA==
npm notice total files: 143
npm notice
gpellicciotta-support.webapp-0.5.2-pre.tgz
```
