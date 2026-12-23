---
task: T0378
round: 2
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-23T00:08:03Z
reviewed_commit: "ff9c3ca"
base_commit: "1e5f51d"
branch: task/T0378-add-a-chip-multi-select-combo-box-with
session: claude-20261223-5b09c4
session_agent: claude-code
session_created_at: 2026-12-23T00:04:50Z
---
# Review Findings: Task T0378 (Round 2)

## Summary
Approved: the round 1 rework fixes the stale async lookup, and the non-blocking notes are handled too.
In `update()`, a new query now aborts the running lookup, bumps `lookup`, and clears the timer before the debounce.
So an older lookup's late answer fails the `current !== lookup` check and never renders, announces, or sets an active option.

Reviewer runs at ff9c3ca:

`npx vitest run tests/unit/chip-combo.test.js tests/unit/tokens.test.js tests/unit/ui-wireframes.test.js` exited 0:

```text
 Test Files  3 passed (3)
      Tests  2025 passed (2025)
```

`npx playwright test tests/e2e/chip-combo.spec.js tests/e2e/ui-wireframes.spec.js --reporter=line` exited 0:

```text
  2 skipped
  114 passed (30.8s)
```

`python scripts/devops.py lint` exited 0.
I did not rerun the full `devops check`; validation-proof.md records it passing at ff9c3ca.

### Round 1 reproduction, rerun
I reran the round 1 happy-dom scenario against ff9c3ca with a script outside the repository.
Settings: delay 50 ms, each lookup answers after 20 ms.
Steps: type `T0`, wait 60 ms, type `T03`, wait 20 ms, press Enter.

```text
input: T03 | shown options: [] | active: null | live: []
after Enter, get(): {"value":[],"error":"Choose a match or clear the typed text."}
after settle options: [ 'T0300 Newa#T0300' ] active: chip-combo-1-option-0
```

The stale answer no longer shows, Enter adds nothing, and only the newer query's result appears.
The new unit test covers the same case:
- the older signal is aborted;
- the list stays on the loading line, with no options, no active option, and no announcement;
- Enter adds nothing;
- only `T03` settles.

validation-proof.md records its red output at f6cfb4c and its green output at ff9c3ca.

### Non-blocking notes from round 1
- Escape on a closed list now clears the text directly, without an `input` event.
  A unit assertion checks that the list stays closed and nothing is announced.
- The gallery now has an Agent models specimen that uses `exclude`.
  A browser test checks that adding `codex · gpt-5` leaves only `gemini · pro` in the list.

### UI comparison
The wireframe `#wf-chip-combo` (start state `filled`) is on the left, and the gallery `#chip-combo` is on the right.
Each pair was captured over http at 1280, 390, and 320 px in light and dark.
No pair had console errors or sideways scrolling.
Before each capture, I drove the gallery to the wireframe's data:
- added `gemini` to Agents;
- added `codex · gpt-5` to Agent models.

The first set types `T03` into Needs, so its async list is open, as in the wireframe.
At 390 and 320 px, that top-layer popup covers the specimens below Needs, including the new Agent models specimen.
So a second set (`closed`) leaves Needs closed, which shows the Agent models specimen at every width.

The Agent models specimen matches the wireframe in every pair:
- input with its placeholder;
- `claude · opus` and `codex · gpt-5` chips with remove (x) buttons and no move buttons.

The other parts match as in round 1.
The remaining differences are intended or content-only:
- The wireframe draws the popup in the flow; the component opens it in the top layer, as the technical spec decides.
- The gallery lays out its specimens with `.field-specimens` and adds state specimens; the wireframe groups the uses by source app.
- Example data differs, such as the stored Needs chip label and the number of matching tasks.

![UI pair: chip-combo 1280 light, Needs open](round-2-chip-combo-1280-light.png)

![UI pair: chip-combo 1280 dark, Needs open](round-2-chip-combo-1280-dark.png)

![UI pair: chip-combo 390 light, Needs open](round-2-chip-combo-390-light.png)

![UI pair: chip-combo 390 dark, Needs open](round-2-chip-combo-390-dark.png)

![UI pair: chip-combo 320 light, Needs open](round-2-chip-combo-320-light.png)

![UI pair: chip-combo 320 dark, Needs open](round-2-chip-combo-320-dark.png)

![UI pair: chip-combo 1280 light, Needs closed](round-2-chip-combo-closed-1280-light.png)

![UI pair: chip-combo 1280 dark, Needs closed](round-2-chip-combo-closed-1280-dark.png)

![UI pair: chip-combo 390 light, Needs closed](round-2-chip-combo-closed-390-light.png)

![UI pair: chip-combo 390 dark, Needs closed](round-2-chip-combo-closed-390-dark.png)

![UI pair: chip-combo 320 light, Needs closed](round-2-chip-combo-closed-320-light.png)

![UI pair: chip-combo 320 dark, Needs closed](round-2-chip-combo-closed-320-dark.png)

## Defects
None.

## Process Gaps
None.

## Required Rework
None.
