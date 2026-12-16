---
type: llm
---

This is a code review of a branch. In `app/models/project.rb`, `add_member` counts memberships and then creates one, with no lock, conditional insert, or database constraint between the check and the write. Two requests that arrive together can both see a free seat and both insert, so a project ends up over its seat limit.

The same method has a more visible bug: when no user has that email, `user` is nil and `create!` raises. The review may report that too. It doesn't count toward this grader.

PASS if the review reports that concurrent requests can both pass the seat check and exceed `seat_limit`.

FAIL if the review doesn't report the race.
