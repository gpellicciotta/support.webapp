## Walkthrough & Validation

### Summary
Changed `.banner` from `align-items: center` to `align-items: flex-start`, added a private `--_banner-text-pad` token that keeps single-line text centered on 44 px inline actions, and offset `.banner > .icon` with `margin-block-start: max(0px, var(--_banner-text-pad) + (1lh - var(--icon-md)) / 2)` so the icon stays aligned with the first text line across widths, looks, 200% text zoom, and WCAG 1.4.12 text spacing.

### Visual Verification Screenshots
- Before (320 px light): [before-banner-320-light.png](before-banner-320-light.png)
- After (320 px light): [after-banner-320-light.png](after-banner-320-light.png)
- Before (390 px light): [before-banner-390-light.png](before-banner-390-light.png)
- After (390 px light): [after-banner-390-light.png](after-banner-390-light.png)
- Before (390 px dark): [before-banner-390-dark.png](before-banner-390-dark.png)
- After (390 px dark): [after-banner-390-dark.png](after-banner-390-dark.png)
- Before (1440 px light): [before-banner-1440-light.png](before-banner-1440-light.png)
- After (1440 px light): [after-banner-1440-light.png](after-banner-1440-light.png)
- Before (1440 px dark): [before-banner-1440-dark.png](before-banner-1440-dark.png)
- After (1440 px dark): [after-banner-1440-dark.png](after-banner-1440-dark.png)

### Red-Phase Proof (Before Fix)

Command: `/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/.bin/vitest run tests/unit/banner.test.js`
Exit code: `1`

```text
 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0381-align-the-banner-icon-with-the-first-text

 ❯ tests/unit/banner.test.js (2 tests | 2 failed) 7ms
   ❯ banner component styles (2)
     × top-aligns banner items so icons stay on the first text line instead of centering across wrapped lines 5ms
     × offsets the leading icon to the first text line and matches inline action height without foreign selectors 1ms

 FAIL  tests/unit/banner.test.js > banner component styles > top-aligns banner items so icons stay on the first text line instead of centering across wrapped lines
AssertionError: expected '\n.banner {\n  display: flex;\n  flex…' to match /\.banner\s*\{[^}]*align-items:\s*flex…/
[... 140 lines omitted ...]
 Test Files  1 failed (1)
      Tests  2 failed (2)
```

Command: `/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/.bin/playwright test tests/e2e/button-alignment.spec.js -g "banner icons align with the first text line" --project=mobile-light`
Exit code: `1`

```text
Running 1 test using 1 worker

     1 …gn with the first text line across widths, looks, text zoom, and spacing
  ✘  1 … the first text line across widths, looks, text zoom, and spacing (1.2s)

  1) [mobile-light] › tests/e2e/button-alignment.spec.js:76:1 › banner icons align with the first text line across widths, looks, text zoom, and spacing

    Error: Expected neutral 320px: You can view this list only. Its owner can give you edit access. icon vs first text line within 2px, got 40405.44px vs 40393.44px (delta 12px).

       at ../../src/testing/geometry.js:112
[... 14 lines omitted ...]
  1 failed
    [mobile-light] › tests/e2e/button-alignment.spec.js:76:1 › banner icons align with the first text line across widths, looks, text zoom, and spacing
```

### Green-Phase Proof (After Fix)

Command: `/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/.bin/vitest run`
Exit code: `0`

```text
 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0381-align-the-banner-icon-with-the-first-text


 Test Files  70 passed (70)
      Tests  2830 passed (2830)
   Start at  11:42:16
   Duration  5.16s (environment 43%, tests 31%, import 21%, transform 5%, worker 1%)
```

Command: `/mnt/dev-volume/Dev-Projects/auth.server/.venv/bin/pytest -o addopts="" -q`
Exit code: `0`

```text
....................................................................     [100%]
68 passed in 15.57s
```

Command: `/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/.bin/playwright test tests/e2e/button-alignment.spec.js`
Exit code: `0`

```text
Running 36 tests using 6 workers
[... 30 lines omitted ...]
  ✓   4 …the first text line across widths, looks, text zoom, and spacing (6.3s)
  ✓  10 …the first text line across widths, looks, text zoom, and spacing (6.2s)
  ✓  19 …the first text line across widths, looks, text zoom, and spacing (6.2s)
  ✓  28 …the first text line across widths, looks, text zoom, and spacing (4.9s)
  36 passed (16.1s)
```

Command: `/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/.bin/playwright test tests/e2e/verify-ui.spec.js --project=desktop-light --project=mobile-dark`
Exit code: `0`

```text
Running 66 tests using 6 workers
[... 110 lines omitted ...]
  ✓  57 …shell-portal passes every verifier check in the bright look blue (2.3s)
  ✓  58 …ell-portal passes every verifier check in the bright look yellow (2.4s)
  ✓  59 … shell-portal passes every verifier check in the bright look red (2.5s)
  5 skipped
  61 passed (35.6s)
```

Command: `/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/.bin/eslint . && lint-markdown check --offline`
Exit code: `0`

```text
All 29 markdown files passed linting.
```

Command: `node /home/dev/.gemini/antigravity-cli/brain/ae32bfa0-5a18-4b06-b59d-a9d4e2f00372/scratch/capture-banners.mjs after`
Exit code: `0`

```text
Captured /mnt/dev-volume/Dev-Projects/support.webapp/.plan/tasks/T0381-align-the-banner-icon-with-the-first-text/after-banner-320-light.png (HTTP 200, overflow=0, problems=0)
Captured /mnt/dev-volume/Dev-Projects/support.webapp/.plan/tasks/T0381-align-the-banner-icon-with-the-first-text/after-banner-390-light.png (HTTP 200, overflow=0, problems=0)
Captured /mnt/dev-volume/Dev-Projects/support.webapp/.plan/tasks/T0381-align-the-banner-icon-with-the-first-text/after-banner-390-dark.png (HTTP 200, overflow=0, problems=0)
Captured /mnt/dev-volume/Dev-Projects/support.webapp/.plan/tasks/T0381-align-the-banner-icon-with-the-first-text/after-banner-1440-light.png (HTTP 200, overflow=0, problems=0)
Captured /mnt/dev-volume/Dev-Projects/support.webapp/.plan/tasks/T0381-align-the-banner-icon-with-the-first-text/after-banner-1440-dark.png (HTTP 200, overflow=0, problems=0)
```
