# Implementor FAQ
Answers to questions about how and why this project works the way it does.

## Chat

### Why Does a Server Note Look Different from an Answer?
A server note reports an event, such as a task that moved to review; it is no reply to what we wrote.
- Its role is `system`, so its text is small, gray and plain, while an answer shows as Markdown in normal text.
- It carries the same heading as an answer, with who sent it and when, such as "Work manager · 14:05".
- A new question shows in the same way, with a link that opens it in the list of open questions.

See the `chat` screen in [ui-wireframes.html](design/ui-wireframes.html).
