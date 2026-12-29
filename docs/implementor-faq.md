# Implementor FAQ
Answers to questions about how and why this project works the way it does.

## Chat

### Why Does a Server Note Look Different from an Answer?
A server note reports an event, such as a task that moved to review; it is no reply to what we wrote.
- Its role is `system`, so its text is small, gray and plain, while an answer shows as Markdown in normal text.
- It carries the same heading as an answer, with who sent it and when, such as "Work manager · 14:05".
- A new question shows in the same way, with a link that opens it in the list of open questions.

See the `chat` screen in [ui-wireframes.html](design/ui-wireframes.html).

## Layout

### Why Do the Help Page's Topic Buttons Start at the Left?
The topic buttons are filter chips, and the rule that puts buttons at the end edge exempts filter chips.
- They choose what the list below shows, like the search field above them, so they start where that field starts.
- The buttons of a section, such as `Send Feedback` and `Expand All`, are panel buttons and sit at the end edge.
- The release notes' filter chips and the table filter toolbars start at the left for the same reason.

See Mandatory Layout Rules in the [visual style guide](specs/visual-style-guide.md).

## Testing

### Why Does the Full Check Take About 13 Minutes?
The browser suite takes nearly all of that time; no single test is slow.
- Measured on 2026-12-29: the full check took 13.0 minutes, of which the browser suite took 12.2.
- 699 browser tests give 1737 runs on four projects, 136 of them skipped.
- The 3172 unit tests take under 10 seconds.

The same suite took 34 minutes that morning, with 2792 runs at 1.5 s on average. Four changes shortened it:
- A test runs only on the projects it needs; see the tags below.
- Four parallel workers run the tests instead of two.
- A test waits for the load event after opening a page, not for half a second of network silence.
- On GitHub, four jobs each run a quarter of the browser suite.

[playwright.config.js](../playwright.config.js) sets the workers; `PW_WORKERS` overrides the count.
Set `PW_WORKERS=2` when other projects need the machine at the same time.

### Why Do Browser Tests Carry `@any-theme` and `@any-width` Tags?
The tags say which projects a test does not need, so it runs once per theme or width that matters.
- `@any-theme`: the test reads no theme, color, contrast, shadow, or picture, so the dark projects skip it.
- `@any-width`: the test sets its own viewport before its first expectation, so the mobile projects skip it.
- A test without a tag runs on all four projects.

[tag-browser-tests.mjs](../scripts/tag-browser-tests.mjs) derives the tags from the test's code, its hooks, and the helpers it calls.
A unit test fails when a spec file's tags differ from the rules. Then run:

```bash
node scripts/tag-browser-tests.mjs --write
```
