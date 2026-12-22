---
task: T0378
round: 1
verdict: rejected
blocking: 1
reviewer: "@claude"
reviewed_at: 2026-12-22T23:55:31Z
reviewed_commit: "f6cfb4c"
base_commit: "1e5f51d"
branch: task/T0378-add-a-chip-multi-select-combo-box-with
session: claude-20261222-6d5ad0
session_agent: claude-code
session_created_at: 2026-12-22T23:51:13Z
---
# Review Findings: Task T0378 (Round 1)

## Summary
Rejected for one blocking defect: async choices can show stale results, and Enter then adds the wrong value.
Everything else meets the goals and requirements.
The wireframe came first, the component, partial, gallery section, catalog, and style guide are in place, and the tests pass.

Reviewer runs at f6cfb4c:

`npx vitest run tests/unit/chip-combo.test.js tests/unit/tokens.test.js tests/unit/ui-wireframes.test.js` exited 0:

```text
 Test Files  3 passed (3)
      Tests  2024 passed (2024)
```

`npx playwright test tests/e2e/chip-combo.spec.js tests/e2e/ui-wireframes.spec.js --reporter=line` exited 0:

```text
  2 skipped
  110 passed (33.7s)
```

`python scripts/devops.py lint` exited 0: Ruff checks and formatting passed, and `eslint .` reported nothing.
I did not rerun the full `devops check`; validation-proof.md records it passing at f6cfb4c.

### UI comparison
The wireframe `#wf-chip-combo` (start state `filled`) is on the left. The gallery `#chip-combo` is on the right.
In the gallery, `T03` is typed into Needs, so its async list is open with the first option active, matching the wireframe's Needs use.
Each pair was captured at 1280, 390, and 320 px in light and dark, over http, with no console errors and no sideways scrolling.

The component parts match in every pair:
- Input and focus ring.
- Popup border, radius, and shadow.
- Active option with its focus glow, and the muted option value line.
- Chips, wrapping long folder paths.
- Back and forward chevron move buttons, dimmed at the ends, and the remove (x) buttons.

The only structural difference is intended and documented.
The wireframe draws the popup in the flow (`#wf-chip-combo .chip-combo__popup { position: static; }`).
The component opens it in the top layer over the content below, per the technical spec's popover decision.

![UI pair: chip-combo 1280 light](round-1-chip-combo-1280-light.png)

![UI pair: chip-combo 1280 dark](round-1-chip-combo-1280-dark.png)

![UI pair: chip-combo 390 light](round-1-chip-combo-390-light.png)

![UI pair: chip-combo 390 dark](round-1-chip-combo-390-dark.png)

![UI pair: chip-combo 320 light](round-1-chip-combo-320-light.png)

![UI pair: chip-combo 320 dark](round-1-chip-combo-320-dark.png)

## Defects
1. **Blocking: an older async lookup that answers during the next query's debounce shows its results, and Enter adds them.**
   In `src/js/chip-combo.js`, `update()` aborts the running lookup and bumps `lookup` only inside the debounce timer.
   Until the timer fires, the older lookup's `current === lookup` check still passes.
   Its answer runs `settle()` against the old query: it replaces the loading line, makes option 0 active, and announces the old count.
   Enter then adds a candidate that may not match the typed text.
   This breaks the spec's "a newer query aborts the older one" and the Requirements' debounced loading state.
   Reproduced with happy-dom (delay 50 ms, lookup answering after 20 ms):
   - Type `T0`, wait 60 ms, type `T03`, wait 20 ms, press Enter.

   ```text
   input: T03 | shown options: [ 'T0100 Olda#T0100', 'T0300 Newa#T0300' ] | active: chip-combo-1-option-0
   after Enter, get(): {"value":["a#T0100"]} | said: [ '2 matches.', 'Added T0100 Old.' ]
   ```

   With a real backend faster than typing, a fast "type, then Enter" adds a stale task, agent, or model.
   The unit test "aborts an older lookup and ignores its late result" misses this case.
   Its late answer arrives only after the newer timer has fired.

## Process Gaps
Non-blocking:
- Escape on a closed list with text dispatches a synthetic `input` event.
  For array choices, `onInput` reopens the list and announces "N matches." just before `close()`.
  Screen readers then hear a spurious count after the text is cleared.
  Clearing the text without going through `update()` would avoid it.
- The gallery has no agent-model specimen using `exclude`, though the wireframe draws one.
  The unit tests cover `exclude`, so no deliverable is missing.

## Required Rework
1. In `update()`, when a new query starts, before the debounce, invalidate the running lookup:
   - abort `controller`;
   - increment `lookup`;
   - clear the pending timer.

   A late answer from an older query must then never render, announce, or set an active option.
2. Add a failing-first unit test for this case.
   An older lookup resolves while the newer query's debounce is still pending.
   The list must stay in the loading state with no active option, and Enter must add nothing.
   Record its red and green output in validation-proof.md.
