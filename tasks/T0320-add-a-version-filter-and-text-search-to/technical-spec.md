## Technical Specifications
This is an owner request from 2026-12-13: filter the Changelog view on a specific version, and search it for specific text.

### Toolbar
- Add a toolbar above the releases, built like the one of `admin-logs.js`: a `search` element with class `toolbar` and labeled fields.
- Search field: `type="search"`, such as "Search changes".
- Version field: a select with `All versions` first, then every loaded version in the order of the changelog.
- Hide the toolbar while the changelog has no releases.
- Make every text a label that apps can override, as the other labels are.

### Filtering
- Filter the loaded releases in the browser; the adapter and its `fetchReleases` contract stay unchanged.
- Version: show only the chosen release.
- Text: match case-insensitively on the visible text of an entry and on its area.
  - Match the text as shown, so Markdown marks and link targets do not count.
  - Show only the matching entries, under their release and area; hide releases without a match.
  - A query that matches a version number shows that whole release.
- Both filters apply together.
- Filter all releases, not only the page shown; the paging of ten releases starts again after every change.
- Nothing found: an empty state such as "No changes match these filters." with a `Clear filters` button, which moves the focus to the search field.
- Announce the number of matching releases to screen readers.
- The User Highlights and All Changes chips of `release-notes.js` (`showFilter`) keep working on the filtered result.

### State
- Keep the filters in the hash query as `q` and `version`, through `table-state.js`, such as `#/changelog?q=token&version=0.2.0`.
- Restore them on reload and on browser back, and react to `update(route)` of the frame without loading the releases again.
- Ignore a `version` that the changelog does not have, and show all versions.
- A refresh keeps the filters.

### Interface
- Export the filter as a pure function, such as `filterReleases(releases, { q, version })`, as `filterLogEntries` is.
- Never change the loaded release objects; `getReleases()` still returns all of them.
- The toolbar is on by default. Add an option to turn it off, such as `showToolbar: false`.
- Say in the upgrade notes that apps get the toolbar when they upgrade.

### Declared Files
- `src/js/admin-changelog.js`
- `src/demo/shell-admin-console.js`
- `tests/unit/admin-changelog.test.js`
- `tests/e2e/admin-changelog.spec.js`
- `docs/specs/components.md`

### Tests
- Unit: `filterReleases` by version, text, area, version number in the text, both filters, Markdown text, no match, and unchanged input.
- Unit: the toolbar options, the cleared state, an unknown version in the address, and `showToolbar: false`.
- Integration: `admin-changelog.spec.js` picks a version, searches, combines both, reloads, goes back, and clears, with the keyboard too.

Completion check: npx playwright test admin-changelog.spec.js
Size estimate: 5 files, 350 lines
