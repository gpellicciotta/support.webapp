# T0364

## Walkthrough & Validation

`node_modules/.bin/vitest run tests/unit/field.test.js` (exit 1)

```text

 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0364-show-a-field-s-help-text-as-a

 ❯ tests/unit/field.test.js (22 tests | 1 failed) 184ms
   ❯ attachField (10)
     × previews current collapsed help only for a mouse and removes the preview on destroy 18ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/field.test.js > attachField > previews current collapsed help only for a mouse and removes the preview on destroy
AssertionError: expected undefined to be 'Updated help' // Object.is equality

- Expected:
"Updated help"

+ Received:
undefined

 ❯ tests/unit/field.test.js:144:40
    142|         element.querySelector('.field__help').textContent = 'Updated h…
    143|         enter('mouse');
    144|         expect(preview()?.textContent).toBe('Updated help');
       |                                        ^
    145|         toggle.click();
    146|         enter('mouse');

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 21 passed (22)
   Start at  07:26:07
   Duration  720ms (import 41%, tests 30%, transform 28%, worker 1%)
```

`node_modules/.bin/playwright test tests/e2e/field.spec.js -g 'mouse hover previews' --workers=4 --reporter=dot` (exit 1)

```text
[... 108 lines omitted ...]
      54 |     await expect(help).toBeHidden();
      55 |     await page.mouse.move(0, 0);
        at /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0364-show-a-field-s-help-text-as-a/tests/e2e/field.spec.js:52:27

    Error Context: test-results/field-mouse-hover-previews-51315--changing-the-inline-toggle-mobile-dark/error-context.md

  4 failed
    [desktop-light] › tests/e2e/field.spec.js:41:1 › mouse hover previews field help without changing the inline toggle 
    [desktop-dark] › tests/e2e/field.spec.js:41:1 › mouse hover previews field help without changing the inline toggle 
    [mobile-light] › tests/e2e/field.spec.js:41:1 › mouse hover previews field help without changing the inline toggle 
    [mobile-dark] › tests/e2e/field.spec.js:41:1 › mouse hover previews field help without changing the inline toggle
```

`node_modules/.bin/vitest run tests/unit/field.test.js` (exit 0)

```text

 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0364-show-a-field-s-help-text-as-a


 Test Files  1 passed (1)
      Tests  22 passed (22)
   Start at  07:26:28
   Duration  727ms (import 38%, transform 31%, tests 30%, worker 1%)
```

`node_modules/.bin/playwright test tests/e2e/field.spec.js -g 'mouse hover previews' --workers=4 --reporter=dot` (exit 0)

```text
[WebServer] (node:767118) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 4 tests using 4 workers
(node:767196) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:767203) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:767202) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:767195) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
····
  4 passed (2.4s)
```

`python scripts/devops.py check` (exit 1)

```text
[... 1693 lines omitted ...]
    Call log:
      - waiting for locator('#form .form')
       at ../../src/testing/geometry.js:17
      15 |  */
      16 | async function readBox(locator, name) {
    > 17 |     const box = await locator.boundingBox();
         |                               ^
      18 |     if (!box || box.width <= 0 || box.height <= 0) {
      19 |         throw new Error(`Expected ${name} to have a visible bounding box, got ${JSON.stringify(box)}.`);
      20 |     }
        at readBox (/mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0364-show-a-field-s-help-text-as-a/src/testing/geometry.js:17:31)
        at expectRightAligned (/mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0364-show-a-field-s-help-text-as-a/src/testing/geometry.js:256:87)
        at /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0364-show-a-field-s-help-text-as-a/tests/e2e/button-alignment.spec.js:146:11
    Error Context: test-results/button-alignment-form-and-card-buttons-flow-to-the-end-edge-mobile-dark/error-context.md
  9) [mobile-dark] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
    Error: expect(received).toBe(expected) // Object.is equality
    Expected: 6
    Received: 7
      243 |
      244 |     const actionContainers = page.locator('#dialog .toast-demo-actions, #file-download .toast-demo-actions, #accents [data-accent] .toast-demo-actions, #form .form__actions');
    > 245 |     expect(await actionContainers.count()).toBe(6);
          |                                            ^
      246 |     for (const container of await actionContainers.all()) {
      247 |         const edges = await container.evaluate((el) => {
      248 |             const first = el.firstElementChild;
        at /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0364-show-a-field-s-help-text-as-a/tests/e2e/button-alignment.spec.js:245:44
    Error Context: test-results/button-alignment-separate--1c564-gallery-never-touch-borders-mobile-dark/error-context.md
  9 failed
    [desktop-light] › tests/e2e/admin-sessions.spec.js:117:5 › warm admin sessions screen renders table and bulk bar without overflow or small targets 
    [desktop-light] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [desktop-light] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
    [desktop-dark] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [desktop-dark] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
    [mobile-light] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [mobile-light] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
    [mobile-dark] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [mobile-dark] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
  50 skipped
  1193 passed (4.9m)
**[ERROR]** Finished devops check in 305.1s with status: failed
```

