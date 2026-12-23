## Walkthrough & Validation

### Summary
- Verified that `docs/design/ui-wireframes.html#wf-chip-combo` keeps all 9 `.chip__remove` and 6 `.chip-combo__move` buttons inside their chips and viewport at 320 px and 390 px, in light and dark themes, at 200% text (and with WCAG 1.4.12 text spacing).
- Confirmed commit `713b50b` (T0388) already removed `wf-chip-combo` from the wireframe escape exclusion list in `tests/e2e/ui-wireframes.spec.js`.
- Added explicit button containment and remove-click status-line overflow assertions in `tests/e2e/ui-wireframes.spec.js`.
- Fixed the leftover overflow in `#wf-chip-combo .wireframe-log` in `docs/design/ui-wireframes.html` by adding `overflow-wrap: break-word;` so clicking remove on `support.webapp#T0367 Sortable table` never overflows 320 px screens at 200% text.
- Updated `CHANGELOG.md` under `## v0.7.0-pre`.

### Visual Verification
- 320 px light (200% text): [before](before-320-light.png) -> [after](after-320-light.png)
- 320 px dark (200% text): [before](before-320-dark.png) -> [after](after-320-dark.png)
- 390 px light (200% text): [before](before-390-light.png) -> [after](after-390-light.png)
- 390 px dark (200% text): [before](before-390-dark.png) -> [after](after-390-dark.png)

### Red-Phase Proof (First Run After Adding Assertions)
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js -g "keeps the chip combo screen"`
Exit code: `1`

```text
Running 12 tests using 2 workers
[... 14 lines omitted ...]
  1) [desktop-light] › tests/e2e/ui-wireframes.spec.js:83:5 › keeps the chip combo screen in whole words and in the page at 200% text, at 320 px 

    Error: expect(received).toEqual(expected) // deep equality

    - Expected  - 1
    + Received  + 9

    - Array []
    + Array [
    +   Object {
    +     "element": "p.wireframe-log",
    +     "escapes": "p.wireframe-log",
    +     "overflow": "42 px",
    +     "section": "wf-chip-combo",
    +     "text": "Remove support.webapp#T0367 Sortable table: the component up",
    +   },
    + ]

      123 |         await screen.locator('.chip-combo__chip .chip__remove').first().click();
      124 |         await expect(screen.locator('.wireframe-log')).toContainText('support.webapp#T0367');
    > 125 |         expect(await escapingText(screen)).toEqual([]);
          |                                            ^
      126 |         expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      127 |         expect(errors).toEqual([]);
      128 |     });
[... 86 lines omitted ...]
  4 failed
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:83:5 › keeps the chip combo screen in whole words and in the page at 200% text, at 320 px 
    [desktop-dark] › tests/e2e/ui-wireframes.spec.js:83:5 › keeps the chip combo screen in whole words and in the page at 200% text, at 320 px 
    [mobile-light] › tests/e2e/ui-wireframes.spec.js:83:5 › keeps the chip combo screen in whole words and in the page at 200% text, at 320 px 
    [mobile-dark] › tests/e2e/ui-wireframes.spec.js:83:5 › keeps the chip combo screen in whole words and in the page at 200% text, at 320 px 
  8 passed (11.2s)
```

### Wireframe Spec (After Fix)
Command: `/mnt/dev-volume/Dev-Projects/auth.server/.venv/bin/python scripts/devops.py tests --slow tests/e2e/ui-wireframes.spec.js`
Exit code: `0`

```text
> @gpellicciotta/support.webapp@0.7.0-pre test:slow
> playwright test tests/e2e/ui-wireframes.spec.js
Running 72 tests using 2 workers
[... 69 lines omitted ...]
  ✓  71 [mobile-dark] › tests/e2e/ui-wireframes.spec.js:252:1 › draws the Actions menu more icon as vertical dots matching icon-more (343ms)
  ✓  72 [mobile-dark] › tests/e2e/ui-wireframes.spec.js:132:5 › wraps every screen's text only between words at 320 px with 200% text and text spacing (886ms)
  72 passed (32.5s)
```

### Full Devops Check (After Fix)
Command: `/mnt/dev-volume/Dev-Projects/support.python/.venv/bin/python scripts/devops.py check`
Exit code: `0`

```text
Command: /mnt/dev-volume/Dev-Projects/support.python/.venv/bin/lint-markdown check --offline
Process ID: 1754412
All 29 markdown files passed linting.
Command: /mnt/dev-volume/Dev-Projects/support.python/.venv/bin/python -m ruff check scripts tests
Process ID: 1754527
All checks passed!
Command: /mnt/dev-volume/Dev-Projects/support.python/.venv/bin/python -m ruff format --check scripts tests
Process ID: 1754665
10 files already formatted
Command: /home/dev/.local/state/fnm_multishells/3965222_1796990743253/bin/npm run lint
Process ID: 1754694
> @gpellicciotta/support.webapp@0.7.0-pre lint
> eslint .
Command: /mnt/dev-volume/Dev-Projects/support.python/.venv/bin/python -m pytest
Process ID: 1755329
[... 11 lines omitted ...]
============================== 68 passed in 0.65s ==============================
Command: /home/dev/.local/state/fnm_multishells/3965222_1796990743253/bin/npm test
Process ID: 1755694
> @gpellicciotta/support.webapp@0.7.0-pre test
> vitest run
 Test Files  70 passed (70)
      Tests  2892 passed (2892)
Command: /home/dev/.local/state/fnm_multishells/3965222_1796990743253/bin/npm run test:slow
Process ID: 1757541
Running 1756 tests using 2 workers
[... 1978 lines omitted ...]
  62 skipped
  1694 passed (19.4m)
Command: /home/dev/.local/state/fnm_multishells/3965222_1796990743253/bin/npm run test:integration
Process ID: 2027890
 Test Files  3 passed (3)
      Tests  7 passed (7)
Command: /home/dev/.local/state/fnm_multishells/3965222_1796990743253/bin/npm pack --dry-run
Process ID: 2035386
[... 155 lines omitted ...]
npm notice total files: 146
gpellicciotta-support.webapp-0.7.0-pre.tgz
```
