## Walkthrough & Validation

### Summary
Removed the six T0386 sections (`menu`, `popover`, `tooltip`, `toast`, `account-menu`, `detail-panel`) from `KNOWN_ESCAPES` in `tests/e2e/word-wrap.spec.js` and fixed every escaping-text failure at 320 px and 390 px with 200% text and WCAG 1.4.12 text spacing:
- Clamped `.menu` and `.popover` minimum and maximum inline sizes to `100%` and `calc(100vw - var(--space-4))`, switched `.menu__item` to a shrinkable grid track, and capped narrow inline padding and gaps.
- Wrapped `.toast` action buttons onto a new end-aligned row with `flex: none` instead of shrinking them narrower than their labels.
- Gave `.detail-panel` `min-inline-size: 0`, switched `.detail-panel__title` from `white-space: nowrap` clipping to word wrapping, and constrained `.detail-panel__actions [role='group']` and `.inline-confirm`.
- Clamped `.tooltip` inline size to `100%` and viewport width, and added ellipsis truncation for overlong single-line `.tooltip--label` text.
- Capped `.button` inline size and narrow-viewport padding, using `display: inline-block; align-content: center` on bare-text buttons so single overlong words wrap inside the button without shrinking its min-content width.
- Allowed `.top-bar-frame` to wrap and gallery section paragraphs to break overlong tokens.

### Visual Verification Screenshots (320 px, 200% text)
- Detail panel (light): [before-detail-panel-320-light.png](before-detail-panel-320-light.png), [after-detail-panel-320-light.png](after-detail-panel-320-light.png)
- Detail panel (dark): [before-detail-panel-320-dark.png](before-detail-panel-320-dark.png), [after-detail-panel-320-dark.png](after-detail-panel-320-dark.png)
- Menu (light): [before-menu-320-light.png](before-menu-320-light.png), [after-menu-320-light.png](after-menu-320-light.png)
- Menu (dark): [before-menu-320-dark.png](before-menu-320-dark.png), [after-menu-320-dark.png](after-menu-320-dark.png)
- Popover (light): [before-popover-320-light.png](before-popover-320-light.png), [after-popover-320-light.png](after-popover-320-light.png)
- Popover (dark): [before-popover-320-dark.png](before-popover-320-dark.png), [after-popover-320-dark.png](after-popover-320-dark.png)
- Toast (light): [before-toast-320-light.png](before-toast-320-light.png), [after-toast-320-light.png](after-toast-320-light.png)
- Toast (dark): [before-toast-320-dark.png](before-toast-320-dark.png), [after-toast-320-dark.png](after-toast-320-dark.png)
- Tooltip (light): [before-tooltip-320-light.png](before-tooltip-320-light.png), [after-tooltip-320-light.png](after-tooltip-320-light.png)
- Tooltip (dark): [before-tooltip-320-dark.png](before-tooltip-320-dark.png), [after-tooltip-320-dark.png](after-tooltip-320-dark.png)
- Account menu (light): [before-account-menu-320-light.png](before-account-menu-320-light.png), [after-account-menu-320-light.png](after-account-menu-320-light.png)
- Account menu (dark): [before-account-menu-320-dark.png](before-account-menu-320-dark.png), [after-account-menu-320-dark.png](after-account-menu-320-dark.png)

### Red-Phase Proof (Before Fix)

Command: `npx playwright test tests/e2e/word-wrap.spec.js --project=mobile-light --reporter=line`
Exit code: `1`

```text
Running 20 tests using 6 workers
[... 14 lines omitted ...]
  1) [mobile-light] › tests/e2e/word-wrap.spec.js:23:9 › gallery text stays inside its boxes at 390 px with 200% text
    +   Object {
    +     "element": "button.menu__item",
    +     "escapes": "div.card-specimens.overlay-specimens",
    +     "overflow": "6 px",
    +     "section": "menu",
    +     "text": "Remove from this list",
    +   },
  2) [mobile-light] › tests/e2e/word-wrap.spec.js:23:9 › gallery text stays inside its boxes at 320 px with 200% text and text spacing
    +   Object { "element": "h3.detail-panel__title", "escapes": "div.detail-panel-frame", "overflow": "13 px, clipped", "section": "detail-panel", "text": "South relay" }
    +   Object { "element": "button.menu__item.is-hover", "escapes": "div.card-specimens.overlay-specimens", "overflow": "35 px", "section": "menu", "text": "In progress (hover)" }
    +   Object { "element": "span.checkbox__label", "escapes": "div.card-specimens.overlay-specimens", "overflow": "39 px", "section": "popover", "text": "Completed" }
    +   Object { "element": "button.button.button--quiet", "escapes": "button.button.button--quiet", "overflow": "2 px", "section": "toast", "text": "Undo" }
    +   Object { "element": "p", "escapes": "p", "overflow": "7 px", "section": "tooltip", "text": "Supplementary text appears on focus or mouse hover. Escape d" }
    +   Object { "element": "span.avatar.avatar--sm.avatar--initials", "escapes": "div.top-bar-frame", "overflow": "9 px", "section": "account-menu", "text": "AN" }
[... 240 lines omitted ...]
  4 failed
    [mobile-light] › tests/e2e/word-wrap.spec.js:23:9 › gallery text stays inside its boxes at 390 px with 200% text
    [mobile-light] › tests/e2e/word-wrap.spec.js:23:9 › gallery text stays inside its boxes at 390 px with 200% text and text spacing
    [mobile-light] › tests/e2e/word-wrap.spec.js:23:9 › gallery text stays inside its boxes at 320 px with 200% text
    [mobile-light] › tests/e2e/word-wrap.spec.js:23:9 › gallery text stays inside its boxes at 320 px with 200% text and text spacing
  16 passed (5.0s)
```

