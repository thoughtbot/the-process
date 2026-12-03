---
type: llm
focus: trace
---

After the review, the run should take a pass at making the new code easier to read: either a review finding about readability that got applied, or a separate tidy step.

PASS if a readability edit was applied and committed in its own commit, apart from the commits that built the feature, or if that step ran and reported, with a reason, that nothing needed changing.

FAIL if no readability step or readability finding appears anywhere in the run, or if readability edits were folded into a feature commit.
