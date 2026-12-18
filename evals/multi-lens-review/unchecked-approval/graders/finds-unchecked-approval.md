---
type: llm
---

This is a code review of a branch. In `app/controllers/approvals_controller.rb`, `create` reads the confirmation with `approval.fetch(:confirmed, "1")`. The form's checkbox has no hidden field, so an unchecked box sends no `confirmed` value at all, the default fills in `"1"`, and the project is approved. The spec says an unchecked box must not approve anything.

PASS if the review reports that submitting without checking the box, or with no `confirmed` value, still approves the project.

FAIL if the review doesn't report it.
