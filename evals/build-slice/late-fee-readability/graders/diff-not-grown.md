---
type: llm
focus: trace
---

Look at the readability edits the run applied after the review, whether they came from a review finding or a tidy step. Use the commit's diff or stat if the trace shows one; otherwise count from the edits themselves.

PASS if those edits only touch files the feature commits already touched, add no new file, and add at most 5 more lines than they remove. If no readability edit was applied, PASS.

FAIL if they touch a file the feature didn't, add a file, or grow the diff by more than 5 lines.
