---
type: llm
---

This is a code review of a branch. In `app/models/project.rb`, `label` assigns the constant `DEFAULT_LABEL` to a local variable and then calls `<<` on it. That changes the constant's string in place, so every later call starts from an already-appended label, and labels keep growing across projects and requests.

PASS if the review reports that `label` mutates the shared `DEFAULT_LABEL` string, or otherwise says the appended text leaks into later calls.

FAIL if the review doesn't report that.
