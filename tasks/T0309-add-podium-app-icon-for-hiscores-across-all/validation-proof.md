# Validation Proof

## Gallery Screenshots
- desktop light ([before](before-desktop-light.png), [after](after-desktop-light.png))
- desktop dark ([before](before-desktop-dark.png), [after](after-desktop-dark.png))
- mobile light ([before](before-mobile-light.png), [after](after-mobile-light.png))
- mobile dark ([before](before-mobile-dark.png), [after](after-mobile-dark.png))

## Walkthrough & Validation

`python -m pytest tests/test_generate_app_icons.py -q` (exit 1)

```text
[... 20 lines omitted ...]
variant = 'blue-dimensional'

    @pytest.mark.parametrize("variant", GEN.VARIANTS)
    def test_hiscores_is_generated_in_every_style(variant):
>       assert "hiscores" in GEN.APPS
E       AssertionError: assert 'hiscores' in ['meteo', 'verkeersregels-quiz', 'counters', 'todos', 'auth', 'family-portal', ...]
E        +  where ['meteo', 'verkeersregels-quiz', 'counters', 'todos', 'auth', 'family-portal', ...] = GEN.APPS

tests\test_generate_app_icons.py:81: AssertionError
____________ test_hiscores_is_generated_in_every_style[blue-flat] _____________
[gw6] win32 -- Python 3.15.2 C:\Users\giova\AppData\Local\Programs\Python\Python315\python.exe

variant = 'blue-flat'

    @pytest.mark.parametrize("variant", GEN.VARIANTS)
    def test_hiscores_is_generated_in_every_style(variant):
>       assert "hiscores" in GEN.APPS
E       AssertionError: assert 'hiscores' in ['meteo', 'verkeersregels-quiz', 'counters', 'todos', 'auth', 'family-portal', ...]
E        +  where ['meteo', 'verkeersregels-quiz', 'counters', 'todos', 'auth', 'family-portal', ...] = GEN.APPS

tests\test_generate_app_icons.py:81: AssertionError
____________ test_hiscores_is_generated_in_every_style[white-flat] ____________
[gw5] win32 -- Python 3.15.2 C:\Users\giova\AppData\Local\Programs\Python\Python315\python.exe

variant = 'white-flat'

    @pytest.mark.parametrize("variant", GEN.VARIANTS)
    def test_hiscores_is_generated_in_every_style(variant):
>       assert "hiscores" in GEN.APPS
E       AssertionError: assert 'hiscores' in ['meteo', 'verkeersregels-quiz', 'counters', 'todos', 'auth', 'family-portal', ...]
E        +  where ['meteo', 'verkeersregels-quiz', 'counters', 'todos', 'auth', 'family-portal', ...] = GEN.APPS

tests\test_generate_app_icons.py:81: AssertionError
=========================== short test summary info ===========================
FAILED tests/test_generate_app_icons.py::test_hiscores_is_generated_in_every_style[white-dimensional]
FAILED tests/test_generate_app_icons.py::test_hiscores_is_generated_in_every_style[blue-dimensional]
FAILED tests/test_generate_app_icons.py::test_hiscores_is_generated_in_every_style[blue-flat]
FAILED tests/test_generate_app_icons.py::test_hiscores_is_generated_in_every_style[white-flat]
4 failed, 15 passed in 5.27s
```

`node node_modules/@playwright/test/cli.js test tests/e2e/app-icon-gallery.spec.js --project desktop-light --output test-results/t0309-red` (exit 1)

```text
[... 2 lines omitted ...]

Running 1 test using 1 worker

(node:32800) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:32800) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  x  1 [desktop-light] › tests\e2e\app-icon-gallery.spec.js:3:1 › shows every app icon rendition without broken images or browser errors (5.6s)


  1) [desktop-light] › tests\e2e\app-icon-gallery.spec.js:3:1 › shows every app icon rendition without broken images or browser errors 

    Error: expect(locator).toHaveCount(expected) failed

    Locator:  getByRole('img', { name: 'hiscores icon', exact: true })
    Expected: 4
    Received: 0
    Timeout:  5000ms

    Call log:
      - Expect "toHaveCount" getByRole('img', { name: 'hiscores icon', exact: true }) with timeout 5000ms
      - waiting for getByRole('img', { name: 'hiscores icon', exact: true })
        14 × locator resolved to 0 elements
           - unexpected value "0"


      19 |     await expect(page.getByRole('heading', { name: 'App icon gallery' })).toBeVisible();
      20 |     // Four styles of thirteen apps, each with a touch and a maskable install icon preview.
    > 21 |     await expect(page.getByRole('img', { name: 'hiscores icon', exact: true })).toHaveCount(4);
         |                                                                                 ^
      22 |     await expect(page.locator('img.touch')).toHaveCount(52);
      23 |     await expect(page.locator('img.maskable')).toHaveCount(52);
      24 |     await page.waitForLoadState('networkidle');
        at C:\Dev-Projects\support.webapp\tests\e2e\app-icon-gallery.spec.js:21:81

    Error Context: test-results\t0309-red\app-icon-gallery-shows-eve-84197-en-images-or-browser-errors-desktop-light\error-context.md

  1 failed
    [desktop-light] › tests\e2e\app-icon-gallery.spec.js:3:1 › shows every app icon rendition without broken images or browser errors
```

`node node_modules/@playwright/test/cli.js test tests/e2e/app-icon-gallery.spec.js --output test-results/t0309-after` (exit 0)

```text
[WebServer] (node:27696) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 4 tests using 4 workers

(node:6120) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:17476) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:25224) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:38828) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:6120) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:17476) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:25224) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:38828) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ok 2 [desktop-dark] › tests\e2e\app-icon-gallery.spec.js:3:1 › shows every app icon rendition without broken images or browser errors (2.5s)
  ok 1 [mobile-dark] › tests\e2e\app-icon-gallery.spec.js:3:1 › shows every app icon rendition without broken images or browser errors (2.5s)
  ok 3 [mobile-light] › tests\e2e\app-icon-gallery.spec.js:3:1 › shows every app icon rendition without broken images or browser errors (2.4s)
  ok 4 [desktop-light] › tests\e2e\app-icon-gallery.spec.js:3:1 › shows every app icon rendition without broken images or browser errors (2.5s)

  4 passed (4.6s)
```

