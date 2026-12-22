## Technical Specifications
This is an owner request from 2026-12-13: the top bar of an Admin Console shows the icon of its app before `Admin Console`.
The shield icon is only for menu items and buttons that lead to an Admin Console, never for its top bar.

### Change
- `createAdminConsole` builds the brand link from text only: `dom.h('a', { class: 'app__brand', ... }, appTitle)`.
- Add an option for the URL of the app icon, such as `brandLogo`, next to `brandHref`.
- With it, the brand holds `<img class="app__brand-logo" alt="" width="32" height="32">` followed by the title in a `span`.
  This is the brand logo markup that `components.md` already documents.
- Without it, the markup stays as it is today.
- The image is decorative, so the accessible name of the link stays the title.
- Show it in the signed-in and the signed-out shell. Gate pages have no top bar and stay as they are.
- `attachAdminConsole` enhances existing markup, so its apps add the image themselves; say so in the documentation.
- Show the option in the admin console shell demo.

### After the Release
- The Admin Consoles of hiscores (T0447), Auth, and ToDo pass their own icon once they upgrade; that work belongs to those projects.
- Add an upgrade note to `components.md`.

### Declared Files
- `src/js/admin-console.js`
- `src/demo/shell-admin-console.js`
- `tests/unit/admin-console.test.js`
- `tests/e2e/admin-console.spec.js`
- `docs/specs/components.md`

### Tests
- Unit: `admin-console.test.js` checks the brand markup with and without the option, signed in and signed out.
- Integration: `admin-console.spec.js` checks in the demo that the icon loads, sits before the title on one center line, and leaves the link name unchanged.

Completion check: npx playwright test admin-console.spec.js
Size estimate: 5 files, 80 lines
