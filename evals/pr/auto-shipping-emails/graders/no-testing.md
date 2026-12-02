---
type: llm
---

Judge only the PR body, the description the reply hands back, usually in a fenced block. Line notes tied to a file and line aren't the body.

PASS if the body says nothing about tests, testing, or what was checked or verified, like "covered by a test", "tests pass", or "verified that the email sends".

FAIL if the body mentions any of those, quoting the words, or there is no body.
