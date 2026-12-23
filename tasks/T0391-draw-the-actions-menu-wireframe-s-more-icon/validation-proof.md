## Walkthrough & Validation

### Summary
- Updated `#wf-actions-menu-icon-more` in `docs/design/ui-wireframes.html` to three vertical dots (`cx="12"`, `cy="5|12|19"`, `r="1"`), matching `icon-more` in `src/looks/neutral/icons.svg`.
- Added a Playwright page test in `tests/e2e/ui-wireframes.spec.js` asserting the symbol's three dots share one `cx`, differ in `cy`, and match `icon-more`.
- Recorded the change in `CHANGELOG.md`.

### Visual Verification
- Desktop light: [before](before-desktop-light.png) -> [after](after-desktop-light.png)
- Desktop dark: [before](before-desktop-dark.png) -> [after](after-desktop-dark.png)
- Mobile light: [before](before-mobile-light.png) -> [after](after-mobile-light.png)
- Mobile dark: [before](before-mobile-dark.png) -> [after](after-mobile-dark.png)

### Red-Phase Proof (Before Fix)
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --project desktop-light -g "draws the Actions menu more icon"`
Exit code: `1`

```text
Running 1 test using 1 worker

     1 …1 › draws the Actions menu more icon as vertical dots matching icon-more
  ✘  1 …s the Actions menu more icon as vertical dots matching icon-more (388ms)

  1) [desktop-light] › tests/e2e/ui-wireframes.spec.js:232:1 › draws the Actions menu more icon as vertical dots matching icon-more 

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: 1
    Received: 3

      239 |     })));
      240 |     expect(dots).toHaveLength(3);
    > 241 |     expect(new Set(dots.map(dot => dot.cx)).size).toBe(1);
          |                                                   ^
      242 |     expect(new Set(dots.map(dot => dot.cy)).size).toBe(3);
      243 |     const sprite = await readFile(new URL('../../src/looks/neutral/icons.svg', import.meta.url), 'utf8');
      244 |     const spriteDots = await page.evaluate(markup => {
        at /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0391-draw-the-actions-menu-wireframe-s-more-icon/tests/e2e/ui-wireframes.spec.js:241:51

  1 failed
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:232:1 › draws the Actions menu more icon as vertical dots matching icon-more 
```

### Completion Check (After Fix)
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js`
Exit code: `0`

```text
Running 72 tests using 2 workers
[... 71 lines omitted ...]
  ✓  71 …spec.js:190:1 › scopes the shared screen helpers to one section (173ms)     72 … › draws the Actions menu more icon as vertical dots matching icon-more
  ✓  72 … the Actions menu more icon as vertical dots matching icon-more (473ms)  ✓  70 …xt only between words at 320 px with 200% text and text spacing (965ms)
  72 passed (28.4s)
```

### Lint and Fast Suite
Command: `npm run lint && npm test`
Exit code: `0`

```text
> @gpellicciotta/support.webapp@0.7.0-pre lint
> eslint .


> @gpellicciotta/support.webapp@0.7.0-pre test
> vitest run


 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0391-draw-the-actions-menu-wireframe-s-more-icon


 Test Files  70 passed (70)
      Tests  2892 passed (2892)
   Start at  16:50:30
   Duration  5.31s (environment 33%, tests 26%, import 21%, transform 19%, worker 1%)

    Isolate  70 workers spawned · ~356ms startup each (spawn + environment, per file)
             at least ~1.91s faster with isolate: false — reuses workers across files instead of one per file
```

### Markdown Lint
Command: `lint-markdown check --offline`
Exit code: `0`

```text
All 29 markdown files passed linting.
```