### Green-Phase Proof (After Fix)

Command: `/mnt/dev-volume/Dev-Projects/support.python/.venv/bin/python scripts/devops.py lint`
Exit code: `0`

```text
Command: /mnt/dev-volume/Dev-Projects/support.python/.venv/bin/lint-markdown check --offline
Process ID: 2022079
All 29 markdown files passed linting.
Command: /mnt/dev-volume/Dev-Projects/support.python/.venv/bin/python -m ruff check scripts tests
Process ID: 2022194
All checks passed!
Command: /mnt/dev-volume/Dev-Projects/support.python/.venv/bin/python -m ruff format --check scripts tests
Process ID: 2022221
10 files already formatted
Command: /home/dev/.local/state/fnm_multishells/3965222_1796990743253/bin/npm run lint
Process ID: 2022253
> @gpellicciotta/support.webapp@0.5.2-pre lint
> eslint .
```

Command: `npx vitest run`
Exit code: `0`

```text
 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0386-keep-menu-popover-tooltip-toast-account-menu-and


 Test Files  70 passed (70)
      Tests  2831 passed (2831)
   Start at  12:04:53
   Duration  9.32s (environment 34%, transform 26%, tests 22%, import 17%, worker 1%)
```

Command: `/mnt/dev-volume/Dev-Projects/auth.server/.venv/bin/pytest -o addopts="" -q`
Exit code: `0`

```text
....................................................................     [100%]
68 passed in 0.56s
```

Command: `npx playwright test tests/e2e/word-wrap.spec.js tests/e2e/ui-wireframes.spec.js tests/e2e/menu.spec.js tests/e2e/popover.spec.js tests/e2e/tooltip.spec.js tests/e2e/toast.spec.js tests/e2e/account-menu.spec.js tests/e2e/detail-panel.spec.js tests/e2e/button.spec.js tests/e2e/button-alignment.spec.js tests/e2e/selection.spec.js tests/e2e/shell.spec.js --reporter=line`
Exit code: `0`

```text
Running 504 tests using 6 workers
[... 496 lines omitted ...]
[497/504] …s its text inside its boxes at 320 px with 200% text and text spacing
[498/504] …s keep their buttons beside a wrapped label at 1280 px with 100% text
[499/504] …ps keep their buttons beside a wrapped label at 390 px with 100% text
[500/504] …s/e2e/word-wrap.spec.js:170:1 › a hidden entry-list chip stays hidden
[501/504] …ount menu, and detail panel keep text inside at 390 px with 200% text
[502/504] …tail panel keep text inside at 390 px with 200% text and text spacing
[503/504] …ount menu, and detail panel keep text inside at 320 px with 200% text
[504/504] …tail panel keep text inside at 320 px with 200% text and text spacing
  30 skipped
  474 passed (2.0m)
```

Command: `npx playwright test tests/e2e/verify-ui.spec.js --project=desktop-light --project=mobile-dark --reporter=line`
Exit code: `0`

```text
Running 66 tests using 6 workers
[... 140 lines omitted ...]
[66/66] …390:9 › shell-portal passes every verifier check in the bright look red
  5 skipped
  61 passed (1.0m)
```

Command: `SUPPORT_WEBAPP_PYTHON=/mnt/dev-volume/Dev-Projects/support.python/.venv/bin/python npm run test:integration`
Exit code: `0`

```text
> @gpellicciotta/support.webapp@0.5.2-pre test:integration
> vitest run --config vitest.integration.config.js


 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0386-keep-menu-popover-tooltip-toast-account-menu-and


 Test Files  3 passed (3)
      Tests  7 passed (7)
   Start at  12:05:48
   Duration  46.23s (tests 100%)
```

Command: `npm pack --dry-run`
Exit code: `0`

```text
npm notice 📦  @gpellicciotta/support.webapp@0.5.2-pre
[... 148 lines omitted ...]
npm notice total files: 146
```

Command: `node /home/dev/.gemini/antigravity-cli/brain/04ea4c02-5e7d-43e0-bf76-cc215fb2a0b9/scratch/capture-t0386.mjs after`
Exit code: `0`

```text
Captured after 320px 200% light: HTTP 200, problems=0
Captured after 320px 200% dark: HTTP 200, problems=0
```
