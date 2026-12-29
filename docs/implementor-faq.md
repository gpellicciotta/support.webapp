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
