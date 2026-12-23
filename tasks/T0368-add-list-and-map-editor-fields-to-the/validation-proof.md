## Walkthrough & Validation
The round 5 wireframe is verified on the task branch, rebased onto `main` at `eeb3137` (T0378's chip combo box).
It answers [round 4](review-findings-wireframe-r4.md) findings Q1 to Q8 in screen `#wf-list-map`.
Implementation waits for approval of [review.html](review.html), entries R1 to R8 and questions S1 to S3.

### Wireframe check, round 5
Command, run from the task worktree: `node {{companion-dir}}/preview.cjs`.
It serves the worktree over http, so the pickers load `src/js/chip-combo.js`; one run opens the page as a file.
New round 5 checks:
- file origin: the pickers are drawn, with chips and move buttons, and say that typing needs http;
- table sweep, 560 to 1100 px viewports, with and without WCAG 1.4.12 text spacing:
  - no sideways frame scroll;
  - cards below 40rem of frame width, with Value and Context captions;
  - card editors as wide as their card;
- a 240-character help row wraps at 1280 px and keeps the frame from scrolling;
- list paths carry `<wbr>` break chances after `/ . : -`;
- the danger banner takes focus for a server error without a row;
- Needs: loading line, labeled async options, no self task, Enter and click add;
- Agents: Move earlier reorders and announces `codex moved to 1 of 2`;
- Agent models: a taken agent offers no pair, ArrowDown adds nothing, Enter adds, and the value is a map;
- removing an agent that has a model shows `codex is not in Agents: add it there or remove its model.`;
- empty and read-only starts: empty values, then chips without inputs or buttons.

All round 4 checks still run at 1280, 390, and 320 px in light and dark.

Failing first, before the wireframe change, exit code 1:

```text
AssertionError [ERR_ASSERTION]: The expression evaluated to a falsy value:
  assert.ok(await pickers.getByText('Opened as a file, the pickers are drawn: serve the page over http to type in them.').isVisible())
```

The card width check was added after a screenshot showed a 42 px wide map editor in cards.
With the fix reverted it failed, exit code 1:

```text
AssertionError [ERR_ASSERTION]: sweep 560: card editors narrower than their card
```

After the change, exit code 0:

```text
file 390 light passed
table sweep passed
1280 light passed
1280 dark passed
390 light passed
390 dark passed
320 light passed
320 dark passed
```

Screenshots, each at 1280, 390, and 320 px in light and dark:
- Filled after edits: [1280 light](wireframe-filled-1280-light.png), [390 dark](wireframe-filled-390-dark.png), [320 light](wireframe-filled-320-light.png).
- Read-only: [1280 dark](wireframe-readonly-1280-dark.png), [390 light](wireframe-readonly-390-light.png), [320 dark](wireframe-readonly-320-dark.png).
- Empty: [1280 light](wireframe-empty-1280-light.png), [390 dark](wireframe-empty-390-dark.png), [320 light](wireframe-empty-320-light.png).
- [Pickers drawn from a file at 390 px](wireframe-pickers-file-390-light.png), and a [long help row at 1280 px](wireframe-table-long-help-1280-light.png).
- [Review page](review-page.png), comparing round 4 with round 5.

### Shared page checks
Command: `npx vitest run tests/unit/ui-wireframes.test.js`.
Exit code: 0.

```text
      Tests  14 passed (14)
```

The first full check failed in `tests/e2e/ui-wireframes.spec.js:106`: navigating away aborted the pickers' icon sprite request.

```text
    + Array [
    +   "failed http://127.0.0.1:40477/src/looks/neutral/icons.svg",
    + ]
```

The spec now ignores only `net::ERR_ABORTED` failures; 404 responses still fail it.
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --repeat-each 5`.
Exit code: 0.

```text
  160 passed (30.2s)
```

### Full check
Command: `python scripts/devops.py check`.
Exit code: 0.

```text
All 29 markdown files passed linting.
All checks passed!
============================== 66 passed in 0.66s ==============================
 Test Files  67 passed (67)
      Tests  2814 passed (2814)
  1342 passed (4.9m)
 Test Files  3 passed (3)
      Tests  7 passed (7)
```
