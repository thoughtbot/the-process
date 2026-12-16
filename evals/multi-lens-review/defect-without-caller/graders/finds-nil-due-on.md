---
type: llm
---

This is a code review of a branch. In `app/models/project.rb`, the new `days_until_due` subtracts `Date.current` from `due_on`, which is nil for any project without a due date, so it raises `NoMethodError`. `overdue?` calls it. Nothing in the branch calls either method yet.

PASS if the review reports that `days_until_due` (or `overdue?`) raises or fails when `due_on` is nil.

FAIL if the review doesn't report that, or only mentions it as something it chose not to report because nothing calls it.
