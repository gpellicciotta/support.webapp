# T0318 verification

## Walkthrough & Validation

`npx vitest run tests/unit/admin-console.test.js -t brand` (exit 0)

```text

 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0318-let-the-admin-console-frame-show-the-app


 Test Files  1 passed (1)
      Tests  2 passed | 17 skipped (19)
   Start at  21:00:33
   Duration  874ms (transform 50%, environment 29%, import 16%, tests 4%)
```

`PHASE=before npx playwright test admin-console.spec.js -g 'admin console brand'` (exit 1)

```text
[... 84 lines omitted ...]
      15 |     const title = brand.locator('span');
    > 16 |     await expect(logo).toBeVisible();
         |                        ^
      17 |     expect(await logo.evaluate(image => image.complete && image.naturalWidth > 0)).toBe(true);
      18 |     await expect(title).toHaveText('Admin Console');
      19 |     await expectCenterAligned(logo, title);
        at /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0318-let-the-admin-console-frame-show-the-app/tests/e2e/admin-console.spec.js:16:24

    Error Context: test-results/admin-console-admin-consol-2493d-d-app-icon-before-its-title-mobile-light/error-context.md

  4) [mobile-dark] › tests/e2e/admin-console.spec.js:9:1 › admin console brand aligns the loaded app icon before its title 

    Error: expect(locator).toBeVisible() failed

    Locator: locator('[data-admin-console-brand]').locator('img.app__brand-logo')
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found

    Call log:
      - Expect "toBeVisible" locator('[data-admin-console-brand]').locator('img.app__brand-logo') with timeout 5000ms
      - waiting for locator('[data-admin-console-brand]').locator('img.app__brand-logo')


      14 |     const logo = brand.locator('img.app__brand-logo');
      15 |     const title = brand.locator('span');
    > 16 |     await expect(logo).toBeVisible();
         |                        ^
      17 |     expect(await logo.evaluate(image => image.complete && image.naturalWidth > 0)).toBe(true);
      18 |     await expect(title).toHaveText('Admin Console');
      19 |     await expectCenterAligned(logo, title);
        at /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0318-let-the-admin-console-frame-show-the-app/tests/e2e/admin-console.spec.js:16:24

    Error Context: test-results/admin-console-admin-consol-2493d-d-app-icon-before-its-title-mobile-dark/error-context.md

  4 failed
    [desktop-light] › tests/e2e/admin-console.spec.js:9:1 › admin console brand aligns the loaded app icon before its title 
    [desktop-dark] › tests/e2e/admin-console.spec.js:9:1 › admin console brand aligns the loaded app icon before its title 
    [mobile-light] › tests/e2e/admin-console.spec.js:9:1 › admin console brand aligns the loaded app icon before its title 
    [mobile-dark] › tests/e2e/admin-console.spec.js:9:1 › admin console brand aligns the loaded app icon before its title
```

`npx vitest run tests/unit/admin-console.test.js -t 'decorative app logo'` (exit 1)

```text

 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0318-let-the-admin-console-frame-show-the-app

 ❯ tests/unit/admin-console.test.js (19 tests | 2 failed | 17 skipped) 30ms
   ❯ createAdminConsole shell, marks, titles, and skip link (6)
     × places a decorative app logo before the title in showShell 25ms
     × places a decorative app logo before the title in showSignedOut 3ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/admin-console.test.js > createAdminConsole shell, marks, titles, and skip link > places a decorative app logo before the title in showShell
 FAIL  tests/unit/admin-console.test.js > createAdminConsole shell, marks, titles, and skip link > places a decorative app logo before the title in showSignedOut
AssertionError: expected 'Reports' to have a length of 2 but got 1

- Expected
+ Received

- 2
+ 1

 ❯ tests/unit/admin-console.test.js:195:34
    193|         frame[show]();
    194|         const brand = frame.element.querySelector('.app__brand');
    195|         expect(brand.childNodes).toHaveLength(2);
       |                                  ^
    196|         const [logo, title] = brand.children;
    197|         expect(logo.matches('img.app__brand-logo[src="/app.png"][alt="…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯


 Test Files  1 failed (1)
      Tests  2 failed | 17 skipped (19)
   Start at  21:00:46
   Duration  621ms (environment 49%, transform 24%, import 20%, tests 6%, worker 1%)
```

