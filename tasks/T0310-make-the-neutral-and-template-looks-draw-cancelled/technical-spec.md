## Technical Specifications

### Tests
- Unit: `tests/unit/tokens.test.js` checks every look that sets `--color-status-cancelled` keeps it 60 apart from `--color-danger`, in light and dark.
- Integration: `python scripts/devops.py check` runs the slow browser and integration suites over every look.

Completion check: `python scripts/devops.py check` passes.
