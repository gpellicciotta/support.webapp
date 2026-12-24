---
task: T0379
round: 3
verdict: rejected
reviewer: '@gpellicciotta'
reviewed_at: 2026-12-24T09:17:09Z
---
# T0379 Review Round 3 (Human)

TL;DR: Rejected for one gap the agent review missed: column help vanishes in card mode. Desktop header help, the sticky total row and Load more match the rules.

## Findings

### H3-01 (High): Column help and header help links are unreachable on phones
- Observation: below the card breakpoint, at 390 px, `Help for Turns` and `Help for Tokens` exist but are hidden, and the header links to Status, Minutes and Tokens help have no card equivalent. Phone users cannot reach any column help. See [cards-390-no-help.png](review-r3-human/cards-390-no-help.png); desktop for comparison: [help-open-1280.png](review-r3-human/help-open-1280.png).
- **[Decided]** In card mode, a column's help button sits beside that field's label in the first card only, usually the Total card, and opens inline under that label, tooltip first. A column's help link becomes the field label's link in that first card.
  **[Why]** The help stays beside the label it describes, without repeating the same button on every card.
- Proposed change: render each column's help control and help link in the first card's field labels; keep later cards plain. Add a 390 px browser test that opens `Help for Turns` from the first card and asserts the inline help sits under the `Turns` label, and that later cards hold no help buttons.

### R3-01 (Low): Numeric sort arrows sit off-center in their 44 px buttons
- Fix as proposed in review-findings-3-agent.md, since the task is reopened anyway.
