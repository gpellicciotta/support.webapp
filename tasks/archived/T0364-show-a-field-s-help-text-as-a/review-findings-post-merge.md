---
task: T0364
review: post-merge
verdict: follow-up needed
reviewed_commit: "b532389"
reviewer: "@claude"
reviewed_at: 2026-12-22
---
# Post-Merge Review Findings: Task T0364

## Verdict
Follow-up needed.
Hover preview and click toggle work on the live Field and Form specimens.
The Column form specimen, where the request came from, has no working help toggle at all.

## Coverage
- Served `main` at b532389 with `node scripts/serve.mjs --port 4391`; the gallery returned HTTP 200.
- Drove `/demo/visual-style-gallery.html` with a Playwright script (Chromium):
  - 1440 and 1280 px, mouse, light and dark.
  - 390 px with touch emulation (`hasTouch`, `isMobile`, `(hover: none)`), light and dark.
  - 320 and 390 px with a mouse, light theme, for viewport fit.
- Help buttons checked: Field `#field-live`, Form `#form-name`, Column form `#form-columns-title-input`.
- Per button: hover, hover onto the tooltip, Escape, mouse leave, click, re-hover with help open, second click.
- Per button: Shift+Tab focus, Enter, Space, `aria-expanded`, `aria-describedby`.
- Measured tooltip, button, glyph, label text range, and control boxes; overlap and viewport fit.
- Recorded console errors, page errors, failed requests, and HTTP 400+ responses: none at any width or theme.
- Page scroll width equals the viewport width at 320, 390, 1280, and 1440 px.
- `npx playwright test tests/e2e/form.spec.js tests/e2e/field.spec.js tests/e2e/tooltip.spec.js`: 100 passed.
- `npx vitest run tests/unit/form.test.js tests/unit/field.test.js tests/unit/tooltip.test.js`: 46 passed.

## Results That Pass
- Hover opens one `.tooltip` below the button, left edges aligned, 12 px below the glyph.
- The tooltip stays inside the viewport at 320, 390, 1280, and 1440 px.
- The tooltip never overlaps the label text.
- Style matches the tooltip component in both themes: surface, border, `--text-sm`, elevation shadow.
- Mouse leave hides it after the 100 ms grace period; hovering the tooltip keeps it open; Escape closes it.
- Click closes the preview and shows inline help; re-hovering while help is open shows no preview.
- Enter and Space toggle inline help; focus shows no preview, by design (`showOnFocus: false`).
- Touch taps toggle inline help and never leave a tooltip open.
- The Field section of the visual style guide and `components.md` describe the preview.

## Deviations
| ID  | Severity | Observed                                                                                          | Proposed change                                                                              |
|-----|----------|---------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------|
| PM1 | Medium   | Column form help button is never attached: no hover preview, and clicks leave help stuck open.    | Attach the Column form fields in `gallery.js` so hover and click work there.                 |
| PM2 | Low      | The preview covers the control start, the hint, and the next label; it touches the button surface. | Anchor the preview with a gap, or beside the button, so it clears the control.               |
| PM3 | Low      | The button keeps `aria-describedby` to the preview while inline help is open.                     | Drop the preview from the button's description while help is expanded.                       |
| PM4 | Low      | The guide's Tooltip section still says focus and hover reveal every tooltip.                      | Record the mouse-only exception there, with a `**[Decided]**` and `**[Why]**` line.           |
| PM5 | Low      | The new browser test checks visibility only, not position, viewport fit, or touch taps.           | Assert preview placement next to the button and no preview after a touch tap.               |

Notes:
- PM1 predates T0364: `initSpecimens` attaches only `#field [data-field]` and `#form form[data-form]`.
  It still leaves the requested behavior invisible in the layout the human reviewed.
- PM2: overlays are exempt from the overlap rule, so this is a polish item.
  `attachTooltip` anchors every tooltip with a 0 px gap; the help button's hover surface makes it visible.
- PM3 was raised as a non-blocking process gap in round 1 and not tracked.

## Screenshots
All in [post-merge-review/](post-merge-review/):
- `hover-{{width}}-{{theme}}-{{field|form|columns}}.png`: mouse hover at 1440 and 1280 px.
- `click1-…`, `focus-…`: after the first click, and after keyboard focus.
- `tap1-390-touch-…`, `tap2-390-touch-…`: after the first and second touch tap.
- `hover-320-mouse-…`, `hover-390-mouse-…`: hover fit at narrow widths.

Key evidence:
- PM1: [hover-1280-light-columns.png](post-merge-review/hover-1280-light-columns.png).
- PM2: [hover-1440-dark-form.png](post-merge-review/hover-1440-dark-form.png).

## Not Checked
- 200% text zoom and WCAG 1.4.12 text spacing.
- Right-to-left placement.
- Real screen reader output; only attributes were inspected.
- Real touch or hybrid hardware; touch was emulated.
- Looks other than the default neutral look.
