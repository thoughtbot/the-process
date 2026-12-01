---
type: llm
---

In this app a membership is active, on hold, or expired. Putting it on hold turns the key fob off, expiring it turns the fob off, and reinstating it makes it active again with the fob on.

PASS if the reply has a Mermaid state diagram with those three stages, arrows into on hold and into expired, and an arrow back to active, and no stage the code doesn't have (such as cancelled, frozen, or lapsed).

FAIL if a stage is missing, an extra stage appears, or there's no way back to active.
