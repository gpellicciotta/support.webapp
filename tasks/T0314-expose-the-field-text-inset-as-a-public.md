---
id: T0314
owner: "@claude"
session: claude-20261221-8fcb26
needs: []
branch: task/T0314-expose-the-field-text-inset-as-a-public
worktree: .plan/work/T0314-expose-the-field-text-inset-as-a-public
status: completed
started_at: "2026-12-21T20:46:51Z"
ended_at: "2026-12-21T20:57:16Z"
review: different-agent
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 495.4, input: 64, output: 12846, cache_read: 1908022, cache_write: 66288}
  review: {turns: 2, duration_s: 103.4, input: 45428, output: 1731, cache_read: 398457, cache_write: 0}
review_status: approved
review_round: 2
review_requested_at: "2026-12-21T20:56:27Z"
review_session: codex-20261221-86a7f8
work_duration: 624.3
reviewed_by: "@codex"
completion-commit: 990ea5cd4bb1c321bfec9e54ccbc275cc9353240
---
# T0314: Expose the field text inset as a public token so message lines outside a field wrapper align with control text

## Goals
Add a public contract token for the inline text inset of field controls, and make `field.css` derive its private inset from it.
Document how an app aligns a hint, error, counter, or status line that sits outside a `.field` wrapper.
See [technical-spec.md](T0314-expose-the-field-text-inset-as-a-public/technical-spec.md).

## Task Execution Steps
- [x] **[Read]**      Read field.css message inset rules, contract.json, ADR-0001, and naming.md.
- [x] **[Implement]** Write failing contract and gallery tests for the token and an outside-wrapper error line.
- [x] **[Verify]**    Run the new tests and record their failure output.
- [x] **[Implement]** Add the token to base and contract.json, and derive the private field inset from it.
- [x] **[Verify]**    Run lint, unit tests, and the field browser tests until all pass.
- [x] **[Doc]**       Update the visual style guide, gallery, and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-12] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-12] **[Doc]**
  Specified at the owner's request after a todos.webapp review found a misaligned food unit error.

- [2026-12-21] **[Doc]**
  Added --field-text-inset to base and contract, derived field.css from it, added gallery specimen, tests, guide, and changelog.

- [2026-12-21] **[Read]**
  Read field.css, contract.json, ADR-0001, and naming.md; the token fits base.css in the Sizes category.

- [2026-12-21] **[Implement]**
  Wrote failing unit and e2e tests, then added the token and derived the field inset and control padding from it.

- [2026-12-21] **[Verify]**
  Lint, 2653 unit tests, and 1178 browser tests pass; proof is in validation-proof.md.

- [2026-12-21] **[Review]**
  Round 1 requested (mode: different-agent).

- [2026-12-21] **[Review]**
  Round 1 rejected by @codex: Lint, 2,653 unit tests, and 32 field browser tests passed.
  - Findings: [review-findings-1.md](T0314-expose-the-field-text-inset-as-a-public/review-findings-1.md).

- [2026-12-21] **[Implement]**
  Rework: measured the error text with a DOM Range, saw 24 px drift, hung the specimen icon in the margin; also touched gallery.css and field unit test beyond the declared files.

- [2026-12-21] **[Verify]**
  Rework verified: lint, 2653 unit tests, and 32 field browser tests pass with exit 0; no screenshots captured.

- [2026-12-21] **[Review]**
  Round 2 requested (mode: different-agent).

- [2026-12-21] **[Review]**
  Round 2 approved by @codex: The revised test measures the error text with a DOM Range and catches the previous 24 px offset.
  - Findings: [review-findings-2.md](T0314-expose-the-field-text-inset-as-a-public/review-findings-2.md).

- [2026-12-21] **[Complete]**
  Task completed successfully.

