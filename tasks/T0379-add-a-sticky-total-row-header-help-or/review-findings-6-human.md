---
task: T0379
round: 6
verdict: rejected
reviewer: '@gpellicciotta'
reviewed_at: 2026-12-24T11:16:09Z
---
# T0379 Review Round 6 (Human)

TL;DR: Rejected only for R6-01; every other check in review-findings-6-agent.md and the human card check passed.

## Findings

### R6-01 (Medium, raised from Low): CSV export drops non-sortable data columns
- Observation: `formatTableCsv()` still skips every `sortable: false` column, so a downloaded CSV loses data columns such as `#` or `Note`; see review-findings-6-agent.md.
- **[Decided]** Treat it as a release blocker.
  **[Why]** An export that silently omits data columns is a data defect, not polish.
- Proposed change: reuse `isActionsColumn()` in `formatTableCsv()`, so only Actions columns are left out; add a unit test with a non-sortable data column and an Actions column.

## Human Check
At 390 px and at 320 px with 200% text, only the first card holds column help, and `Help for Turns` opens inline 4 to 8 px under its label, with no console errors.