Baseline at 97810f0 in `.venv/baseline`.

`../../node_modules/.bin/playwright test tests/e2e/button-alignment.spec.js:142 tests/e2e/button-alignment.spec.js:179 --workers=4 --reporter=dot` (exit 1)

```text
[... 163 lines omitted ...]
      15 |  */
      16 | async function readBox(locator, name) {
    > 17 |     const box = await locator.boundingBox();
         |                               ^
      18 |     if (!box || box.width <= 0 || box.height <= 0) {
      19 |         throw new Error(`Expected ${name} to have a visible bounding box, got ${JSON.stringify(box)}.`);
      20 |     }
        at readBox (/mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0364-show-a-field-s-help-text-as-a/.venv/baseline/src/testing/geometry.js:17:31)
        at expectRightAligned (/mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0364-show-a-field-s-help-text-as-a/.venv/baseline/src/testing/geometry.js:256:87)
        at /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0364-show-a-field-s-help-text-as-a/.venv/baseline/tests/e2e/button-alignment.spec.js:146:11

    Error Context: test-results/button-alignment-form-and-card-buttons-flow-to-the-end-edge-mobile-dark/error-context.md

  8) [mobile-dark] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: 6
    Received: 7

      243 |
      244 |     const actionContainers = page.locator('#dialog .toast-demo-actions, #file-download .toast-demo-actions, #accents [data-accent] .toast-demo-actions, #form .form__actions');
    > 245 |     expect(await actionContainers.count()).toBe(6);
          |                                            ^
      246 |     for (const container of await actionContainers.all()) {
      247 |         const edges = await container.evaluate((el) => {
      248 |             const first = el.firstElementChild;
        at /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0364-show-a-field-s-help-text-as-a/.venv/baseline/tests/e2e/button-alignment.spec.js:245:44

    Error Context: test-results/button-alignment-separate--1c564-gallery-never-touch-borders-mobile-dark/error-context.md

  8 failed
    [desktop-light] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [desktop-light] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
    [desktop-dark] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [desktop-dark] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
    [mobile-light] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [mobile-light] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
    [mobile-dark] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [mobile-dark] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders
```

`node_modules/.bin/playwright test tests/e2e/field.spec.js tests/e2e/tooltip.spec.js tests/e2e/form.spec.js tests/e2e/admin-sessions.spec.js --workers=4 --reporter=dot` (exit 0)

```text
[WebServer] (node:909922) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 116 tests using 4 workers
(node:910036) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:910054) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:910042) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:910039) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
····························(node:911688) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:911696) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:911728) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
·(node:912035) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
····························(node:913048) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:913080) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:913114) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
·(node:913488) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
······················
······(node:915550) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:915614) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
·(node:915620) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:915995) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
·····························
  116 passed (35.1s)
```

`npm run test:integration` (exit 0)

```text

> @gpellicciotta/support.webapp@0.5.2-pre test:integration
> vitest run --config vitest.integration.config.js


 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0364-show-a-field-s-help-text-as-a


 Test Files  3 passed (3)
      Tests  7 passed (7)
   Start at  07:33:25
   Duration  28.98s (tests 100%)
```