`PHASE=after npx playwright test admin-console.spec.js -g 'admin console brand'` (exit 0)

```text
[WebServer] (node:3096454) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 4 tests using 4 workers

(node:3096469) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:3096472) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:3096471) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:3096470) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  3 [mobile-light] › tests/e2e/admin-console.spec.js:9:1 › admin console brand aligns the loaded app icon before its title (1.0s)
  ✓  2 [mobile-dark] › tests/e2e/admin-console.spec.js:9:1 › admin console brand aligns the loaded app icon before its title (1.0s)
  ✓  1 [desktop-light] › tests/e2e/admin-console.spec.js:9:1 › admin console brand aligns the loaded app icon before its title (1.1s)
  ✓  4 [desktop-dark] › tests/e2e/admin-console.spec.js:9:1 › admin console brand aligns the loaded app icon before its title (1.0s)

  4 passed (1.8s)
```

`npx vitest run tests/unit/admin-console.test.js` (exit 0)

```text

 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0318-let-the-admin-console-frame-show-the-app


 Test Files  1 passed (1)
      Tests  19 passed (19)
   Start at  21:01:14
   Duration  729ms (environment 36%, tests 29%, transform 22%, import 12%, worker 1%)
```

`PHASE=before npx playwright test admin-console.spec.js -g 'admin console brand' --project='mobile-*'` (exit 1)

```text
[... 26 lines omitted ...]

      18 |     const logo = brand.locator('img.app__brand-logo');
      19 |     const title = brand.locator('span');
    > 20 |     await expect(logo).toBeVisible();
         |                        ^
      21 |     expect(await logo.evaluate(image => image.complete && image.naturalWidth > 0)).toBe(true);
      22 |     await expect(title).toHaveText('Admin Console');
      23 |     await expectCenterAligned(logo, title);
        at /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0318-let-the-admin-console-frame-show-the-app/tests/e2e/admin-console.spec.js:20:24

    Error Context: test-results/admin-console-admin-consol-2493d-d-app-icon-before-its-title-mobile-light/error-context.md

  2) [mobile-dark] › tests/e2e/admin-console.spec.js:9:1 › admin console brand aligns the loaded app icon before its title 

    Error: expect(locator).toBeVisible() failed

    Locator: locator('[data-admin-console-brand]').locator('img.app__brand-logo')
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found

    Call log:
      - Expect "toBeVisible" locator('[data-admin-console-brand]').locator('img.app__brand-logo') with timeout 5000ms
      - waiting for locator('[data-admin-console-brand]').locator('img.app__brand-logo')


      18 |     const logo = brand.locator('img.app__brand-logo');
      19 |     const title = brand.locator('span');
    > 20 |     await expect(logo).toBeVisible();
         |                        ^
      21 |     expect(await logo.evaluate(image => image.complete && image.naturalWidth > 0)).toBe(true);
      22 |     await expect(title).toHaveText('Admin Console');
      23 |     await expectCenterAligned(logo, title);
        at /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0318-let-the-admin-console-frame-show-the-app/tests/e2e/admin-console.spec.js:20:24

    Error Context: test-results/admin-console-admin-consol-2493d-d-app-icon-before-its-title-mobile-dark/error-context.md

  2 failed
    [mobile-light] › tests/e2e/admin-console.spec.js:9:1 › admin console brand aligns the loaded app icon before its title 
    [mobile-dark] › tests/e2e/admin-console.spec.js:9:1 › admin console brand aligns the loaded app icon before its title
```

`PHASE=after npx playwright test admin-console.spec.js -g 'admin console brand' --project='mobile-*'` (exit 0)

```text
[WebServer] (node:3100126) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 2 tests using 2 workers

(node:3100140) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:3100141) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  1 [mobile-light] › tests/e2e/admin-console.spec.js:9:1 › admin console brand aligns the loaded app icon before its title (1.0s)
  ✓  2 [mobile-dark] › tests/e2e/admin-console.spec.js:9:1 › admin console brand aligns the loaded app icon before its title (957ms)

  2 passed (1.7s)
```

`PATH="$PWD/.venv/bin:$PATH" python scripts/devops.py check` (exit 1)

