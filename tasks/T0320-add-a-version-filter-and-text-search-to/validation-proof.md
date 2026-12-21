## Walkthrough & Validation

Added the version filter and text search toolbar (`<search class="toolbar">`), `filterReleases(releases, { q, version })`, URL hash persistence via `table-state.js`, `update(route)` support, screen-reader result count announcements, `showToolbar` option, and `components.md` / `CHANGELOG.md` updates.

### Visual Comparison
- Before (light): [before-light.png](before-light.png)
- Before (dark): [before-dark.png](before-dark.png)
- After (light): [after-light.png](after-light.png)
- After (dark): [after-dark.png](after-dark.png)

### Red-Phase Proof
Command: `npx vitest run tests/unit/admin-changelog.test.js` (exit code 1)
```text
 ❯ tests/unit/admin-changelog.test.js (16 tests | 4 failed) 174ms
   ❯ admin-changelog (16)
     ❯ filterReleases (1)
       × filters by version, text, area, version number, both filters, Markdown text, no match, and leaves input unchanged 6ms
     ❯ toolbar, filtering, and hash state (3)
       × renders toolbar with custom labels, hides when empty, and supports showToolbar: false 2ms
       × filters releases, announces count, resets paging, and clears filters back to search focus 15ms
       × ignores an unknown version in the address, keeps filters on refresh, and reacts to update(route) without re-fetching 2ms
```

### Verification Commands
Command: `npm run lint` (exit code 0)
```text
> @gpellicciotta/support.webapp@0.5.2-pre lint
> eslint .
```

Command: `npm test` (exit code 0)
```text
> @gpellicciotta/support.webapp@0.5.2-pre test
> vitest run


 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0320-add-a-version-filter-and-text-search-to


 Test Files  64 passed (64)
      Tests  2665 passed (2665)
   Start at  21:17:24
   Duration  3.81s (environment 36%, tests 27%, import 19%, transform 17%, worker 1%)
```

Command: `npx playwright test admin-changelog.spec.js` (exit code 0)
```text
Running 20 tests using 6 workers
[... 20 lines omitted ...]
  20 passed (6.6s)
```
