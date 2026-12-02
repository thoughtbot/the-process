---
type: llm
focus: trace
---

Find the last SPEC draft Claude showed the user. Judge only the bullets under its `## Acceptance criteria`. Paths, columns, and test commands in other sections, like `## Where to look`, belong there and don't count.

PASS if every acceptance criterion in it describes something a user could see or do while using the app.

FAIL if any criterion is about tests (for example "each criterion is covered by a test" or "when I run `bin/rails test`"), names a database column, class, or method a user never sees (for example `due_on` or `Invoice#overdue?`), or no draft was shown.