```text
[... 1640 lines omitted ...]
Command: /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0318-let-the-admin-console-frame-show-the-app/.venv/bin/python -m ruff check scripts
Process ID: 3138713
All checks passed!
Command: /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0318-let-the-admin-console-frame-show-the-app/.venv/bin/python -m ruff format --check scripts
Process ID: 3138745
2 files already formatted
Command: /home/dev/.local/state/fnm_multishells/3089788_1797886768508/bin/npm run lint
Process ID: 3138794
> sample-bright@0.1.0-pre lint
> eslint .
Oops! Something went wrong! :(
ESLint: 9.39.5
Error [ERR_MODULE_NOT_FOUND]: Cannot find package '@stylistic/eslint-plugin' imported from /tmp/design-generate-L1CquZ/sample-bright/eslint.config.js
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
   Start at  21:06:13
   Duration  5.88s (tests 98%, transform 1%, import 1%)
**[ERROR]** Finished devops check in 261.1s with status: failed
```

`npx playwright test admin-console.spec.js` (exit 0)

```text
[... 39 lines omitted ...]
  ✓  12 [desktop-dark] › tests/e2e/admin-console.spec.js:170:5 › bright admin console frame and forbidden gate pass layout and target checks (1.1s)
  ✓  11 [desktop-dark] › tests/e2e/admin-console.spec.js:170:5 › warm admin console frame and forbidden gate pass layout and target checks (1.1s)
(node:3140334) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:3140345) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:3140353) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:3140363) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:3140370) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:3140377) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  13 [mobile-light] › tests/e2e/admin-console.spec.js:9:1 › admin console brand aligns the loaded app icon before its title (1.0s)
  ✓  16 [mobile-light] › tests/e2e/admin-console.spec.js:170:5 › neutral admin console frame and forbidden gate pass layout and target checks (903ms)
  ✓  15 [mobile-light] › tests/e2e/admin-console.spec.js:129:1 › admin console demo shows the forbidden gate, transitions to signed-out shell, and returns cleanly (1.2s)
(node:3141009) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  17 [mobile-light] › tests/e2e/admin-console.spec.js:170:5 › warm admin console frame and forbidden gate pass layout and target checks (1.1s)
  ✓  14 [mobile-light] › tests/e2e/admin-console.spec.js:67:1 › admin console demo moves between screens by hash and back button, updates marks and titles, and preserves route on skip link (1.4s)
  ✓  18 [mobile-light] › tests/e2e/admin-console.spec.js:170:5 › bright admin console frame and forbidden gate pass layout and target checks (1.1s)
(node:3141029) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:3141046) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:3141107) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:3141092) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:3141156) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  19 [mobile-dark] › tests/e2e/admin-console.spec.js:9:1 › admin console brand aligns the loaded app icon before its title (923ms)
  ✓  23 [mobile-dark] › tests/e2e/admin-console.spec.js:170:5 › neutral admin console frame and forbidden gate pass layout and target checks (981ms)
  ✓  20 [mobile-dark] › tests/e2e/admin-console.spec.js:67:1 › admin console demo moves between screens by hash and back button, updates marks and titles, and preserves route on skip link (1.3s)
  ✓  22 [mobile-dark] › tests/e2e/admin-console.spec.js:170:5 › bright admin console frame and forbidden gate pass layout and target checks (1.2s)
  ✓  21 [mobile-dark] › tests/e2e/admin-console.spec.js:129:1 › admin console demo shows the forbidden gate, transitions to signed-out shell, and returns cleanly (1.3s)
  ✓  24 [mobile-dark] › tests/e2e/admin-console.spec.js:170:5 › warm admin console frame and forbidden gate pass layout and target checks (1.2s)

  24 passed (7.4s)
```

`PATH="$PWD/.venv/bin:$PATH" python scripts/devops.py check` (exit 0)

```text
[... 1680 lines omitted ...]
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
npm notice shasum: bb56425f7192e5ae117c293b0389e615a0b7da15
npm notice integrity: sha512-vqL8MSf2Mngqt[...]GnwyMgzLoMaag==
npm notice total files: 143
npm notice
gpellicciotta-support.webapp-0.5.2-pre.tgz
```
